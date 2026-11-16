import type Phaser from 'phaser';
import { COLORS, GAME_TITLE, UI_FONT_FAMILY, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { MAP_GRID, MAP_LANDMARKS, MAP_RIVER, WORLD } from '../settings/world';

export function drawArena(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, ui: Phaser.GameObjects.Layer): void {
  scene.add.text(UI_WIDTH / 2, 16, GAME_TITLE, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '24px', fontStyle: 'bold', color: COLORS.cream,
  }).setOrigin(0.5, 0).addToDisplayList(ui);
  const g = scene.add.graphics().addToDisplayList(world);
  const width = WORLD.right - WORLD.left;
  const height = WORLD.bottom - WORLD.top;
  g.fillStyle(MAP_GRID.background).fillRect(WORLD.left, WORLD.top, width, height);
  g.lineStyle(1, MAP_GRID.color);
  for (let x = WORLD.left + MAP_GRID.offset; x < WORLD.right; x += MAP_GRID.step) g.lineBetween(x, WORLD.top, x, WORLD.bottom);
  for (let y = WORLD.top + MAP_GRID.offset; y < WORLD.bottom; y += MAP_GRID.step) g.lineBetween(WORLD.left, y, WORLD.right, y);
  g.lineStyle(4, MAP_GRID.border).strokeRect(WORLD.left, WORLD.top, width, height);
  // Декорации обозначают место действия, но не мешают перемещению.
  g.fillStyle(MAP_RIVER.color).fillRect(MAP_RIVER.x, WORLD.top, MAP_RIVER.width, height);
  for (const { x, y, label } of MAP_LANDMARKS) {
    g.fillStyle(0x4a4133).fillRoundedRect(x, y, 210, 70, 8);
    scene.add.text(x + 105, y + 35, label, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '14px',
      color: '#bdb696' }).setOrigin(0.5).setDepth(0.1).addToDisplayList(world);
  }
}
