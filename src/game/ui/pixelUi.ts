import type Phaser from 'phaser';
import { UI_HEIGHT, UI_WIDTH } from '../settings/screen';

export const INK = 0x101225;
export const GOLD = 0xffc653;
export const MINT = 0x54f3c7;
export const ARCANA = 0xc28aff;

export function backdrop(scene: Phaser.Scene, opacity: number) {
  return scene.add.image(UI_WIDTH / 2, UI_HEIGHT / 2, 'skyline')
    .setDisplaySize(UI_WIDTH, UI_HEIGHT).setAlpha(opacity);
}

// Ступенчатые углы и нижняя кромка в стиле пиксельных спрайтов.
export function plate(scene: Phaser.Scene, x: number, y: number, w: number, h: number,
  fill: number, edge: number) {
  const g = scene.add.graphics().setPosition(x, y);
  const layer = (inset: number, offset: number, color: number) => {
    const left = -w / 2 + inset, top = -h / 2 + inset + offset;
    const width = w - inset * 2, height = h - inset * 2;
    g.fillStyle(color).fillRect(left + 6, top, width - 12, height)
      .fillRect(left, top + 6, width, height - 12)
      .fillRect(left + 3, top + 3, width - 6, height - 6);
  };
  layer(0, 5, 0x090917);
  layer(0, 0, edge);
  layer(3, 0, fill);
  return g;
}

export function pixelButton(scene: Phaser.Scene, x: number, y: number, width: number, height: number,
  fill: number, edge: number) {
  const frame = plate(scene, x, y, width, height, fill, edge);
  frame.fillStyle(0xffffff, 0.22).fillRect(8 - width / 2, 4 - height / 2, width - 16, 3)
    .fillStyle(INK, 0.23).fillRect(8 - width / 2, height / 2 - 8, width - 16, 5);
  const hit = scene.add.rectangle(x, y, width, height, 0xffffff, 0).setInteractive({ useHandCursor: true });
  hit.on('pointerover', () => hit.setFillStyle(0xffffff, 0.13));
  hit.on('pointerdown', () => hit.setFillStyle(INK, 0.2));
  hit.on('pointerout', () => hit.setFillStyle(0xffffff, 0));
  hit.on('pointerup', () => hit.setFillStyle(0xffffff, 0));
  return { frame, hit };
}
