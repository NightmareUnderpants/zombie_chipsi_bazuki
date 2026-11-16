import Phaser from 'phaser';
import {
  CHIP_ATTRACT_SPEED,
  CHIP_MAGNET_RADIUS,
  CHIP_PICKUP_RADIUS,
  CHIP_WORLD_MARGIN,
  CHIP_XP,
  CRYSTAL_PICKUP_RADIUS,
  CRYSTAL_REOPEN_DISTANCE,
  HEAL_PICKUP_AMOUNT,
  HEAL_PICKUP_DESPAWN_DISTANCE,
  HEAL_PICKUP_FIRST_MAX,
  HEAL_PICKUP_FIRST_MIN,
  HEAL_PICKUP_INTERVAL_MAX,
  HEAL_PICKUP_INTERVAL_MIN,
  HEAL_PICKUP_LIFETIME,
  HEAL_PICKUP_RADIUS,
  MAX_CHIPS,
  MAX_HEAL_PICKUPS,
} from '../settings/pickups';
import { COLORS, UI_SCALE } from '../settings/screen';
import { WORLD } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import { floatText } from '../ui/floatText';
import type { Player } from '../player/Player';
import type { State } from '../run/RunProgress';
import { nearbyPosition } from './nearbyPosition';

interface PickupHooks {
  state(): State;
  elapsed(): number;
  onScore(): void;
  onExperience(xp: number): void;
  onCrystal(crystal: Phaser.GameObjects.Container): void;
}

export class Pickups {
  private chips: Phaser.GameObjects.Container[] = [];
  readonly powerCrystalPickups: Phaser.GameObjects.Container[] = [];
  private readonly dismissedCrystals = new Set<Phaser.GameObjects.Container>();
  private healPickups: { body: Phaser.GameObjects.Container; life: number }[] = [];
  private nextHealAt = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly hooks: PickupHooks) {
    this.nextHealAt = Phaser.Math.Between(HEAL_PICKUP_FIRST_MIN, HEAL_PICKUP_FIRST_MAX);
  }

  update(seconds: number): void {
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      const pickup = this.healPickups[i]; pickup.life -= seconds;
      if (pickup.life <= 0 || distanceBetween(pickup.body, this.player) > HEAL_PICKUP_DESPAWN_DISTANCE) {
        pickup.body.destroy(); this.healPickups.splice(i, 1);
      }
    }
    if (this.hooks.elapsed() >= this.nextHealAt) {
      this.nextHealAt = this.hooks.elapsed() + Phaser.Math.Between(HEAL_PICKUP_INTERVAL_MIN, HEAL_PICKUP_INTERVAL_MAX);
      if (this.healPickups.length < MAX_HEAL_PICKUPS) this.spawnHealPickup();
    }
  }

  dropChips(x: number, y: number, xp = CHIP_XP): void {
    if (this.chips.length >= MAX_CHIPS) this.chips.shift()?.destroy();
    // Добыча всегда остаётся внутри доступного поля, даже при взрыве у края.
    x = Phaser.Math.Clamp(x, WORLD.left + CHIP_WORLD_MARGIN, WORLD.right - CHIP_WORLD_MARGIN);
    y = Phaser.Math.Clamp(y, WORLD.top + CHIP_WORLD_MARGIN, WORLD.bottom - CHIP_WORLD_MARGIN);
    this.chips.push(this.scene.add.container(x, y, [
      this.scene.add.rectangle(0, 0, 20, 25, 0xffd36a).setStrokeStyle(2, 0x71562a),
      this.scene.add.rectangle(0, -8, 18, 4, 0xe88e46),
      this.scene.add.ellipse(0, 2, 11, 8, 0xffefb4).setRotation(-0.4),
      this.scene.add.text(0, -27, xp > 1 ? `+${xp} XP` : '', { resolution: UI_SCALE, fontSize: '12px', color: COLORS.yellow,
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setData('xp', xp).setDepth(1).addToDisplayList(this.world));
  }

  collectChips(seconds: number): void {
    for (let i = this.chips.length - 1; i >= 0; i -= 1) {
      const chip = this.chips[i];
      const distance = distanceBetween(chip, this.player);
      if (distance <= CHIP_MAGNET_RADIUS && distance > CHIP_PICKUP_RADIUS) {
        const step = Math.min(CHIP_ATTRACT_SPEED * seconds, distance);
        chip.x += (this.player.x - chip.x) / distance * step;
        chip.y += (this.player.y - chip.y) / distance * step;
      }
      if (distanceBetween(chip, this.player) > CHIP_PICKUP_RADIUS) continue;
      this.hooks.onScore();
      const xp = Number(chip.getData('xp')) || CHIP_XP;
      this.chips[i].destroy(); this.chips.splice(i, 1);
      floatText(this.scene, this.world, this.player.x, this.player.y - 30, `+${xp} опыт`, COLORS.yellow);
      this.hooks.onExperience(xp);
      if (this.hooks.state() !== 'playing') break;
    }
  }

  dropPowerCrystal(x: number, y: number): void {
    const body = this.scene.add.container(x, y, [
      this.scene.add.circle(0, 0, 26, 0xb987ff, 0.16).setStrokeStyle(2, 0xddb9ff),
      this.scene.add.polygon(0, 0, [0, -23, 16, -8, 10, 18, 0, 26, -10, 18, -16, -8], 0xb987ff)
        .setStrokeStyle(2, 0xf2dfff),
      this.scene.add.text(0, -39, 'КРИСТАЛ СИЛЫ ТАНОСА', { resolution: UI_SCALE, fontSize: '11px', fontStyle: 'bold',
        color: '#ddb9ff', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(2.5).addToDisplayList(this.world);
    this.powerCrystalPickups.push(body);
  }

  collectMapPickups(): void {
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      if (distanceBetween(this.healPickups[i].body, this.player) > HEAL_PICKUP_RADIUS) continue;
      this.healPlayer(HEAL_PICKUP_AMOUNT);
      this.healPickups[i].body.destroy(); this.healPickups.splice(i, 1);
    }
    for (const crystal of this.dismissedCrystals) {
      if (!this.powerCrystalPickups.includes(crystal) || distanceBetween(crystal, this.player) > CRYSTAL_REOPEN_DISTANCE) {
        this.dismissedCrystals.delete(crystal);
      }
    }
    for (const crystal of this.powerCrystalPickups) {
      if (this.dismissedCrystals.has(crystal) || distanceBetween(crystal, this.player) > CRYSTAL_PICKUP_RADIUS) continue;
      this.hooks.onCrystal(crystal); return;
    }
  }

  nearbyPowerCrystal(): Phaser.GameObjects.Container | undefined {
    return this.powerCrystalPickups.reduce<Phaser.GameObjects.Container | undefined>((nearest, crystal) => {
      if (distanceBetween(crystal, this.player) > CRYSTAL_PICKUP_RADIUS) return nearest;
      return !nearest || distanceBetween(crystal, this.player) < distanceBetween(nearest, this.player) ? crystal : nearest;
    }, undefined);
  }


  containsCrystal(crystal: Phaser.GameObjects.Container): boolean {
    return this.powerCrystalPickups.includes(crystal);
  }

  consumeCrystal(crystal: Phaser.GameObjects.Container): void {
    const index = this.powerCrystalPickups.indexOf(crystal);
    if (index < 0) return;
    crystal.destroy();
    this.powerCrystalPickups.splice(index, 1);
  }

  dismissCrystal(crystal: Phaser.GameObjects.Container): void {
    if (this.containsCrystal(crystal)) this.dismissedCrystals.add(crystal);
  }

  private spawnHealPickup(): void {
    const point = nearbyPosition(this.player);
    const body = this.scene.add.container(point.x, point.y, [
      this.scene.add.rectangle(0, 0, 24, 30, 0xd95650).setStrokeStyle(2, 0xffbcb0),
      this.scene.add.rectangle(0, 0, 14, 5, 0xfff1b1), this.scene.add.rectangle(0, 0, 5, 14, 0xfff1b1),
      this.scene.add.text(0, -30, `+${HEAL_PICKUP_AMOUNT} ХП`, { resolution: UI_SCALE, fontSize: '12px', color: '#ffbcb0',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(1).addToDisplayList(this.world);
    this.healPickups.push({ body, life: HEAL_PICKUP_LIFETIME });
  }

  healPlayer(amount: number): void {
    const gain = this.player.heal(amount);
    if (gain > 0) floatText(this.scene, this.world, this.player.x, this.player.y - 30, `+${gain} ХП`, '#72edaf');
  }

}
