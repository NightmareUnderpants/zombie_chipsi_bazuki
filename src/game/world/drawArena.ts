import type Phaser from 'phaser';
import { UI_FONT_FAMILY, UI_SCALE } from '../settings/screen';
import { MAP_GRID, MAP_LANDMARKS, MAP_RIVER, WORLD } from '../settings/world';

export function drawArena(scene: Phaser.Scene, world: Phaser.GameObjects.Layer): void {
  const width = WORLD.right - WORLD.left;
  const height = WORLD.bottom - WORLD.top;
  // Небольшие повторяющиеся фрагменты вместо текстуры размером со весь мир.
  const tile = (key: string, x: number, y: number, w: number, h: number) => {
    const step = 512;
    for (let i = 0; i < w; i += step) {
      for (let j = 0; j < h; j += step) {
        scene.add.image(x + i, y + j, key).setOrigin(0).setScale(4)
          .setCrop(0, 0, Math.min(step, w - i) / 4, Math.min(step, h - j) / 4)
          .setDepth(-3).addToDisplayList(world);
      }
    }
  };
  tile('park', WORLD.left, WORLD.top, width, height);
  tile('river', MAP_RIVER.x, WORLD.top, MAP_RIVER.width, height);
  for (const x of [768, 1712, 2560]) tile('paving', x, WORLD.top, 128, height);
  for (const y of [688, 1920, 2800, 3584]) tile('paving', WORLD.left, y, width, 128);
  const g = scene.add.graphics().setDepth(-2).addToDisplayList(world);
  g.lineStyle(4, MAP_GRID.border).strokeRect(WORLD.left, WORLD.top, width, height);
  for (const { x, y, label } of MAP_LANDMARKS) {
    g.fillStyle(0x4a4133).fillRoundedRect(x, y, 210, 70, 8);
    scene.add.text(x + 105, y + 35, label, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '14px',
      color: '#bdb696' }).setOrigin(0.5).setDepth(0.1).addToDisplayList(world);
  }
}
