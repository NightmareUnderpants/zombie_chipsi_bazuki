import Phaser from 'phaser';
import {
  BLUE_ZOMBIE_HEALTH_MULTIPLIER,
  CHAIR_HEALTH,
  CHAIR_LIFETIME,
  CHAIR_RADIUS,
  MEGA_HEALTH,
  MEGA_RADIUS,
  MEGA_SPEED,
  HEALER_HEALTH,
  HEALER_HEAL_INTERVAL,
  HEALER_SPEED,
  VAMPIRE_HEALTH,
  VAMPIRE_SPEED,
  VAMPIRE_SPEED_GAIN,
  VIP_HEALTH,
  VIP_DIAGONAL_COOLDOWN,
  VIP_POWER_FACTOR,
  VIP_RADIUS,
  VIP_SPEED,
  ZOMBIE_HEALTH,
  ZOMBIE_RADIUS,
  ZOMBIE_SPEED,
  ZOMBIE_SPEED_GAIN,
} from '../settings/enemies';
import { createEnemyBody } from './createEnemyBody';

export type Ace = { card: Phaser.GameObjects.Container; shield: Phaser.GameObjects.Arc; health: number };
export type EnemyKind = 'normal' | 'vampire' | 'vip' | 'mega' | 'chair' | 'healer';

export class Enemy {
  readonly body: Phaser.GameObjects.Container;
  readonly radius: number;
  readonly speed: number;
  health: number;
  readonly maxHealth: number;
  draining = false;
  ace?: Ace;
  healthBar?: Phaser.GameObjects.Graphics;
  healGlow?: Phaser.GameObjects.Arc;
  attackIn = 0;
  diagonalIn = VIP_DIAGONAL_COOLDOWN;
  life?: number;
  readonly power: number;
  healIn = HEALER_HEAL_INTERVAL;
  attack?: { marker: Phaser.GameObjects.Arc | Phaser.GameObjects.Rectangle; remaining: number; angle?: number };

  constructor(private readonly scene: Phaser.Scene, world: Phaser.GameObjects.Layer,
    x: number, y: number, public readonly kind: EnemyKind, difficulty: number, vipNumber = 1, blue = false) {
    const vampire = kind === 'vampire';
    const vip = kind === 'vip';
    const mega = kind === 'mega';
    const chair = kind === 'chair';
    const healer = kind === 'healer';
    const power = vip ? VIP_POWER_FACTOR ** Math.max(0, vipNumber - 1) : 1;
    const body = createEnemyBody(scene, world, x, y, kind, vipNumber, power, blue);
    const normalHealth = blue ? ZOMBIE_HEALTH * BLUE_ZOMBIE_HEALTH_MULTIPLIER : ZOMBIE_HEALTH;
    const health = healer ? HEALER_HEALTH : chair ? CHAIR_HEALTH : mega ? MEGA_HEALTH : vip ? VIP_HEALTH * power : vampire ? VAMPIRE_HEALTH : normalHealth;

    this.body = body; this.health = health; this.maxHealth = health; this.power = power;
    this.radius = chair ? CHAIR_RADIUS : mega ? MEGA_RADIUS : vip ? VIP_RADIUS : ZOMBIE_RADIUS;
    this.life = chair ? CHAIR_LIFETIME : undefined;
    this.speed = healer ? HEALER_SPEED : chair ? 0 : mega ? MEGA_SPEED : vip ? VIP_SPEED
      : vampire ? VAMPIRE_SPEED + difficulty * VAMPIRE_SPEED_GAIN : ZOMBIE_SPEED + difficulty * ZOMBIE_SPEED_GAIN;
    if (vip || mega) { this.healthBar = scene.add.graphics(); body.add(this.healthBar); this.updateHealthBar(); }
  }

  updateHealthBar(): void {
    const width = this.kind === 'mega' ? 100 : 84;
    const y = this.kind === 'mega' ? -86 : -48;
    this.healthBar?.clear().fillStyle(0x3b2323).fillRoundedRect(-width / 2, y, width, 8, 2)
      .fillStyle(0xff715c).fillRoundedRect(-width / 2, y, width * Math.max(0, this.health / this.maxHealth), 8, 2);
  }

  destroy(): void {
    if (this.healGlow) this.scene.tweens.killTweensOf(this.healGlow);
    this.ace?.card.destroy(); this.ace?.shield.destroy(); this.attack?.marker.destroy();
    this.scene.tweens.killTweensOf(this.body); this.body.destroy();
  }
}
