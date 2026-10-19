import Phaser from 'phaser';
import * as C from './gameConfig';
import { distanceBetween, floatText } from './utils';
import type { Rocket, Bullet, WeaponChoice } from './types';

import type { Player } from './Player';
import type { EnemySystem } from './EnemySystem';

interface WeaponHooks {
  elapsed(): number;
  onChange(): void;
  onWeaponGained(): void;
}

export class Weapons {
  immortalWeapons = new Set<WeaponChoice>();
  private immortalEffects!: Phaser.GameObjects.Graphics;
  private beamIn = C.ADAM_BEAM_INTERVAL;
  private rockets: Rocket[] = [];
  private bullets: Bullet[] = [];
  bazookaLevel = 0;
  shotCooldown = C.SHOT_COOLDOWN;
  blastRadius = C.BLAST_RADIUS;
  salvoRockets = C.BASE_SALVO_ROCKETS;
  reload = 0;
  private companion?: Phaser.GameObjects.Container;
  private companionGun?: Phaser.GameObjects.Container;
  companionLevel = 0;
  private companionReload = 0;
  luxLevel = 0;
  private aura?: Phaser.GameObjects.Arc;
  private auraIn = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    readonly player: Player, readonly enemies: EnemySystem, private readonly hooks: WeaponHooks) {
    this.immortalEffects = scene.add.graphics().setDepth(3.5).addToDisplayList(world);
  }
  private get elapsed(): number { return this.hooks.elapsed(); }
  aimAndShoot(): void {
    if (this.bazookaLevel === 0) return;
    const nearest = this.enemies.nearestZombie(this.player);
    if (!nearest) return;
    const angle = Math.atan2(nearest.body.y - this.player.y, nearest.body.x - this.player.x);
    this.player.bazooka.rotation = angle;
    if (this.reload > 0) return;
    for (let i = 0; i < this.salvoRockets; i += 1) {
      this.fireRocket(angle + (i - (this.salvoRockets - 1) / 2) * C.SALVO_SPREAD);
    }
    this.reload = this.shotCooldown;
  }

  private createCompanion(): void {
    const x = Phaser.Math.Clamp(this.player.x - C.COMPANION_FOLLOW_DISTANCE, C.WORLD.left + C.PLAYER_RADIUS, C.WORLD.right - C.PLAYER_RADIUS);
    const timati = this.immortalWeapons.has('djigan');
    this.companion = this.scene.add.container(x, this.player.y, [
      this.scene.add.ellipse(0, 18, 42, 14, 0x101f18, 0.5),
      this.scene.add.rectangle(0, 12, 30, 23, timati ? 0x242832 : 0xe7e3d7).setStrokeStyle(2, 0x15271e),
      this.scene.add.ellipse(-18, 10, 11, 22, 0xd5a47c),
      this.scene.add.ellipse(18, 10, 11, 22, 0xd5a47c),
      this.scene.add.circle(0, -6, 18, 0xd5a47c).setStrokeStyle(2, 0x664631),
      this.scene.add.ellipse(-5, -17, 13, 4, 0xebc5a0),
      this.scene.add.ellipse(0, 5, 29, 22, 0x3b2920),
      this.scene.add.rectangle(-7, -7, 9, 5, timati ? 0x243a37 : 0xb93838),
      this.scene.add.rectangle(7, -7, 9, 5, timati ? 0x243a37 : 0xb93838),
      this.scene.add.rectangle(-7, -11, 11, 3, 0x3b2920).setRotation(-0.12),
      this.scene.add.rectangle(7, -11, 11, 3, 0x3b2920).setRotation(0.12),
      this.scene.add.rectangle(0, 1, 8, 3, 0xd5a47c),
      this.scene.add.text(0, -39, timati ? `★ ${C.IMMORTAL_NAMES.djigan}` : C.WEAPON_NAMES.djigan, {
        resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '11px', color: C.COLORS.yellow,
        stroke: '#15271e', strokeThickness: 3,
      }).setOrigin(0.5),
    ]).setDepth(3).addToDisplayList(this.world);
    if (timati) {
      for (const [hx, hy] of [[-14, -19], [-7, -23], [0, -24], [7, -23], [14, -19]]) {
        this.companion.add(this.scene.add.circle(hx, hy, 6, 0x3b2920).setStrokeStyle(1, 0x684831));
      }
      this.companion.add(this.scene.add.arc(0, 10, 12, 10, 170, false, 0xffd36a, 0).setStrokeStyle(2, 0xffd36a));
    }
    this.companionGun = this.scene.add.container(0, 12, [
      this.scene.add.rectangle(19, 0, 23, 8, 0x343a39).setStrokeStyle(2, 0x101f18),
      this.scene.add.rectangle(13, 5, 7, 11, 0x343a39),
    ]);
    this.companion.add(this.companionGun);
    if (timati) {
      this.companionGun.removeAll(true);
      this.companionGun.add([
        this.scene.add.rectangle(22, 0, 34, 6, 0x343a39), this.scene.add.rectangle(43, -2, 12, 3, 0x101f18),
        this.scene.add.rectangle(7, 0, 15, 8, 0xb77638), this.scene.add.rectangle(25, 7, 8, 14, 0x343a39).setRotation(-0.2),
      ]);
    }
  }

  updateCompanion(seconds: number): void {
    if (!this.companion || !this.companionGun) return;
    const dx = this.player.x - this.companion.x;
    const dy = this.player.y - this.companion.y;
    const distance = Math.hypot(dx, dy);
    const gap = Math.max(0, distance - C.COMPANION_FOLLOW_DISTANCE);
    const step = Math.min(C.COMPANION_SPEED * seconds, gap * (1 - Math.exp(-C.COMPANION_FOLLOW_RESPONSE * seconds)));
    if (gap > 0) {
      this.companion.x += dx / distance * step;
      this.companion.y += dy / distance * step;
    }
    this.companionReload = Math.max(0, this.companionReload - seconds);
    const nearest = this.enemies.nearestZombie(this.companion);
    if (!nearest) return;
    const angle = Math.atan2(nearest.body.y - this.companion.y, nearest.body.x - this.companion.x);
    this.companionGun.rotation = angle;
    if (this.companionReload > 0) return;
    const body = this.scene.add.circle(this.companion.x, this.companion.y, C.BULLET_RADIUS, 0xffe6a5).setDepth(4).addToDisplayList(this.world);
    this.bullets.push({ body, vx: Math.cos(angle) * C.BULLET_SPEED, vy: Math.sin(angle) * C.BULLET_SPEED, life: C.BULLET_LIFETIME,
      damage: this.immortalWeapons.has('djigan') ? C.TIMATI_DAMAGE : C.BULLET_DAMAGE });
    this.companionReload = this.companionCooldown(this.companionLevel)
      * (this.immortalWeapons.has('djigan') ? C.TIMATI_COOLDOWN_FACTOR : 1);
  }

  moveBullets(seconds: number): void {
    for (let i = this.bullets.length - 1; i >= 0; i -= 1) {
      const bullet = this.bullets[i];
      // Проверяем всю траекторию кадра, чтобы пуля не пролетала сквозь близкого врага.
      const startX = bullet.body.x;
      const startY = bullet.body.y;
      const dx = bullet.vx * seconds;
      const dy = bullet.vy * seconds;
      bullet.body.x += dx; bullet.body.y += dy; bullet.life -= seconds;
      const lengthSquared = dx * dx + dy * dy;
      const hit = this.enemies.zombies.findIndex(zombie => {
        const t = lengthSquared === 0 ? 0 : Phaser.Math.Clamp(
          ((zombie.body.x - startX) * dx + (zombie.body.y - startY) * dy) / lengthSquared, 0, 1);
        return Phaser.Math.Distance.Between(startX + t * dx, startY + t * dy, zombie.body.x, zombie.body.y)
          <= zombie.radius + C.BULLET_RADIUS;
      });
      const outside = bullet.body.x < C.WORLD.left || bullet.body.x > C.WORLD.right
        || bullet.body.y < C.WORLD.top || bullet.body.y > C.WORLD.bottom;
      if (hit < 0 && !outside && bullet.life > 0) continue;
      if (hit >= 0) this.enemies.damageZombie(hit, bullet.damage);
      bullet.body.destroy(); this.bullets.splice(i, 1);
    }
  }

  private fireRocket(angle: number): void {
    const potato = this.immortalWeapons.has('bazooka');
    const body = this.scene.add.container(this.player.x + Math.cos(angle) * C.ROCKET_LAUNCH_OFFSET, this.player.y + Math.sin(angle) * C.ROCKET_LAUNCH_OFFSET, potato ? [
      this.scene.add.ellipse(0, 0, 23, 15, 0xcda46b).setStrokeStyle(2, 0x795637),
      this.scene.add.circle(-5, -3, 1.5, 0x795637), this.scene.add.circle(4, 3, 1.5, 0x795637),
      this.scene.add.circle(7, -2, 1, 0x795637),
    ] : [
      this.scene.add.triangle(-11, 0, 0, -4, 0, 4, -15, 0, 0xffa65c),
      this.scene.add.rectangle(0, 0, 17, 7, 0xf3edda),
      this.scene.add.triangle(10, 0, 0, -5, 0, 5, 9, 0, 0xffd36a),
    ]).setRotation(angle).setDepth(4).addToDisplayList(this.world);
    this.rockets.push({ body, vx: Math.cos(angle) * C.ROCKET_SPEED, vy: Math.sin(angle) * C.ROCKET_SPEED, life: C.ROCKET_LIFETIME,
      radius: this.blastRadius * (potato ? C.POTATO_RADIUS_FACTOR : 1), damage: potato ? C.POTATO_DAMAGE : C.ROCKET_DAMAGE,
      color: potato ? C.POTATO_COLOR : C.ROCKET_COLOR });
  }

  moveRockets(seconds: number): void {
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const rocket = this.rockets[i];
      rocket.body.x += rocket.vx * seconds;
      rocket.body.y += rocket.vy * seconds;
      rocket.life -= seconds;
      const hit = this.enemies.zombies.some(zombie => distanceBetween(zombie.body, rocket.body) < zombie.radius + C.ROCKET_HIT_RADIUS);
      const outside = rocket.body.x < C.WORLD.left || rocket.body.x > C.WORLD.right || rocket.body.y < C.WORLD.top || rocket.body.y > C.WORLD.bottom;
      if (!hit && !outside && rocket.life > 0) continue;
      this.explode(rocket.body.x, rocket.body.y, rocket.radius, rocket.damage, rocket.color);
      rocket.body.destroy();
      this.rockets.splice(i, 1);
    }
  }

  explode(x: number, y: number, radius = this.blastRadius, damage = C.ROCKET_DAMAGE, color = C.ROCKET_COLOR): void {
    const flash = this.scene.add.circle(x, y, radius, color, C.EXPLOSION_EFFECT.alpha).setStrokeStyle(3, color).setDepth(4).addToDisplayList(this.world);
    this.scene.tweens.add({ targets: flash, alpha: 0, scale: C.EXPLOSION_EFFECT.scale, duration: C.EXPLOSION_EFFECT.duration, onComplete: () => flash.destroy() });
    for (let i = this.enemies.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.enemies.zombies[i];
      if (Phaser.Math.Distance.Between(x, y, zombie.body.x, zombie.body.y) > radius + zombie.radius) continue;
      this.enemies.damageZombie(i, damage);
    }
  }

  bazookaStats(level: number): { shotCooldown: number; blastRadius: number; salvoRockets: number } {
    const upgrades = level - 1;
    return {
      shotCooldown: Math.max(C.MIN_SHOT_COOLDOWN, C.SHOT_COOLDOWN * C.RELOAD_UPGRADE_FACTOR ** upgrades),
      blastRadius: C.BLAST_RADIUS + C.BLAST_RADIUS_UPGRADE * upgrades,
      salvoRockets: Math.min(C.MAX_SALVO_ROCKETS, C.BASE_SALVO_ROCKETS + Math.floor(upgrades / C.LEVELS_PER_EXTRA_ROCKET)),
    };
  }

  companionCooldown(level: number): number {
    return Math.max(C.DJIGAN_MIN_COOLDOWN, C.DJIGAN_SHOT_COOLDOWN * C.DJIGAN_RELOAD_FACTOR ** (level - 1));
  }

  luxStats(level: number): { radius: number; damage: number } {
    const upgrades = Math.max(0, level - 1);
    return { radius: Math.min(C.LUX_MAX_RADIUS, C.LUX_RADIUS + C.LUX_RADIUS_GAIN * upgrades),
      damage: C.LUX_DAMAGE + C.LUX_DAMAGE_GAIN * upgrades };
  }

  updateAura(seconds: number): void {
    if (!this.aura || this.luxLevel === 0) return;
    this.aura.setPosition(this.player.x, this.player.y);
    this.updateAdamEffects(seconds);
    this.auraIn = Math.max(0, this.auraIn - seconds);
    if (this.auraIn > 0) return;
    this.auraIn = C.LUX_TICK_INTERVAL;
    const { radius, damage } = this.luxStats(this.luxLevel);
    for (let i = this.enemies.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.enemies.zombies[i];
      if (distanceBetween(zombie.body, this.player) <= radius + zombie.radius) this.enemies.damageZombie(i, damage);
    }
  }

  private refreshImmortalSkin(): void {
    const potato = this.immortalWeapons.has('bazooka');
    this.player.bazooka.removeAll(true);
    this.player.bazooka.add(potato ? [
      this.scene.add.rectangle(19, 0, 44, 18, 0xd6c9a5).setStrokeStyle(2, 0x795637),
      this.scene.add.rectangle(43, 0, 8, 24, 0x8d7654),
      this.scene.add.ellipse(8, 9, 19, 14, 0x997043).setStrokeStyle(1, 0x795637),
      this.scene.add.ellipse(43, 0, 14, 12, 0xcda46b), this.scene.add.circle(44, -2, 1.5, 0x795637),
    ] : [
      this.scene.add.rectangle(19, 0, 32, 12, 0x728e66).setStrokeStyle(2, 0x15271e),
      this.scene.add.rectangle(34, 0, 7, 16, 0xbed0a3),
    ]);
    const adam = this.immortalWeapons.has('lux');
    this.player.setAdamSkin(adam);
    if (!adam) { this.immortalEffects.clear(); this.beamIn = C.ADAM_BEAM_INTERVAL; }
    this.aura?.setFillStyle(adam ? 0xffd36a : 0xbe8bff, 0.1).setStrokeStyle(2, adam ? 0xffdf6a : 0xd8baff, 0.7);
  }

  private updateAdamEffects(seconds: number): void {
    if (!this.immortalWeapons.has('lux')) return;
    const { radius } = this.luxStats(this.luxLevel);
    const g = this.immortalEffects.clear().lineStyle(2, 0xffd36a, 0.65);
    for (let i = 0; i < C.ADAM_EFFECT.sparkCount; i += 1) {
      const angle = this.elapsed * C.ADAM_EFFECT.rotationSpeed + i * Math.PI * 2 / C.ADAM_EFFECT.sparkCount;
      const x = this.player.x + Math.cos(angle) * radius;
      const y = this.player.y + Math.sin(angle) * radius;
      g.lineBetween(x - 4, y, x + 4, y).lineBetween(x, y - 4, x, y + 4);
    }
    this.beamIn -= seconds;
    if (this.beamIn > 0) return;
    this.beamIn = C.ADAM_BEAM_INTERVAL;
    const endX = this.player.x + this.player.facing.x * C.ADAM_BEAM_LENGTH;
    const endY = this.player.y + this.player.facing.y * C.ADAM_BEAM_LENGTH;
    const beam = this.scene.add.graphics().setDepth(4).addToDisplayList(this.world);
    beam.lineStyle(C.ADAM_BEAM_WIDTH, 0xffd36a, 0.28).lineBetween(this.player.x, this.player.y, endX, endY)
      .lineStyle(7, 0xfff1b1, 0.9).lineBetween(this.player.x, this.player.y, endX, endY);
    this.scene.tweens.add({ targets: beam, alpha: 0, duration: C.ADAM_EFFECT.beamDuration, onComplete: () => beam.destroy() });
    for (let i = this.enemies.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.enemies.zombies[i];
      const dx = zombie.body.x - this.player.x; const dy = zombie.body.y - this.player.y;
      const along = dx * this.player.facing.x + dy * this.player.facing.y;
      const across = Math.abs(dx * this.player.facing.y - dy * this.player.facing.x);
      if (along >= 0 && along <= C.ADAM_BEAM_LENGTH && across <= C.ADAM_BEAM_WIDTH / 2 + zombie.radius) {
        this.enemies.damageZombie(i, C.ADAM_BEAM_DAMAGE);
      }
    }
  }

  grantImmortal(weapon: WeaponChoice): void {
    if (this.weaponLevel(weapon) !== C.MAX_WEAPON_LEVEL || this.immortalWeapons.has(weapon)) return;
    this.immortalWeapons.add(weapon); this.setWeaponLevel(weapon, C.MAX_WEAPON_LEVEL);
    if (weapon === 'djigan') {
      const position = this.companion ? { x: this.companion.x, y: this.companion.y } : undefined;
      this.companion?.destroy(); this.createCompanion();
      if (position) this.companion?.setPosition(position.x, position.y);
      this.companionReload = 0;
    }
    floatText(this.scene, this.world, this.player.x, this.player.y - 55, `ИММОРТАЛКА: ${this.weaponName(weapon)}!`, '#ffdf6a');
  }

  canBecomeImmortal(weapon: WeaponChoice): boolean {
    return this.weaponLevel(weapon) === C.MAX_WEAPON_LEVEL && !this.immortalWeapons.has(weapon);
  }

  weaponLevel(weapon: WeaponChoice): number {
    return weapon === 'bazooka' ? this.bazookaLevel : weapon === 'djigan' ? this.companionLevel : this.luxLevel;
  }

  weaponName(weapon: WeaponChoice): string {
    return this.immortalWeapons.has(weapon) ? C.IMMORTAL_NAMES[weapon] : C.WEAPON_NAMES[weapon];
  }

  hasWeapons(): boolean {
    return C.WEAPONS.some(weapon => this.weaponLevel(weapon) > 0);
  }

  setWeaponLevel(weapon: WeaponChoice, level: number): void {
    level = Phaser.Math.Clamp(level, 0, C.MAX_WEAPON_LEVEL);
    if (level === 0) this.immortalWeapons.delete(weapon);
    if (level > 0) this.hooks.onWeaponGained();
    if (weapon === 'bazooka') {
      this.bazookaLevel = level;
      this.player.bazooka.setVisible(level > 0);
      const stats = this.bazookaStats(Math.max(1, level));
      this.shotCooldown = this.immortalWeapons.has('bazooka') ? C.POTATO_SHOT_COOLDOWN : stats.shotCooldown;
      this.blastRadius = stats.blastRadius;
      this.salvoRockets = stats.salvoRockets;
      this.reload = Math.min(this.reload, this.shotCooldown);
      if (level === 0) {
        this.rockets.forEach(rocket => rocket.body.destroy()); this.rockets = []; this.reload = 0;
      }
    } else if (weapon === 'djigan') {
      this.companionLevel = level;
      if (level > 0) {
        if (!this.companion) this.createCompanion();
        this.companionReload = Math.min(this.companionReload, this.companionCooldown(level));
      } else {
        this.companion?.destroy(); this.companion = undefined; this.companionGun = undefined;
        this.bullets.forEach(bullet => bullet.body.destroy()); this.bullets = []; this.companionReload = 0;
      }
    } else {
      this.luxLevel = level; this.auraIn = 0;
      if (level > 0) {
        const { radius } = this.luxStats(level);
        if (!this.aura) this.aura = this.scene.add.circle(this.player.x, this.player.y, radius, 0xbe8bff, 0.1)
          .setStrokeStyle(2, 0xd8baff, 0.6).setDepth(0.5).addToDisplayList(this.world);
        else this.aura.setRadius(radius);
      } else { this.aura?.destroy(); this.aura = undefined; }
    }
    this.refreshImmortalSkin(); this.hooks.onChange();
  }
}
