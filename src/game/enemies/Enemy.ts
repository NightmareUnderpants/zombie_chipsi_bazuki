import { STAFF, BOSSES, type Staff } from '../settings/factory';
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
  VAMPIRE_ACCELERATION,
  VAMPIRE_FEED_SPEED_FACTOR,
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
import { WORLD } from '../settings/world';
import { createEnemyBody } from './createEnemyBody';

export type Ace = { card: Phaser.GameObjects.Container; shield: Phaser.GameObjects.Arc; health: number };
export type EnemyKind = 'normal' | 'vampire' | 'vip' | 'mega' | 'chair' | 'healer' | Staff;

export class Enemy {
  readonly body: Phaser.GameObjects.Container;
  readonly radius: number;
  private readonly baseSpeed: number;
  slowed = false;
  get speed(): number { return this.baseSpeed * (this.slowed ? 0.8 : 1); }
  boss = 0;
  age = 0;
  facing = 0;
  shield?: Phaser.GameObjects.Graphics;
  pattern?: { marker: Phaser.GameObjects.Graphics; remaining: number; resolve: () => void };
  attacks = 0;
  dash = 0;
  rest = 0;
  private velocityX = 0;
  private velocityY = 0;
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
    this.boss = vip ? vipNumber : 0;
    const power = vip && vipNumber <= 2 ? VIP_POWER_FACTOR ** Math.max(0, vipNumber - 1) : 1;
    const body = createEnemyBody(scene, world, x, y, kind, vipNumber, power, blue);
    const normalHealth = blue ? ZOMBIE_HEALTH * BLUE_ZOMBIE_HEALTH_MULTIPLIER : ZOMBIE_HEALTH;
    const health = kind in STAFF ? STAFF[kind as Staff].hp : healer ? HEALER_HEALTH : chair ? CHAIR_HEALTH : mega ? MEGA_HEALTH : vip ? (BOSSES[vipNumber - 1]?.hp ?? VIP_HEALTH * power) : vampire ? VAMPIRE_HEALTH : normalHealth;

    this.body = body; this.health = health; this.maxHealth = health; this.power = power;
    this.radius = chair ? CHAIR_RADIUS : mega ? MEGA_RADIUS : vip ? VIP_RADIUS : ZOMBIE_RADIUS;
    this.life = chair ? CHAIR_LIFETIME : undefined;
    this.baseSpeed = healer ? HEALER_SPEED : chair ? 0 : mega ? MEGA_SPEED : vip ? VIP_SPEED
      : vampire ? VAMPIRE_SPEED + difficulty * VAMPIRE_SPEED_GAIN : ZOMBIE_SPEED + difficulty * ZOMBIE_SPEED_GAIN;
    if (kind === 'lid') {
      this.shield = scene.add.graphics().lineStyle(5, 0xd4eaff).beginPath().arc(0, 0, 22, -Math.PI/2, Math.PI/2).strokePath();
      body.add(this.shield);
    }
    if (vip || mega) { this.healthBar = scene.add.graphics(); body.add(this.healthBar); this.updateHealthBar(); }
  }

  moveToward(target: { x: number; y: number }, seconds: number): void {
    const dx = target.x - this.body.x;
    const dy = target.y - this.body.y;
    const distance = Math.hypot(dx, dy);
    const speed = this.speed * (this.draining ? VAMPIRE_FEED_SPEED_FACTOR : 1);
    const targetX = distance > 0 ? dx / distance * speed : 0;
    const targetY = distance > 0 ? dy / distance * speed : 0;
    if (this.kind !== 'vampire') {
      this.body.x += targetX * seconds;
      this.body.y += targetY * seconds;
      return;
    }
    const changeX = targetX - this.velocityX;
    const changeY = targetY - this.velocityY;
    const change = Math.hypot(changeX, changeY);
    const blend = change > 0 ? Math.min(1, VAMPIRE_ACCELERATION * seconds / change) : 0;
    this.velocityX += changeX * blend;
    this.velocityY += changeY * blend;
    const nextX = this.body.x + this.velocityX * seconds;
    const nextY = this.body.y + this.velocityY * seconds;
    this.body.x = Phaser.Math.Clamp(nextX, WORLD.left + this.radius, WORLD.right - this.radius);
    this.body.y = Phaser.Math.Clamp(nextY, WORLD.top + this.radius, WORLD.bottom - this.radius);
    if (this.body.x !== nextX) this.velocityX = 0;
    if (this.body.y !== nextY) this.velocityY = 0;
  }

  updateHealthBar(): void {
    const width = this.kind === 'mega' ? 100 : 84;
    const y = this.kind === 'mega' ? -86 : -48;
    this.healthBar?.clear().fillStyle(0x3b2323).fillRoundedRect(-width / 2, y, width, 8, 2)
      .fillStyle(0xff715c).fillRoundedRect(-width / 2, y, width * Math.max(0, this.health / this.maxHealth), 8, 2);
  }

  destroy(): void {
    if (this.healGlow) this.scene.tweens.killTweensOf(this.healGlow);
    this.ace?.card.destroy(); this.ace?.shield.destroy(); this.attack?.marker.destroy(); this.pattern?.marker.destroy();
    this.scene.tweens.killTweensOf(this.body); this.body.destroy();
  }
}
