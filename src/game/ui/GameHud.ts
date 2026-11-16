import type Phaser from 'phaser';
import { MAX_HEALTH } from '../settings/player';
import {
  COLORS,
  UI_FONT_FAMILY,
  UI_SCALE,
} from '../settings/screen';
import { bindButton } from '../input/buttons';
import type { State } from '../run/RunProgress';
import type { Player } from '../player/Player';
import type { Weapons } from '../weapons/Weapons';
import type { MapObjects } from '../world/MapObjects';
import { drawArena } from '../world/drawArena';
import { ObjectiveIndicators } from './ObjectiveIndicators';
import { WeaponSlots } from './WeaponSlots';

export interface HudStats {
  state: State;
  elapsed: number;
  bestScore: number;
  level: number;
  experience: number;
  nextLevelXp: number;
}
interface HudHooks {
  stats(): HudStats;
  togglePause(): void;
  restart(): void;
  interact(): void;
  crystal(): void;
}

export class GameHud {
  private readonly weaponSlots: WeaponSlots;
  private readonly indicators: ObjectiveIndicators;
  private hud!: Phaser.GameObjects.Text;
  healthBar!: Phaser.GameObjects.Graphics;
  upgraderInteract!: Phaser.GameObjects.Container;
  private interactLabel!: Phaser.GameObjects.Text;
  crystalInteract!: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene, world: Phaser.GameObjects.Layer,
    private readonly ui: Phaser.GameObjects.Layer, readonly player: Player, readonly weapons: Weapons,
    readonly map: MapObjects, private readonly hooks: HudHooks) {
    this.indicators = new ObjectiveIndicators(scene, ui, map);
    drawArena(scene, world, ui);
    this.weaponSlots = new WeaponSlots(scene, ui);
    this.createButtons();
    this.createHud();
  }

  private get state(): State { return this.hooks.stats().state; }
  private createButtons(): void {
    const pause = this.scene.add.rectangle(126, 769, 216, 42, 0x31473b).setInteractive({ useHandCursor: true }).addToDisplayList(this.ui);
    const restart = this.scene.add.rectangle(354, 769, 216, 42, 0x31473b).setInteractive({ useHandCursor: true }).addToDisplayList(this.ui);
    this.scene.add.text(126, 769, 'ПАУЗА  /  P', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px', color: COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    this.scene.add.text(354, 769, 'ЗАНОВО  /  R', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px', color: COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    bindButton(pause, () => this.hooks.togglePause());
    bindButton(restart, () => this.hooks.restart());
  }

  private createHud(): void {
    this.hud = this.scene.add.text(16, 57, '', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '17px', color: COLORS.cream, lineSpacing: 4,
    }).addToDisplayList(this.ui);
    this.healthBar = this.scene.add.graphics().addToDisplayList(this.ui);
    const interactButton = this.scene.add.rectangle(240, 656, 288, 40, 0xffd36a)
      .setStrokeStyle(2, 0xf3edda).setInteractive({ useHandCursor: true });
    this.interactLabel = this.scene.add.text(240, 656, 'АПГРЕЙДЕР  /  E', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
      fontSize: '17px', fontStyle: 'bold', color: '#15271e' }).setOrigin(0.5);
    this.upgraderInteract = this.scene.add.container(0, 0, [interactButton, this.interactLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    bindButton(interactButton, () => this.hooks.interact());
    const crystalButton = this.scene.add.rectangle(240, 606, 320, 40, 0x864bba)
      .setStrokeStyle(2, 0xddb9ff).setInteractive({ useHandCursor: true });
    const crystalLabel = this.scene.add.text(240, 606, 'КРИСТАЛЛ ТАНОСА  /  E', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
      fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
    this.crystalInteract = this.scene.add.container(0, 0, [crystalButton, crystalLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    bindButton(crystalButton, () => this.hooks.crystal());
    this.updateHud();
  }

  updateInteractionPrompt(): void {
    this.upgraderInteract.setVisible(this.map.coffins.canUseCoffin() || this.map.station.canUse());
    this.interactLabel.setText(this.map.coffins.canUseCoffin() ? 'ОТКРЫТЬ ГРОБ  /  E' : 'АПГРЕЙДЕР  /  E');
  }

  updateHud(): void {
    const stats = this.hooks.stats();
    const time = Math.floor(stats.elapsed);
    this.hud.setText(`ВРЕМЯ ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}    РЕКОРД ${stats.bestScore}\nУР. ${stats.level}`);
    this.crystalInteract.setVisible(this.state === 'playing' && this.map.pickups.nearbyPowerCrystal() !== undefined);
    this.indicators.update(this.state === 'playing');
    this.weaponSlots.update(this.weapons);
    this.drawProgress(Math.min(1, stats.experience / stats.nextLevelXp));
  }

  private drawProgress(chipProgress: number): void {
    const graphics = this.healthBar.clear();
    graphics.fillStyle(0xffd36a).fillRoundedRect(16, 101, 13, 15, 2);
    graphics.fillStyle(0xd76d42).fillRect(16, 102, 13, 3);
    graphics.fillStyle(0xffefb4).fillEllipse(22.5, 110, 7, 5);
    graphics.fillStyle(0x31473b).fillRoundedRect(36, 105, 153, 8, 3);
    if (chipProgress > 0) graphics.fillStyle(0xffd36a).fillRoundedRect(36, 105, 153 * chipProgress, 8, 3);

    for (let i = 0; i < MAX_HEALTH; i += 1) {
      const x = 22 + i * 18;
      graphics.fillStyle(i < this.player.health ? 0xe74952 : 0x542a30)
        .fillCircle(x - 3, 129, 4).fillCircle(x + 3, 129, 4)
        .fillTriangle(x - 7, 129, x + 7, 129, x, 138);
    }
  }
}
