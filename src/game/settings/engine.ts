import Phaser from 'phaser';
import { UI_WIDTH, UI_HEIGHT, UI_SCALE } from './screen';

export const CANVAS_WIDTH = UI_WIDTH * UI_SCALE;
export const CANVAS_HEIGHT = UI_HEIGHT * UI_SCALE;
export const GAME_BACKGROUND = '#15271e';
export const ACTIVE_POINTERS = 2;
export const ENGINE_CONFIG = {
  type: Phaser.AUTO,
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  backgroundColor: GAME_BACKGROUND,
  input: { activePointers: ACTIVE_POINTERS },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
} satisfies Phaser.Types.Core.GameConfig;
