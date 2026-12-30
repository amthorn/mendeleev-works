// Procedural 16-bit Web Audio API synthesizer (no external sound files required)

class RetroSynth {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playTap() {
    this.tone(420, 0.06, 'square', 0.05, 0, 580);
  }

  public playHarvest() {
    this.tone(330, 0.07, 'triangle', 0.08, 0, 440);
    this.tone(523.25, 0.08, 'square', 0.04, 0.045);
  }

  public playDiscovery() {
    // Celebratory 16-bit SNES arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.14, 'square', 0.055, idx * 0.075);
      this.tone(n * 0.5, 0.14, 'triangle', 0.06, idx * 0.075);
    });
  }

  public playCash() {
    // Classic 2-tone coin/register chime
    this.tone(987.77, 0.07, 'square', 0.055, 0);
    this.tone(1318.51, 0.18, 'square', 0.055, 0.065);
  }

  public playUpgrade() {
    // Industrial clunk + upward power-on sweep
    this.tone(150, 0.09, 'sawtooth', 0.07, 0, 95);
    this.tone(310, 0.12, 'square', 0.05, 0.08, 620);
    this.tone(620, 0.14, 'triangle', 0.06, 0.17, 780);
  }

  public playContract() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      this.tone(n, 0.13, 'triangle', 0.08, i * 0.06);
      this.tone(n, 0.11, 'square', 0.035, i * 0.06);
    });
  }

  public playVent() {
    this.tone(260, 0.16, 'sawtooth', 0.04, 0, 110);
  }

  public playCraft() {
    // Crisp forge anvil strike + harmonic ring
    this.tone(220, 0.07, 'triangle', 0.08, 0, 140);
    this.tone(659.25, 0.11, 'square', 0.045, 0.05);
    this.tone(987.77, 0.16, 'triangle', 0.06, 0.11);
  }

  public playLandmark() {
    // Grand civic dedication chord arpeggio
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.tone(n, 0.22, 'triangle', 0.08, i * 0.075);
      this.tone(n * 0.5, 0.2, 'square', 0.035, i * 0.075);
    });
  }

  public playCompletionFanfare() {
    // Triumphant 16-bit SNES Periodic Table mastery fanfare + firework crackles
    const melody = [
      { f: 523.25, t: 0.0, d: 0.14 },
      { f: 659.25, t: 0.13, d: 0.14 },
      { f: 783.99, t: 0.26, d: 0.14 },
      { f: 1046.5, t: 0.4, d: 0.28 },
      { f: 880.0, t: 0.68, d: 0.14 },
      { f: 987.77, t: 0.82, d: 0.14 },
      { f: 1046.5, t: 0.98, d: 0.48 },
    ];
    for (const note of melody) {
      this.tone(note.f, note.d, 'square', 0.055, note.t);
      this.tone(note.f * 0.5, note.d + 0.04, 'triangle', 0.07, note.t);
    }
    // Gentle firework rocket pops over the next ~3 seconds
    for (const popT of [0.55, 1.25, 1.85, 2.45, 3.05]) {
      this.tone(180, 0.12, 'sawtooth', 0.04, popT, 620);
      this.tone(1240, 0.16, 'triangle', 0.045, popT + 0.12, 320);
    }
  }

  public playError() {
    this.tone(160, 0.12, 'sawtooth', 0.05, 0, 120);
  }
}

export const retroAudio = new RetroSynth();
