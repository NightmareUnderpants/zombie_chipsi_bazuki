import Phaser from 'phaser';
import * as C from './gameConfig';
import { distanceBetween, floatText } from './utils';
import type { HelperKind, Helper, LevelZone, Coffin, State } from './types';

import type { Player } from './Player';

interface MapHooks {
  state(): State;
  elapsed(): number;
  onScore(): void;
  onExperience(xp: number): void;
  onLevel(): void;
  onCrystal(crystal: Phaser.GameObjects.Container): void;
  onInteractions(): void;
}

export class MapObjects {
  private chips: Phaser.GameObjects.Container[] = [];
  powerCrystalPickups: Phaser.GameObjects.Container[] = [];
  dismissedCrystals = new Set<Phaser.GameObjects.Container>();
  private healPickups: { body: Phaser.GameObjects.Container; life: number }[] = [];
  private nextHealAt = 0;
  coffins: Coffin[] = [];
  private nextCoffinAt = C.COFFIN_FIRST_SECONDS;
  helper?: Helper;
  private levelZone?: LevelZone;
  private nextLevelZoneAt = 0;
  upgrader?: Phaser.GameObjects.Container;
  private nextUpgraderAt = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    readonly player: Player, private readonly hooks: MapHooks) {
    this.nextHealAt = Phaser.Math.Between(C.HEAL_PICKUP_FIRST_MIN, C.HEAL_PICKUP_FIRST_MAX);
    this.nextLevelZoneAt = Phaser.Math.Between(C.LEVEL_ZONE_FIRST_MIN, C.LEVEL_ZONE_FIRST_MAX);
    this.nextUpgraderAt = Phaser.Math.Between(C.UPGRADER_FIRST_SPAWN_MIN, C.UPGRADER_FIRST_SPAWN_MAX);
  }
  private get state(): State { return this.hooks.state(); }
  private get elapsed(): number { return this.hooks.elapsed(); }
  dropChips(x: number, y: number, xp = C.CHIP_XP): void {
    if (this.chips.length >= C.MAX_CHIPS) this.chips.shift()?.destroy();
    // Добыча всегда остаётся внутри доступного поля, даже при взрыве у края.
    x = Phaser.Math.Clamp(x, C.WORLD.left + C.CHIP_WORLD_MARGIN, C.WORLD.right - C.CHIP_WORLD_MARGIN);
    y = Phaser.Math.Clamp(y, C.WORLD.top + C.CHIP_WORLD_MARGIN, C.WORLD.bottom - C.CHIP_WORLD_MARGIN);
    this.chips.push(this.scene.add.container(x, y, [
      this.scene.add.rectangle(0, 0, 20, 25, 0xffd36a).setStrokeStyle(2, 0x71562a),
      this.scene.add.rectangle(0, -8, 18, 4, 0xe88e46),
      this.scene.add.ellipse(0, 2, 11, 8, 0xffefb4).setRotation(-0.4),
      this.scene.add.text(0, -27, xp > 1 ? `+${xp} XP` : '', { resolution: C.UI_SCALE, fontSize: '12px', color: C.COLORS.yellow,
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setData('xp', xp).setDepth(1).addToDisplayList(this.world));
  }

  collectChips(seconds: number): void {
    for (let i = this.chips.length - 1; i >= 0; i -= 1) {
      const chip = this.chips[i];
      const distance = distanceBetween(chip, this.player);
      if (distance <= C.CHIP_MAGNET_RADIUS && distance > C.CHIP_PICKUP_RADIUS) {
        const step = Math.min(C.CHIP_ATTRACT_SPEED * seconds, distance);
        chip.x += (this.player.x - chip.x) / distance * step;
        chip.y += (this.player.y - chip.y) / distance * step;
      }
      if (distanceBetween(chip, this.player) > C.CHIP_PICKUP_RADIUS) continue;
      this.hooks.onScore();
      const xp = Number(chip.getData('xp')) || C.CHIP_XP;
      this.chips[i].destroy(); this.chips.splice(i, 1);
      floatText(this.scene, this.world, this.player.x, this.player.y - 30, `+${xp} опыт`, C.COLORS.yellow);
      this.hooks.onExperience(xp);
      if (this.state !== 'playing') break;
    }
  }

  dropPowerCrystal(x: number, y: number): void {
    const body = this.scene.add.container(x, y, [
      this.scene.add.circle(0, 0, 26, 0xb987ff, 0.16).setStrokeStyle(2, 0xddb9ff),
      this.scene.add.polygon(0, 0, [0, -23, 16, -8, 10, 18, 0, 26, -10, 18, -16, -8], 0xb987ff)
        .setStrokeStyle(2, 0xf2dfff),
      this.scene.add.text(0, -39, 'КРИСТАЛ СИЛЫ ТАНОСА', { resolution: C.UI_SCALE, fontSize: '11px', fontStyle: 'bold',
        color: '#ddb9ff', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(2.5).addToDisplayList(this.world);
    this.powerCrystalPickups.push(body);
  }

  collectMapPickups(): void {
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      if (distanceBetween(this.healPickups[i].body, this.player) > C.HEAL_PICKUP_RADIUS) continue;
      this.healPlayer(C.HEAL_PICKUP_AMOUNT);
      this.healPickups[i].body.destroy(); this.healPickups.splice(i, 1);
    }
    for (const crystal of this.dismissedCrystals) {
      if (!this.powerCrystalPickups.includes(crystal) || distanceBetween(crystal, this.player) > C.CRYSTAL_REOPEN_DISTANCE) {
        this.dismissedCrystals.delete(crystal);
      }
    }
    for (const crystal of this.powerCrystalPickups) {
      if (this.dismissedCrystals.has(crystal) || distanceBetween(crystal, this.player) > C.CRYSTAL_PICKUP_RADIUS) continue;
      this.hooks.onCrystal(crystal); return;
    }
  }

  nearbyPowerCrystal(): Phaser.GameObjects.Container | undefined {
    return this.powerCrystalPickups.reduce<Phaser.GameObjects.Container | undefined>((nearest, crystal) => {
      if (distanceBetween(crystal, this.player) > C.CRYSTAL_PICKUP_RADIUS) return nearest;
      return !nearest || distanceBetween(crystal, this.player) < distanceBetween(nearest, this.player) ? crystal : nearest;
    }, undefined);
  }

  private nearbyPosition(distance = C.MAP_OBJECT_SPAWN_DISTANCE): Phaser.Math.Vector2 {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const point = new Phaser.Math.Vector2(
      Phaser.Math.Clamp(this.player.x + Math.cos(angle) * distance, C.WORLD.left + C.MAP_OBJECT_WORLD_MARGIN, C.WORLD.right - C.MAP_OBJECT_WORLD_MARGIN),
      Phaser.Math.Clamp(this.player.y + Math.sin(angle) * distance, C.WORLD.top + C.MAP_OBJECT_WORLD_MARGIN, C.WORLD.bottom - C.MAP_OBJECT_WORLD_MARGIN));
    if (point.distance(new Phaser.Math.Vector2(this.player.x, this.player.y)) < C.MAP_OBJECT_MIN_PLAYER_DISTANCE) {
      point.set(this.player.x + (this.player.x < C.WORLD.right / 2 ? distance : -distance), this.player.y);
    }
    return point;
  }

  updateMapEvents(seconds: number): void {
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      const pickup = this.healPickups[i]; pickup.life -= seconds;
      if (pickup.life <= 0 || distanceBetween(pickup.body, this.player) > C.HEAL_PICKUP_DESPAWN_DISTANCE) {
        pickup.body.destroy(); this.healPickups.splice(i, 1);
      }
    }
    if (this.elapsed >= this.nextHealAt) {
      this.nextHealAt = this.elapsed + Phaser.Math.Between(C.HEAL_PICKUP_INTERVAL_MIN, C.HEAL_PICKUP_INTERVAL_MAX);
      if (this.healPickups.length < C.MAX_HEAL_PICKUPS) this.spawnHealPickup();
    }
    let expiredCoffins = 0;
    for (let i = this.coffins.length - 1; i >= 0; i -= 1) {
      const coffin = this.coffins[i]; coffin.life -= seconds;
      coffin.label.setText(`ГРОБ · ${Math.max(0, Math.ceil(coffin.life))} с`);
      if (coffin.life > 0) continue;
      coffin.body.destroy(); this.coffins.splice(i, 1); expiredCoffins += 1;
    }
    // Не найденный за две минуты гроб заменяется сразу, даже между минутными спавнами.
    for (let i = 0; i < expiredCoffins; i += 1) this.spawnCoffin();
    if (this.elapsed >= this.nextCoffinAt) {
      this.nextCoffinAt += C.COFFIN_INTERVAL;
      this.spawnCoffin();
    }
    if (!this.levelZone && this.elapsed >= this.nextLevelZoneAt) this.spawnLevelZone();
    this.hooks.onInteractions();
  }

  private spawnHealPickup(): void {
    const point = this.nearbyPosition();
    const body = this.scene.add.container(point.x, point.y, [
      this.scene.add.rectangle(0, 0, 24, 30, 0xd95650).setStrokeStyle(2, 0xffbcb0),
      this.scene.add.rectangle(0, 0, 14, 5, 0xfff1b1), this.scene.add.rectangle(0, 0, 5, 14, 0xfff1b1),
      this.scene.add.text(0, -30, `+${C.HEAL_PICKUP_AMOUNT} ХП`, { resolution: C.UI_SCALE, fontSize: '12px', color: '#ffbcb0',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(1).addToDisplayList(this.world);
    this.healPickups.push({ body, life: C.HEAL_PICKUP_LIFETIME });
  }

  private healPlayer(amount: number): void {
    const gain = this.player.heal(amount);
    if (gain > 0) floatText(this.scene, this.world, this.player.x, this.player.y - 30, `+${gain} ХП`, '#72edaf');
  }

  private spawnCoffin(): void {
    if (this.coffins.length >= C.MAX_COFFINS) return;
    const x = Phaser.Math.Between(C.WORLD.left + C.MAP_OBJECT_WORLD_MARGIN, C.WORLD.right - C.MAP_OBJECT_WORLD_MARGIN);
    const y = Phaser.Math.Between(C.WORLD.top + C.MAP_OBJECT_WORLD_MARGIN, C.WORLD.bottom - C.MAP_OBJECT_WORLD_MARGIN);
    const label = this.scene.add.text(0, -53, `ГРОБ · ${C.COFFIN_LIFETIME} с`, { resolution: C.UI_SCALE, fontSize: '12px', color: '#ffdf6a',
      stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const body = this.scene.add.container(x, y, [
      this.scene.add.rectangle(0, 0, 42, 74, 0x5c3b32).setStrokeStyle(3, 0xd7b576),
      this.scene.add.rectangle(0, -9, 22, 5, 0xd7b576), this.scene.add.rectangle(0, -4, 5, 31, 0xd7b576),
      label,
    ]).setDepth(1).addToDisplayList(this.world);
    this.coffins.push({ body, label, life: C.COFFIN_LIFETIME });
    floatText(this.scene, this.world, this.player.x, this.player.y - 55, 'На карте появился гроб!', '#ffdf6a');
  }

  private nearbyCoffin(): Coffin | undefined {
    return this.coffins.reduce<Coffin | undefined>((nearest, coffin) => {
      if (distanceBetween(coffin.body, this.player) > C.COFFIN_INTERACT_DISTANCE) return nearest;
      return !nearest || distanceBetween(coffin.body, this.player) < distanceBetween(nearest.body, this.player) ? coffin : nearest;
    }, undefined);
  }

  canUseCoffin(): boolean {
    return this.state === 'playing' && this.nearbyCoffin() !== undefined;
  }

  helperName(kind: HelperKind): string {
    return C.HELPER_NAMES[kind];
  }

  helperEffect(kind: HelperKind): string {
    return kind === 'lenin' ? `АТАКА ×${C.HELPER_ATTACK_FACTOR.toLocaleString('ru-RU')}`
      : kind === 'mafanya' ? 'ЛЕЧЕНИЕ' : `СКОРОСТЬ ×${C.HELPER_SPEED_FACTOR.toLocaleString('ru-RU')}`;
  }

  openCoffin(): void {
    if (!this.canUseCoffin()) return;
    const coffin = this.nearbyCoffin();
    if (!coffin) return;
    coffin.body.destroy(); this.coffins.splice(this.coffins.indexOf(coffin), 1);
    this.spawnHelper(Phaser.Utils.Array.GetRandom(C.HELPERS));
    this.hooks.onInteractions();
  }

  private spawnHelper(kind: HelperKind): void {
    this.helper?.body.destroy();
    const color = C.HELPER_COLORS[kind];
    const body = this.scene.add.container(this.player.x + C.HELPER_FOLLOW_OFFSET.x, this.player.y + C.HELPER_FOLLOW_OFFSET.y, [
      this.scene.add.circle(0, 0, 25, color, 0.1).setStrokeStyle(2, color),
      this.scene.add.rectangle(0, 11, 26, 23, color), this.scene.add.circle(0, -6, 15, 0xe0b28d),
      this.scene.add.ellipse(0, -17, 28, 7, kind === 'woman' ? 0x7b4a2f : 0x47352a),
      this.scene.add.text(0, -34, this.helperName(kind), { resolution: C.UI_SCALE, fontSize: '11px', color: '#fff1b1',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(3).addToDisplayList(this.world);
    if (kind === 'lenin') body.add(this.scene.add.triangle(0, 6, -6, -6, 6, -6, 0, 6, 0x6b3723));
    if (kind === 'mafanya') body.add(this.scene.add.text(0, 9, '+', { fontSize: '21px', color: '#15271e' }).setOrigin(0.5));
    if (kind === 'woman') body.add(this.scene.add.ellipse(14, -4, 9, 29, 0x7b4a2f));
    this.helper = { body, kind, remaining: C.HELPER_SECONDS, healIn: C.HELPER_HEAL_INTERVAL };
    floatText(this.scene, this.world, this.player.x, this.player.y - 55, `${this.helperName(kind)}: ${this.helperEffect(kind)} на ${C.HELPER_SECONDS} с!`, '#ffdf6a');
  }

  updateHelper(seconds: number): void {
    const helper = this.helper;
    if (!helper) return;
    helper.remaining -= seconds;
    if (helper.remaining <= 0) { helper.body.destroy(); this.helper = undefined; return; }
    helper.body.x = Phaser.Math.Linear(helper.body.x, this.player.x + C.HELPER_FOLLOW_OFFSET.x, 1 - Math.exp(-C.HELPER_FOLLOW_RESPONSE * seconds));
    helper.body.y = Phaser.Math.Linear(helper.body.y, this.player.y + C.HELPER_FOLLOW_OFFSET.y, 1 - Math.exp(-C.HELPER_FOLLOW_RESPONSE * seconds));
    if (helper.kind !== 'mafanya') return;
    helper.healIn -= seconds;
    if (helper.healIn <= 0) { this.healPlayer(C.HELPER_HEAL_AMOUNT); helper.healIn = C.HELPER_HEAL_INTERVAL; }
  }

  private spawnLevelZone(): void {
    const point = this.nearbyPosition();
    const ring = this.scene.add.circle(0, 0, C.LEVEL_ZONE_RADIUS, 0x8ce8ff, 0.08).setStrokeStyle(3, 0x8ce8ff, 0.6);
    const label = this.scene.add.text(0, 0, `ЗОНА УРОВНЯ\nСТОЙ ${C.LEVEL_ZONE_SECONDS} с`, { resolution: C.UI_SCALE, fontSize: '14px', align: 'center',
      fontStyle: 'bold', color: '#b9ebff', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const progress = this.scene.add.graphics();
    const body = this.scene.add.container(point.x, point.y, [ring, label, progress]).setDepth(0.5).addToDisplayList(this.world);
    this.levelZone = { body, label, progress, held: 0, life: C.LEVEL_ZONE_LIFETIME };
  }

  updateLevelZone(seconds: number): void {
    const zone = this.levelZone;
    if (!zone || this.state !== 'playing') return;
    zone.life -= seconds;
    zone.held = distanceBetween(zone.body, this.player) <= C.LEVEL_ZONE_RADIUS - C.PLAYER_RADIUS ? zone.held + seconds : 0;
    zone.label.setText(`ЗОНА УРОВНЯ\n${Math.max(0, C.LEVEL_ZONE_SECONDS - zone.held).toFixed(1)} с`);
    zone.progress.clear().lineStyle(5, 0x8ce8ff, 1).beginPath()
      .arc(0, 0, C.LEVEL_ZONE_RADIUS, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, zone.held / C.LEVEL_ZONE_SECONDS)).strokePath();
    if (zone.held >= C.LEVEL_ZONE_SECONDS || zone.life <= 0 || distanceBetween(zone.body, this.player) > C.LEVEL_ZONE_DESPAWN_DISTANCE) {
      const completed = zone.held >= C.LEVEL_ZONE_SECONDS;
      zone.body.destroy(); this.levelZone = undefined;
      this.nextLevelZoneAt = this.elapsed + Phaser.Math.Between(C.LEVEL_ZONE_INTERVAL_MIN, C.LEVEL_ZONE_INTERVAL_MAX);
      if (completed) this.hooks.onLevel();
    }
  }

  canUseUpgrader(): boolean {
    return this.state === 'playing' && this.upgrader !== undefined
      && distanceBetween(this.upgrader, this.player) <= C.UPGRADER_INTERACT_DISTANCE;
  }

  updateUpgraderObject(): void {
    if (this.upgrader && distanceBetween(this.upgrader, this.player) > C.UPGRADER_DESPAWN_DISTANCE) {
      this.upgrader.destroy(); this.upgrader = undefined;
    }
    if (!this.upgrader && this.elapsed >= this.nextUpgraderAt) this.spawnUpgrader();
    this.hooks.onInteractions();
  }

  private spawnUpgrader(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const distance = Phaser.Math.Between(C.UPGRADER_SPAWN_DISTANCE_MIN, C.UPGRADER_SPAWN_DISTANCE_MAX);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * distance, C.WORLD.left + C.UPGRADER_WORLD_MARGIN.left, C.WORLD.right - C.UPGRADER_WORLD_MARGIN.right);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * distance, C.WORLD.top + C.UPGRADER_WORLD_MARGIN.top, C.WORLD.bottom - C.UPGRADER_WORLD_MARGIN.bottom);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < C.UPGRADER_INTERACT_DISTANCE) {
      x = this.player.x + (this.player.x < C.WORLD.right / 2 ? distance : -distance);
      y = this.player.y;
    }
    this.upgrader = this.scene.add.container(x, y, [
      this.scene.add.ellipse(0, 28, 66, 20, 0x101f18, 0.6),
      this.scene.add.rectangle(0, 4, 52, 52, 0x263d35).setStrokeStyle(3, 0xb6ef42),
      this.scene.add.text(0, 0, '⇧', { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '40px',
        fontStyle: 'bold', color: '#b6ef42' }).setOrigin(0.5),
      this.scene.add.text(0, -42, 'АПГРЕЙДЕР', { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '15px',
        fontStyle: 'bold', color: '#b6ef42', stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5),
    ]).setDepth(1).addToDisplayList(this.world);
    this.nextUpgraderAt = this.elapsed + Phaser.Math.Between(C.UPGRADER_SPAWN_MIN, C.UPGRADER_SPAWN_MAX);
    floatText(this.scene, this.world, this.player.x, this.player.y - 45, 'Апгрейдер появился рядом!', '#b6ef42');
  }
}
