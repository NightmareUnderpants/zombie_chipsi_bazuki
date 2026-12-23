import { playCue } from '../combatEffects';
import Phaser from 'phaser';
import {
  BASE_SALVO_ROCKETS,
  BLAST_RADIUS,
  BLAST_RADIUS_UPGRADE,
  LEVELS_PER_EXTRA_ROCKET,
  MAX_SALVO_ROCKETS,
  MIN_SHOT_COOLDOWN,
  POTATO_COLOR,
  POTATO_DAMAGE,
  POTATO_RADIUS_FACTOR,
  POTATO_SHOT_COOLDOWN,
  RELOAD_UPGRADE_FACTOR,
  ROCKET_COLOR,
  ROCKET_DAMAGE,
  ROCKET_HIT_RADIUS,
  ROCKET_LAUNCH_OFFSET,
  ROCKET_LIFETIME,
  ROCKET_SPEED,
  SALVO_SPREAD,
  SHOT_COOLDOWN,
} from '../settings/weapons';
import { WORLD } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';
import { explode } from './explode';

const BAZOOKA_SHOT_VOLUME = 0.15;

type Rocket = { body: Phaser.GameObjects.Container; vx: number; vy: number; life: number; potato: boolean; radius: number; damage: number; color: number };

export class Bazooka {
  private rockets: Rocket[] = [];
  private immortal = false;
  level = 0;
  shotCooldown = SHOT_COOLDOWN;
  blastRadius = BLAST_RADIUS;
  salvoRockets = BASE_SALVO_ROCKETS;
  reload = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly enemies: EnemySystem) {}

  aimAndShoot(): void {
    if (this.level === 0) return;
    const nearest = this.enemies.nearestZombie(this.player);
    if (!nearest) return;
    const angle = Math.atan2(nearest.body.y - this.player.y, nearest.body.x - this.player.x);
    this.player.bazooka.rotation = angle;
    if (this.reload > 0) return;
    for (let i = 0; i < this.salvoRockets; i += 1) {
      this.fireRocket(angle + (i - (this.salvoRockets - 1) / 2) * SALVO_SPREAD);
    }
    const gun = this.player.bazooka;
    playCue(this.scene, 'rocket', this.immortal ? undefined : BAZOOKA_SHOT_VOLUME);
    this.scene.tweens.killTweensOf(gun);
    gun.setPosition(-8 * Math.cos(angle), 4 - 8 * Math.sin(angle));
    this.scene.tweens.add({ targets: gun, x: 0, y: 4, duration: 140, ease: 'Cubic.Out' });
    this.reload = this.shotCooldown;
  }

  private fireRocket(angle: number): void {
    const potato = this.immortal;
    const body = this.scene.add.container(this.player.x + Math.cos(angle) * ROCKET_LAUNCH_OFFSET, this.player.y + Math.sin(angle) * ROCKET_LAUNCH_OFFSET, potato ? [
      this.scene.add.ellipse(0, 0, 23, 15, 0xcda46b).setStrokeStyle(2, 0x795637),
      this.scene.add.circle(-5, -3, 1.5, 0x795637), this.scene.add.circle(4, 3, 1.5, 0x795637),
      this.scene.add.circle(7, -2, 1, 0x795637),
    ] : [
      this.scene.add.triangle(-11, 0, 0, -4, 0, 4, -15, 0, 0xffa65c),
      this.scene.add.rectangle(0, 0, 17, 7, 0xf3edda),
      this.scene.add.triangle(10, 0, 0, -5, 0, 5, 9, 0, 0xffd36a),
    ]).setRotation(angle).setDepth(4).addToDisplayList(this.world);
    this.rockets.push({ body, vx: Math.cos(angle) * ROCKET_SPEED, vy: Math.sin(angle) * ROCKET_SPEED, life: ROCKET_LIFETIME,
      radius: this.blastRadius * (potato ? POTATO_RADIUS_FACTOR : 1), damage: potato ? POTATO_DAMAGE : ROCKET_DAMAGE,
      potato, color: potato ? POTATO_COLOR : ROCKET_COLOR });
  }

  moveRockets(seconds: number): void {
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const rocket = this.rockets[i];
      rocket.body.x += rocket.vx * seconds;
      rocket.body.y += rocket.vy * seconds;
      rocket.life -= seconds;
      const hit = this.enemies.zombies.some(zombie => distanceBetween(zombie.body, rocket.body) < zombie.radius + ROCKET_HIT_RADIUS);
      const outside = rocket.body.x < WORLD.left || rocket.body.x > WORLD.right || rocket.body.y < WORLD.top || rocket.body.y > WORLD.bottom;
      if (!hit && !outside && rocket.life > 0) continue;
      explode(this.scene, this.world, this.enemies, rocket.body.x, rocket.body.y, rocket.radius, rocket.damage, rocket.color,
        rocket.potato ? 'potatoPop' : 'bazBlast');
      rocket.body.destroy();
      this.rockets.splice(i, 1);
    }
  }

  stats(level: number): { shotCooldown: number; blastRadius: number; salvoRockets: number } {
    const upgrades = level - 1;
    return {
      shotCooldown: Math.max(MIN_SHOT_COOLDOWN, SHOT_COOLDOWN * RELOAD_UPGRADE_FACTOR ** upgrades),
      blastRadius: BLAST_RADIUS + BLAST_RADIUS_UPGRADE * upgrades,
      salvoRockets: Math.min(MAX_SALVO_ROCKETS, BASE_SALVO_ROCKETS + Math.floor(upgrades / LEVELS_PER_EXTRA_ROCKET)),
    };
  }

  setLevel(level: number, immortal: boolean): void {
    this.immortal = immortal;
    this.level = level;
    this.player.bazooka.setVisible(level > 0);
    const stats = this.stats(Math.max(1, level));
    this.shotCooldown = immortal ? POTATO_SHOT_COOLDOWN : stats.shotCooldown;
    this.blastRadius = stats.blastRadius;
    this.salvoRockets = stats.salvoRockets;
    this.reload = Math.min(this.reload, this.shotCooldown);
    if (level === 0) {
      this.rockets.forEach(rocket => rocket.body.destroy()); this.rockets = []; this.reload = 0;
    }
    const potato = immortal;
    this.player.bazooka.removeAll(true);
    const size = potato ? 56 : 44;
    this.player.bazooka.add(this.scene.add.image(size / 2 - 2, 2, potato ? 'arc-bazooka' : 'bazooka')
      .setDisplaySize(size, size));
  }
}
