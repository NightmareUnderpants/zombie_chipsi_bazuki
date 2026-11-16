import Phaser from 'phaser';

export function distanceBetween(a: Phaser.GameObjects.Container, b: Phaser.GameObjects.Container): number {
  return Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
}
