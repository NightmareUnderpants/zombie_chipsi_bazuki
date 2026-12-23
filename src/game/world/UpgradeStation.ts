import { updateVisibility } from '../shared/updateVisibility';
import Phaser from 'phaser';
import { UI_FONT_FAMILY, UI_SCALE } from '../settings/screen';
import {
  UPGRADER_DESPAWN_DISTANCE,
  UPGRADER_FIRST_SPAWN_MAX,
  UPGRADER_FIRST_SPAWN_MIN,
  UPGRADER_INTERACT_DISTANCE,
  UPGRADER_SPAWN_DISTANCE_MAX,
  UPGRADER_SPAWN_DISTANCE_MIN,
  UPGRADER_SPAWN_MAX,
  UPGRADER_SPAWN_MIN,
  UPGRADER_WORLD_MARGIN,
} from '../settings/station';
import { WORLD } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import { floatText } from '../ui/floatText';
import type { Player } from '../player/Player';
import type { State } from '../run/RunProgress';

interface StationHooks {
  state(): State;
  elapsed(): number;
  onInteractions(): void;
}

export class UpgradeStation {
  body?: Phaser.GameObjects.Container;
  private nextUpgraderAt = Phaser.Math.Between(UPGRADER_FIRST_SPAWN_MIN, UPGRADER_FIRST_SPAWN_MAX);

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly hooks: StationHooks) {}

  canUse(): boolean {
    return this.hooks.state() === 'playing' && this.body !== undefined
      && distanceBetween(this.body, this.player) <= UPGRADER_INTERACT_DISTANCE;
  }

  update(): void {
    if (this.body && distanceBetween(this.body, this.player) > UPGRADER_DESPAWN_DISTANCE) {
      this.body.destroy(); this.body = undefined;
    }
    if (!this.body && this.hooks.elapsed() >= this.nextUpgraderAt) this.spawnUpgrader();
    if (this.body) updateVisibility(this.body, 95);
    this.hooks.onInteractions();
  }

  private spawnUpgrader(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const distance = Phaser.Math.Between(UPGRADER_SPAWN_DISTANCE_MIN, UPGRADER_SPAWN_DISTANCE_MAX);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * distance, WORLD.left + UPGRADER_WORLD_MARGIN.left, WORLD.right - UPGRADER_WORLD_MARGIN.right);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * distance, WORLD.top + UPGRADER_WORLD_MARGIN.top, WORLD.bottom - UPGRADER_WORLD_MARGIN.bottom);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < UPGRADER_INTERACT_DISTANCE) {
      x = this.player.x + (this.player.x < WORLD.right / 2 ? distance : -distance);
      y = this.player.y;
    }
    this.body = this.scene.add.container(x, y, [
      this.scene.add.ellipse(0, 28, 66, 20, 0x101f18, 0.6),
      this.scene.add.rectangle(0, 4, 52, 52, 0x263d35).setStrokeStyle(3, 0xb6ef42),
      this.scene.add.text(0, 0, '⇧', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '40px',
        fontStyle: 'bold', color: '#b6ef42' }).setOrigin(0.5),
      this.scene.add.text(0, -42, 'АПГРЕЙДЕР', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '15px',
        fontStyle: 'bold', color: '#b6ef42', stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5),
    ]).setDepth(1).addToDisplayList(this.world);
    this.nextUpgraderAt = this.hooks.elapsed() + Phaser.Math.Between(UPGRADER_SPAWN_MIN, UPGRADER_SPAWN_MAX);
    floatText(this.scene, this.world, this.player.x, this.player.y - 45, 'Апгрейдер появился рядом!', '#b6ef42');
  }
}
