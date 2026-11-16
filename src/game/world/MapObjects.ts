import Phaser from 'phaser';
import { LEVEL_ZONE_CHIPS_MIN, LEVEL_ZONE_CHIPS_MAX, LEVEL_ZONE_CHIP_SPREAD } from '../settings/world';
import type { Player } from '../player/Player';
import type { State } from '../run/RunProgress';
import { Pickups } from './Pickups';
import { Coffins } from './Coffins';
import { LevelZone } from './LevelZone';
import { UpgradeStation } from './UpgradeStation';

interface MapHooks {
  state(): State;
  elapsed(): number;
  onScore(): void;
  onExperience(xp: number): void;
  onCrystal(crystal: Phaser.GameObjects.Container): void;
  onInteractions(): void;
}

export class MapObjects {
  readonly pickups: Pickups;
  readonly coffins: Coffins;
  readonly levelZone: LevelZone;
  readonly station: UpgradeStation;

  constructor(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, player: Player, private readonly hooks: MapHooks) {
    this.pickups = new Pickups(scene, world, player, hooks);
    this.coffins = new Coffins(scene, world, player, {
      state: hooks.state,
      elapsed: hooks.elapsed,
      onInteractions: hooks.onInteractions,
      healPlayer: amount => this.pickups.healPlayer(amount),
    });
    this.levelZone = new LevelZone(scene, world, player, hooks.state, hooks.elapsed, (x, y) => {
      const count = Phaser.Math.Between(LEVEL_ZONE_CHIPS_MIN, LEVEL_ZONE_CHIPS_MAX);
      for (let i = 0; i < count; i += 1) {
        const angle = i * Math.PI * 2 / count;
        this.pickups.dropChips(x + Math.cos(angle) * LEVEL_ZONE_CHIP_SPREAD, y + Math.sin(angle) * LEVEL_ZONE_CHIP_SPREAD);
      }
    });
    this.station = new UpgradeStation(scene, world, player, hooks);
  }

  updateEvents(seconds: number): void {
    this.pickups.update(seconds);
    this.coffins.update(seconds);
    this.levelZone.updateSpawn();
    this.hooks.onInteractions();
  }
}
