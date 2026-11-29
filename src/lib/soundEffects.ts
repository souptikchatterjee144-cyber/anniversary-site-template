import click from "@/assets/sfx/click.wav";
import sad from "@/assets/sfx/sad.wav";
import happy from "@/assets/sfx/happy.wav";
import breath from "@/assets/sfx/breath.wav";
import cake from "@/assets/sfx/cake.wav";
import popper from "@/assets/sfx/popper.wav";

// Finite clips captured from the original procedural sound effects.
// No live synthesizer, background track, audio context, or looping source.
class SoundEffectsEngine {
  private isMuted = false;
  private active = new Map<HTMLAudioElement, ReturnType<typeof setTimeout>>();

  constructor() {
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", () => this.stop());
    }
  }

  private release(audio: HTMLAudioElement) {
    const timer = this.active.get(audio);
    if (timer !== undefined) clearTimeout(timer);
    this.active.delete(audio);
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }

  private async play(src: string, maxMs: number) {
    if (this.isMuted || typeof Audio === "undefined") return;
    const audio = new Audio(src);
    audio.loop = false;
    audio.volume = 1;
    audio.preload = "auto";
    const finish = () => {
      if (this.active.has(audio)) this.release(audio);
    };
    audio.addEventListener("ended", finish, { once: true });
    audio.addEventListener("error", finish, { once: true });
    // Bound the lifetime even if the browser fails to dispatch an ended event.
    this.active.set(audio, setTimeout(finish, maxMs));
    try {
      await audio.play();
    } catch {
      finish();
    }
  }

  playClick() { return this.play(click, 800); }
  playSadTone() { return this.play(sad, 3500); }
  playHappyTone() { return this.play(happy, 3500); }
  playCandleBlowSound() { return this.play(breath, 1500); }
  playCakeCelebrationJingle() { return this.play(cake, 4000); }
  playPartyPopperSound() { return this.play(popper, 1000); }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) this.stop();
    return this.isMuted;
  }
  getIsMuted(): boolean { return this.isMuted; }

  speakAnniversary(onEnd?: () => void) { onEnd?.(); }
  stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
  stopAllMusic() { this.stop(); }
  start() {}
  pause() {}
  resume() {}
  stop() {
    for (const audio of this.active.keys()) this.release(audio);
    this.stopSpeech();
  }
  startLovePhraseLoop() {}
  resumeLovePhraseLoop() {}
  playQuestionSadCue() { return this.playSadTone(); }
  playQuestionHappyCue() { return this.playHappyTone(); }
}
export const soundEffects = new SoundEffectsEngine();
export const backgroundMusic = soundEffects;
