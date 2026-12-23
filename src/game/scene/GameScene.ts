import { Music } from '../music';
import { audioKeys, playCue } from '../combatEffects';
import { isPlatformPaused, adsAvailable, markGameReady, watchRewarded } from '../../rewardedAds';
import { ENEMY_TEXTURES } from '../enemies/createEnemyBody';
import { RUN_SECONDS, FINAL_BONUS } from '../settings/factory';
import { RunAnalytics } from '../../analytics';
import Phaser from 'phaser';
import { PLAYER_HIT_EFFECT } from '../settings/effects';
import { CRYSTAL_PICKUP_RADIUS } from '../settings/pickups';
import { MAX_FRAME_SECONDS, XP_BOOST_SECONDS } from '../settings/run';
import { COLORS, UPGRADE_CHOICE_COUNT } from '../settings/screen';
import { MAX_WEAPON_LEVEL, PASSIVES, STARTING_WEAPON_LEVELS, WEAPONS } from '../settings/weapons';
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
import { createArcanaStart, createDefeatOverlay, createRoundOverlay, createStartOverlay } from '../ui/createRoundOverlay';
import { createCrystalMenu } from '../ui/createCrystalMenu';
import { createLevelMenu } from '../ui/createLevelMenu';
import { BONUS_ACTIONS, RunProgress } from '../run/RunProgress';
import { updateWorld, type WorldSystems } from './updateWorld';
import { setupCameras } from './setupCameras';

const SPRITES = ['halo', 'medic', 'scout', 'runner', ...WEAPONS.map(key => 'arc-' + key), 'park', 'river', 'paving', 'hero', 'skyline', ...WEAPONS, 'chips', 'heal', 'drone', ...ENEMY_TEXTURES];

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
  private music!: Music;
  private watchingAd = false;
  private lockDeadline = 0;
  private upgradeChoices: WeaponChoice[] = [];
  private readonly unlockedCrystals = new WeakSet<Phaser.GameObjects.Container>();
  private selectedCrystal?: Phaser.GameObjects.Container;

  constructor() { super('GameScene'); }

  preload(): void {
    if (!this.textures.exists('combat')) this.load.spritesheet('combat', import.meta.env.BASE_URL + 'sprites/combat.png',
      { frameWidth: 418, frameHeight: 418 });
    for (const key of audioKeys) {
      if (!this.cache.audio.exists(key)) this.load.audio(key, import.meta.env.BASE_URL + 'audio/' + key + '.mp3');
    }
    for (const key of SPRITES) {
      if (!this.textures.exists(key)) this.load.image(key, `${import.meta.env.BASE_URL}sprites/${key}.png`);
    }
  }

  create(): void {
    this.music = new Music(this);
    for (const key of SPRITES) {
      this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    this.watchingAd = false;
    this.round = new RunProgress(this.round?.bestScore);
    this.upgradeChoices = [];
    this.selectedCrystal = undefined;
    this.world = this.add.layer(); this.ui = this.add.layer();
    this.player = new Player(this, this.world);
    this.map = new MapObjects(this, this.world, this.player, {
      state: () => this.round.state, elapsed: () => this.round.elapsed,
      onScore: () => { playCue(this, 'chip'); this.round.addChip(); },
      onExperience: xp => this.gainExperience(xp),
      onCrystal: crystal => this.openCrystalMenu(crystal), onInteractions: () => this.hudView?.updateInteractionPrompt(),
    });
    this.enemies = new EnemySystem(this, this.world, this.player, this.map, {
      state: () => this.round.state, elapsed: () => this.round.elapsed,
      hurtPlayer: damage => this.hurtPlayer(damage),
      onKill: final => {
        playCue(this, 'kill');
        this.round.kills += 1;
        if (!final) return;
        this.round.addChip(FINAL_BONUS);
        floatText(this, this.world, this.player.x, this.player.y - 60, `+${FINAL_BONUS} ОЧКОВ · ДИРЕКТОР ПОВЕРЖЕН`, COLORS.yellow);
      },
      onAceRemoved: enemy => { if (this.controls.aceSwipe?.zombie === enemy) this.controls.cancelAceSwipe(); },
    });
    this.weapons = new Weapons(this, this.world, this.player, this.enemies, {
      elapsed: () => this.round.elapsed, onChange: () => this.hudView.updateHud(),
      onWeaponGained: () => { this.upgradeStation.lastChanceAvailable = false; },
    });
    this.drone = new Drone(this, this.ui, this.world, this.player, this.enemies, {
      state: () => this.round.state, elapsed: () => this.round.elapsed,
    });
    this.upgradeStation = new Upgrader(this, this.ui, this.weapons, this.map.station, {
      state: () => this.round.state, setState: state => { this.round.state = state; },
      stopControls: () => this.controls.stopPointerControls(), onChange: () => this.hudView.updateHud(),
      watchAd: () => this.playRewardAd(),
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
    else this.showStart();
    markGameReady();


    let blurred = false;
    const syncPause = () => {
      const suspended = blurred || document.hidden || isPlatformPaused();
      this.music.suspend(suspended);
      if (suspended) {
        this.controls.stopPointerControls();
        this.input.keyboard?.resetKeys();
        this.sound.stopAll();
        this.scene.pause();
      } else if (this.scene.isPaused()) {
        this.scene.resume();
      }
    };
    const blur = () => { blurred = true; syncPause(); };
    const focus = () => { blurred = false; syncPause(); };
    window.addEventListener('blur', blur);
    window.addEventListener('focus', focus);
    window.addEventListener('platformpausechange', syncPause);
    document.addEventListener('visibilitychange', syncPause);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('blur', blur);
      window.removeEventListener('focus', focus);
      window.removeEventListener('platformpausechange', syncPause);
      document.removeEventListener('visibilitychange', syncPause);
    });
    syncPause();
  }

  update(_time: number, delta: number): void {
    if (this.watchingAd || this.round.state === 'arcanaStart' || this.round.state === 'dying') return;
    const seconds = Math.min(delta / 1000, MAX_FRAME_SECONDS);
    if (this.upgradeStation.isLastChanceLocked()) { this.upgradeStation.updateLastChanceLock(); return; }
    this.upgradeStation.clearExpiredLock();
    if (this.round.state === 'locked') {
      this.overlay.destroy(); this.round.state = 'ready';
      this.showStart();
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
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade5)) this.chooseImmortal(4);
      else if (Phaser.Input.Keyboard.JustDown(this.controls.keys.upgrade6)) this.chooseImmortal(5);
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
    updateWorld(this.round, this.worldSystems, Math.min(seconds, RUN_SECONDS - this.round.elapsed));
    if (this.round.elapsed >= RUN_SECONDS && this.player.health > 0) this.endRound(true);
    this.analytics.advance(this.round);
  }

  private showStart(): void {
    this.music.play(true);
    this.overlay = createStartOverlay(this, this.ui, () => this.startRound(), () => void this.requestReward());
  }

  private async playRewardAd(): Promise<boolean> {
    if (this.watchingAd) return false;
    if (!adsAvailable()) return true;
    const music = this.music;
    this.watchingAd = true;
    this.input.enabled = false;
    music.pause();
    this.sound.stopAll();
    const earned = await watchRewarded();
    if (music !== this.music) return false;
    this.input.enabled = true;
    this.watchingAd = false;
    this.input.keyboard?.resetKeys();
    if (this.round.state !== 'locked') music.resume();
    return earned;
  }

  private async requestReward(): Promise<void> {
    const round = this.round;
    if (this.watchingAd || (round.state !== 'ready' && round.state !== 'upgrading' && round.state !== 'crystal')) return;
    if (round.state === 'upgrading' && (round.bonusClaimed || (round.refreshAvailable && round.skipAvailable))) return;
    const overlay = this.overlay;
    const status = overlay.getByName('adStatus') as Phaser.GameObjects.Text;
    status.setText('Загрузка рекламы…');
    const earned = !adsAvailable() || await this.playRewardAd();
    if (!overlay.active || this.round !== round || this.overlay !== overlay) return;
    if (!earned) {
      status.setText('Просмотр не засчитан. Попробуй ещё раз.');
      return;
    }
    overlay.destroy();
    if (round.state === 'crystal' && this.selectedCrystal) {
      this.unlockedCrystals.add(this.selectedCrystal);
      this.renderCrystalMenu(this.selectedCrystal);
    } else if (round.state === 'ready') {
      round.state = 'arcanaStart';
      this.overlay = createArcanaStart(this, this.ui, key => this.startWithArcana(key));
    } else {
      round.bonusClaimed = true;
      round.bonusActions = BONUS_ACTIONS;
      this.renderChoices();
    }
  }

  private startWithArcana(key: WeaponChoice): void {
    if (this.round.state !== 'arcanaStart') return;
    if (!PASSIVES.includes(key)) {
      for (const weapon of WEAPONS) this.weapons.setWeaponLevel(weapon, 0);
    }
    this.weapons.setWeaponLevel(key, MAX_WEAPON_LEVEL);
    this.weapons.grantImmortal(key);
    this.round.state = 'ready';
    this.startRound();
  }

  private startRound(): void {
    if (this.watchingAd || this.round.state !== 'ready' || this.upgradeStation.isLastChanceLocked()) return;
    this.music.play(false);
    playCue(this, 'resume');
    this.analytics.start();
    this.overlay.destroy();
    this.round.state = 'playing';
    this.input.keyboard?.resetKeys();
  }

  hurtPlayer(damage: number): boolean {
    if (this.round.state !== 'playing' || !this.player.takeDamage(damage)) return false;
    playCue(this, 'hurt');
    this.cameras.main.shake(PLAYER_HIT_EFFECT.shakeDuration, PLAYER_HIT_EFFECT.shakeIntensity);
    if (this.player.health <= 0) this.endRound();
    return true;
  }

  private gainExperience(amount: number): void {
    if (this.round.addExperience(amount)) this.grantPlayerLevel();
  }

  private grantPlayerLevel(): void {
    playCue(this, 'pickup');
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
    this.renderCrystalMenu(crystal);
  }

  private renderCrystalMenu(crystal: Phaser.GameObjects.Container): void {
    this.overlay = createCrystalMenu(this, this.ui, this.weapons, this.heldWeapons(),
      index => this.chooseImmortal(index), () => this.closeCrystalMenu(),
      this.unlockedCrystals.has(crystal), () => void this.requestReward());
  }

  private heldWeapons(): WeaponChoice[] {
    return WEAPONS.filter(key => this.weapons.weaponLevel(key) > 0);
  }

  private chooseImmortal(index: number): void {
    const weapon = this.heldWeapons()[index];
    const crystal = this.selectedCrystal;
    if (this.watchingAd || this.round.state !== 'crystal' || !crystal || !this.map.pickups.containsCrystal(crystal)
      || !weapon || this.weapons.immortalWeapons.has(weapon)) return;
    if (!this.weapons.canBecomeImmortal(weapon)) {
      if (!this.unlockedCrystals.has(crystal)) return;
      this.weapons.setWeaponLevel(weapon, MAX_WEAPON_LEVEL);
    }
    this.weapons.grantImmortal(weapon);
    if (weapon !== 'lux') playCue(this, 'crystal');
    this.map.pickups.consumeCrystal(crystal);
    this.closeCrystalMenu();
  }

  private closeCrystalMenu(): void {
    if (this.watchingAd || this.round.state !== 'crystal') return;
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
    if (this.watchingAd || this.round.state !== 'upgrading' || !weapon) return;
    playCue(this, 'upgrade');
    this.weapons.setWeaponLevel(weapon, this.weapons.weaponLevel(weapon) + 1);
    this.analytics.upgrade(weapon);
    this.finishChoice();
  }

  private finishChoice(): void {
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
    const previous = this.upgradeChoices;
    const shuffled = Phaser.Utils.Array.Shuffle(choices);
    if (previous.length) shuffled.sort((a, b) => Number(previous.includes(a)) - Number(previous.includes(b)));
    this.upgradeChoices = shuffled.slice(0, UPGRADE_CHOICE_COUNT);
    if (this.round.elapsed >= XP_BOOST_SECONDS) {
      const highest = shuffled.reduce((best, key) =>
        this.weapons.weaponLevel(key) > this.weapons.weaponLevel(best) ? key : best);
      if (!this.upgradeChoices.includes(highest)) this.upgradeChoices[0] = highest;
    }
    this.tweens.pauseAll();
    if (previous.length && this.upgradeChoices.every(key => previous.includes(key))) {
      const replacement = shuffled.find(key => !previous.includes(key));
      if (replacement) this.upgradeChoices[this.upgradeChoices.length - 1] = replacement;
    }
    this.renderChoices();
  }

  private hasAlternatives(): boolean {
    return WEAPONS.some(key => this.weapons.canLevelUp(key) && !this.upgradeChoices.includes(key));
  }

  private renderChoices(): void {
    this.overlay = createLevelMenu(this, this.ui, this.weapons, this.upgradeChoices, index => this.chooseUpgrade(index), {
      round: this.round, canRefresh: this.hasAlternatives(),
      refresh: () => this.useAction('refresh'), skip: () => this.useAction('skip'),
      bonus: () => void this.requestReward(),
    });
  }

  private useAction(action: 'refresh' | 'skip'): void {
    if (this.watchingAd || this.round.state !== 'upgrading') return;
    if (action === 'refresh' && !this.hasAlternatives()) return;
    const free = action === 'refresh' ? 'refreshAvailable' : 'skipAvailable';
    if (this.round[free]) this.round[free] = false;
    else if (this.round.bonusActions > 0) this.round.bonusActions--;
    else return;
    if (action === 'skip') this.finishChoice();
    else {
      this.overlay.destroy();
      this.showUpgradeChoices();
    }
  }

  togglePause(): void {
    if (this.round.state === 'playing') {
      playCue(this, 'pause');
      this.music.pause();
      this.round.state = 'paused'; this.tweens.pauseAll();
      this.showOverlay('ПЕРЕКУС?', 'Игра на паузе.\n\nP / Esc / Enter — продолжить', 'ПРОДОЛЖИТЬ', () => {
        if (this.round.state === 'paused') this.restartRound();
      });
    } else if (this.round.state === 'paused') {
      playCue(this, 'resume');
      this.music.resume();
      this.overlay.destroy(); this.round.state = 'playing'; this.tweens.resumeAll();
      this.input.keyboard?.resetKeys();
    }
  }

  private restartRound(): void {
    if (this.round.state === 'paused') this.analytics.finish(this.round, 'abandoned');
    this.analytics.restart();
    this.scene.restart();
  }

  private endRound(victory = false): void {
    playCue(this, victory ? 'win' : 'lose');
    this.music.pause();
    this.analytics.finish(this.round, victory ? 'victory' : 'defeat');
    this.round.state = victory ? 'ended' : 'dying';
    this.hudView.updateHud();
    if (!victory) {
      this.controls.stopPointerControls();
      this.overlay = createDefeatOverlay(this, this.ui, this.player, this.round, () => {
        this.input.keyboard?.resetKeys();
        this.round.state = 'ended';
      }, () => this.restartRound());
      return;
    }
    this.showOverlay('ПОБЕДА! СМЕНА ОКОНЧЕНА',
      `Ты продержался ${Math.floor(this.round.elapsed)} сек.\n\nОчки: ${this.round.score}\nРекорд: ${this.round.bestScore}\nПобеждено зомби: ${this.round.kills}\n\nEnter — новый забег.`, 'ЕЩЁ РАЗ');
  }

  private showOverlay(title: string, message: string, buttonLabel: string, onRestart?: () => void): Phaser.GameObjects.Text {
    this.controls.stopPointerControls();
    const { overlay, body } = createRoundOverlay(this, this.ui, title, message, buttonLabel, () => {
      if (this.round.state === 'locked') void this.upgradeStation.claimReward();
      else if (this.round.state === 'ready') this.startRound();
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
