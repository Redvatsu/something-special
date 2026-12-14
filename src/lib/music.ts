import { SITE_CONTENT } from '../data/content.ts';

const MUSIC_PREF_KEY = 'sbu_music_enabled';

class GentleMusicController {
  private audioEl: HTMLAudioElement | null = null;
  private audioChecked = false;
  private hasRealAudio = false;
  private audioCtx: AudioContext | null = null;
  private synthTimer: number | null = null;
  private isPlaying = false;
  private stepIndex = 0;

  // Soft, tender music-box progression (Fmaj7 - Cmaj7 - Dm9 - Bbmaj7)
  private readonly melodyNotes = [
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
    261.63, 329.63, 392.0, 493.88, 392.0, 329.63,
    293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
    233.08, 293.66, 349.23, 440.0, 349.23, 293.66,
  ];

  getSavedPreference(): boolean {
    try {
      return window.localStorage.getItem(MUSIC_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private savePreference(enabled: boolean): void {
    try {
      window.localStorage.setItem(MUSIC_PREF_KEY, enabled ? 'true' : 'false');
    } catch {
      // ignore
    }
  }

  private async ensureAudioSourceChecked(): Promise<void> {
    if (this.audioChecked) return;
    this.audioChecked = true;
    try {
      const res = await fetch('/api/audio-status');
      if (res.ok) {
        const data = (await res.json()) as { exists?: boolean };
        this.hasRealAudio = Boolean(data.exists);
      }
    } catch {
      this.hasRealAudio = false;
    }

    if (this.hasRealAudio) {
      const audio = new Audio(SITE_CONTENT.music.audioPath);
      audio.loop = true;
      audio.volume = SITE_CONTENT.music.defaultVolume;
      this.audioEl = audio;
    }
  }

  private playMusicBoxNote(freq: number): void {
    if (!this.audioCtx || this.audioCtx.state !== 'running') return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.45);
  }

  private startSynthLoop(): void {
    if (this.synthTimer !== null) return;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;

    if (!this.audioCtx) {
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }

    const tick = () => {
      if (!this.isPlaying) return;
      const freq = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
      this.stepIndex += 1;
      this.playMusicBoxNote(freq);
    };

    tick();
    this.synthTimer = window.setInterval(tick, 680);
  }

  private stopSynthLoop(): void {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  async play(): Promise<boolean> {
    await this.ensureAudioSourceChecked();
    this.isPlaying = true;
    this.savePreference(true);

    if (this.audioEl) {
      try {
        await this.audioEl.play();
        return true;
      } catch {
        this.isPlaying = false;
        return false;
      }
    }

    this.startSynthLoop();
    return true;
  }

  pause(): void {
    this.isPlaying = false;
    this.savePreference(false);
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.stopSynthLoop();
  }

  async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  getPlayingState(): boolean {
    return this.isPlaying;
  }
}

export const musicController = new GentleMusicController();
