import { playCue } from '../combatEffects';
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
  private readonly hero: Phaser.GameObjects.Image;
  private readonly helperGlow: Phaser.GameObjects.Arc;
  private playerSkin?: Phaser.GameObjects.Container;
  private hitFlashIn = 0;

  constructor(scene: Phaser.Scene, world: Phaser.GameObjects.Layer) {
    super(scene, (WORLD.left + WORLD.right) / 2, (WORLD.top + WORLD.bottom) / 2, [
      scene.add.ellipse(0, 14, 38, 14, 0x101f18, 0.5),
      scene.add.image(0, -3, 'hero').setDisplaySize(52, 52),
    ]);
    this.hero = this.getAt(1) as Phaser.GameObjects.Image;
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
    if (dx) this.hero.setFlipX(dx < 0);
    const step = PLAYER_SPEED * (this.playerSlowed ? VAMPIRE_SLOW_FACTOR : 1) * speedFactor * seconds;
    this.x = Phaser.Math.Clamp(this.x + dx * step, WORLD.left + PLAYER_RADIUS, WORLD.right - PLAYER_RADIUS);
    this.y = Phaser.Math.Clamp(this.y + dy * step, WORLD.top + PLAYER_RADIUS, WORLD.bottom - PLAYER_RADIUS);
  }

  takeDamage(amount: number): boolean {
    if (this.invulnerable > 0 || this.health <= 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnerable = this.health <= LOW_HEALTH_THRESHOLD ? LOW_HEALTH_HURT_COOLDOWN : HURT_COOLDOWN;
    this.hitFlashIn = PLAYER_HIT_EFFECT.flashSeconds;
    this.scene.tweens.killTweensOf(this.hero);
    this.hero.setAngle(-12).setScale(2.4, 1.65);
    this.scene.tweens.add({ targets: this.hero, angle: 0, scaleX: 2, scaleY: 2, duration: 210, ease: 'Back.Out' });
    this.updateBodyColors();
    return true;
  }

  heal(amount: number): number {
    const gain = Math.min(amount, MAX_HEALTH - this.health); this.health += gain;
    if (gain > 0) {
      playCue(this.scene, 'heal');
      const pulse = this.scene.add.circle(0, 0, 19, 0x62ffc4, 0.24).setStrokeStyle(2, 0x8cffbe);
      this.add(pulse);
      this.scene.tweens.add({ targets: pulse, alpha: 0, scale: 2.4, duration: 460, onComplete: () => pulse.destroy() });
      for (const x of [-18, 0, 18]) {
        const plus = this.scene.add.graphics().setPosition(x, -6).fillStyle(0x82ffac)
          .fillRect(-6, -2, 12, 4).fillRect(-2, -6, 4, 12);
        this.add(plus);
        this.scene.tweens.add({ targets: plus, y: x ? -48 : -64, alpha: 0, duration: 650, onComplete: () => plus.destroy() });
      }
    }
    return gain;
  }

  setHelperHighlight(color?: number): void {
    this.helperGlow.setVisible(color !== undefined);
    if (color !== undefined) this.helperGlow.setFillStyle(color, 0.08).setStrokeStyle(3, color, 0.95);
  }

  setAdamSkin(adam: boolean): void {
    this.playerSkin?.destroy(); this.playerSkin = undefined;
    if (!adam) { this.updateBodyColors(); return; }
    this.playerSkin = this.scene.add.container(0, 0, [
      this.scene.add.image(0, -31, 'halo').setDisplaySize(44, 14),
      this.scene.add.text(0, -47, 'СОЛНЕЧНЫЙ ЛУЧ', { resolution: UI_SCALE, fontSize: '11px', fontStyle: 'bold', color: '#ffdf6a', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]); this.add(this.playerSkin);
    this.updateBodyColors();
  }

  private updateBodyColors(): void {
    const adam = this.playerSkin !== undefined;
    const flash = this.hitFlashIn > 0 ? PLAYER_HIT_EFFECT.flashColor : undefined;
    if (flash) this.hero.setTint(flash).setTintMode(Phaser.TintModes.FILL);
    else this.hero.setTint(adam ? 0xffdf83 : 0xffffff).setTintMode(Phaser.TintModes.MULTIPLY);
  }
}
