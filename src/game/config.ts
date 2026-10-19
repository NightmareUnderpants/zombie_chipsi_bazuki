import Phaser from 'phaser';
import { GameScene } from './GameScene';
import { ENGINE_CONFIG } from './gameConfig';

export function createGame(parent: string): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    ...ENGINE_CONFIG,
    parent,
    scene: [GameScene],
    input: { ...ENGINE_CONFIG.input },
    scale: { ...ENGINE_CONFIG.scale },
  };

  return new Phaser.Game(config);
}
