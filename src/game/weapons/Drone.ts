import { playCue } from '../combatEffects';
import { updateVisibility } from '../shared/updateVisibility';
import Phaser from 'phaser';
import {
  DRONE_BLAST_RADIUS,
  DRONE_BURST_DELAY,
  DRONE_BURST_DURATION,
  DRONE_COLOR,
  DRONE_FIRST_SPAWN_MAX,
  DRONE_FIRST_SPAWN_MIN,
  DRONE_FUSE_SECONDS,
  DRONE_PICKUP_DESPAWN_DISTANCE,
  DRONE_PICKUP_RADIUS,
  DRONE_PICKUP_SPAWN_DISTANCE,
  DRONE_PICKUP_TOP_MARGIN,
  DRONE_SPAWN_MAX,
  DRONE_SPAWN_MIN,
  DRONE_WAVE_DURATION,
} from '../settings/drone';
import { WORLD } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import type { State } from '../run/RunProgress';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';
import { explode } from './explode';

interface DroneHooks {
  state(): State;
  elapsed(): number;
}

export class Drone {
  private warning?: Phaser.GameObjects.Text;
  private dronePickup?: Phaser.GameObjects.Container;
  private charge?: { body: Phaser.GameObjects.Container; glow: Phaser.GameObjects.Arc; elapsed: number };
  private nextDronePickupAt: number;

  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly enemies: EnemySystem, private readonly hooks: DroneHooks) {
    this.nextDronePickupAt = Phaser.Math.Between(DRONE_FIRST_SPAWN_MIN, DRONE_FIRST_SPAWN_MAX);
  }

  private createDroneBody(x: number, y: number): Phaser.GameObjects.Container {
    return this.scene.add.container(x, y, [
      this.scene.add.image(0, 0, 'drone').setDisplaySize(44, 44),
    ]).addToDisplayList(this.world);
  }

  updateDronePickup(seconds: number): void {
    if (this.hooks.state() !== 'playing') return;
    if (this.charge) {
      this.updateCharge(seconds);
      return;
    }
    if (this.dronePickup && distanceBetween(this.dronePickup, this.player) > DRONE_PICKUP_DESPAWN_DISTANCE) {
      this.dronePickup.destroy(); this.dronePickup = undefined;
    }
    if (!this.dronePickup && this.hooks.elapsed() >= this.nextDronePickupAt) this.spawnDronePickup();
    if (this.dronePickup) updateVisibility(this.dronePickup, 40);
    if (this.dronePickup && distanceBetween(this.dronePickup, this.player) <= DRONE_PICKUP_RADIUS) {
      const body = this.dronePickup;
      this.dronePickup = undefined;
      const glow = this.scene.add.circle(0, 0, 26, 0xfff1c2, 0.22);
      body.setVisible(true).setPosition(this.player.x, this.player.y - 28).setDepth(5).add(glow);
      playCue(this.scene, 'drone');
      this.warning = this.scene.add.text(240, 118, 'СЕЙЧАС РВАНЕТ!', {
        fontFamily: 'system-ui', fontSize: '26px', fontStyle: '900', resolution: 2,
        color: '#ffe36b', stroke: '#631629', strokeThickness: 7,
      }).setOrigin(0.5).setDepth(8).addToDisplayList(this.ui);
      this.charge = { body, glow, elapsed: 0 };
    }
  }

  private updateCharge(seconds: number): void {
    const charge = this.charge;
    if (!charge) return;
    charge.elapsed += seconds;
    const progress = charge.elapsed / DRONE_FUSE_SECONDS;
    charge.body.setPosition(this.player.x, this.player.y - 28);
    if (Phaser.Math.Fuzzy.GreaterThan(progress, 1)) {
      this.warning?.destroy(); this.warning = undefined;
      charge.body.destroy();
      this.charge = undefined;
      explode(this.scene, this.world, this.enemies, this.player.x, this.player.y, DRONE_BLAST_RADIUS, 'lethal', DRONE_COLOR);
      this.animateBlast(this.player.x, this.player.y);
      return;
    }
    const pulse = (1 + Math.sin(progress * (4 + 8 * progress) * Math.PI)) / 2;
    this.warning?.setScale(1 + pulse * 0.08);
    charge.glow.setAlpha(0.2 + pulse * 0.55).setScale(1 + progress * 0.2);
  }

  private animateBlast(x: number, y: number): void {
    const wave = this.scene.add.circle(x, y, DRONE_BLAST_RADIUS, DRONE_COLOR, 0)
      .setStrokeStyle(5, DRONE_COLOR).setScale(0.15).setDepth(5).addToDisplayList(this.world);
    this.scene.tweens.add({ targets: wave, scale: 1, alpha: 0, duration: DRONE_WAVE_DURATION, ease: 'Cubic.Out',
      onComplete: () => wave.destroy() });

    const burstCount = 5;
    const spread = DRONE_BLAST_RADIUS * 0.65;
    for (let index = 0; index < burstCount; index += 1) {
      const angle = index * Math.PI * 2 / burstCount;
      const burst = this.scene.add.circle(x + Math.cos(angle) * spread, y + Math.sin(angle) * spread,
        18, 0xffbd6a, 0.8).setStrokeStyle(3, 0xfff2c5).setScale(0).setDepth(5).addToDisplayList(this.world);
      this.scene.tweens.add({ targets: burst, scale: 1.7, alpha: 0, delay: index * DRONE_BURST_DELAY, duration: DRONE_BURST_DURATION,
        onComplete: () => burst.destroy() });
    }
  }

  private spawnDronePickup(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * DRONE_PICKUP_SPAWN_DISTANCE,
      WORLD.left + DRONE_PICKUP_RADIUS, WORLD.right - DRONE_PICKUP_RADIUS);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * DRONE_PICKUP_SPAWN_DISTANCE,
      WORLD.top + DRONE_PICKUP_TOP_MARGIN, WORLD.bottom - DRONE_PICKUP_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= DRONE_PICKUP_RADIUS) {
      x = this.player.x + (this.player.x < WORLD.right / 2 ? DRONE_PICKUP_SPAWN_DISTANCE : -DRONE_PICKUP_SPAWN_DISTANCE);
      y = this.player.y;
    }
    this.dronePickup = this.createDroneBody(x, y).setDepth(1);
    this.dronePickup.addAt(this.scene.add.circle(0, 0, 24, DRONE_COLOR, 0.1).setStrokeStyle(2, DRONE_COLOR, 0.7), 0);
    this.nextDronePickupAt = this.hooks.elapsed() + Phaser.Math.Between(DRONE_SPAWN_MIN, DRONE_SPAWN_MAX);
  }
}
