import Phaser from 'phaser';
import * as C from './gameConfig';
import { distanceBetween, floatText, bindButton } from './utils';
import type { WeaponChoice, State } from './types';

import { Player } from './Player';
import { EnemySystem } from './EnemySystem';
import { Weapons } from './Weapons';
import { Drone } from './Drone';
import { MapObjects } from './MapObjects';
import { Controls } from './Controls';
import { Upgrader } from './Upgrader';
import { GameHud, type HudStats } from './GameHud';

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
  private state: State = 'ready';
  private score = 0;
  private kills = 0;
  private elapsed = 0;
  private level = C.STARTING_PLAYER_LEVEL;
  private experience = 0;
  private nextLevelXp = C.FIRST_LEVEL_XP;
  private bestScore = 0;
  private lockDeadline = 0;
  private upgradeChoices: WeaponChoice[] = [];
  private crystalChoices: WeaponChoice[] = [];
  private selectedCrystal?: Phaser.GameObjects.Container;

  constructor() { super('GameScene'); }

  create(): void {
    this.state = 'ready'; this.score = 0; this.kills = 0; this.elapsed = 0;
    this.level = C.STARTING_PLAYER_LEVEL; this.experience = 0; this.nextLevelXp = C.FIRST_LEVEL_XP;
    this.upgradeChoices = []; this.crystalChoices = []; this.selectedCrystal = undefined;
    this.bestScore = Math.max(this.bestScore, this.readBestScore());
    this.world = this.add.layer(); this.ui = this.add.layer();
    this.player = new Player(this, this.world);
    this.map = new MapObjects(this, this.world, this.player, {
      state: () => this.state, elapsed: () => this.elapsed,
      onScore: () => { this.score += C.CHIP_SCORE; this.saveBestScore(); },
      onExperience: xp => this.gainExperience(xp), onLevel: () => this.grantPlayerLevel(),
      onCrystal: crystal => this.openCrystalMenu(crystal), onInteractions: () => this.hudView?.updateInteractionPrompt(),
    });
    this.enemies = new EnemySystem(this, this.world, this.player, this.map, {
      state: () => this.state, elapsed: () => this.elapsed,
      hurtPlayer: (damage, label) => this.hurtPlayer(damage, label), onKill: () => { this.kills += 1; },
      onAceTorn: () => this.hudView.showAceAnnouncement(),
      onPhaseTwo: () => this.hudView.showPhaseTwoAnnouncement(),
      onAceRemoved: enemy => { if (this.controls.aceSwipe?.zombie === enemy) this.controls.cancelAceSwipe(); },
    });
    this.weapons = new Weapons(this, this.world, this.player, this.enemies, {
      elapsed: () => this.elapsed, onChange: () => this.hudView.updateHud(),
      onWeaponGained: () => { this.upgradeStation.lastChanceAvailable = false; },
    });
    this.drone = new Drone(this, this.world, this.ui, this.player, this.weapons, {
      state: () => this.state, elapsed: () => this.elapsed, stopControls: () => this.controls.stopPointerControls(),
    });
    this.upgradeStation = new Upgrader(this, this.ui, this.weapons, this.map, {
      state: () => this.state, setState: state => { this.state = state; },
      stopControls: () => this.controls.stopPointerControls(), onChange: () => this.hudView.updateHud(),
      onLock: until => { this.lockDeadline = until; }, showOverlay: (title, message, button) => this.showOverlay(title, message, button),
    }, this.lockDeadline);
    const camera = this.cameras.main;
    camera.setViewport(C.ARENA.left * C.UI_SCALE, C.ARENA.top * C.UI_SCALE,
      (C.ARENA.right - C.ARENA.left) * C.UI_SCALE, (C.ARENA.bottom - C.ARENA.top) * C.UI_SCALE)
      .setZoom(C.UI_SCALE).setBounds(C.WORLD.left, C.WORLD.top, C.WORLD.right - C.WORLD.left, C.WORLD.bottom - C.WORLD.top)
      .startFollow(this.player, false, C.CAMERA_FOLLOW, C.CAMERA_FOLLOW);
    camera.centerOn(this.player.x, this.player.y);
    const uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    uiCamera.setZoom(C.UI_SCALE).centerOn(C.UI_WIDTH / 2, C.UI_HEIGHT / 2);
    camera.ignore(this.ui); uiCamera.ignore(this.world);
    this.hudView = new GameHud(this, this.world, this.ui, this.player, this.weapons, this.drone, this.map, {
      stats: () => this.stats(), togglePause: () => this.togglePause(), restart: () => { if (!this.upgradeStation.isLastChanceLocked()) this.scene.restart(); },
      interact: () => this.interactNearby(), crystal: () => this.openCrystalMenu(),
    });
    this.controls = new Controls(this, this.ui, this.enemies, this.drone, this.upgradeStation, () => this.state);
    for (const weapon of C.WEAPONS) this.weapons.setWeaponLevel(weapon, C.STARTING_WEAPON_LEVELS[weapon]);
    if (this.upgradeStation.isLastChanceLocked()) this.upgradeStation.showLastChanceLock();
    else this.showOverlay('ЗОМБИ, ЧИПСЫ, БАЗУКИ',
      'ИРКУТСК. Выживай и собирай чипсы!\n\nWASD / стрелки — движение\nЗажми мышь или палец и потяни — стик\nОружие стреляет автоматически.\nЖёлтые чипсы — опыт, красные — ХП.\n\nТуз: разрежь карту по диагонали.\nКристалл VIP улучшает оружие ур. 10.\nГроб и Апгрейдер: подойти и E.', 'ПОГНАЛИ  /  ENTER');

    const pauseOnBlur = (): void => { if (this.state === 'playing') this.togglePause(); };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur));
  }

  update(_time: number, delta: number): void {
    if (this.upgradeStation.isLastChanceLocked()) { this.upgradeStation.updateLastChanceLock(); return; }
    if (this.upgradeStation.lastChanceLockedUntil > 0) {
      this.upgradeStation.lastChanceLockedUntil = 0; this.lockDeadline = 0; this.upgradeStation.lastLockDisplayedSecond = 0;
      if (this.upgradeStation.upgraderView) this.upgradeStation.refreshUpgrader();
    }
    if (this.state === 'locked') {
      this.overlay.destroy(); this.upgradeStation.lockMessage = undefined; this.state = 'ready';
      this.showOverlay('МОЖНО ИГРАТЬ СНОВА', 'Минутный перерыв закончился.\n\nНачни новый забег и собери оружие.', 'ПОГНАЛИ / ENTER');
    }
    if (this.upgradeStation.upgraderSpin?.weapon === 'lastChance') {
      this.upgradeStation.updateUpgraderSpin(Math.min(delta / 1000, C.MAX_FRAME_SECONDS)); return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.restart) && this.state !== 'ready') {
      this.scene.restart(); return;
    }
    if (this.state === 'upgrader') {
      this.upgradeStation.updateUpgraderSpin(Math.min(delta / 1000, C.MAX_FRAME_SECONDS));
      if (Phaser.Input.Keyboard.JustDown(this.controls.keys.escape)) this.upgradeStation.closeUpgrader();
      return;
    }
    if (this.state === 'crystal') {
      if (Phaser.Input.Keyboard.JustDown(this.controls.keys.escape) || Phaser.Input.Keyboard.JustDown(this.controls.keys.start)) this.closeCrystalMenu();
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade1)) this.chooseImmortal(0);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade2)) this.chooseImmortal(1);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade3)) this.chooseImmortal(2);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.start)) {
      if (this.state === 'ready') this.startRound();
      else if (this.state === 'paused') this.togglePause();
      else if (this.state === 'ended') { this.scene.restart(); return; }
    }
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.pause) || Phaser.Input.Keyboard.JustDown(this.controls.keys.escape)) {
      this.togglePause();
    }
    if (this.state === 'upgrading') {
      if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade1)) this.chooseUpgrade(0);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade2)) this.chooseUpgrade(1);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade3)) this.chooseUpgrade(2);
      return;
    }
    if (this.state !== 'playing') return;
    if (Phaser.Input.Keyboard.JustDown(this.controls.keys.interact)) {
      this.interactNearby();
      if (this.state !== 'playing') return;
    }
    // Большая награда может оставить опыт ещё для одного выбора после закрытия меню.
    if (this.experience >= this.nextLevelXp) {
      this.gainExperience(0);
      if (this.state !== 'playing') return;
    }

    // Ограничение шага не даёт объектам перескочить друг через друга при лаге.
    const seconds = Math.min(delta / 1000, C.MAX_FRAME_SECONDS);
    this.elapsed += seconds;
    this.weapons.reload = Math.max(0, this.weapons.reload - seconds);
    this.player.updateTimers(seconds);
    this.enemies.refreshVampireDrain();
    this.player.move(this.controls.direction(), seconds, this.map.helper?.kind === 'woman' ? C.HELPER_SPEED_FACTOR : 1);
    this.enemies.updateEvents();
    this.map.updateUpgraderObject();
    this.map.updateMapEvents(seconds);
    this.map.updateHelper(seconds);
    this.weapons.aimAndShoot();
    this.weapons.updateCompanion(seconds);
    this.enemies.updateSpawn(seconds);
    this.enemies.moveZombies(seconds);
    if (this.state !== 'playing') return;
    this.weapons.moveRockets(seconds);
    this.weapons.moveBullets(seconds);
    this.drone.moveDrones(seconds);
    this.weapons.updateAura(seconds);
    this.map.collectChips(seconds);
    if (this.state === 'playing') {
      this.map.collectMapPickups();
      if (this.state === 'playing') { this.map.updateLevelZone(seconds); this.drone.updateDronePickup(); }
    }
    this.player.alpha = this.player.invulnerable > 0 ? C.PLAYER_HIT_EFFECT.alpha + Math.sin(this.elapsed * C.PLAYER_HIT_EFFECT.flickerSpeed) * C.PLAYER_HIT_EFFECT.flickerAmplitude : 1;
    this.hudView.updateHud();
  }

  private startRound(): void {
    if (this.upgradeStation.isLastChanceLocked()) return;
    this.overlay.destroy();
    this.state = 'playing';
    this.input.keyboard?.resetKeys();
    this.enemies.updateEvents();
  }

  hurtPlayer(damage: number, label: string): boolean {
    if (this.state !== 'playing' || !this.player.takeDamage(damage)) return false;
    this.cameras.main.shake(C.PLAYER_HIT_EFFECT.shakeDuration, C.PLAYER_HIT_EFFECT.shakeIntensity);
    floatText(this, this.world, this.player.x, this.player.y - 35, label, '#ff987d');
    if (this.player.health <= 0) this.endRound();
    return true;
  }

  private gainExperience(amount: number): void {
    this.experience += amount;
    if (this.experience < this.nextLevelXp) return;
    this.experience -= this.nextLevelXp;
    this.grantPlayerLevel();
  }

  private grantPlayerLevel(): void {
    this.nextLevelXp += C.LEVEL_XP_GAIN; this.level += 1;
    this.showUpgradeChoices();
  }

  private openCrystalMenu(crystal = this.map.nearbyPowerCrystal()): void {
    if (this.state !== 'playing' || !crystal || !this.map.powerCrystalPickups.includes(crystal)
      || distanceBetween(crystal, this.player) > C.CRYSTAL_PICKUP_RADIUS) return;
    this.selectedCrystal = crystal;
    this.controls.stopPointerControls(); this.input.keyboard?.resetKeys(); this.tweens.pauseAll();
    this.state = 'crystal'; this.crystalChoices = [...C.WEAPONS];
    this.hudView.crystalInteract.setVisible(false); this.hudView.upgraderInteract.setVisible(false);
    const shade = this.add.rectangle(240, 400, C.UI_WIDTH, C.UI_HEIGHT, 0x101315, 0.97).setInteractive();
    const heading = this.add.text(240, 40, 'КРИСТАЛ СИЛЫ\nТАНОСА', { resolution: C.UI_SCALE, fontFamily: 'system-ui',
      fontSize: '27px', fontStyle: 'bold', color: '#ddb9ff', align: 'center' }).setOrigin(0.5, 0);
    const hint = this.add.text(240, 119, 'Выбери оружие уровня 10.\nОдин кристалл — одна имморталка.\nБез выбора кристалл останется на карте.', { resolution: C.UI_SCALE,
      fontFamily: 'system-ui', fontSize: '16px', color: C.COLORS.cream, align: 'center', lineSpacing: 4 }).setOrigin(0.5, 0);
    this.overlay = this.add.container(0, 0, [shade, heading, hint]).setDepth(10).addToDisplayList(this.ui);
    const forms: Record<WeaponChoice, string> = { bazooka: `КАРТОШКАМЁТ\nМощный залп картошки · КД ${C.POTATO_SHOT_COOLDOWN.toFixed(1).replace('.', ',')} с`,
      djigan: 'ТИМАТИ\nКалаш, урон и быстрый огонь', lux: 'TRUE ADAM\nЗолотая аура и направленная полоса' };
    for (let index = 0; index < this.crystalChoices.length; index += 1) {
      const weapon = this.crystalChoices[index]; const y = 278 + index * 145;
      const available = this.weapons.canBecomeImmortal(weapon);
      const card = this.add.rectangle(240, y, 432, 127, available ? 0x453459 : 0x25352d)
        .setStrokeStyle(2, available ? 0xddb9ff : 0x536657);
      if (available) { card.setInteractive({ useHandCursor: true }); bindButton(card, () => this.chooseImmortal(index)); }
      const label = this.add.text(40, y - 51, forms[weapon], { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '18px',
        color: available ? '#f2dfff' : '#a4b7ad', lineSpacing: 5, wordWrap: { width: 392 } });
      const status = this.add.text(40, y + 21, this.weapons.immortalWeapons.has(weapon) ? 'ИММОРТАЛКА УЖЕ ЕСТЬ'
        : available ? `[ ${index + 1} ] ПОЛУЧИТЬ ИММОРТАЛКУ` : `НЕДОСТУПНО · УРОВЕНЬ ${this.weapons.weaponLevel(weapon)}/10`,
        { resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '13px', color: available ? '#ddb9ff' : C.COLORS.muted });
      this.overlay.add([card, label, status]);
    }
    const exit = this.add.rectangle(240, 730, 400, 46, 0x864bba).setInteractive({ useHandCursor: true });
    const exitLabel = this.add.text(240, 730, 'ОСТАВИТЬ КРИСТАЛЛ И ВЫЙТИ', { resolution: C.UI_SCALE,
      fontFamily: 'system-ui', fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
    bindButton(exit, () => this.closeCrystalMenu()); this.overlay.add([exit, exitLabel]);
  }

  private chooseImmortal(index: number): void {
    const weapon = this.crystalChoices[index];
    const crystal = this.selectedCrystal;
    if (this.state !== 'crystal' || !crystal || !this.map.powerCrystalPickups.includes(crystal)
      || !weapon || !this.weapons.canBecomeImmortal(weapon)) return;
    this.weapons.grantImmortal(weapon);
    crystal.destroy(); this.map.powerCrystalPickups.splice(this.map.powerCrystalPickups.indexOf(crystal), 1);
    this.closeCrystalMenu();
  }

  private closeCrystalMenu(): void {
    if (this.state !== 'crystal') return;
    if (this.selectedCrystal && this.map.powerCrystalPickups.includes(this.selectedCrystal)) this.map.dismissedCrystals.add(this.selectedCrystal);
    this.selectedCrystal = undefined;
    this.overlay.destroy(); this.crystalChoices = []; this.state = 'playing';
    this.input.keyboard?.resetKeys(); this.tweens.resumeAll(); this.controls.stopPointerControls();
    this.hudView.updateInteractionPrompt(); this.hudView.updateHud();
  }

  private interactNearby(): void {
    if (this.map.canUseCoffin()) this.map.openCoffin();
    else if (this.map.nearbyPowerCrystal()) this.openCrystalMenu();
    else if (this.map.canUseUpgrader()) this.upgradeStation.openUpgrader();
  }

  private chooseUpgrade(index: number): void {
    const weapon = this.upgradeChoices[index];
    if (this.state !== 'upgrading' || !weapon) return;
    this.weapons.setWeaponLevel(weapon, this.weapons.weaponLevel(weapon) + 1);
    this.upgradeChoices = [];
    this.overlay.destroy();
    this.state = 'playing';
    this.tweens.resumeAll();
    this.input.keyboard?.resetKeys();
    this.hudView.updateHud();
  }

  private showUpgradeChoices(): void {
    const choices = C.WEAPONS.filter(weapon => this.weapons.weaponLevel(weapon) < C.MAX_WEAPON_LEVEL);
    if (choices.length === 0) {
      floatText(this, this.world, this.player.x, this.player.y - 40, `УРОВЕНЬ ${this.level} · оружие на максимуме`, C.COLORS.yellow);
      return;
    }
    this.controls.stopPointerControls();
    this.state = 'upgrading';
    this.upgradeChoices = Phaser.Utils.Array.Shuffle(choices).slice(0, C.UPGRADE_CHOICE_COUNT);
    this.tweens.pauseAll();
    const centerX = C.UI_WIDTH / 2;
    const shade = this.add.rectangle(centerX, C.UI_HEIGHT / 2, C.UI_WIDTH, C.UI_HEIGHT, 0x0e1d17, 0.92).setInteractive();
    const heading = this.add.text(centerX, 40, `УРОВЕНЬ ${this.level}\nВЫБЕРИ ОРУЖИЕ`, {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '26px', fontStyle: 'bold', color: C.COLORS.yellow, align: 'center',
    }).setOrigin(0.5, 0);
    const hint = this.add.text(centerX, 112, 'Прокачай оружие или найми компаньона.\nОдин выбор за уровень.', {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: C.COLORS.cream, align: 'center',
    }).setOrigin(0.5, 0);
    this.overlay = this.add.container(0, 0, [shade, heading, hint]).setDepth(10).addToDisplayList(this.ui);
    const next = this.weapons.bazookaStats(this.weapons.bazookaLevel + 1);
    const auraNext = this.weapons.luxStats(this.weapons.luxLevel + 1);
    for (let index = 0; index < C.UPGRADE_CHOICE_COUNT; index += 1) {
      const y = 246 + index * 192;
      const weapon = this.upgradeChoices[index];
      const available = weapon !== undefined;
      const hiring = weapon !== undefined && this.weapons.weaponLevel(weapon) === 0;
      const card = this.add.rectangle(centerX, y, 432, 172, 0x253c30)
        .setStrokeStyle(2, available ? 0xffd36a : 0x57704e);
      if (available) {
        card.setInteractive({ useHandCursor: true });
        card.on('pointerover', () => card.setFillStyle(0x36523c));
        card.on('pointerout', () => card.setFillStyle(0x253c30));
        bindButton(card, () => this.chooseUpgrade(index));
      }
      const title = this.add.text(40, y - 72, weapon ? this.weapons.weaponName(weapon) : '—', {
        resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '21px', fontStyle: 'bold', color: C.COLORS.yellow,
      });
      const category = this.add.text(40, y - 43, weapon === 'djigan' ? 'КОМПАНЬОН' : weapon === 'lux' ? 'ОРУЖИЕ · АУРА' : 'ОРУЖИЕ', {
        resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '12px', color: C.COLORS.muted,
      });
      const description = this.add.text(40, y - 20, weapon === 'bazooka'
        ? hiring ? `Получить базуку · уровень 1\nПерезарядка: ${C.SHOT_COOLDOWN.toFixed(2)} с\nРадиус: ${C.BLAST_RADIUS}\nРакет: ${C.BASE_SALVO_ROCKETS}`
          : `Уровень ${this.weapons.bazookaLevel} → ${this.weapons.bazookaLevel + 1}\nПерезарядка: ${this.weapons.shotCooldown.toFixed(2)} → ${next.shotCooldown.toFixed(2)} с\nРадиус: ${this.weapons.blastRadius} → ${next.blastRadius}\nРакет: ${this.weapons.salvoRockets} → ${next.salvoRockets}`
        : weapon === 'djigan'
          ? `${hiring ? 'Нанять · уровень 1' : `Уровень ${this.weapons.companionLevel} → ${this.weapons.companionLevel + 1}`}\nХодит рядом, стреляет сам\nПерезарядка:\n${hiring ? `${C.DJIGAN_SHOT_COOLDOWN.toFixed(2)} с` : `${this.weapons.companionCooldown(this.weapons.companionLevel).toFixed(2)} → ${this.weapons.companionCooldown(this.weapons.companionLevel + 1).toFixed(2)} с`}`
          : weapon === 'lux'
            ? `${hiring ? 'Получить ауру · уровень 1' : `Уровень ${this.weapons.luxLevel} → ${this.weapons.luxLevel + 1}`}\nРадиус: ${hiring ? auraNext.radius : `${this.weapons.luxStats(this.weapons.luxLevel).radius} → ${auraNext.radius}`}\nУрон за импульс: ${hiring ? auraNext.damage : `${this.weapons.luxStats(this.weapons.luxLevel).damage} → ${auraNext.damage}`}\nИмпульс каждые ${C.LUX_TICK_INTERVAL.toFixed(2)} с`
          : 'Нет другого оружия', {
        resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: C.COLORS.cream,
        lineSpacing: 4, wordWrap: { width: 392 },
      });
      const keyHint = this.add.text(440, y - 67, available ? `[ ${index + 1} ] ${hiring ? weapon === 'djigan' ? 'НАНЯТЬ' : 'ВЗЯТЬ' : 'ПРОКАЧАТЬ'}` : 'ПУСТО', {
        resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '14px', color: available ? C.COLORS.yellow : C.COLORS.muted,
      }).setOrigin(1, 0);
      this.overlay.add([card, title, category, description, keyHint]);
    }
  }

  togglePause(): void {
    if (this.state === 'playing') {
      this.state = 'paused'; this.tweens.pauseAll();
      this.showOverlay('ПЕРЕКУС?', 'Игра на паузе.\n\nP / Esc / Enter — продолжить\nR — начать новый забег', 'ПРОДОЛЖИТЬ');
    } else if (this.state === 'paused') {
      this.overlay.destroy(); this.state = 'playing'; this.tweens.resumeAll();
      this.input.keyboard?.resetKeys();
    }
  }

  private endRound(): void {
    this.state = 'ended'; this.hudView.updateHud();
    this.showOverlay('ЗОМБИ ДОБРАЛИСЬ ДО ТЕБЯ',
      `Ты продержался ${Math.floor(this.elapsed)} сек.\n\nСъедено чипсов: ${this.score}\nРекорд: ${this.bestScore}\nПобеждено зомби: ${this.kills}\n\nЕщё один забег? R / Enter — заново.`, 'ЕЩЁ РАЗ');
  }

  showOverlay(title: string, message: string, buttonLabel: string): Phaser.GameObjects.Text {
    this.controls.stopPointerControls();
    const centerX = C.UI_WIDTH / 2;
    const centerY = C.UI_HEIGHT / 2;
    const shade = this.add.rectangle(centerX, centerY, C.UI_WIDTH, C.UI_HEIGHT, 0x0e1d17, 0.88).setInteractive();
    const panel = this.add.rectangle(centerX, centerY, 448, 620, 0x1b2e25).setStrokeStyle(2, 0x57704e);
    const heading = this.add.text(centerX, 122, title, {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '26px', fontStyle: 'bold', color: C.COLORS.yellow,
      align: 'center', wordWrap: { width: 408 },
    }).setOrigin(0.5, 0);
    const body = this.add.text(centerX, 206, message, {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '20px', color: C.COLORS.cream, align: 'center', lineSpacing: 8,
      wordWrap: { width: 396 },
    }).setOrigin(0.5, 0);
    const button = this.add.rectangle(centerX, 646, 360, 60, 0xffd36a).setInteractive({ useHandCursor: true });
    const label = this.add.text(centerX, 646, buttonLabel, {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#1b2e25',
    }).setOrigin(0.5);
    button.on('pointerover', () => button.setFillStyle(0xffe6a5));
    button.on('pointerout', () => button.setFillStyle(0xffd36a));
    bindButton(button, () => {
      if (this.state === 'ready') this.startRound();
      else if (this.state === 'paused') this.togglePause();
      else if (this.state === 'ended') this.scene.restart();
    });
    this.overlay = this.add.container(0, 0, [shade, panel, heading, body, button, label]).setDepth(10).addToDisplayList(this.ui);
    return body;
  }

  private readBestScore(): number {
    try {
      const saved = Number(localStorage.getItem(C.BEST_SCORE_KEY));
      return Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
    } catch { return 0; }
  }

  private saveBestScore(): void {
    if (this.score <= this.bestScore) return;
    this.bestScore = Math.max(this.score, this.readBestScore());
    try { localStorage.setItem(C.BEST_SCORE_KEY, String(this.bestScore)); }
    catch { /* Если хранилище недоступно, рекорд остаётся до закрытия игры. */ }
  }

  private stats(): HudStats { return { state: this.state, phase: this.enemies.phase, score: this.score, kills: this.kills, elapsed: this.elapsed, bestScore: this.bestScore, level: this.level, experience: this.experience, nextLevelXp: this.nextLevelXp }; }
}
