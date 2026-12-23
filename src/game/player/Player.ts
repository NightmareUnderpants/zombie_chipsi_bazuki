import Phaser from 'phaser';
import { PLAYER_HIT_EFFECT } from '../settings/effects';
import { VAMPIRE_SLOW_FACTOR } from '../settings/enemies';
import { HURT_COOLDOWN, LOW_HEALTH_HURT_COOLDOWN, LOW_HEALTH_THRESHOLD, MAX_HEALTH, PLAYER_RADIUS, PLAYER_SPEED } from '../settings/player';
import { UI_SCALE } from '../settings/screen';
import { WORLD } from '../settings/world';

export class Player extends Phaser.GameObjects.Container {
  health = MAX_HEALTH;
  invulnerable = 0;
  playerSlowed = false;
  drainIn = 0;
  facing = new Phaser.Math.Vector2(1, 0);
  readonly bazooka: Phaser.GameObjects.Container;
  private readonly helperGlow: Phaser.GameObjects.Arc;
  private playerSkin?: Phaser.GameObjects.Container;
  private hitFlashIn = 0;

  constructor(scene: Phaser.Scene, world: Phaser.GameObjects.Layer) {
    super(scene, (WORLD.left + WORLD.right) / 2, (WORLD.top + WORLD.bottom) / 2, [
      scene.add.ellipse(0, 14, 38, 14, 0x101f18, 0.5),
      scene.add.circle(0, 0, PLAYER_RADIUS, 0xf3edda).setStrokeStyle(3, 0x15271e),
      scene.add.rectangle(0, 10, 25, 12, 0xda8b50),
      scene.add.rectangle(-5, -3, 4, 4, 0x21352d), scene.add.rectangle(5, -3, 4, 4, 0x21352d),
    ]);
    scene.add.existing(this); this.setDepth(3).addToDisplayList(world);
    this.bazooka = scene.add.container(0, 4, [
      scene.add.rectangle(19, 0, 32, 12, 0x728e66).setStrokeStyle(2, 0x15271e),
      scene.add.rectangle(34, 0, 7, 16, 0xbed0a3),
    ]); this.add(this.bazooka);
    this.helperGlow = scene.add.circle(0, 0, PLAYER_RADIUS + 8).setVisible(false);
    this.add(this.helperGlow);
  }

  updateTimers(seconds: number): void {
    this.invulnerable = Math.max(0, this.invulnerable - seconds);
    this.drainIn = Math.max(0, this.drainIn - seconds);
    if (this.hitFlashIn > 0) {
      this.hitFlashIn = Math.max(0, this.hitFlashIn - seconds);
      if (this.hitFlashIn === 0) this.updateBodyColors();
    }
  }

  move(direction: Phaser.Math.Vector2, seconds: number, speedFactor = 1): void {
    const { x: dx, y: dy } = direction;
    if (dx !== 0 || dy !== 0) this.facing.set(dx, dy).normalize();
    const step = PLAYER_SPEED * (this.playerSlowed ? VAMPIRE_SLOW_FACTOR : 1) * speedFactor * seconds;
    this.x = Phaser.Math.Clamp(this.x + dx * step, WORLD.left + PLAYER_RADIUS, WORLD.right - PLAYER_RADIUS);
    this.y = Phaser.Math.Clamp(this.y + dy * step, WORLD.top + PLAYER_RADIUS, WORLD.bottom - PLAYER_RADIUS);
  }

  takeDamage(amount: number): boolean {
    if (this.invulnerable > 0 || this.health <= 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnerable = this.health <= LOW_HEALTH_THRESHOLD ? LOW_HEALTH_HURT_COOLDOWN : HURT_COOLDOWN;
    this.hitFlashIn = PLAYER_HIT_EFFECT.flashSeconds;
    this.updateBodyColors();
    return true;
  }

  heal(amount: number): number {
    const gain = Math.min(amount, MAX_HEALTH - this.health); this.health += gain; return gain;
  }

  setHelperHighlight(color?: number): void {
    this.helperGlow.setVisible(color !== undefined);
    if (color !== undefined) this.helperGlow.setFillStyle(color, 0.08).setStrokeStyle(3, color, 0.95);
  }

  setAdamSkin(adam: boolean): void {
    this.playerSkin?.destroy(); this.playerSkin = undefined;
    if (!adam) { this.updateBodyColors(); return; }
    this.playerSkin = this.scene.add.container(0, 0, [
      this.scene.add.ellipse(0, -21, 36, 8, 0xffd36a, 0).setStrokeStyle(2, 0xffd36a),
      this.scene.add.triangle(-11, -14, -8, 6, 0, -10, 8, 6, 0xe3b45b),
      this.scene.add.triangle(11, -14, -8, 6, 0, -10, 8, 6, 0xe3b45b),
      this.scene.add.text(0, -36, 'TRUE ADAM', { resolution: UI_SCALE, fontSize: '11px', fontStyle: 'bold', color: '#ffdf6a', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]); this.add(this.playerSkin);
    this.updateBodyColors();
  }

  private updateBodyColors(): void {
    const adam = this.playerSkin !== undefined;
    const flash = this.hitFlashIn > 0 ? PLAYER_HIT_EFFECT.flashColor : undefined;
    (this.getAt(1) as Phaser.GameObjects.Arc).setFillStyle(flash ?? (adam ? 0xffe1aa : 0xf3edda))
      .setStrokeStyle(3, adam ? 0xffd36a : 0x15271e);
    (this.getAt(2) as Phaser.GameObjects.Rectangle).setFillStyle(flash ?? (adam ? 0xffd36a : 0xda8b50));
  }
}
