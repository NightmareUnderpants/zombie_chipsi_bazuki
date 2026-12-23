import { MAX_LEVEL_XP, BEST_SCORE_KEY, CHIP_SCORE, FIRST_LEVEL_XP, LEVEL_XP_GAIN, STARTING_PLAYER_LEVEL } from '../settings/run';
import { readStoredInteger, writeStoredInteger } from './storage';

export const BONUS_ACTIONS = 3;
export type State = 'arcanaStart' | 'ready' | 'playing' | 'paused' | 'upgrading' | 'upgrader' | 'crystal' | 'locked' | 'dying' | 'ended';

export class RunProgress {
  state: State = 'ready';
  refreshAvailable = true;
  skipAvailable = true;
  bonusActions = 0;
  bonusClaimed = false;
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

  addChip(points = CHIP_SCORE): void {
    this.score += points;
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
    this.bonusActions = 0;
    this.bonusClaimed = false;
    this.nextLevelXp = Math.min(MAX_LEVEL_XP, this.nextLevelXp + LEVEL_XP_GAIN);
    this.level += 1;
  }
}
