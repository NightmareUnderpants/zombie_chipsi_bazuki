import Phaser from 'phaser';
import * as C from './gameConfig';
import { distanceBetween, pointerInArena } from './utils';
import type { FlyingDrone, State } from './types';

import type { Player } from './Player';
import type { Weapons } from './Weapons';

interface DroneHooks {
  state(): State;
  elapsed(): number;
  stopControls(): void;
}

export class Drone {
  private droneCharge = false;
  private dronePickup?: Phaser.GameObjects.Container;
  private nextDronePickupAt = 0;
  private drones: FlyingDrone[] = [];
  droneAiming = false;
  droneAimPointerId: number | null = null;
  private droneTarget?: Phaser.Math.Vector2;
  private dronePreview!: Phaser.GameObjects.Graphics;
  private droneHint!: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    ui: Phaser.GameObjects.Layer, readonly player: Player, readonly weapons: Weapons, private readonly hooks: DroneHooks) {
    this.nextDronePickupAt = Phaser.Math.Between(C.DRONE_FIRST_SPAWN_MIN, C.DRONE_FIRST_SPAWN_MAX);
    this.dronePreview = scene.add.graphics().setDepth(6).addToDisplayList(world);
    this.droneHint = scene.add.container(240, C.ARENA.top + 22, [
      scene.add.rectangle(0, 0, 432, 34, 0x15271e, 0.95).setStrokeStyle(1, C.DRONE_COLOR),
      scene.add.text(0, 0, 'FPV: укажи цель · Отпусти для запуска', { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '13px', color: '#b9ebff' }).setOrigin(0.5),
    ]).setDepth(8.5).setVisible(false).addToDisplayList(ui);
  }
  private get state(): State { return this.hooks.state(); }
  private get elapsed(): number { return this.hooks.elapsed(); }
  private beginDroneAim(): void {
    if (this.state !== 'playing' || !this.droneCharge) return;
    this.hooks.stopControls(); this.droneAiming = true; this.updateDroneAimPreview();
  }

  cancelDroneAim(): void {
    this.droneAiming = false; this.droneAimPointerId = null; this.droneTarget = undefined;
    this.dronePreview.clear(); this.updateDroneAimPreview();
  }

  updateDroneTarget(pointer: Phaser.Input.Pointer): void {
    if (!this.droneAiming || !pointerInArena(pointer)) return;
    // Координаты цели берём из камеры мира, а не из неподвижного интерфейса.
    const point = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
    point.x = Phaser.Math.Clamp(point.x, C.WORLD.left, C.WORLD.right);
    point.y = Phaser.Math.Clamp(point.y, C.WORLD.top, C.WORLD.bottom);
    const offset = point.clone().subtract(new Phaser.Math.Vector2(this.player.x, this.player.y));
    if (offset.length() > C.DRONE_MAX_RANGE) point.set(this.player.x, this.player.y).add(offset.setLength(C.DRONE_MAX_RANGE));
    this.droneTarget = point; this.updateDroneAimPreview();
  }

  updateDroneAimPreview(): void {
    this.droneHint.setVisible(this.droneAiming && this.state === 'playing');
    this.dronePreview.clear();
    if (!this.droneAiming || !this.droneTarget) return;
    const { x, y } = this.droneTarget;
    this.dronePreview.fillStyle(C.DRONE_COLOR, 0.08).fillCircle(x, y, C.DRONE_BLAST_RADIUS)
      .lineStyle(2, C.DRONE_COLOR, 0.8).strokeCircle(x, y, C.DRONE_BLAST_RADIUS)
      .lineBetween(this.player.x, this.player.y, x, y)
      .lineBetween(x - 9, y, x + 9, y).lineBetween(x, y - 9, x, y + 9);
  }

  launchDrone(): void {
    if (this.state !== 'playing' || !this.droneAiming || !this.droneTarget || !this.droneCharge) return;
    const { x, y } = this.droneTarget;
    const body = this.createDroneBody(this.player.x, this.player.y)
      .setRotation(Math.atan2(y - this.player.y, x - this.player.x)).setDepth(4);
    const marker = this.scene.add.circle(x, y, C.DRONE_BLAST_RADIUS, C.DRONE_COLOR, 0.03).setStrokeStyle(1, C.DRONE_COLOR, 0.45)
      .setDepth(1.5).addToDisplayList(this.world);
    this.drones.push({ body, marker, targetX: x, targetY: y, radius: C.DRONE_BLAST_RADIUS, damage: C.DRONE_DAMAGE });
    this.droneCharge = false; this.cancelDroneAim();
  }

  private createDroneBody(x: number, y: number): Phaser.GameObjects.Container {
    return this.scene.add.container(x, y, [
      this.scene.add.rectangle(0, 0, 30, 4, 0x527e8b).setRotation(0.65),
      this.scene.add.rectangle(0, 0, 30, 4, 0x527e8b).setRotation(-0.65),
      ...[[-12, -9], [-12, 9], [12, -9], [12, 9]].map(([px, py]) =>
        this.scene.add.circle(px, py, 7, 0x15271e).setStrokeStyle(2, C.DRONE_COLOR)),
      this.scene.add.rectangle(0, 0, 16, 10, C.DRONE_COLOR), this.scene.add.circle(9, 0, 3, 0xf3edda),
    ]).addToDisplayList(this.world);
  }

  updateDronePickup(): void {
    if (this.state !== 'playing') return;
    if (this.dronePickup && distanceBetween(this.dronePickup, this.player) > C.DRONE_PICKUP_DESPAWN_DISTANCE) {
      this.dronePickup.destroy(); this.dronePickup = undefined;
    }
    if (!this.dronePickup && !this.droneCharge && this.elapsed >= this.nextDronePickupAt) this.spawnDronePickup();
    if (!this.droneCharge && this.dronePickup && distanceBetween(this.dronePickup, this.player) <= C.DRONE_PICKUP_RADIUS) {
      this.dronePickup.destroy(); this.dronePickup = undefined; this.droneCharge = true;
    }
    // После паузы/прокачки заряженная активка снова предлагает выбрать цель.
    if (this.droneCharge && !this.droneAiming) this.beginDroneAim();
  }

  private spawnDronePickup(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * C.DRONE_PICKUP_SPAWN_DISTANCE,
      C.WORLD.left + C.DRONE_PICKUP_RADIUS, C.WORLD.right - C.DRONE_PICKUP_RADIUS);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * C.DRONE_PICKUP_SPAWN_DISTANCE,
      C.WORLD.top + C.DRONE_PICKUP_TOP_MARGIN, C.WORLD.bottom - C.DRONE_PICKUP_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= C.DRONE_PICKUP_RADIUS) {
      x = this.player.x + (this.player.x < C.WORLD.right / 2 ? C.DRONE_PICKUP_SPAWN_DISTANCE : -C.DRONE_PICKUP_SPAWN_DISTANCE);
      y = this.player.y;
    }
    this.dronePickup = this.createDroneBody(x, y).setDepth(1);
    this.dronePickup.addAt(this.scene.add.circle(0, 0, 24, C.DRONE_COLOR, 0.1).setStrokeStyle(2, C.DRONE_COLOR, 0.7), 0);
    this.dronePickup.add(this.scene.add.text(0, -35, 'FPV · АКТИВКА\nПОДБЕРИ И ВЫБЕРИ ЦЕЛЬ', { resolution: C.UI_SCALE,
      fontFamily: 'system-ui', fontSize: '11px', fontStyle: 'bold', color: '#b9ebff', align: 'center',
      stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1));
    this.nextDronePickupAt = this.elapsed + Phaser.Math.Between(C.DRONE_SPAWN_MIN, C.DRONE_SPAWN_MAX);
  }

  moveDrones(seconds: number): void {
    for (let i = this.drones.length - 1; i >= 0; i -= 1) {
      const drone = this.drones[i];
      const dx = drone.targetX - drone.body.x;
      const dy = drone.targetY - drone.body.y;
      const distance = Math.hypot(dx, dy);
      const step = C.DRONE_SPEED * seconds;
      if (distance > step) {
        drone.body.x += dx / distance * step; drone.body.y += dy / distance * step;
        continue;
      }
      this.weapons.explode(drone.targetX, drone.targetY, drone.radius, drone.damage, C.DRONE_COLOR);
      drone.body.destroy(); drone.marker.destroy(); this.drones.splice(i, 1);
    }
  }
}
