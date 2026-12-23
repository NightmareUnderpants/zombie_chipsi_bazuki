import { updateVisibility } from '../shared/updateVisibility';
import Phaser from 'phaser';
import { PLAYER_RADIUS } from '../settings/player';
import { UI_SCALE } from '../settings/screen';
import {
  LEVEL_ZONE_DESPAWN_DISTANCE,
  LEVEL_ZONE_FIRST_MAX,
  LEVEL_ZONE_FIRST_MIN,
  LEVEL_ZONE_INTERVAL_MAX,
  LEVEL_ZONE_INTERVAL_MIN,
  LEVEL_ZONE_LIFETIME,
  LEVEL_ZONE_RADIUS,
  LEVEL_ZONE_SECONDS,
  LEVEL_ZONE_SPAWN_DISTANCE,
} from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import type { Player } from '../player/Player';
import type { State } from '../run/RunProgress';
import { nearbyPosition } from './nearbyPosition';

type Zone = { body: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text; progress: Phaser.GameObjects.Graphics; held: number; life: number };

export class LevelZone {
  private active?: Zone;
  private nextLevelZoneAt = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly getState: () => State,
    private readonly getElapsed: () => number, private readonly onComplete: (x: number, y: number) => void) {
    this.nextLevelZoneAt = Phaser.Math.Between(LEVEL_ZONE_FIRST_MIN, LEVEL_ZONE_FIRST_MAX);
  }

  updateSpawn(): void {
    if (!this.active && this.getElapsed() >= this.nextLevelZoneAt) this.spawnLevelZone();
  }

  private spawnLevelZone(): void {
    const point = nearbyPosition(this.player, {
      distance: LEVEL_ZONE_SPAWN_DISTANCE,
      margin: LEVEL_ZONE_RADIUS,
      minDistance: LEVEL_ZONE_RADIUS,
    });
    const ring = this.scene.add.circle(0, 0, LEVEL_ZONE_RADIUS, 0x8ce8ff, 0.08).setStrokeStyle(3, 0x8ce8ff, 0.6);
    const label = this.scene.add.text(0, 0, LEVEL_ZONE_SECONDS.toFixed(1), { resolution: UI_SCALE, fontSize: '38px', align: 'center',
      fontStyle: 'bold', color: '#b9ebff', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const progress = this.scene.add.graphics();
    const body = this.scene.add.container(point.x, point.y, [ring, label, progress]).setDepth(0.5).addToDisplayList(this.world);
    this.active = { body, label, progress, held: 0, life: LEVEL_ZONE_LIFETIME };
  }

  update(seconds: number): void {
    const zone = this.active;
    if (!zone || this.getState() !== 'playing') return;
    updateVisibility(zone.body, LEVEL_ZONE_RADIUS + 40);
    zone.life -= seconds;
    const distance = distanceBetween(zone.body, this.player);
    zone.held = distance <= LEVEL_ZONE_RADIUS - PLAYER_RADIUS ? zone.held + seconds : 0;
    if (zone.body.visible) {
      zone.label.setText(Math.max(0, LEVEL_ZONE_SECONDS - zone.held).toFixed(1));
      zone.progress.clear().lineStyle(5, 0x8ce8ff, 1).beginPath()
        .arc(0, 0, LEVEL_ZONE_RADIUS, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, zone.held / LEVEL_ZONE_SECONDS)).strokePath();
    }
    const completed = Phaser.Math.Fuzzy.GreaterThan(zone.held, LEVEL_ZONE_SECONDS);
    if (completed || zone.life <= 0 || distance > LEVEL_ZONE_DESPAWN_DISTANCE) {
      const { x, y } = zone.body;
      zone.body.destroy(); this.active = undefined;
      this.nextLevelZoneAt = this.getElapsed() + Phaser.Math.Between(LEVEL_ZONE_INTERVAL_MIN, LEVEL_ZONE_INTERVAL_MAX);
      if (completed) this.onComplete(x, y);
    }
  }
}
