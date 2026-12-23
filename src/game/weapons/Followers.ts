import type { Enemy } from '../enemies/Enemy';
import { playCue } from '../combatEffects';
import { PLAYER_SPEED } from '../settings/player';

import Phaser from 'phaser';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';
import { PASSIVES } from '../settings/weapons';
import { WORLD } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import type { WeaponChoice } from './Weapons';

const LASER_RANGE = 320;
const LASER_DAMAGE = 18;
const LASER_INTERVAL = 1.2;
const FOLLOW_RESPONSE = 7;

export function follow(body: Phaser.GameObjects.Image, player: Player, dt: number, slot: number): void {
  const offsetX = slot % 2 === 0 ? -52 : 52;
  const offsetY = slot < 2 ? 38 : -38;
  const dx = Phaser.Math.Clamp(player.x + offsetX, WORLD.left + 18, WORLD.right - 18) - body.x;
  const dy = Phaser.Math.Clamp(player.y + offsetY, WORLD.top + 20, WORLD.bottom - 20) - body.y;
  const step = 1 - Math.exp(-FOLLOW_RESPONSE * dt);
  body.x += dx * step;
  body.y += dy * step;
  if (Math.abs(dx) > 2) body.setFlipX(dx < 0);
  body.angle = Math.abs(dx) + Math.abs(dy) > 4 ? Math.sin(body.scene.time.now / 75 + slot) * 5 : 0;
}

const CHAIN_LIMIT = 4;
const AIM_TIME = 0.09;
const SWEEP_SPEED = 760;
const RAMP_SECONDS = 0.12;
const FIRE_LIFE = 0.26;
const DJIGAN_DISTANCE = 80;
const ROAM_MIN = 115;
const ROAM_MAX = 195;
const ROAM_LIMIT = 215;

function run(body: Phaser.GameObjects.Image, x: number, y: number, speed: number, dt: number): void {
  const dx = Phaser.Math.Clamp(x, WORLD.left + 18, WORLD.right - 18) - body.x;
  const dy = Phaser.Math.Clamp(y, WORLD.top + 20, WORLD.bottom - 20) - body.y;
  const distance = Math.hypot(dx, dy);
  const fraction = Math.min(1, speed * dt / Math.max(distance, 1));
  body.x += dx * fraction;
  body.y += dy * fraction;
  if (Math.abs(dx) > 2) body.setFlipX(dx < 0);
  body.angle = distance > 3 ? Math.sin(body.scene.time.now / 55) * 7 : 0;
}

export class Followers {
  private sprites = new Map<WeaponChoice, Phaser.GameObjects.Image>();
  private roam = { x: 0, y: 0, wait: 0 };
  private laserIn = 0;
  private target?: Enemy;
  private struck = new Set<Enemy>();
  private tip = new Phaser.Math.Vector2();
  private aim = 0;
  private fire: { x: number; y: number; life: number }[] = [];
  private beam?: Phaser.GameObjects.Graphics;
  level = 0;

  constructor(private scene: Phaser.Scene, private world: Phaser.GameObjects.Layer,
    private player: Player, private enemies: EnemySystem) {}

  setLevel(level: number): void { this.level = level; }

  sync(key: WeaponChoice, level: number, immortal: boolean): void {
    if (!PASSIVES.includes(key)) return;
    if (key === 'guy' && (!level || !immortal)) {
      this.finishBurst();
      this.laserIn = 0;
      this.fire.length = 0;
      this.beam?.destroy();
      this.beam = undefined;
    }
    if (key === 'borat' && !level) this.roam.wait = 0;
    if (!level) {
      this.sprites.get(key)?.destroy();
      this.sprites.delete(key);
      return;
    }
    const offset = key === 'djigan' ? (this.player.x > WORLD.left + DJIGAN_DISTANCE + 18 ? -DJIGAN_DISTANCE : DJIGAN_DISTANCE) : 0;
    const sprite = this.sprites.get(key) ?? this.scene.add.image(this.player.x + offset, this.player.y, key)
      .setDepth(2.9).addToDisplayList(this.world);
    sprite.setTexture(immortal ? 'arc-' + key : key).setDisplaySize(44, 44);
    this.sprites.set(key, sprite);
  }

  update(dt: number): void {
    const runner = this.sprites.get('djigan');
    if (runner) {
      const gap = distanceBetween(runner, this.player);
      const step = Math.min(Math.max(0, gap - DJIGAN_DISTANCE), dt * PLAYER_SPEED * 1.4) / Math.max(gap, 1);
      run(runner, runner.x + (this.player.x - runner.x) * step,
        runner.y + (this.player.y - runner.y) * step, PLAYER_SPEED * 1.4, dt);
    }
    const borat = this.sprites.get('borat');
    if (borat) this.wander(borat, dt);
    const guy = this.sprites.get('guy');
    if (!guy) return;
    follow(guy, this.player, dt, 0);
    if (guy.texture.key === 'arc-guy') this.lasers(guy, dt);
  }

  private wander(body: Phaser.GameObjects.Image, dt: number): void {
    const gap = distanceBetween(body, this.player);
    const r = this.roam;
    r.wait -= dt;
    if (gap > ROAM_LIMIT) {
      r.x = this.player.x + (body.x - this.player.x) * ROAM_MIN / gap;
      r.y = this.player.y + (body.y - this.player.y) * ROAM_MIN / gap;
      r.wait = 0.4;
    } else if (r.wait <= 0 || (gap < 44 && r.wait < 0.3)) {
      const angle = Math.atan2(body.y - this.player.y, body.x - this.player.x) +
        Phaser.Math.FloatBetween(0.7, 2.2) * (Math.random() < 0.5 ? -1 : 1);
      const radius = Phaser.Math.Between(ROAM_MIN, ROAM_MAX);
      r.x = this.player.x + Math.cos(angle) * radius;
      r.y = this.player.y + Math.sin(angle) * radius;
      r.wait = Phaser.Math.FloatBetween(0.65, 1.6);
    }
    run(body, r.x, r.y, PLAYER_SPEED * (gap > ROAM_LIMIT ? 1.8 : 1.3), dt);
  }

  private nextTarget(from: { x: number; y: number }): Enemy | undefined {
    let best: Enemy | undefined;
    let range = LASER_RANGE;
    for (const enemy of this.enemies.zombies) {
      const b = enemy.body;
      if (this.struck.has(enemy) || !this.scene.cameras.main.worldView.contains(b.x, b.y)) continue;
      const distance = distanceBetween(from, b);
      if (distance <= range) { best = enemy; range = distance; }
    }
    return best;
  }

  private finishBurst(): void {
    this.target = undefined;
    this.struck.clear();
    this.laserIn = LASER_INTERVAL;
  }

  private lasers(guy: Phaser.GameObjects.Image, dt: number): void {
    this.laserIn -= dt;
    if (!this.target && this.laserIn <= 0) {
      this.target = this.nextTarget(this.player);
      if (!this.target) this.laserIn = 0.08;
      else {
        this.tip.set(this.player.x, this.player.y + 24);
        this.aim = AIM_TIME;
        playCue(this.scene, 'laser');
      }
    }
    if (!this.target && !this.fire.length) { this.beam?.clear(); return; }
    const g = this.beam ??= this.scene.add.graphics().setDepth(5).addToDisplayList(this.world);
    g.clear();
    for (let i = this.fire.length - 1; i >= 0; i--) {
      const spark = this.fire[i];
      spark.life -= dt;
      if (spark.life <= 0) { this.fire.splice(i, 1); continue; }
      const t = spark.life / FIRE_LIFE;
      const y = spark.y - 14 * (1 - t);
      g.fillStyle(0xff3800, t * 0.8).fillCircle(spark.x, y, 7 * t)
        .fillStyle(0xffcc38, t).fillRect(spark.x - 2, y - 5, 4, 9 * t);
    }
    if (!this.target) return;
    const view = this.scene.cameras.main.worldView;
    if (!this.enemies.zombies.includes(this.target) || !view.contains(this.target.body.x, this.target.body.y)) {
      this.target = this.nextTarget(this.tip);
      if (!this.target) { this.finishBurst(); return; }
    }
    const target = this.target;
    const { x, y } = target.body;
    const sweepTime = Math.max(0, dt - Math.max(0, this.aim));
    this.aim -= dt;
    const distance = Math.hypot(x - this.tip.x, y - this.tip.y);
    const ramp = Phaser.Math.Clamp((-this.aim - sweepTime / 2) / RAMP_SECONDS, 0, 1);
    const step = Math.min(distance, SWEEP_SPEED * ramp * sweepTime);
    const dx = (x - this.tip.x) / (distance || 1);
    const dy = (y - this.tip.y) / (distance || 1);
    for (let i = 0; i < step; i += 7) {
      this.fire.push({ x: this.tip.x + dx * i, y: this.tip.y + dy * i, life: FIRE_LIFE });
    }
    this.tip.x += dx * step;
    this.tip.y += dy * step;
    for (const eye of [-6, 6]) {
      g.lineStyle(6, 0xff1247, 0.65).lineBetween(guy.x + eye, guy.y - 9, this.tip.x, this.tip.y)
        .lineStyle(2, 0xffefcf).lineBetween(guy.x + eye, guy.y - 9, this.tip.x, this.tip.y);
    }
    g.fillStyle(0xffcc44).fillCircle(this.tip.x, this.tip.y, 6);
    if (this.aim > 0 || step < distance) return;
    this.aim = 0;
    this.struck.add(target);
    this.enemies.damageZombie(this.enemies.zombies.indexOf(target), LASER_DAMAGE, guy);
    this.target = this.struck.size < CHAIN_LIMIT ? this.nextTarget(this.tip) : undefined;
    if (!this.target) this.finishBurst();
  }
}
