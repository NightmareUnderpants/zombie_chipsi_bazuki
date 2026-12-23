import { pixelButton, ARCANA, GOLD } from './pixelUi';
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
  interact(): void;
  crystal(): void;
}

export class GameHud {
  private shownHealth = -1;
  private shownProgress = -1;
  private shownTime = -1;
  private readonly weaponSlots: WeaponSlots;
  private readonly indicators: ObjectiveIndicators;
  private levelLabel!: Phaser.GameObjects.Text;
  private hud!: Phaser.GameObjects.Text;
  healthBar!: Phaser.GameObjects.Graphics;
  upgraderInteract!: Phaser.GameObjects.Container;
  private interactLabel!: Phaser.GameObjects.Text;
  crystalInteract!: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene, world: Phaser.GameObjects.Layer,
    private readonly ui: Phaser.GameObjects.Layer, readonly player: Player, readonly weapons: Weapons,
    readonly map: MapObjects, private readonly hooks: HudHooks) {
    this.indicators = new ObjectiveIndicators(scene, ui, map);
    drawArena(scene, world);
    this.weaponSlots = new WeaponSlots(scene, ui);
    this.createButtons();
    this.createHud();
  }

  private get state(): State { return this.hooks.stats().state; }
  private createButtons(): void {
    const { frame, hit: pause } = pixelButton(this.scene, 446, 32, 44, 40, 0x302d4c, 0x817da9);
    this.ui.add([frame, pause]);
    this.scene.add.text(446, 32, '▌▌', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px', color: COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    const mute = pixelButton(this.scene, 392, 32, 44, 40, 0x302d4c, 0x817da9);
    const icon = this.scene.add.graphics().setPosition(392, 32);
    this.ui.add([mute.frame, mute.hit, icon]);
    let muted = this.scene.registry.get('muted') ?? false;
    const drawSpeaker = () => {
      icon.clear().fillStyle(0xfff7dc).fillRect(-12, -4, 6, 8).fillTriangle(-10, 0, -1, -10, -1, 10);
      if (muted) icon.lineStyle(3, 0xff8278).lineBetween(4, -5, 13, 5).lineBetween(4, 5, 13, -5);
      else icon.lineStyle(3, 0x80f6d2).lineBetween(4, -4, 4, 4).lineBetween(10, -8, 10, 8);
    };
    drawSpeaker();
    bindButton(mute.hit, () => {
      muted = !muted;
      this.scene.registry.set('muted', muted);
      this.scene.sound.mute = muted;
      drawSpeaker();
    });
    bindButton(pause, () => this.hooks.togglePause());
  }

  private createHud(): void {
    this.scene.add.rectangle(240, 32, 102, 40, 0x101225, 0.8).addToDisplayList(this.ui);
    this.hud = this.scene.add.text(240, 32, '', {
      resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold', color: COLORS.cream,
    }).setOrigin(0.5).addToDisplayList(this.ui);
    this.healthBar = this.scene.add.graphics().addToDisplayList(this.ui);
    this.levelLabel = this.scene.add.text(240, 770, '', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold', fontSize: '15px',
      color: '#ffffff', stroke: '#19152b', strokeThickness: 3,
    }).setOrigin(0.5).addToDisplayList(this.ui);
    const { frame: goldFrame, hit: interactButton } = pixelButton(this.scene, 240, 656, 288, 40, GOLD, 0xfff0ac);
    this.interactLabel = this.scene.add.text(240, 656, 'АПГРЕЙДЕР  /  E', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
      fontSize: '17px', fontStyle: 'bold', color: '#15271e' }).setOrigin(0.5);
    this.upgraderInteract = this.scene.add.container(0, 0, [goldFrame, interactButton, this.interactLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    bindButton(interactButton, () => this.hooks.interact());
    const { frame: violetFrame, hit: crystalButton } = pixelButton(this.scene, 240, 606, 320, 40, 0x612b9b, ARCANA);
    const crystalLabel = this.scene.add.text(240, 606, 'КРИСТАЛЛ ТАНОСА  /  E', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
      fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
    this.crystalInteract = this.scene.add.container(0, 0, [violetFrame, crystalButton, crystalLabel])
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
    if (time !== this.shownTime) this.hud.setText(`${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`);
    this.shownTime = time;
    this.levelLabel.setText(`УР. ${stats.level}`);
    this.crystalInteract.setVisible(this.state === 'playing' && this.map.pickups.nearbyPowerCrystal() !== undefined);
    this.indicators.update(this.state === 'playing');
    this.weaponSlots.update(this.weapons);
    this.drawProgress(Math.min(1, stats.experience / stats.nextLevelXp));
  }

  private drawProgress(chipProgress: number): void {
    if (chipProgress === this.shownProgress && this.player.health === this.shownHealth) return;
    this.shownProgress = chipProgress;
    this.shownHealth = this.player.health;
    const graphics = this.healthBar.clear();
    graphics.fillStyle(0x101225, 0.9).fillRoundedRect(16, 758, 448, 24, 6);
    if (chipProgress > 0) graphics.fillStyle(0xffc653).fillRect(20, 762, 440 * chipProgress, 16);
    const step = 25;
    for (let i = 0; i < MAX_HEALTH; i++) {
      const x = 240 + (i - (MAX_HEALTH - 1) / 2) * step;
      graphics.fillStyle(0x151323).fillCircle(x - 4, 735, 7).fillCircle(x + 4, 735, 7)
        .fillTriangle(x - 10, 739, x + 10, 739, x, 750);
      graphics.fillStyle(i < this.player.health ? 0xff495d : 0x573241)
        .fillCircle(x - 4, 735, 5).fillCircle(x + 4, 735, 5)
        .fillTriangle(x - 9, 737, x + 9, 737, x, 747);
      if (i < this.player.health) graphics.fillStyle(0xffb3a5).fillRect(x - 6, 732, 3, 3);
    }
  }
}
