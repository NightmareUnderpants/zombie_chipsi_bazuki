import Phaser from 'phaser';
import { UI_SCALE } from '../settings/screen';
import {
  LAST_CHANCE_CHANCE,
  LAST_CHANCE_LOCK_KEY,
  LAST_CHANCE_NAME,
  LAST_CHANCE_LOCK_MS,
  LAST_CHANCE_REWARD_COUNT,
  LAST_CHANCE_REWARD_LEVEL,
  LAST_CHANCE_START_DELAY_MS,
  UPGRADER_BASE_CHANCE,
  UPGRADER_CHANCE_FACTOR,
  UPGRADER_MAX_LEVEL_GAIN,
  UPGRADER_MIN_CHANCE,
  UPGRADER_SLIDER_LEFT,
  UPGRADER_SLIDER_RIGHT,
  UPGRADER_SPIN_EASE_POWER,
  UPGRADER_SPIN_SECONDS,
  UPGRADER_SPIN_TURNS,
} from '../settings/upgrader';
import { MAX_WEAPON_LEVEL, WEAPONS } from '../settings/weapons';
import type { State } from '../run/RunProgress';
import { isPointerPressed } from '../input/buttons';
import { readStoredInteger, writeStoredInteger } from '../run/storage';
import type { Weapons, WeaponChoice } from '../weapons/Weapons';
import type { UpgradeStation } from '../world/UpgradeStation';
import { createUpgraderView, type UpgraderItem, type UpgraderView } from './createUpgraderView';
import { drawUpgraderRing } from './drawUpgraderRing';

interface UpgraderHooks {
  state(): State;
  setState(state: State): void;
  stopControls(): void;
  onChange(): void;
  onLock(until: number): void;
  showOverlay(title: string, message: string, button: string): Phaser.GameObjects.Text;
}

export class Upgrader {
  private upgraderView?: UpgraderView;
  private upgraderSelection?: UpgraderItem;
  private upgraderTargetLevel = 0;
  private upgraderResult?: { weapon: UpgraderItem; level: number; won: boolean };
  upgraderSliderPointer: number | null = null;
  private upgraderSpin?: { weapon: UpgraderItem; level: number; chance: number;
    from: number; travel: number; elapsed: number };
  lastChanceAvailable = false;
  private lastChanceRewards: WeaponChoice[] = [];
  private lastChanceLockedUntil = 0;
  private lastChanceReadyAt = 0;
  private lastLockDisplayedSecond = -1;
  private lockMessage?: Phaser.GameObjects.Text;
  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer,
    readonly weapons: Weapons, private readonly station: UpgradeStation, private readonly hooks: UpgraderHooks, previousLock = 0) {
    this.lastChanceLockedUntil = Math.max(previousLock, this.readLastChanceLock());
  }
  private get state(): State { return this.hooks.state(); }
  private set state(state: State) { this.hooks.setState(state); }
  openUpgrader(): void {
    if (!this.station.canUse()) return;
    this.hooks.stopControls(); this.scene.input.keyboard?.resetKeys(); this.scene.tweens.pauseAll();
    this.state = 'upgrader';
    this.upgraderSelection = undefined; this.upgraderResult = undefined; this.upgraderSpin = undefined;
    this.upgraderView = createUpgraderView(this.scene, this.ui, {
      startSlider: pointer => this.startSlider(pointer),
      select: weapon => this.selectUpgraderWeapon(weapon),
      spin: () => this.startUpgraderSpin(),
      close: () => this.closeUpgrader(),
    });
    this.refreshUpgrader();
  }

  private startSlider(pointer: Phaser.Input.Pointer): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || !this.upgraderSelection || !isPointerPressed(pointer)) return;
    this.upgraderSliderPointer = pointer.id;
    this.setUpgraderSlider(pointer.x / UI_SCALE);
  }

  private upgraderItemLevel(item: UpgraderItem): number {
    return item === 'lastChance' ? this.lastChanceAvailable && !this.weapons.hasWeapons() ? 1 : 0 : this.weapons.weaponLevel(item);
  }

  private upgraderItemName(item: UpgraderItem): string {
    return item === 'lastChance' ? 'ПОСЛЕДНИЙ\nШАНС' : this.weapons.weaponName(item);
  }

  private selectUpgraderWeapon(weapon: UpgraderItem): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon !== 'lastChance' && this.weapons.weaponLevel(weapon) >= MAX_WEAPON_LEVEL) {
      this.upgraderView?.status.setText(`МАКСИМУМ ${MAX_WEAPON_LEVEL}.\nОсобую форму можно получить с VIP.`); return;
    }
    this.upgraderSelection = weapon;
    this.upgraderTargetLevel = weapon === 'lastChance' ? 0 : this.weapons.weaponLevel(weapon) + 1;
    this.upgraderResult = undefined; this.lastChanceRewards = [];
    this.refreshUpgrader();
  }

  setUpgraderSlider(x: number): void {
    if (!this.upgraderSelection || this.upgraderSelection === 'lastChance' || this.upgraderSpin || this.isLastChanceLocked()) return;
    const fraction = Phaser.Math.Clamp((x - UPGRADER_SLIDER_LEFT) / (UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT), 0, 1);
    this.upgraderTargetLevel = this.weapons.weaponLevel(this.upgraderSelection) + 1
      + Math.round(fraction * (Math.min(UPGRADER_MAX_LEVEL_GAIN, MAX_WEAPON_LEVEL - this.weapons.weaponLevel(this.upgraderSelection)) - 1));
    this.refreshUpgrader();
  }

  private upgraderChance(gain: number): number {
    return Math.max(UPGRADER_MIN_CHANCE, UPGRADER_BASE_CHANCE * UPGRADER_CHANCE_FACTOR ** (gain - 1));
  }

  private refreshUpgrader(): void {
    const view = this.upgraderView;
    if (!view) return;
    const weapon = this.upgraderSelection;
    const secret = weapon === 'lastChance';
    const spinning = this.upgraderSpin !== undefined;
    const locked = this.isLastChanceLocked();
    const current = weapon ? this.upgraderItemLevel(weapon) : 0;
    const chance = secret ? LAST_CHANCE_CHANCE : weapon ? this.upgraderChance(this.upgraderTargetLevel - current) : 0;
    if (!this.upgraderResult || weapon) {
      view.chance.setText(weapon ? `${(chance * 100).toFixed(2)}%` : '—');
      drawUpgraderRing(view.ring, chance);
    }
    view.input.setText(secret ? 'ПОСЛЕДНИЙ\nШАНС' : weapon ? `${this.upgraderItemName(weapon)}\nУР. ${current}` : 'ВЫБЕРИ\nПРЕДМЕТ');
    view.output.setText(secret ? `${LAST_CHANCE_REWARD_COUNT} СЛУЧАЙНЫХ\nОРУЖИЯ` : weapon ? `${this.upgraderItemName(weapon)}\nУР. ${this.upgraderTargetLevel}`
      : this.upgraderResult?.won ? this.upgraderResult.weapon === 'lastChance'
        ? this.lastChanceRewards.map(item => this.weapons.weaponName(item)).join('\n')
        : `${this.weapons.weaponName(this.upgraderResult.weapon)}\nУР. ${this.upgraderResult.level}\n✓ ПОЛУЧЕН` : '—');
    view.outputGlow.setVisible(view.output.text !== '—');
    view.target.setText(secret ? 'ВЫ РИСКУЕТЕ ВОЗМОЖНОСТЬЮ ИГРАТЬ!!!'
      : weapon ? `Уровень ${current} → ${this.upgraderTargetLevel}  (+${this.upgraderTargetLevel - current})`
      : 'Выбери предмет внизу').setColor(secret ? '#ff7a78' : '#f3edda');
    view.slider.setVisible(weapon !== undefined && !secret).setAlpha(spinning ? 0.4 : 1);
    if (weapon && !secret) view.knob.x = UPGRADER_SLIDER_LEFT + (this.upgraderTargetLevel - current - 1)
      / Math.max(1, Math.min(UPGRADER_MAX_LEVEL_GAIN, MAX_WEAPON_LEVEL - current) - 1) * (UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT);
    for (const item of view.items) {
      const level = this.upgraderItemLevel(item.weapon);
      item.button.setVisible(level > 0).setAlpha(spinning ? 0.4 : 1)
        .setStrokeStyle(2, item.weapon === 'lastChance' ? 0xff7a78 : item.weapon === weapon ? 0xb6ef42 : 0x536657);
      item.label.setVisible(level > 0).setText(item.weapon === 'lastChance'
        ? LAST_CHANCE_NAME : `${this.weapons.weaponName(item.weapon)}\n${level >= MAX_WEAPON_LEVEL ? 'МАКСИМУМ' : `УРОВЕНЬ ${level}`}`);
    }
    this.refreshRollButton();
    view.exitButton.setAlpha(spinning || locked ? 0.35 : 1);
    view.status.setText(locked ? `ПОСЛЕДНИЙ ШАНС ПРОИГРАН.\nПродолжение через ${this.lastChanceLockSeconds()} с.`
      : spinning ? 'Стрелка решает исход. Дождись остановки.'
      : secret ? ''
      : this.lastChanceAvailable ? 'ВСЁ ОРУЖИЕ ПОТЕРЯНО.'
      : this.upgraderResult?.weapon === 'lastChance' ? this.upgraderResult.won
        ? `ОТЫГРАЛСЯ! Получено оружия: ${LAST_CHANCE_REWARD_COUNT}, уровень ${LAST_CHANCE_REWARD_LEVEL}.`
        : 'Минутный перерыв закончился.\nТеперь можно выйти и продолжить без оружия.'
      : this.upgraderResult ? this.upgraderResult.won
        ? 'УСПЕХ! Предмет улучшен и возвращён в инвентарь.'
        : !this.weapons.hasWeapons()
          ? 'ПРОИГРЫШ. Предметов не осталось.\nНажми «Выйти», чтобы продолжить без оружия.'
          : 'ПРОИГРЫШ. Предмет потерян.\nВыбери другой или выйди в игру.'
        : !this.weapons.hasWeapons()
          ? 'Предметов нет. Нажми «Выйти».\nНовое оружие можно получить за уровень игрока.'
          : '');
  }

  private refreshRollButton(): void {
    const view = this.upgraderView;
    if (!view) return;
    const secret = this.upgraderSelection === 'lastChance';
    const seconds = secret ? this.lastChanceStartSeconds() : 0;
    const locked = this.isLastChanceLocked();
    const enabled = this.upgraderSelection !== undefined && !this.upgraderSpin && !locked && seconds === 0;
    view.rollButton.setAlpha(enabled ? 1 : 0.35);
    if (view.rollButton.input) view.rollButton.input.enabled = enabled;
    view.rollLabel.setText(this.upgraderSpin ? 'КРУТИТСЯ…' : locked ? 'ПЕРЕРЫВ'
      : seconds > 0 ? `ПОДОЖДИ ${seconds} с` : secret ? 'ДЕПНУТЬ' : 'АПГРЕЙД');
  }

  private lastChanceStartSeconds(): number {
    return Math.max(0, Math.ceil((this.lastChanceReadyAt - Date.now()) / 1000));
  }

  private startUpgraderSpin(): void {
    const weapon = this.upgraderSelection;
    if (this.state !== 'upgrader' || !weapon || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon === 'lastChance' && this.lastChanceStartSeconds() > 0) return;
    if (weapon !== 'lastChance' && this.weapons.weaponLevel(weapon) >= MAX_WEAPON_LEVEL) return;
    const chance = weapon === 'lastChance' ? LAST_CHANCE_CHANCE
      : this.upgraderChance(this.upgraderTargetLevel - this.weapons.weaponLevel(weapon));
    const from = Phaser.Math.Angle.Normalize(this.upgraderView!.pointer.rotation);
    // Равномерная конечная точка. Исход определяется той же дугой, которая нарисована на экране.
    const end = Math.random() * Math.PI * 2;
    const travel = Math.PI * 2 * UPGRADER_SPIN_TURNS + Phaser.Math.Angle.Normalize(end - from);
    this.upgraderSpin = { weapon, level: this.upgraderTargetLevel, chance, from, travel, elapsed: 0 };
    this.upgraderSliderPointer = null; this.refreshUpgrader();
  }

  updateUpgraderSpin(seconds: number): void {
    const spin = this.upgraderSpin;
    if (!this.upgraderView) return;
    if (!spin) { this.refreshRollButton(); return; }
    spin.elapsed = Math.min(UPGRADER_SPIN_SECONDS, spin.elapsed + seconds);
    const progress = spin.elapsed / UPGRADER_SPIN_SECONDS;
    this.upgraderView.pointer.rotation = spin.from + spin.travel * (1 - (1 - progress) ** UPGRADER_SPIN_EASE_POWER);
    if (progress < 1) return;
    const won = Math.abs(Phaser.Math.Angle.Wrap(this.upgraderView.pointer.rotation - Math.PI / 2)) <= Math.PI * spin.chance;
    if (spin.weapon === 'lastChance') {
      this.lastChanceAvailable = false;
      this.lastChanceReadyAt = 0;
      if (won) {
        this.lastChanceRewards = Phaser.Utils.Array.Shuffle([...WEAPONS]).slice(0, LAST_CHANCE_REWARD_COUNT);
        for (const weapon of this.lastChanceRewards) this.weapons.setWeaponLevel(weapon, LAST_CHANCE_REWARD_LEVEL);
      } else {
        this.lastChanceLockedUntil = Date.now() + LAST_CHANCE_LOCK_MS;
        this.hooks.onLock(this.lastChanceLockedUntil);
        this.lastLockDisplayedSecond = -1;
        writeStoredInteger(LAST_CHANCE_LOCK_KEY, this.lastChanceLockedUntil);
        this.hooks.stopControls();
      }
      this.scene.input.keyboard?.resetKeys();
    } else {
      this.weapons.setWeaponLevel(spin.weapon, won ? spin.level : 0);
      if (!won && !this.weapons.hasWeapons()) {
        this.lastChanceAvailable = true;
        this.lastChanceReadyAt = Date.now() + LAST_CHANCE_START_DELAY_MS;
      }
    }
    this.upgraderResult = { weapon: spin.weapon, level: spin.level, won };
    this.upgraderSpin = undefined; this.upgraderSelection = undefined;
    this.refreshUpgrader();
  }

  closeUpgrader(): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked()) return;
    this.upgraderView?.overlay.destroy(); this.upgraderView = undefined; this.upgraderSelection = undefined;
    this.upgraderResult = undefined; this.upgraderSliderPointer = null;
    this.state = 'playing'; this.scene.tweens.resumeAll(); this.scene.input.keyboard?.resetKeys();
    this.hooks.stopControls(); this.station.update(); this.hooks.onChange();
  }

  private readLastChanceLock(): number {
    const saved = readStoredInteger(LAST_CHANCE_LOCK_KEY);
    return saved > Date.now() ? saved : 0;
  }

  get isLastChanceSpinning(): boolean {
    return this.upgraderSpin?.weapon === 'lastChance';
  }

  clearExpiredLock(): void {
    if (this.lastChanceLockedUntil <= 0 || this.isLastChanceLocked()) return;
    this.lastChanceLockedUntil = 0;
    this.hooks.onLock(0);
    this.lastLockDisplayedSecond = 0;
    this.lockMessage = undefined;
    this.refreshUpgrader();
  }

  isLastChanceLocked(): boolean {
    return this.lastChanceLockedUntil > Date.now();
  }

  private lastChanceLockSeconds(): number {
    return Math.max(0, Math.ceil((this.lastChanceLockedUntil - Date.now()) / 1000));
  }

  showLastChanceLock(): void {
    this.state = 'locked';
    this.lockMessage = this.hooks.showOverlay('МИНУТНЫЙ ПЕРЕРЫВ', '', 'ПОДОЖДИ…');
    this.updateLastChanceLock();
  }

  updateLastChanceLock(): void {
    this.scene.input.keyboard?.resetKeys();
    const seconds = this.lastChanceLockSeconds();
    if (seconds === this.lastLockDisplayedSecond) return;
    this.lastLockDisplayedSecond = seconds;
    if (this.upgraderView) this.refreshUpgrader();
    else this.lockMessage?.setText(`Последний шанс проигран.\n\nПродолжение через ${seconds} с.\n\nПерерыв идёт по реальному времени\nи сохраняется при обновлении страницы.`);
  }
}
