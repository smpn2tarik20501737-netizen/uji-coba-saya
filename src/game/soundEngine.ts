// Procedural Web Audio API synthesizer — zero external audio file dependencies.
// Provides 5 level-themed futuristic music loops, dynamic BOOST tempo shift,
// robot engine hover hum, and crisp game sound effects.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private currentLevel = 1;
  private isBoosted = false;
  private stepIndex = 0;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.soundEnabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setSettings(soundEnabled: boolean, musicEnabled: boolean): void {
    this.soundEnabled = soundEnabled;
    this.musicEnabled = musicEnabled;
    if (!soundEnabled || !musicEnabled) {
      this.stopMusic();
    }
    if (!soundEnabled) {
      this.stopEngineHum();
    }
  }

  public setBoostMode(active: boolean): void {
    if (this.isBoosted === active) return;
    this.isBoosted = active;
    if (this.musicTimer !== null) {
      this.startMusic(this.currentLevel);
    }
    if (this.engineOsc && this.ctx) {
      this.engineOsc.frequency.setTargetAtTime(active ? 148 : 88, this.ctx.currentTime, 0.12);
    }
  }

  public startEngineHum(): void {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || this.engineOsc) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.value = 88;
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      gain.gain.value = 0.028;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.engineOsc = osc;
      this.engineGain = gain;
    } catch {
      // ignore audio init errors
    }
  }

  public stopEngineHum(): void {
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch {
        // ignore
      }
      this.engineOsc = null;
    }
    if (this.engineGain) {
      try {
        this.engineGain.disconnect();
      } catch {
        // ignore
      }
      this.engineGain = null;
    }
  }

  public startMusic(levelId: number): void {
    this.stopMusic();
    this.currentLevel = levelId;
    if (!this.soundEnabled || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 5 distinct melodic bass/arp scales for the 5 levels
    const patterns: Record<number, { bpm: number; bass: number[]; lead: number[] }> = {
      1: {
        bpm: 124,
        bass: [110, 110, 146.8, 130.8, 110, 110, 164.8, 146.8],
        lead: [440, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25],
      },
      2: {
        bpm: 128,
        bass: [98, 110, 130.8, 146.8, 98, 130.8, 146.8, 164.8],
        lead: [392, 493.88, 587.33, 523.25, 440, 523.25, 659.25, 587.33],
      },
      3: {
        bpm: 132,
        bass: [130.8, 130.8, 164.8, 196, 146.8, 146.8, 174.6, 196],
        lead: [523.25, 659.25, 783.99, 987.77, 880, 783.99, 659.25, 587.33],
      },
      4: {
        bpm: 138,
        bass: [82.4, 82.4, 98, 110, 82.4, 123.5, 110, 98],
        lead: [329.6, 392, 493.88, 659.25, 587.33, 493.88, 440, 392],
      },
      5: {
        bpm: 146,
        bass: [123.5, 146.8, 164.8, 196, 146.8, 185, 196, 246.9],
        lead: [493.88, 587.33, 739.99, 987.77, 880, 739.99, 659.25, 739.99],
      },
    };

    const pat = patterns[levelId] || patterns[1];
    const effectiveBpm = this.isBoosted ? pat.bpm * 1.28 : pat.bpm;
    const stepMs = (60 / effectiveBpm / 2) * 1000;

    this.musicTimer = window.setInterval(() => {
      if (!this.soundEnabled || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const now = this.ctx.currentTime;
      const idx = this.stepIndex % pat.bass.length;

      // Synth bass pulse
      const bOsc = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bOsc.type = this.isBoosted ? 'sawtooth' : 'triangle';
      bOsc.frequency.setValueAtTime(pat.bass[idx], now);
      bGain.gain.setValueAtTime(0.055, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + stepMs / 1000 * 0.9);
      bOsc.connect(bGain);
      bGain.connect(this.ctx.destination);
      bOsc.start(now);
      bOsc.stop(now + stepMs / 1000);

      // Lead arpeggio on alternating steps (or every step when boosted)
      if (this.isBoosted || this.stepIndex % 2 === 0) {
        const lOsc = this.ctx.createOscillator();
        const lGain = this.ctx.createGain();
        lOsc.type = 'square';
        const lFreq = pat.lead[(this.stepIndex + (this.isBoosted ? 2 : 0)) % pat.lead.length];
        lOsc.frequency.setValueAtTime(lFreq, now);
        lGain.gain.setValueAtTime(0.022, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        lOsc.connect(lGain);
        lGain.connect(this.ctx.destination);
        lOsc.start(now);
        lOsc.stop(now + 0.13);
      }

      this.stepIndex++;
    }, stepMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCoin(): void {
    this.playTone(987.77, 1318.5, 0.1, 'sine', 0.11);
    this.playTone(1318.5, 1568, 0.12, 'triangle', 0.08, 0.05);
  }

  public playCrystal(): void {
    this.playTone(659.25, 1318.5, 0.15, 'triangle', 0.12);
    this.playTone(987.77, 1975.5, 0.18, 'sine', 0.1, 0.06);
  }

  public playStar(): void {
    this.playTone(587.33, 880, 0.1, 'triangle', 0.11, 0);
    this.playTone(880, 1174.6, 0.12, 'triangle', 0.11, 0.07);
    this.playTone(1174.6, 1760, 0.16, 'sine', 0.12, 0.14);
  }

  public playLaneShift(): void {
    this.playTone(280, 420, 0.07, 'sine', 0.06);
  }

  public playJump(): void {
    this.playTone(220, 620, 0.18, 'triangle', 0.11);
  }

  public playSlide(): void {
    this.playTone(360, 140, 0.16, 'sawtooth', 0.06);
  }

  public playBoost(): void {
    this.playTone(160, 880, 0.38, 'sawtooth', 0.12);
    this.playTone(320, 1240, 0.42, 'triangle', 0.1, 0.06);
  }

  public playDodge(): void {
    this.playTone(740, 1110, 0.1, 'sine', 0.08);
  }

  public playCrash(): void {
    this.playTone(180, 45, 0.28, 'sawtooth', 0.18);
    this.playTone(110, 38, 0.32, 'square', 0.12, 0.04);
  }

  public playPortal(): void {
    this.playTone(330, 990, 0.35, 'sine', 0.12);
    this.playTone(495, 1485, 0.4, 'triangle', 0.09, 0.08);
  }

  public playQuizCorrect(): void {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.13, 0.1);
    this.playTone(783.99, 783.99, 0.14, 'triangle', 0.14, 0.2);
    this.playTone(1046.5, 1046.5, 0.28, 'sine', 0.15, 0.3);
  }

  public playQuizWrong(): void {
    this.playTone(311, 277, 0.18, 'sawtooth', 0.1, 0);
    this.playTone(277, 196, 0.3, 'sawtooth', 0.1, 0.16);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, i === notes.length - 1 ? 0.45 : 0.13, 'triangle', 0.14, times[i]);
    });
  }

  public playDefeat(): void {
    // Funny comic descending slide
    this.playTone(392, 349, 0.22, 'sawtooth', 0.1, 0);
    this.playTone(349, 311, 0.22, 'sawtooth', 0.1, 0.22);
    this.playTone(311, 246, 0.22, 'sawtooth', 0.1, 0.44);
    this.playTone(233, 145, 0.55, 'sawtooth', 0.11, 0.66);
  }
}

export const soundEngine = new SoundEngine();
