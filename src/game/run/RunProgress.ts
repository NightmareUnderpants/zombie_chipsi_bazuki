import { BEST_SCORE_KEY, CHIP_SCORE, FIRST_LEVEL_XP, LEVEL_XP_GAIN, STARTING_PLAYER_LEVEL } from '../settings/run';
import { readStoredInteger, writeStoredInteger } from './storage';

export type State = 'ready' | 'playing' | 'paused' | 'upgrading' | 'upgrader' | 'crystal' | 'locked' | 'ended';

export class RunProgress {
  state: State = 'ready';
  score = 0;
  kills = 0;
  elapsed = 0;
  level = STARTING_PLAYER_LEVEL;
  experience = 0;
  nextLevelXp = FIRST_LEVEL_XP;
  bestScore = 0;

  constructor(previousBest = 0) {
    this.bestScore = Math.max(previousBest, readStoredInteger(BEST_SCORE_KEY));
  }

  addChip(): void {
    this.score += CHIP_SCORE;
    if (this.score <= this.bestScore) return;
    this.bestScore = Math.max(this.score, readStoredInteger(BEST_SCORE_KEY));
    writeStoredInteger(BEST_SCORE_KEY, this.bestScore);
  }

  addExperience(amount: number): boolean {
    this.experience += amount;
    if (this.experience < this.nextLevelXp) return false;
    this.experience -= this.nextLevelXp;
    return true;
  }

  grantLevel(): void {
    this.nextLevelXp += LEVEL_XP_GAIN;
    this.level += 1;
  }
}
