import { useEffect, useRef } from 'react';
import { TOTAL_ELEMENTS } from '../data/elements';
import { LANDMARKS } from '../data/foundryConfig';
import { getRankForReputation } from '../data/gameConfig';
import type { GameState } from '../types/game';
import { formatCash, formatDuration } from '../utils/format';
import { ElementVialIcon } from './PixelIcons';

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

const FIREWORK_PALETTE = [
  '#ffe066', // Gold
  '#2fd657', // Emerald
  '#5ce6ff', // Cyan
  '#ff59b4', // Neon Pink
  '#ff6b57', // Coral
  '#b580ff', // Violet
  '#ffffff', // Starlight White
];

interface CompletionCelebrationProps {
  state: GameState;
  phase: 'fireworks' | 'modal';
  onReplayFireworks: () => void;
  onClose: () => void;
}

export function CompletionCelebration({
  state,
  phase,
  onReplayFireworks,
  onClose,
}: CompletionCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: FireworkRocket[] = [];
    const sparks: FireworkSpark[] = [];

    const spawnRocket = () => {
      const startX = width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.14 + Math.random() * 0.36);
      const color = FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
      rockets.push({
        x: startX,
        y: height + 8,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.5 + Math.random() * 4.2),
        targetY,
        color,
        trail: [],
      });
    };

    const explode = (x: number, y: number, primaryColor: string) => {
      const secondaryColor =
        FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
      const count = 34 + Math.floor(Math.random() * 18);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.6 + Math.random() * 4.4;
        const useWhite = i % 7 === 0;
        const col = useWhite ? '#ffffff' : i % 3 === 0 ? secondaryColor : primaryColor;
        const maxLife = 36 + Math.floor(Math.random() * 28);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: col,
          size: Math.random() > 0.45 ? 5 : 4,
          life: maxLife,
          maxLife,
        });
      }
    };

    // Launch an initial salvo immediately so fireworks are visible on frame 1!
    spawnRocket();
    spawnRocket();
    const startTime = performance.now();
    let lastSpawn = startTime;

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const elapsed = now - startTime;
      // Launch bursts intensely during the 4s fireworks phase, then taper off
      const spawnInterval = phaseRef.current === 'fireworks' ? 270 : 1200;
      const keepLaunching =
        phaseRef.current === 'fireworks' ? elapsed < 3900 : elapsed < 6500;

      if (keepLaunching && now - lastSpawn >= spawnInterval) {
        spawnRocket();
        if (phaseRef.current === 'fireworks' && Math.random() < 0.45) {
          spawnRocket();
        }
        lastSpawn = now;
      }

      // Update & draw ascending pixel rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        for (let t = 0; t < r.trail.length; t++) {
          const tp = r.trail[t];
          ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.75;
          ctx.fillStyle = '#ffe066';
          ctx.fillRect(Math.round(tp.x) - 2, Math.round(tp.y) - 2, 4, 4);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(r.x) - 3, Math.round(r.y) - 3, 6, 6);

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & draw pixel burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.965;
        s.vy = s.vy * 0.965 + 0.085;
        s.life -= 1;

        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const alpha = Math.min(1, s.life / (s.maxLife * 0.6));
        // Retro pixel twinkle in final third of spark life
        if (s.life < 12 && s.life % 2 === 0) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#182028';
        ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, s.size + 2, s.size + 2);
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }

      ctx.globalAlpha = 1;
      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const rank = getRankForReputation(state.stats.reputation);

  return (
    <>
      {/* Full-screen Crisp Pixel-Art Fireworks Overlay */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-50 pointer-events-none"
        aria-hidden="true"
      />

      {/* Celebratory Banner during Fireworks Phase */}
      {phase === 'fireworks' && (
        <div className="fixed inset-x-0 top-28 z-50 flex justify-center px-4 pointer-events-none">
          <div className="retro-box bg-[#2fd657] border-[#0c4a1c] px-4 py-3 text-center animate-pop max-w-sm">
            <div className="font-pixel text-[11px] sm:text-xs text-[#04240d] leading-relaxed">
              ★ ALL 118 ELEMENTS COLLECTED! ★
            </div>
            <div className="text-lg font-bold text-[#04240d]">
              The Periodic Table is Complete!
            </div>
          </div>
        </div>
      )}

      {/* Grand Congratulations Modal (appears right after the fireworks show) */}
      {phase === 'modal' && (
        <div
          className="fixed inset-0 z-50 bg-[#0c141d]/80 flex items-center justify-center p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Periodic Table Complete Congratulations"
        >
          <div className="retro-box w-full max-w-md overflow-hidden animate-pop">
            <div className="bg-gradient-to-b from-[#2fd657] to-[#1e9e3d] border-b-3 border-[#182028] px-4 py-3.5 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#04240d] border-2 border-[#9effb5] text-[#9effb5] font-pixel text-[8px] mb-2">
                <span>✓</span>
                <span>
                  {TOTAL_ELEMENTS}/{TOTAL_ELEMENTS} COMPLETE
                </span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <ElementVialIcon collected className="w-7 h-7 shrink-0" />
                <h2 className="font-pixel text-xs sm:text-sm text-[#04240d] drop-shadow-[1px_1px_0_#a8ffbc]">
                  CONGRATULATIONS!
                </h2>
                <ElementVialIcon collected className="w-7 h-7 shrink-0" />
              </div>
            </div>

            <div className="p-4 space-y-3">
              <p className="text-lg text-[#182028] text-center leading-snug">
                You have collected every single element on the Periodic Table—from{' '}
                <strong>Hydrogen (#1)</strong> all the way to{' '}
                <strong>Oganesson (#118)</strong>!
              </p>

              <div className="retro-inset p-2.5 text-center bg-[#fff5cc] border-[#99610b]">
                <div className="font-pixel text-[8px] text-[#99610b]">
                  HONORARY TITLE AWARDED
                </div>
                <div className="font-pixel text-[10px] text-[#182028] mt-1">
                  ★ GRAND CHEMIST OF MENDELEEV&apos;S WORKS ★
                </div>
                <div className="text-sm text-[#506070] mt-0.5">
                  Municipal Rank: <strong>{rank.title}</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="retro-inset p-2 text-center">
                  <div className="font-pixel text-[7px] text-[#506070]">TOTAL EARNED</div>
                  <div className="text-xl font-bold text-[#99610b]">
                    {formatCash(state.stats.totalCashEarned)}
                  </div>
                </div>
                <div className="retro-inset p-2 text-center">
                  <div className="font-pixel text-[7px] text-[#506070]">PLAY TIME</div>
                  <div className="text-xl font-bold text-[#182028]">
                    {formatDuration(state.stats.playTimeSec)}
                  </div>
                </div>
                <div className="retro-inset p-2 text-center">
                  <div className="font-pixel text-[7px] text-[#506070]">MINING FLEET</div>
                  <div className="text-xl font-bold text-[#2968b8]">
                    {state.rigs.length} Rigs
                  </div>
                </div>
                <div className="retro-inset p-2 text-center">
                  <div className="font-pixel text-[7px] text-[#506070]">TOWN LANDMARKS</div>
                  <div className="text-xl font-bold text-[#1c8a3b]">
                    {state.landmarks?.length ?? 0}/{LANDMARKS.length} Built
                  </div>
                </div>
              </div>

              <div className="retro-inset p-2.5 bg-[#f4f0ff] border-[#7b2cbf] space-y-1">
                <div className="font-pixel text-[7px] text-[#7b2cbf]">
                  ✦ POST-118 ENDGAME GOALS UNLOCKED!
                </div>
                <div className="text-sm text-[#182028] leading-snug">
                  • <strong>World&apos;s Fair Mega-Projects</strong> (3 multi-stage skyline wonders)
                  <br />• <strong>Period 8: Island of Stability</strong> (synthesize 119 Uue – 126 Ubh)
                  <br />• <strong>Municipal Trophy Hall</strong> (10 system-mastery accreditations)
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onReplayFireworks}
                  className="retro-btn retro-btn-gold flex-1 py-2.5 text-[8px]"
                >
                  🎆 FIREWORKS
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="retro-btn retro-btn-green flex-1 py-2.5 text-[8px]"
                >
                  CONTINUE ▸
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
