import { impact, playCue } from '../combatEffects';
import type Phaser from 'phaser';
import type { EnemySystem } from '../enemies/EnemySystem';
import type { Player } from '../player/Player';
import {
  SLAP_ARCANA_COLOR, SLAP_ARCANA_RANGE_MULTIPLIER, SLAP_COLOR, SLAP_COOLDOWN, SLAP_DAMAGE, SLAP_DAMAGE_GAIN,
  SLAP_OFFSET_X, SLAP_OFFSET_Y, SLAP_RADIUS_X, SLAP_RADIUS_Y, SLAP_SWING_SECONDS,
} from '../settings/weapons';

type Side = -1 | 1;
type Swing = { x: number; y: number; side: Side; elapsed: number };

export class Slap {
  level = 0;
  private readonly effect: Phaser.GameObjects.Graphics;
  private color = SLAP_COLOR;
  private radiusX = SLAP_RADIUS_X;
  private radiusY = SLAP_RADIUS_Y;
  private cooldown = 0;
  private swing?: Swing;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly enemies: EnemySystem) {
    this.effect = scene.add.graphics().setDepth(4).addToDisplayList(world);
  }

  damageAt(level: number): number {
    return SLAP_DAMAGE + Math.max(0, level - 1) * SLAP_DAMAGE_GAIN;
  }

  setLevel(level: number, immortal: boolean): void {
    this.level = level;
    this.color = immortal ? SLAP_ARCANA_COLOR : SLAP_COLOR;
    const range = immortal ? SLAP_ARCANA_RANGE_MULTIPLIER : 1;
    this.radiusX = SLAP_RADIUS_X * range;
    this.radiusY = SLAP_RADIUS_Y * range;
    if (level === 0) {
      this.cooldown = 0;
      this.swing = undefined;
      this.effect.clear();
    }
  }

  update(seconds: number, fireStep = seconds): void {
    if (this.level === 0) return;
    this.cooldown = Math.max(0, this.cooldown - fireStep);
    if (this.swing) {
      this.swing.elapsed += seconds;
      if (this.swing.elapsed < SLAP_SWING_SECONDS) {
        this.drawSwing(this.swing);
      } else if (this.swing.side === -1) {
        this.startSwing(1);
      } else {
        this.swing = undefined;
        this.effect.clear();
      }
      return;
    }
    if (this.cooldown > 0) return;
    const { x, y } = this.player;
    const centerY = y - SLAP_OFFSET_Y;
    const hasTarget = this.enemies.zombies.some(({ body }) =>
      this.contains(body, x - SLAP_OFFSET_X, centerY)
      || this.contains(body, x + SLAP_OFFSET_X, centerY));
    if (!hasTarget) return;
    this.cooldown = SLAP_COOLDOWN;
    this.startSwing(-1);
  }

  private startSwing(side: Side): void {
    const x = this.player.x + side * SLAP_OFFSET_X;
    const y = this.player.y - SLAP_OFFSET_Y;
    impact(this.scene, this.world, 'slap', x, y, this.radiusX * 2, side === -1);
    playCue(this.scene, 'slap');
    this.swing = { x, y, side, elapsed: 0 };
    this.drawSwing(this.swing);
    const damage = this.damageAt(this.level);
    for (let i = this.enemies.zombies.length - 1; i >= 0; i -= 1) {
      const { body } = this.enemies.zombies[i];
      if (this.contains(body, x, y)) this.enemies.damageZombie(i, damage);
    }
  }

  private contains(body: { x: number; y: number }, centerX: number, centerY: number): boolean {
    return ((body.x - centerX) / this.radiusX) ** 2 + ((body.y - centerY) / this.radiusY) ** 2 <= 1;
  }

  private drawSwing({ x, y, side, elapsed }: Swing): void {
    const progress = elapsed / SLAP_SWING_SECONDS;
    const alpha = 1 - progress;
    const g = this.effect.clear();
    g.fillStyle(this.color, alpha * 0.23).fillEllipse(x, y, this.radiusX * 2, this.radiusY * 2);
    g.lineStyle(2, this.color, alpha * 0.48).strokeEllipse(x, y, this.radiusX * 2, this.radiusY * 2);
    const angle = -Math.PI / 2 + side * progress * Math.PI;
    g.lineStyle(5, this.color, alpha).beginPath();
    for (let point = 0; point <= 8; point += 1) {
      const arc = angle + (point - 4) * 0.14;
      const px = x + Math.cos(arc) * this.radiusX;
      const py = y + Math.sin(arc) * this.radiusY;
      if (point === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
  }
}
