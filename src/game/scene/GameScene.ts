import { RunAnalytics } from '../../analytics';
import Phaser from 'phaser';
import { PLAYER_HIT_EFFECT } from '../settings/effects';
import { CRYSTAL_PICKUP_RADIUS } from '../settings/pickups';
import { MAX_FRAME_SECONDS } from '../settings/run';
import { COLORS, UPGRADE_CHOICE_COUNT } from '../settings/screen';
import { STARTING_WEAPON_LEVELS, WEAPONS } from '../settings/weapons';
import { distanceBetween } from '../shared/distanceBetween';
import { floatText } from '../ui/floatText';

import { Player } from '../player/Player';
import { EnemySystem } from '../enemies/EnemySystem';
import { Weapons, type WeaponChoice } from '../weapons/Weapons';
import { Drone } from '../weapons/Drone';
import { MapObjects } from '../world/MapObjects';
import { Controls } from '../input/Controls';
import { Upgrader } from '../upgrader/Upgrader';
import { GameHud, type HudStats } from '../ui/GameHud';
import { createRoundOverlay, createStartOverlay } from '../ui/createRoundOverlay';
import { createCrystalMenu } from '../ui/createCrystalMenu';
import { createLevelMenu } from '../ui/createLevelMenu';
import { RunProgress } from '../run/RunProgress';
import { updateWorld, type WorldSystems } from './updateWorld';
import { setupCameras } from './setupCameras';

export class GameScene extends Phaser.Scene {
  private world!: Phaser.GameObjects.Layer;
  private ui!: Phaser.GameObjects.Layer;
  private player!: Player;
  private enemies!: EnemySystem;
  private weapons!: Weapons;
  private drone!: Drone;
  private map!: MapObjects;
  private controls!: Controls;
  private upgradeStation!: Upgrader;
  private hudView!: GameHud;
  private overlay!: Phaser.GameObjects.Container;
  private readonly analytics = new RunAnalytics();
  private round!: RunProgress;
  private worldSystems!: WorldSystems;
  private lockDeadline = 0;
  private upgradeChoices: WeaponChoice[] = [];
  private selectedCrystal?: Phaser.GameObjects.Container;

  constructor() { super('GameScene'); }

  create(): void {
    this.round = new RunProgress(this.round?.bestScore);
    this.upgradeChoices = [];
    this.selectedCrystal = undefined;
    this.world = this.add.layer(); this.ui = this.add.layer();
    this.player = new Player(this, this.world);
    this.map = new MapObjects(this, this.world, this.player, {
      state: () => this.round.state, elapsed: () => this.round.elapsed,
      onScore: () => this.round.addChip(),
      onExperience: xp => this.gainExperience(xp),
      onCrystal: crystal => this.openCrystalMenu(crystal), onInteractions: () => this.hudView?.updateInteractionPrompt(),
    });
    this.enemies = new EnemySystem(this, this.world, this.player, this.map, {
      state: () => this.round.state, elapsed: () => this.round.elapsed,
      hurtPlayer: damage => this.hurtPlayer(damage), onKill: () => { this.round.kills += 1; },
      onAceRemoved: enemy => { if (this.controls.aceSwipe?.zombie === enemy) this.controls.cancelAceSwipe(); },
    });
    this.weapons = new Weapons(this, this.world, this.player, this.enemies, {
      elapsed: () => this.round.elapsed, onChange: () => this.hudView.updateHud(),
      onWeaponGained: () => { this.upgradeStation.lastChanceAvailable = false; },
    });
    this.drone = new Drone(this, this.world, this.player, this.enemies, {
      state: () => this.round.state, elapsed: () => this.round.elapsed,
    });
    this.upgradeStation = new Upgrader(this, this.ui, this.weapons, this.map.station, {
      state: () => this.round.state, setState: state => { this.round.state = state; },
      stopControls: () => this.controls.stopPointerControls(), onChange: () => this.hudView.updateHud(),
      onLock: until => { this.lockDeadline = until; }, showOverlay: (title, message, button) => this.showOverlay(title, message, button),
    }, this.lockDeadline);
    setupCameras(this, this.world, this.ui, this.player);
    this.hudView = new GameHud(this, this.world, this.ui, this.player, this.weapons, this.map, {
      stats: () => this.stats(), togglePause: () => this.togglePause(),
      interact: () => this.interactNearby(), crystal: () => this.openCrystalMenu(),
    });
    this.controls = new Controls(this, this.ui, this.enemies, this.upgradeStation, () => this.round.state);
    this.worldSystems = {
      player: this.player, enemies: this.enemies, weapons: this.weapons, map: this.map,
      drone: this.drone, controls: this.controls, hud: this.hudView,
    };
    for (const weapon of WEAPONS) this.weapons.setWeaponLevel(weapon, STARTING_WEAPON_LEVELS[weapon]);
    if (this.upgradeStation.isLastChanceLocked()) this.upgradeStation.showLastChanceLock();
    else this.overlay = createStartOverlay(this, this.ui, () => this.startRound());


    const pauseOnBlur = (): void => { if (this.round.state === 'playing') this.togglePause(); };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur));
  }

  update(_time: number, delta: number): void {
    const seconds = Math.min(delta / 1000, MAX_FRAME_SECONDS);
    if (this.upgradeStation.isLastChanceLocked()) { this.upgradeStation.updateLastChanceLock(); return; }
    this.upgradeStation.clearExpiredLock();
    if (this.round.state === 'locked') {
      this.overlay.destroy(); this.round.state = 'ready';
      this.showOverlay('МОЖНО ИГРАТЬ СНОВА', 'Минутный перерыв закончился.\n\nНачни новый забег и собери оружие.', 'ПОГНАЛИ / ENTER');
    }
    if (this.upgradeStation.isLastChanceSpinning) {
      this.upgradeStation.updateUpgraderSpin(seconds); return;
    }
    if (this.round.state === 'upgrader') {
      this.upgradeStation.updateUpgraderSpin(seconds);
      if (Phaser.Input.Keyboard.JustDown(this.controls.keys.escape)) this.upgradeStation.closeUpgrader();
      return;
    }
    if (this.round.state === 'crystal') {
      if (Phaser.Input.Keyboard.JustDown(this.controls.keys.escape) || Phaser.Input.Keyboard.JustDown(this.controls.keys.start)) this.closeCrystalMenu();
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade1)) this.chooseImmortal(0);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade2)) this.chooseImmortal(1);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade3)) this.chooseImmortal(2);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade4)) this.chooseImmortal(3);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.start)) {
      if (this.round.state === 'ready') this.startRound();
      else if (this.round.state === 'paused') this.togglePause();
      else if (this.round.state === 'ended') { this.restartRound(); return; }
    }
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.pause) || Phaser.Input.Keyboard.JustDown(this.controls.keys.escape)) {
      this.togglePause();
    }
    if (this.round.state === 'upgrading') {
      if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade1)) this.chooseUpgrade(0);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade2)) this.chooseUpgrade(1);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade3)) this.chooseUpgrade(2);
      return;
    }
    if (this.round.state !== 'playing') return;
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.interact)) {
      this.interactNearby();
      if (this.round.state !== 'playing') return;
    }
    // Большая награда может оставить опыт ещё для одного выбора после закрытия меню.
    if (this.round.experience >= this.round.nextLevelXp) {
      this.gainExperience(0);
      if (this.round.state !== 'playing') return;
    }

    // Ограничение шага не даёт объектам перескочить друг через друга при лаге.
    updateWorld(this.round, this.worldSystems, seconds);
    this.analytics.advance(this.round);
  }

  private startRound(): void {
    if (this.round.state !== 'ready' || this.upgradeStation.isLastChanceLocked()) return;
    this.analytics.start();
    this.overlay.destroy();
    this.round.state = 'playing';
    this.input.keyboard?.resetKeys();
  }

  hurtPlayer(damage: number): boolean {
    if (this.round.state !== 'playing' || !this.player.takeDamage(damage)) return false;
    this.cameras.main.shake(PLAYER_HIT_EFFECT.shakeDuration, PLAYER_HIT_EFFECT.shakeIntensity);
    if (this.player.health <= 0) this.endRound();
    return true;
  }

  private gainExperience(amount: number): void {
    if (this.round.addExperience(amount)) this.grantPlayerLevel();
  }

  private grantPlayerLevel(): void {
    this.round.grantLevel();
    this.showUpgradeChoices();
  }

  private openCrystalMenu(crystal = this.map.pickups.nearbyPowerCrystal()): void {
    if (this.round.state !== 'playing' || !crystal || !this.map.pickups.containsCrystal(crystal)
      || distanceBetween(crystal, this.player) > CRYSTAL_PICKUP_RADIUS) return;
    this.selectedCrystal = crystal;
    this.controls.stopPointerControls(); this.input.keyboard?.resetKeys(); this.tweens.pauseAll();
    this.round.state = 'crystal';
    this.hudView.crystalInteract.setVisible(false); this.hudView.upgraderInteract.setVisible(false);
    this.overlay = createCrystalMenu(this, this.ui, this.weapons, WEAPONS, index => this.chooseImmortal(index), () => this.closeCrystalMenu());
  }

  private chooseImmortal(index: number): void {
    const weapon = WEAPONS[index];
    const crystal = this.selectedCrystal;
    if (this.round.state !== 'crystal' || !crystal || !this.map.pickups.containsCrystal(crystal)
      || !weapon || !this.weapons.canBecomeImmortal(weapon)) return;
    this.weapons.grantImmortal(weapon);
    this.map.pickups.consumeCrystal(crystal);
    this.closeCrystalMenu();
  }

  private closeCrystalMenu(): void {
    if (this.round.state !== 'crystal') return;
    if (this.selectedCrystal) this.map.pickups.dismissCrystal(this.selectedCrystal);
    this.selectedCrystal = undefined;
    this.overlay.destroy(); this.round.state = 'playing';
    this.input.keyboard?.resetKeys(); this.tweens.resumeAll(); this.controls.stopPointerControls();
    this.hudView.updateInteractionPrompt(); this.hudView.updateHud();
  }

  private interactNearby(): void {
    if (this.map.coffins.canUseCoffin()) this.map.coffins.openCoffin();
    else if (this.map.pickups.nearbyPowerCrystal()) this.openCrystalMenu();
    else if (this.map.station.canUse()) this.upgradeStation.openUpgrader();
  }

  private chooseUpgrade(index: number): void {
    const weapon = this.upgradeChoices[index];
    if (this.round.state !== 'upgrading' || !weapon) return;
    this.weapons.setWeaponLevel(weapon, this.weapons.weaponLevel(weapon) + 1);
    this.analytics.upgrade(weapon);
    this.upgradeChoices = [];
    this.overlay.destroy();
    this.round.state = 'playing';
    this.tweens.resumeAll();
    this.input.keyboard?.resetKeys();
    this.hudView.updateHud();
  }

  private showUpgradeChoices(): void {
    const choices = WEAPONS.filter(weapon => this.weapons.canLevelUp(weapon));
    if (choices.length === 0) {
      floatText(this, this.world, this.player.x, this.player.y - 40, `УРОВЕНЬ ${this.round.level} · оружие на максимуме`, COLORS.yellow);
      return;
    }
    this.controls.stopPointerControls();
    this.round.state = 'upgrading';
    this.upgradeChoices = Phaser.Utils.Array.Shuffle(choices).slice(0, UPGRADE_CHOICE_COUNT);
    this.tweens.pauseAll();
    this.overlay = createLevelMenu(this, this.ui, this.weapons, this.round.level, this.upgradeChoices, index => this.chooseUpgrade(index));
  }

  togglePause(): void {
    if (this.round.state === 'playing') {
      this.round.state = 'paused'; this.tweens.pauseAll();
      this.showOverlay('ПЕРЕКУС?', 'Игра на паузе.\n\nP / Esc / Enter — продолжить', 'ПРОДОЛЖИТЬ', () => {
        if (this.round.state === 'paused') this.restartRound();
      });
    } else if (this.round.state === 'paused') {
      this.overlay.destroy(); this.round.state = 'playing'; this.tweens.resumeAll();
      this.input.keyboard?.resetKeys();
    }
  }

  private restartRound(): void {
    if (this.round.state === 'paused') this.analytics.finish(this.round, 'abandoned');
    this.analytics.restart();
    this.scene.restart();
  }

  private endRound(): void {
    this.analytics.finish(this.round, 'defeat');
    this.round.state = 'ended'; this.hudView.updateHud();
    this.showOverlay('ЗОМБИ ДОБРАЛИСЬ ДО ТЕБЯ',
      `Ты продержался ${Math.floor(this.round.elapsed)} сек.\n\nСъедено чипсов: ${this.round.score}\nРекорд: ${this.round.bestScore}\nПобеждено зомби: ${this.round.kills}\n\nEnter — новый забег.`, 'ЕЩЁ РАЗ');
  }

  private showOverlay(title: string, message: string, buttonLabel: string, onRestart?: () => void): Phaser.GameObjects.Text {
    this.controls.stopPointerControls();
    const { overlay, body } = createRoundOverlay(this, this.ui, title, message, buttonLabel, () => {
      if (this.round.state === 'ready') this.startRound();
      else if (this.round.state === 'paused') this.togglePause();
      else if (this.round.state === 'ended') this.restartRound();
    }, onRestart);
    this.overlay = overlay;
    return body;
  }

  private stats(): HudStats {
    return this.round;
  }
}
