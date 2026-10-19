import Phaser from 'phaser';
import * as C from './gameConfig';

export function isPointerPressed(pointer: Phaser.Input.Pointer): boolean {
  return pointer.wasTouch ? pointer.isDown : pointer.leftButtonDown();
}

export function bindButton(button: Phaser.GameObjects.Rectangle, action: () => void): void {
  let pressedPointerId: number | null = null;
  button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    if (isPointerPressed(pointer)) pressedPointerId = pointer.id;
  });
  button.on('pointerout', () => { pressedPointerId = null; });
  button.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    const clicked = pressedPointerId === pointer.id;
    pressedPointerId = null;
    if (clicked) action();
  });
}

export function pointerInArena(pointer: Phaser.Input.Pointer): boolean {
  const x = pointer.x / C.UI_SCALE;
  const y = pointer.y / C.UI_SCALE;
  return x >= C.ARENA.left && x <= C.ARENA.right && y >= C.ARENA.top && y <= C.ARENA.bottom;
}

export function distanceBetween(a: Phaser.GameObjects.Container, b: Phaser.GameObjects.Container): number {
  return Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
}

export function floatText(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, x: number, y: number, label: string, color: string): void {
  const text = scene.add.text(x, y, label, {
    resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold', color,
    stroke: '#15271e', strokeThickness: 3,
  }).setOrigin(0.5).setDepth(5).addToDisplayList(world);
  scene.tweens.add({ targets: text, y: y - C.FLOAT_TEXT_EFFECT.rise, alpha: 0, duration: C.FLOAT_TEXT_EFFECT.duration, onComplete: () => text.destroy() });
}
