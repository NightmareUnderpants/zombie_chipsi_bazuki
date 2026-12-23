import Phaser from 'phaser';
import { UI_SCALE } from '../settings/screen';
import {
  COFFIN_FIRST_SECONDS,
  COFFIN_INTERACT_DISTANCE,
  COFFIN_INTERVAL,
  COFFIN_LIFETIME,
  HELPERS,
  HELPER_ATTACK_FACTOR,
  HELPER_COLORS,
  HELPER_FOLLOW_OFFSET,
  HELPER_FOLLOW_RESPONSE,
  HELPER_HEAL_AMOUNT,
  HELPER_HEAL_INTERVAL,
  HELPER_NAMES,
  HELPER_SECONDS,
  HELPER_SPEED_FACTOR,
  MAP_OBJECT_WORLD_MARGIN,
  MAX_COFFINS,
  WORLD,
} from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import { floatText } from '../ui/floatText';
import type { Player } from '../player/Player';
import type { State } from '../run/RunProgress';

export type HelperKind = 'lenin' | 'mafanya' | 'woman';
export type Helper = { body: Phaser.GameObjects.Container; kind: HelperKind; remaining: number; healIn: number };
export type Coffin = { body: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text; life: number };

interface CoffinHooks {
  state(): State;
  elapsed(): number;
  onInteractions(): void;
  healPlayer(amount: number): void;
}

export class Coffins {
  readonly items: Coffin[] = [];
  private nextCoffinAt = COFFIN_FIRST_SECONDS;
  helper?: Helper;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly hooks: CoffinHooks) {}

  update(seconds: number): void {
    let expiredCoffins = 0;
    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const coffin = this.items[i]; coffin.life -= seconds;
      coffin.label.setText(`ГРОБ · ${Math.max(0, Math.ceil(coffin.life))} с`);
      if (coffin.life > 0) continue;
      coffin.body.destroy(); this.items.splice(i, 1); expiredCoffins += 1;
    }
    // Не найденный за две минуты гроб заменяется сразу, даже между минутными спавнами.
    for (let i = 0; i < expiredCoffins; i += 1) this.spawnCoffin();
    if (this.hooks.elapsed() >= this.nextCoffinAt) {
      this.nextCoffinAt += COFFIN_INTERVAL;
      this.spawnCoffin();
    }
  }

  private spawnCoffin(): void {
    if (this.items.length >= MAX_COFFINS) return;
    const x = Phaser.Math.Between(WORLD.left + MAP_OBJECT_WORLD_MARGIN, WORLD.right - MAP_OBJECT_WORLD_MARGIN);
    const y = Phaser.Math.Between(WORLD.top + MAP_OBJECT_WORLD_MARGIN, WORLD.bottom - MAP_OBJECT_WORLD_MARGIN);
    const label = this.scene.add.text(0, -53, `ГРОБ · ${COFFIN_LIFETIME} с`, { resolution: UI_SCALE, fontSize: '12px', color: '#ffdf6a',
      stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const body = this.scene.add.container(x, y, [
      this.scene.add.rectangle(0, 0, 42, 74, 0x5c3b32).setStrokeStyle(3, 0xd7b576),
      this.scene.add.rectangle(0, -9, 22, 5, 0xd7b576), this.scene.add.rectangle(0, -4, 5, 31, 0xd7b576),
      label,
    ]).setDepth(1).addToDisplayList(this.world);
    this.items.push({ body, label, life: COFFIN_LIFETIME });
    floatText(this.scene, this.world, this.player.x, this.player.y - 55, 'На карте появился гроб!', '#ffdf6a');
  }

  private nearbyCoffin(): Coffin | undefined {
    return this.items.reduce<Coffin | undefined>((nearest, coffin) => {
      if (distanceBetween(coffin.body, this.player) > COFFIN_INTERACT_DISTANCE) return nearest;
      return !nearest || distanceBetween(coffin.body, this.player) < distanceBetween(nearest.body, this.player) ? coffin : nearest;
    }, undefined);
  }

  canUseCoffin(): boolean {
    return this.hooks.state() === 'playing' && this.nearbyCoffin() !== undefined;
  }

  helperName(kind: HelperKind): string {
    return HELPER_NAMES[kind];
  }

  helperEffect(kind: HelperKind): string {
    return kind === 'lenin' ? `АТАКА ×${HELPER_ATTACK_FACTOR.toLocaleString('ru-RU')}`
      : kind === 'mafanya' ? 'ЛЕЧЕНИЕ' : `СКОРОСТЬ ×${HELPER_SPEED_FACTOR.toLocaleString('ru-RU')}`;
  }

  openCoffin(): void {
    if (!this.canUseCoffin()) return;
    const coffin = this.nearbyCoffin();
    if (!coffin) return;
    coffin.body.destroy(); this.items.splice(this.items.indexOf(coffin), 1);
    this.spawnHelper(Phaser.Utils.Array.GetRandom(HELPERS));
    this.hooks.onInteractions();
  }

  private spawnHelper(kind: HelperKind): void {
    this.helper?.body.destroy();
    const color = HELPER_COLORS[kind];
    const body = this.scene.add.container(this.player.x + HELPER_FOLLOW_OFFSET.x, this.player.y + HELPER_FOLLOW_OFFSET.y, [
      this.scene.add.circle(0, 0, 25, color, 0.1).setStrokeStyle(2, color),
      this.scene.add.rectangle(0, 11, 26, 23, color), this.scene.add.circle(0, -6, 15, 0xe0b28d),
      this.scene.add.ellipse(0, -17, 28, 7, kind === 'woman' ? 0x7b4a2f : 0x47352a),
      this.scene.add.text(0, -34, this.helperName(kind), { resolution: UI_SCALE, fontSize: '11px', color: '#fff1b1',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(3).addToDisplayList(this.world);
    if (kind === 'lenin') body.add(this.scene.add.triangle(0, 6, -6, -6, 6, -6, 0, 6, 0x6b3723));
    if (kind === 'mafanya') body.add(this.scene.add.text(0, 9, '+', { fontSize: '21px', color: '#15271e' }).setOrigin(0.5));
    if (kind === 'woman') body.add(this.scene.add.ellipse(14, -4, 9, 29, 0x7b4a2f));
    this.helper = { body, kind, remaining: HELPER_SECONDS, healIn: HELPER_HEAL_INTERVAL };
    this.player.setHelperHighlight(color);
    floatText(this.scene, this.world, this.player.x, this.player.y - 55, `${this.helperName(kind)}: ${this.helperEffect(kind)} на ${HELPER_SECONDS} с!`, '#ffdf6a');
  }

  updateHelper(seconds: number): void {
    const helper = this.helper;
    if (!helper) return;
    helper.remaining -= seconds;
    if (helper.remaining <= 0) {
      helper.body.destroy(); this.helper = undefined;
      this.player.setHelperHighlight();
      return;
    }
    helper.body.x = Phaser.Math.Linear(helper.body.x, this.player.x + HELPER_FOLLOW_OFFSET.x, 1 - Math.exp(-HELPER_FOLLOW_RESPONSE * seconds));
    helper.body.y = Phaser.Math.Linear(helper.body.y, this.player.y + HELPER_FOLLOW_OFFSET.y, 1 - Math.exp(-HELPER_FOLLOW_RESPONSE * seconds));
    if (helper.kind !== 'mafanya') return;
    helper.healIn -= seconds;
    if (helper.healIn <= 0) { this.hooks.healPlayer(HELPER_HEAL_AMOUNT); helper.healIn = HELPER_HEAL_INTERVAL; }
  }

}
