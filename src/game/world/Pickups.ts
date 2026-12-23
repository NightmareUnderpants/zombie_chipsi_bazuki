import { playCue } from '../combatEffects';
import { updateVisibility } from '../shared/updateVisibility';
import { XP_BOOST_SECONDS, XP_MULTIPLIER } from '../settings/run';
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
  MAGNET_ATTRACT_SPEED,
  MAGNET_DROP_CHANCE,
  MAGNET_FIRST_SECONDS,
  MAGNET_PICKUP_RADIUS,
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
  private readonly magnets: Phaser.GameObjects.Container[] = [];
  readonly powerCrystalPickups: Phaser.GameObjects.Container[] = [];
  private readonly dismissedCrystals = new Set<Phaser.GameObjects.Container>();
  private healPickups: { body: Phaser.GameObjects.Container; life: number }[] = [];
  private nextHealAt = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly hooks: PickupHooks) {
    this.nextHealAt = Phaser.Math.Between(HEAL_PICKUP_FIRST_MIN, HEAL_PICKUP_FIRST_MAX);
  }

  update(seconds: number): void {
    for (const crystal of this.powerCrystalPickups) updateVisibility(crystal, 90);
    for (const magnet of this.magnets) updateVisibility(magnet, 28);
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      const pickup = this.healPickups[i];
      updateVisibility(pickup.body, 48); pickup.life -= seconds;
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
    const chip = this.scene.add.container(x, y, [
      this.scene.add.image(0, 0, 'chips').setDisplaySize(36, 36),
    ]).setData('xp', xp).setDepth(1).addToDisplayList(this.world);
    if (xp > CHIP_XP) {
      chip.add(this.scene.add.text(0, -27, `+${xp * (this.hooks.elapsed() >= XP_BOOST_SECONDS ? XP_MULTIPLIER : 1)} XP`, {
        resolution: UI_SCALE, fontSize: '12px', color: COLORS.yellow, stroke: '#15271e', strokeThickness: 3,
      }).setOrigin(0.5));
    }
    updateVisibility(chip, 42);
    this.chips.push(chip);
  }

  collectChips(seconds: number): void {
    for (let i = this.chips.length - 1; i >= 0; i -= 1) {
      const chip = this.chips[i];
      updateVisibility(chip, 42);
      const distance = distanceBetween(chip, this.player);
      const attracted = chip.getData('attracted') === true;
      if (!attracted && distance > CHIP_MAGNET_RADIUS) continue;
      if (distance > CHIP_PICKUP_RADIUS) {
        const speed = attracted ? MAGNET_ATTRACT_SPEED : CHIP_ATTRACT_SPEED;
        const step = Math.min(speed * seconds, distance);
        if (distance - step > CHIP_PICKUP_RADIUS) {
          chip.x += (this.player.x - chip.x) / distance * step;
          chip.y += (this.player.y - chip.y) / distance * step;
          continue;
        }
      }
      this.hooks.onScore();
      const xp = (Number(chip.getData('xp')) || CHIP_XP)
        * (this.hooks.elapsed() >= XP_BOOST_SECONDS ? XP_MULTIPLIER : 1);
      this.chips[i].destroy(); this.chips.splice(i, 1);
      floatText(this.scene, this.world, this.player.x, this.player.y - 30, `+${xp} опыт`, COLORS.yellow);
      this.hooks.onExperience(xp);
      if (this.hooks.state() !== 'playing') break;
    }
  }

  tryDropMagnet(x: number, y: number): void {
    if (this.hooks.elapsed() < MAGNET_FIRST_SECONDS || Math.random() >= MAGNET_DROP_CHANCE) return;
    const body = this.scene.add.container(x, y, [
      this.scene.add.circle(0, 0, 17, 0x21352d).setStrokeStyle(2, 0x9deaff),
      this.scene.add.rectangle(0, 7, 19, 6, 0xe65054),
      this.scene.add.rectangle(-7, 0, 6, 14, 0xe65054),
      this.scene.add.rectangle(7, 0, 6, 14, 0xe65054),
      this.scene.add.rectangle(-7, -7, 6, 5, 0xd9f1ff),
      this.scene.add.rectangle(7, -7, 6, 5, 0xd9f1ff),
    ]).setDepth(2).addToDisplayList(this.world);
    this.magnets.push(body);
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
    for (let i = this.magnets.length - 1; i >= 0; i -= 1) {
      const magnet = this.magnets[i];
      if (distanceBetween(magnet, this.player) > MAGNET_PICKUP_RADIUS) continue;
      playCue(this.scene, 'magnet');
      magnet.destroy(); this.magnets.splice(i, 1);
      for (const chip of this.chips) chip.setData('attracted', true);
    }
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
      this.scene.add.image(0, 0, 'heal').setDisplaySize(36, 36),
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
