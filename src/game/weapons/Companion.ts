const BASE_BONUS = 10;
const BONUS_PER_LEVEL = 5;
const IMMORTAL_BONUS = 80;

export class Companion {
  level = 0;
  private immortal = false;

  bonus(level: number): number {
    return level ? BASE_BONUS + (level - 1) * BONUS_PER_LEVEL : 0;
  }

  get fireRate(): number {
    return 1 + (this.immortal ? IMMORTAL_BONUS : this.bonus(this.level)) / 100;
  }

  setLevel(level: number, immortal: boolean): void {
    this.level = level;
    this.immortal = immortal;
  }
}
