import type Phaser from 'phaser';
import { FLOAT_TEXT_EFFECT } from '../settings/effects';
import { UI_FONT_FAMILY, UI_SCALE } from '../settings/screen';

export function floatText(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, x: number, y: number, label: string, color: string): void {
  const text = scene.add.text(x, y, label, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '14px', fontStyle: 'bold', color,
    stroke: '#15271e', strokeThickness: 3,
  }).setOrigin(0.5).setDepth(5).addToDisplayList(world);
  scene.tweens.add({ targets: text, y: y - FLOAT_TEXT_EFFECT.rise, alpha: 0, duration: FLOAT_TEXT_EFFECT.duration, onComplete: () => text.destroy() });
}
