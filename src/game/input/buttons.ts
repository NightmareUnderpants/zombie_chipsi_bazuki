import { playCue } from '../combatEffects';
import type Phaser from 'phaser';
import { ARENA, UI_SCALE } from '../settings/screen';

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
    if (clicked) { playCue(button.scene, 'click'); action(); }
  });
}

export function pointerInArena(pointer: Phaser.Input.Pointer): boolean {
  const x = pointer.x / UI_SCALE;
  const y = pointer.y / UI_SCALE;
  return x >= ARENA.left && x <= ARENA.right && y >= ARENA.top && y <= ARENA.bottom;
}
