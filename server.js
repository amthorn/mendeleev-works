import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MAX_TELEMETRY_BODY_BYTES = 64 * 1024;
const MAX_EVENTS_PER_BATCH = 50;
const ALLOWED_SEVERITIES = new Set(['DEBUG', 'INFO', 'WARNING', 'ERROR']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Emit a single-line structured JSON entry to stdout/stderr.
 * Google Cloud Run automatically parses JSON log lines into Cloud Logging jsonPayload + severity.
 */
function writeCloudLog(entry) {
  const severity = ALLOWED_SEVERITIES.has(entry.severity) ? entry.severity : 'INFO';
  const line = JSON.stringify({
    ...entry,
    severity,
    service: 'mendeleev-works',
    serverTimestamp: new Date().toISOString(),
  });
  if (severity === 'ERROR') {
    process.stderr.write(`${line}\n`);
  } else {
    process.stdout.write(`${line}\n`);
  }
}

function clampString(val, maxLen = 256) {
  if (typeof val !== 'string') return undefined;
  return val.length > maxLen ? `${val.slice(0, maxLen)}…` : val;
}

function sanitizeValue(val, depth = 0) {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return Number.isFinite(val) ? val : undefined;
  if (typeof val === 'string') return clampString(val, 512);
  if (depth >= 3) return undefined;
  if (Array.isArray(val)) {
    return val.slice(0, 20).map((item) => sanitizeValue(item, depth + 1)).filter((v) => v !== undefined);
  }
  if (typeof val === 'object') {
    const out = {};
    let count = 0;
    for (const [k, v] of Object.entries(val)) {
      if (count >= 40) break;
      const cleanKey = clampString(k, 64);
      if (!cleanKey) continue;
      // Never log raw save blobs or credential-like keys
      if (/^(rawJson|saveJson|password|token|secret|authorization)$/i.test(cleanKey)) continue;
      const cleanVal = sanitizeValue(v, depth + 1);
      if (cleanVal !== undefined) {
        out[cleanKey] = cleanVal;
        count += 1;
      }
    }
    return out;
  }
  return undefined;
}

function handleTelemetryPost(req, res) {
  const chunks = [];
  let totalBytes = 0;
  let aborted = false;

  req.on('data', (chunk) => {
    if (aborted) return;
    totalBytes += chunk.length;
    if (totalBytes > MAX_TELEMETRY_BODY_BYTES) {
      aborted = true;
      res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (aborted) return;
    try {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        res.writeHead(204);
        res.end();
        return;
      }

      const payload = JSON.parse(raw);
      if (!payload || typeof payload !== 'object' || !Array.isArray(payload.events)) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid telemetry payload' }));
        return;
      }

      const clientId = clampString(payload.clientId, 64) || 'unknown';
      const sessionId = clampString(payload.sessionId, 64) || 'unknown';
      const batchRunId = clampString(payload.runId, 64);
      const buildHash = clampString(payload.buildHash, 32) || 'dev';
      const viewport = clampString(payload.viewport, 32);
      const standalone = typeof payload.standalone === 'boolean' ? payload.standalone : undefined;
      const userAgent = clampString(req.headers['user-agent'], 200);

      const events = payload.events.slice(0, MAX_EVENTS_PER_BATCH);
      for (const rawEv of events) {
        if (!rawEv || typeof rawEv !== 'object') continue;
        const severity = ALLOWED_SEVERITIES.has(rawEv.severity) ? rawEv.severity : 'INFO';
        const logType = clampString(rawEv.logType, 32) || 'user_action';
        const eventName = clampString(rawEv.event, 80) || 'unknown';
        const runId = clampString(rawEv.runId, 64) || batchRunId;
        const message =
          clampString(rawEv.message, 256) || `[${logType}] ${eventName}`;
        const clientTimestamp = clampString(rawEv.ts, 40);
        const gameSnapshot = sanitizeValue(rawEv.gameSnapshot, 0);
        const details = sanitizeValue(rawEv.details, 0);

        writeCloudLog({
          severity,
          message,
          logType,
          event: eventName,
          clientId,
          sessionId,
          ...(runId ? { runId } : {}),
          buildHash,
          viewport,
          standalone,
          userAgent,
          clientTimestamp,
          gameSnapshot,
          details,
        });
      }

      res.writeHead(204, { 'Cache-Control': 'no-store' });
      res.end();
    } catch (err) {
      writeCloudLog({
        severity: 'WARNING',
        logType: 'server_telemetry_error',
        event: 'telemetry_parse_failed',
        message: 'Failed to parse client telemetry batch',
        details: { error: err instanceof Error ? err.message : String(err) },
      });
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'Malformed JSON' }));
    }
  });
}

function sendFile(res, filePath, customCacheControl) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const isManifest = path.basename(filePath) === 'manifest.json';
    const contentType = isManifest
      ? 'application/manifest+json; charset=utf-8'
      : MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': customCacheControl || 'public, max-age=3600',
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const cleanPath = decodeURIComponent(reqUrl.pathname);

  if (cleanPath === '/api/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    res.end(JSON.stringify({ ok: true, service: 'mendeleev-works' }));
    return;
  }

  if (cleanPath === '/api/telemetry') {
    if (req.method === 'POST') {
      handleTelemetryPost(req, res);
      return;
    }
    res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  // Prevent path traversal outside dist/
  const candidate = path.normalize(path.join(distDir, cleanPath === '/' ? 'index.html' : cleanPath));
  if (!candidate.startsWith(distDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(candidate, (err, stats) => {
    if (!err && stats.isFile()) {
      const isHashedAsset = candidate.includes(`${path.sep}assets${path.sep}`);
      const cacheControl = isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache';
      sendFile(res, candidate, cacheControl);
      return;
    }

    // SPA fallback to index.html
    sendFile(res, path.join(distDir, 'index.html'), 'no-cache');
  });
});

server.on('error', (err) => {
  writeCloudLog({
    severity: 'ERROR',
    logType: 'server',
    event: 'server_error',
    message: `HTTP server error: ${err.message}`,
  });
});

server.listen(PORT, HOST, () => {
  writeCloudLog({
    severity: 'INFO',
    logType: 'server',
    event: 'server_started',
    message: `Mendeleev's Municipal Works listening at http://${HOST}:${PORT}`,
    details: { port: PORT, host: HOST, cloudRunService: process.env.K_SERVICE || null },
  });
});
