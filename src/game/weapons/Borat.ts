import type { Player } from '../player/Player';
import { MAX_HEALTH } from '../settings/player';

const FIRST_INTERVAL = 30;
const SECONDS_PER_LEVEL = 2;
const IMMORTAL_INTERVAL = 8;

export class Borat {
  level = 0;
  private elapsed = 0;
  private immortal = false;

  constructor(private player: Player) {}

  interval(level: number): number {
    return FIRST_INTERVAL - (level - 1) * SECONDS_PER_LEVEL;
  }

  setLevel(level: number, immortal: boolean): void {
    this.level = level;
    this.immortal = immortal;
    if (!level) this.elapsed = 0;
  }

  update(dt: number): void {
    if (!this.level || this.player.health === MAX_HEALTH || this.player.health <= 0) {
      this.elapsed = 0;
      return;
    }
    const interval = this.immortal ? IMMORTAL_INTERVAL : this.interval(this.level);
    this.elapsed += dt;
    if (this.elapsed >= interval) {
      this.elapsed = 0;
      this.player.heal(1);
    }
  }
}
