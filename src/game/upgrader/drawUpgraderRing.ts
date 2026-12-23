import Phaser from 'phaser';
import {
  UPGRADER_RING_COLORS,
  UPGRADER_RING_OUTER_OFFSET,
  UPGRADER_RING_SEGMENTS,
  UPGRADER_RING_WIDTH,
  UPGRADER_WHEEL_RADIUS,
  UPGRADER_WHEEL_X,
  UPGRADER_WHEEL_Y,
} from '../settings/upgrader';

export function drawUpgraderRing(ring: Phaser.GameObjects.Graphics, chance: number): void {
  ring.clear().lineStyle(UPGRADER_RING_WIDTH, 0x453359).strokeCircle(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, UPGRADER_WHEEL_RADIUS);
  ring.lineStyle(1, 0x9784c5).strokeCircle(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, UPGRADER_WHEEL_RADIUS + UPGRADER_RING_OUTER_OFFSET);
  const start = Math.PI / 2 - Math.PI * chance;
  const green = new Phaser.Display.Color(UPGRADER_RING_COLORS.start.r, UPGRADER_RING_COLORS.start.g, UPGRADER_RING_COLORS.start.b);
  const orange = new Phaser.Display.Color(UPGRADER_RING_COLORS.middle.r, UPGRADER_RING_COLORS.middle.g, UPGRADER_RING_COLORS.middle.b);
  const segments = UPGRADER_RING_SEGMENTS;
  for (let i = 0; i < segments && chance > 0; i += 1) {
    const warmth = 1 - Math.abs(2 * i / (segments - 1) - 1);
    const color = Phaser.Display.Color.Interpolate.ColorWithColor(green, orange, 100, warmth * 100);
    ring.lineStyle(UPGRADER_RING_WIDTH, Phaser.Display.Color.GetColor(color.r, color.g, color.b));
    ring.beginPath().arc(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, UPGRADER_WHEEL_RADIUS,
      start + Math.PI * 2 * chance * i / segments, start + Math.PI * 2 * chance * (i + 1) / segments).strokePath();
  }
}
