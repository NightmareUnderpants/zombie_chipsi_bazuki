import { impact, playCue } from '../combatEffects';
import Phaser from 'phaser';
import { ADAM_EFFECT } from '../settings/effects';
import {
  ADAM_BEAM_DAMAGE,
  ADAM_BEAM_INTERVAL,
  ADAM_BEAM_LENGTH,
  ADAM_BEAM_WIDTH,
  LUX_DAMAGE,
  LUX_DAMAGE_GAIN,
  LUX_MAX_RADIUS,
  LUX_RADIUS,
  LUX_RADIUS_GAIN,
  LUX_TICK_INTERVAL,
} from '../settings/weapons';
import { distanceBetween } from '../shared/distanceBetween';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';

const ADAM_GOLD = 0xffd36a;

export class Aura {
  private beamIn = ADAM_BEAM_INTERVAL;
  private aura?: Phaser.GameObjects.Arc;
  private auraIn = 0;
  private immortal = false;
  level = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly enemies: EnemySystem) {}

  stats(level: number): { radius: number; damage: number } {
    const upgrades = Math.max(0, level - 1);
    return { radius: Math.min(LUX_MAX_RADIUS, LUX_RADIUS + LUX_RADIUS_GAIN * upgrades),
      damage: LUX_DAMAGE + LUX_DAMAGE_GAIN * upgrades };
  }

  update(seconds: number): void {
    if (!this.aura || this.level === 0) return;
    this.aura.setPosition(this.player.x, this.player.y);
    this.updateBeam(seconds);
    this.auraIn = Math.max(0, this.auraIn - seconds);
    if (this.auraIn > 0) return;
    this.auraIn = LUX_TICK_INTERVAL;
    const { radius, damage } = this.stats(this.level);
    for (let i = this.enemies.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.enemies.zombies[i];
      if (distanceBetween(zombie.body, this.player) <= radius + zombie.radius) {
        playCue(this.scene, 'ice');
        impact(this.scene, this.world, 'ice', zombie.body.x, zombie.body.y, 36);
        this.enemies.damageZombie(i, damage);
      }
    }
  }

  private updateBeam(seconds: number): void {
    if (!this.immortal) return;
    this.beamIn -= seconds;
    if (this.beamIn > 0) return;
    this.beamIn = ADAM_BEAM_INTERVAL;
    playCue(this.scene, 'adamShot');
    const endX = this.player.x + this.player.facing.x * ADAM_BEAM_LENGTH;
    const endY = this.player.y + this.player.facing.y * ADAM_BEAM_LENGTH;
    const beam = this.scene.add.graphics().setDepth(4).addToDisplayList(this.world);
    beam.lineStyle(ADAM_BEAM_WIDTH, ADAM_GOLD, 0.28).lineBetween(this.player.x, this.player.y, endX, endY)
      .lineStyle(7, 0xfff1b1, 0.9).lineBetween(this.player.x, this.player.y, endX, endY);
    this.scene.tweens.add({ targets: beam, alpha: 0, duration: ADAM_EFFECT.beamDuration, onComplete: () => beam.destroy() });
    for (let i = this.enemies.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.enemies.zombies[i];
      const dx = zombie.body.x - this.player.x; const dy = zombie.body.y - this.player.y;
      const along = dx * this.player.facing.x + dy * this.player.facing.y;
      const across = Math.abs(dx * this.player.facing.y - dy * this.player.facing.x);
      if (along >= 0 && along <= ADAM_BEAM_LENGTH && across <= ADAM_BEAM_WIDTH / 2 + zombie.radius) {
        this.enemies.damageZombie(i, ADAM_BEAM_DAMAGE);
      }
    }
  }

  setLevel(level: number, immortal: boolean): void {
    if (immortal && !this.immortal) playCue(this.scene, 'angel');
    this.immortal = immortal;
    this.level = level; this.auraIn = 0;
    if (level > 0) {
      const { radius } = this.stats(level);
      if (!this.aura) this.aura = this.scene.add.circle(this.player.x, this.player.y, radius)
        .setDepth(0.5).addToDisplayList(this.world);
      else this.aura.setRadius(radius);
      this.aura.setFillStyle(immortal ? ADAM_GOLD : 0x89dcff, 0.18)
        .setStrokeStyle(2, immortal ? ADAM_GOLD : 0xb6efff, 0.6);
    } else { this.aura?.destroy(); this.aura = undefined; }
    this.player.setAdamSkin(immortal);
    if (!immortal) this.beamIn = ADAM_BEAM_INTERVAL;
  }
}
