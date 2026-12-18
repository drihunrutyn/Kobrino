export type SoundMode = 'spindle' | 'hearth' | 'blizzard' | 'cradle';

class IzbaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopNodes: Array<() => void> = [];
  private activeMode: SoundMode | null = null;
  private chimeTimer: number | null = null;

  public isPlaying(): boolean {
    return this.activeMode !== null;
  }

  public getMode(): SoundMode | null {
    return this.activeMode;
  }

  public stop(): void {
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    for (const fn of this.stopNodes) {
      try {
        fn();
      } catch {
        // ignore cleanup error
      }
    }
    this.stopNodes = [];
    this.activeMode = null;
  }

  public start(mode: SoundMode): boolean {
    this.stop();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      const ctx = this.ctx;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + 0.8);
      master.connect(ctx.destination);
      this.masterGain = master;
      this.activeMode = mode;

      // Filtered pink-like noise buffer for hearth / blizzard / linen rustle
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        output[i] = (b0 + b1 + b2) * 0.28;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      const noiseGain = ctx.createGain();

      if (mode === 'hearth') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        noiseGain.gain.value = 0.42;
      } else if (mode === 'blizzard') {
        filter.type = 'bandpass';
        filter.frequency.value = 460;
        filter.Q.value = 2.6;
        noiseGain.gain.value = 0.34;
      } else if (mode === 'spindle') {
        filter.type = 'bandpass';
        filter.frequency.value = 260;
        filter.Q.value = 1.8;
        noiseGain.gain.value = 0.25;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 240;
        noiseGain.gain.value = 0.2;
      }

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(master);
      noise.start();
      this.stopNodes.push(() => noise.stop());

      // Warm wooden drone / spindle hum
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = mode === 'spindle' ? 110 : mode === 'blizzard' ? 98 : 82.4;
      oscGain.gain.value = mode === 'spindle' ? 0.14 : 0.08;
      osc.connect(oscGain);
      oscGain.connect(master);
      osc.start();
      this.stopNodes.push(() => osc.stop());

      // Subtle rhythmic LFO for spindle rotation or winter gusts
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = mode === 'spindle' ? 1.45 : mode === 'blizzard' ? 0.18 : 0.35;
      lfoGain.gain.value = mode === 'spindle' ? 0.06 : 120;
      lfo.connect(lfoGain);
      if (mode === 'spindle') {
        lfoGain.connect(oscGain.gain);
      } else {
        lfoGain.connect(filter.frequency);
      }
      lfo.start();
      this.stopNodes.push(() => lfo.stop());

      // Gentle pentatonic gusli / ember crackle overtones
      const notes = [293.66, 329.63, 392.0, 440.0, 523.25];
      this.chimeTimer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || this.activeMode !== mode) return;
        const now = this.ctx.currentTime;
        const ping = this.ctx.createOscillator();
        const pingGain = this.ctx.createGain();
        ping.type = mode === 'hearth' ? 'triangle' : 'sine';
        const freq = notes[Math.floor(Math.random() * notes.length)];
        ping.frequency.setValueAtTime(mode === 'hearth' ? freq * 2 : freq, now);
        pingGain.gain.setValueAtTime(0.001, now);
        pingGain.gain.exponentialRampToValueAtTime(mode === 'hearth' ? 0.045 : 0.075, now + 0.06);
        pingGain.gain.exponentialRampToValueAtTime(0.0008, now + (mode === 'hearth' ? 0.35 : 2.2));
        ping.connect(pingGain);
        pingGain.connect(this.masterGain);
        ping.start(now);
        ping.stop(now + 2.4);
      }, mode === 'hearth' ? 1400 : 2600);

      return true;
    } catch {
      this.activeMode = null;
      return false;
    }
  }
}

export const izbaAudio = new IzbaAudioEngine();
