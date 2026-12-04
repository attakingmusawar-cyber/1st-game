'use client';

class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playPercussiveTransient(
    frequency: number,
    duration: number,
    gainPeak: number,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequency, now);
    filter.Q.setValueAtTime(2.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
  }

  /**
   * Realistic crisp "X" placement: tactile ceramic tap + bright ascending dual-chime
   */
  public playMoveX(enabled: boolean) {
    if (!enabled) return;
    try {
      this.playPercussiveTransient(2400, 0.045, 0.16, 0);
      this.playTone(587.33, 622.25, 0.14, 'triangle', 0.15, 0);
      this.playTone(880.0, 880.0, 0.18, 'sine', 0.09, 0.035);
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }

  /**
   * Realistic warm "O" placement: resonant wood-marimba strike + smooth circular chime
   */
  public playMoveO(enabled: boolean) {
    if (!enabled) return;
    try {
      this.playPercussiveTransient(1100, 0.055, 0.14, 0);
      this.playTone(392.0, 370.0, 0.18, 'sine', 0.18, 0);
      this.playTone(523.25, 523.25, 0.2, 'triangle', 0.08, 0.03);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Celebratory ascending arpeggio fanfare on round win
   */
  public playWin(enabled: boolean) {
    if (!enabled) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const delay = idx * 0.085;
        this.playTone(freq, freq, 0.36, 'triangle', 0.14, delay);
        this.playTone(freq * 1.5, freq * 1.5, 0.28, 'sine', 0.05, delay + 0.02);
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Neutral two-tone cadence on draw
   */
  public playDraw(enabled: boolean) {
    if (!enabled) return;
    try {
      this.playTone(440, 415.3, 0.18, 'triangle', 0.11, 0);
      this.playTone(349.23, 329.63, 0.24, 'sine', 0.1, 0.12);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Crisp UI switch feedback
   */
  public playClick(enabled: boolean) {
    if (!enabled) return;
    try {
      this.playPercussiveTransient(1800, 0.025, 0.08, 0);
      this.playTone(720, 560, 0.045, 'sine', 0.05, 0);
    } catch {
      // Ignore Web Audio errors
    }
  }
}

export const soundEngine = new SoundEngine();
