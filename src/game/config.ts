import Phaser from 'phaser';
import { GameScene } from './GameScene';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GAME_BACKGROUND, ACTIVE_POINTERS } from './gameConfig';

export function createGame(parent: string): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    backgroundColor: GAME_BACKGROUND,
    scene: [GameScene],
    input: { activePointers: ACTIVE_POINTERS },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  };

  return new Phaser.Game(config);
}
