import Phaser from 'phaser';
import { PLAYER_RADIUS } from '../settings/player';
import { COLORS, UI_MONO_FONT_FAMILY, UI_SCALE } from '../settings/screen';
import {
  BULLET_DAMAGE,
  BULLET_LIFETIME,
  BULLET_RADIUS,
  BULLET_SPEED,
  COMPANION_FOLLOW_DISTANCE,
  COMPANION_FOLLOW_RESPONSE,
  COMPANION_SPEED,
  DJIGAN_MIN_COOLDOWN,
  DJIGAN_RELOAD_FACTOR,
  DJIGAN_SHOT_COOLDOWN,
  IMMORTAL_NAMES,
  TIMATI_COOLDOWN_FACTOR,
  TIMATI_DAMAGE,
  WEAPON_NAMES,
} from '../settings/weapons';
import { WORLD } from '../settings/world';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';

type Bullet = { body: Phaser.GameObjects.Arc; vx: number; vy: number; life: number; damage: number };

export class Companion {
  private bullets: Bullet[] = [];
  private companion?: Phaser.GameObjects.Container;
  private companionGun?: Phaser.GameObjects.Container;
  private companionReload = 0;
  private immortal = false;
  level = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly enemies: EnemySystem) {}

  private createCompanion(): void {
    const x = Phaser.Math.Clamp(this.player.x - COMPANION_FOLLOW_DISTANCE, WORLD.left + PLAYER_RADIUS, WORLD.right - PLAYER_RADIUS);
    const timati = this.immortal;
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
      this.scene.add.text(0, -39, timati ? `★ ${IMMORTAL_NAMES.djigan}` : WEAPON_NAMES.djigan, {
        resolution: UI_SCALE, fontFamily: UI_MONO_FONT_FAMILY, fontSize: '11px', color: COLORS.yellow,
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

  update(seconds: number): void {
    if (!this.companion || !this.companionGun) return;
    const dx = this.player.x - this.companion.x;
    const dy = this.player.y - this.companion.y;
    const distance = Math.hypot(dx, dy);
    const gap = Math.max(0, distance - COMPANION_FOLLOW_DISTANCE);
    const step = Math.min(COMPANION_SPEED * seconds, gap * (1 - Math.exp(-COMPANION_FOLLOW_RESPONSE * seconds)));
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
    const body = this.scene.add.circle(this.companion.x, this.companion.y, BULLET_RADIUS, 0xffe6a5).setDepth(4).addToDisplayList(this.world);
    this.bullets.push({ body, vx: Math.cos(angle) * BULLET_SPEED, vy: Math.sin(angle) * BULLET_SPEED, life: BULLET_LIFETIME,
      damage: this.immortal ? TIMATI_DAMAGE : BULLET_DAMAGE });
    this.companionReload = this.cooldown(this.level)
      * (this.immortal ? TIMATI_COOLDOWN_FACTOR : 1);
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
          <= zombie.radius + BULLET_RADIUS;
      });
      const outside = bullet.body.x < WORLD.left || bullet.body.x > WORLD.right
        || bullet.body.y < WORLD.top || bullet.body.y > WORLD.bottom;
      if (hit < 0 && !outside && bullet.life > 0) continue;
      if (hit >= 0) this.enemies.damageZombie(hit, bullet.damage);
      bullet.body.destroy(); this.bullets.splice(i, 1);
    }
  }

  cooldown(level: number): number {
    return Math.max(DJIGAN_MIN_COOLDOWN, DJIGAN_SHOT_COOLDOWN * DJIGAN_RELOAD_FACTOR ** (level - 1));
  }

  setLevel(level: number, immortal: boolean): void {
    this.immortal = immortal;
    this.level = level;
    if (level > 0) {
      if (!this.companion) this.createCompanion();
      this.companionReload = Math.min(this.companionReload, this.cooldown(level));
    } else {
      this.companion?.destroy(); this.companion = undefined; this.companionGun = undefined;
      this.bullets.forEach(bullet => bullet.body.destroy()); this.bullets = []; this.companionReload = 0;
    }
  }

  refreshImmortalAppearance(): void {
    const position = this.companion ? { x: this.companion.x, y: this.companion.y } : undefined;
    this.companion?.destroy(); this.createCompanion();
    if (position) this.companion?.setPosition(position.x, position.y);
    this.companionReload = 0;
  }
}
