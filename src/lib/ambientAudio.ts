/**
 * Procedural Web Audio ambient music engine.
 * Strictly off until the user taps the sound control.
 * Supports solemn, slow warm harmonics for Memorial greetings.
 */

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private timer: number | null = null;
  private playing = false;
  private step = 0;

  isPlaying(): boolean {
    return this.playing;
  }

  start(notes: number[], tempoMs: number, isSolemn = false): void {
    if (this.playing) this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.gain = this.ctx.createGain();
    this.gain.gain.value = isSolemn ? 0.035 : 0.05;
    this.gain.connect(this.ctx.destination);
    this.playing = true;
    this.step = 0;

    const playNote = () => {
      if (!this.ctx || !this.gain || !this.playing) return;
      const now = this.ctx.currentTime;
      const freq = notes[this.step % notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = isSolemn ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = isSolemn ? 420 : 980;

      const dur = isSolemn ? tempoMs / 1000 * 1.85 : tempoMs / 1000 * 1.45;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.42, now + (isSolemn ? 0.85 : 0.28));
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.gain);

      osc.start(now);
      osc.stop(now + dur + 0.05);
    };

    playNote();
    this.timer = window.setInterval(playNote, tempoMs);
  }

  stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // Ignore close errors
      }
      this.ctx = null;
    }
    this.gain = null;
  }
}

export const ambientAudio = new AmbientAudioEngine();
