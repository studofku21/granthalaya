// Zero-dependency ambient soundscape generator inspired by Himalayan singing bowls & tanpura drones

class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isPlaying = false;

  public start(volume = 0.25): void {
    if (this.isPlaying) {
      this.setVolume(volume);
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, Math.min(0.45, volume * 0.28)),
      this.ctx.currentTime + 1.4
    );
    this.masterGain.connect(this.ctx.destination);

    // Warm Sa-Pa-Sa harmonic drone (C3, G3, C4) with subtle detune
    const frequencies = [130.81, 196.0, 261.63, 131.3];
    this.oscillators = frequencies.map((freq, index) => {
      const osc = this.ctx!.createOscillator();
      const voiceGain = this.ctx!.createGain();
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
      voiceGain.gain.setValueAtTime(index === 0 ? 0.45 : 0.18, this.ctx!.currentTime);
      osc.connect(voiceGain);
      voiceGain.connect(this.masterGain!);
      osc.start();
      return osc;
    });

    this.isPlaying = true;
  }

  public setVolume(volume: number): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    this.masterGain.gain.setTargetAtTime(
      Math.max(0.001, Math.min(0.45, volume * 0.28)),
      this.ctx.currentTime,
      0.25
    );
  }

  public stop(): void {
    if (!this.isPlaying) return;
    try {
      this.oscillators.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
      this.oscillators = [];
      if (this.ctx) {
        void this.ctx.close();
      }
    } finally {
      this.ctx = null;
      this.masterGain = null;
      this.isPlaying = false;
    }
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }
}

export const ambientAudio = new AmbientSoundscape();
