import type Phaser from 'phaser';

const tracks = ['music', 'bitQuest', 'dungeonBoss', 'storm', 'dungeonLevel'];

export class Music {
  private audio = new Audio();
  private paused = true;

  constructor(private scene: Phaser.Scene) {
    this.audio.loop = true;
    this.audio.volume = 0.24;
    this.audio.muted = scene.sound.mute;
    const mute = (_manager: unknown, value: boolean) => { this.audio.muted = value; };
    const visibility = () => document.hidden ? this.audio.pause() : this.tryPlay();
    scene.sound.on('mute', mute);
    document.addEventListener('visibilitychange', visibility);
    // Browsers may block the first menu autoplay until a gesture.
    document.addEventListener('pointerdown', this.tryPlay);
    document.addEventListener('keydown', this.tryPlay);
    scene.events.once('shutdown', () => {
      this.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
      scene.sound.off('mute', mute);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('pointerdown', this.tryPlay);
      document.removeEventListener('keydown', this.tryPlay);
    });
  }

  private tryPlay = () => {
    if (!this.paused && !document.hidden && this.audio.paused) {
      void this.audio.play().catch(() => { /* Keep gameplay available if playback is blocked. */ });
    }
  };

  play(menu: boolean): void {
    const choices = tracks.filter(key => key !== this.scene.registry.get('lastTrack'));
    const key = menu ? 'menu' : choices[Math.floor(Math.random() * choices.length)];
    if (!menu) this.scene.registry.set('lastTrack', key);
    this.audio.src = import.meta.env.BASE_URL + 'audio/' + key + '.mp3';
    this.resume();
  }

  pause(): void { this.paused = true; this.audio.pause(); }
  resume(): void { this.paused = false; this.tryPlay(); }
}
