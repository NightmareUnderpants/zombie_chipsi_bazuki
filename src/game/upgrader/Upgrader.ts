import { playCue } from '../combatEffects';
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
import { MAX_WEAPON_LEVEL, PASSIVES, WEAPONS } from '../settings/weapons';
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
  watchAd(): Promise<boolean>;
  onLock(until: number): void;
  showOverlay(title: string, message: string, button: string): Phaser.GameObjects.Text;
}

export class Upgrader {
  private lost?: { key: WeaponChoice; level: number };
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
      reward: () => void this.claimReward(),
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
    const lastChance = this.lastChanceAvailable && !this.weapons.hasWeapons();
    if (item === 'lastChance') return lastChance ? 1 : 0;
    return lastChance ? 0 : this.weapons.weaponLevel(item);
  }

  private selectUpgraderWeapon(weapon: UpgraderItem): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon !== 'lastChance' && this.weapons.weaponLevel(weapon) >= MAX_WEAPON_LEVEL) {
      this.upgraderView?.status.setText(`МАКСИМУМ ${MAX_WEAPON_LEVEL}.\nОсобую форму можно получить с VIP.`); return;
    }
    this.upgraderSelection = weapon;
    this.upgraderTargetLevel = weapon === 'lastChance' ? 0 : this.weapons.weaponLevel(weapon) + 1;
    this.upgraderView?.stopResult();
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
    const result = this.upgraderResult;
    const selected = weapon && weapon !== 'lastChance' ? weapon : undefined;
    const reward = result?.won && result.weapon !== 'lastChance' ? result.weapon : undefined;
    const preview = selected ?? reward;
    view.inputIcon.setVisible(!!selected);
    view.outputIcon.setVisible(!!preview);
    if (selected) view.inputIcon.setTexture(selected).setDisplaySize(70, 70);
    if (preview) view.outputIcon.setTexture(preview).setDisplaySize(70, 70);
    view.input.setY(selected ? 362 : 325).setText(secret ? 'ПОСЛЕДНИЙ\nШАНС' : selected ? `УР. ${current}` : '?');
    view.output.setY(preview ? 362 : 325).setText(secret ? `${LAST_CHANCE_REWARD_COUNT} ОРУЖИЯ`
      : preview ? `УР. ${reward ? result!.level : this.upgraderTargetLevel}` : result?.won ? '+2' : '—');
    view.outputGlow.setVisible(!!preview || secret || !!result?.won);
    view.headline.setText(spinning ? 'КОЛЕСО КРУТИТСЯ' : result ? result.won ? 'УСПЕХ!' : 'ПРОИГРЫШ'
      : secret || this.lastChanceAvailable ? 'ПОСЛЕДНИЙ ШАНС' : 'ИСПЫТАЙ УДАЧУ')
      .setColor(result ? result.won ? '#75ffdf' : '#ff818b' : '#ffcf65');
    view.target.setText(secret ? 'ШАНС 50% · ПРИ ПОТЕРЕ ПЕРЕРЫВ 60 С'
      : weapon ? `Уровень ${current} → ${this.upgraderTargetLevel}  (+${this.upgraderTargetLevel - current})`
      : 'Выбери предмет внизу').setColor(secret ? '#ff7a78' : '#f3edda');
    const restore = this.lost && !weapon && !spinning && !locked;
    view.reward.setVisible(locked || !!restore);
    view.rewardLabel.setText(locked ? 'СНЯТЬ ПЕРЕРЫВ ЗА РЕКЛАМУ' : 'ВЕРНУТЬ ПРЕДМЕТ ЗА РЕКЛАМУ');
    if (restore && this.lost) {
      view.inputIcon.setVisible(true).setTexture(this.lost.key).setDisplaySize(70, 70);
      view.input.setY(362).setText('УР. ' + this.lost.level);
      view.target.setText('Вернуть потерянный предмет');
    }
    if (locked) view.target.setText('Можно пропустить ожидание');
    view.slider.setVisible(weapon !== undefined && !secret).setAlpha(spinning ? 0.4 : 1);
    if (weapon && !secret) view.knob.x = UPGRADER_SLIDER_LEFT + (this.upgraderTargetLevel - current - 1)
      / Math.max(1, Math.min(UPGRADER_MAX_LEVEL_GAIN, MAX_WEAPON_LEVEL - current) - 1) * (UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT);
    const count = WEAPONS.filter(key => this.weapons.weaponLevel(key) > 0).length;
    const step = Math.min(120, 460 / Math.max(1, count));
    let slot = 0;
    for (const item of view.items) {
      if (item.weapon !== 'lastChance' && this.weapons.weaponLevel(item.weapon) > 0) {
        const x = 240 + step * (slot++ - (count - 1) / 2);
        item.button.setX(x);
        item.label.setX(x);
        item.frame?.setX(x);
        const key = this.weapons.immortalWeapons.has(item.weapon) ? 'arc-' + item.weapon : item.weapon;
        item.icon?.setX(x).setTexture(key).setDisplaySize(52, 52);
      }
      const level = this.upgraderItemLevel(item.weapon);
      const visible = level > 0;
      const active = item.weapon === weapon;
      const alpha = spinning ? 0.45 : level >= MAX_WEAPON_LEVEL ? 0.65 : 1;
      item.button.setVisible(visible);
      item.frame?.setVisible(visible).setAlpha(alpha);
      item.icon?.setVisible(visible).setAlpha(alpha);
      if (item.icon) item.button.setFillStyle(0x71ffdb, active ? 0.24 : 0)
        .setStrokeStyle(active ? 3 : 0, 0x71ffdb);
      item.label.setVisible(visible).setColor(active ? '#75ffdf' : '#fff1db')
        .setText(item.weapon === 'lastChance' ? LAST_CHANCE_NAME : `УР. ${level}`);
    }
    this.refreshRollButton();
    view.exitButton.setAlpha(spinning || locked ? 0.35 : 1);
    view.status.setText(locked ? `Продолжение через ${this.lastChanceLockSeconds()} с.`
      : spinning ? 'Стрелка решает исход. Дождись остановки.'
      : secret ? 'При проигрыше игра остановится на минуту.'
      : this.lastChanceAvailable ? 'ВСЁ ОРУЖИЕ ПОТЕРЯНО.'
      : this.upgraderResult?.weapon === 'lastChance' ? this.upgraderResult.won
        ? `ОТЫГРАЛСЯ! Получено оружия: ${LAST_CHANCE_REWARD_COUNT}, уровень ${LAST_CHANCE_REWARD_LEVEL}.`
        : 'Минутный перерыв закончился.\nТеперь можно выйти и продолжить без оружия.'
      : this.upgraderResult ? this.upgraderResult.won
        ? 'Предмет улучшен и возвращён в инвентарь.'
        : !this.weapons.hasWeapons()
          ? 'Предметов не осталось.\nНажми «Выйти», чтобы продолжить без оружия.'
          : 'Предмет потерян. Выбери другой или выйди в игру.'
        : !this.weapons.hasWeapons()
          ? 'Предметов нет. Нажми «Выйти».\nНовое оружие можно получить за уровень игрока.'
          : 'При проигрыше выбранный предмет исчезнет.');
  }

  private refreshRollButton(): void {
    const view = this.upgraderView;
    if (!view) return;
    const secret = this.upgraderSelection === 'lastChance';
    const seconds = secret ? this.lastChanceStartSeconds() : 0;
    const locked = this.isLastChanceLocked();
    const enabled = this.upgraderSelection !== undefined && !this.upgraderSpin && !locked && seconds === 0;
    view.rollFrame.setAlpha(enabled ? 1 : 0.35);
    if (view.rollButton.input) view.rollButton.input.enabled = enabled;
    view.rollLabel.setText(this.upgraderSpin ? 'КРУТИТСЯ…' : locked ? 'ПЕРЕРЫВ'
      : seconds > 0 ? `ПОДОЖДИ ${seconds} с` : secret ? 'РИСКНУТЬ' : 'АПГРЕЙД');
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
    this.lost = undefined;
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
        this.lastChanceRewards = Phaser.Utils.Array.Shuffle(WEAPONS.filter(key => !PASSIVES.includes(key))).slice(0, LAST_CHANCE_REWARD_COUNT);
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
      if (!won) this.lost = { key: spin.weapon, level: this.weapons.weaponLevel(spin.weapon) };
      this.weapons.setWeaponLevel(spin.weapon, won ? spin.level : 0);
      if (!won && !PASSIVES.includes(spin.weapon) && !this.weapons.hasWeapons()) {
        this.lastChanceAvailable = true;
        this.lastChanceReadyAt = Date.now() + LAST_CHANCE_START_DELAY_MS;
      }
    }
    playCue(this.scene, won ? 'win' : 'lose');
    this.upgraderView.animateResult(won);
    this.upgraderResult = { weapon: spin.weapon, level: spin.level, won };
    this.upgraderSpin = undefined; this.upgraderSelection = undefined;
    this.refreshUpgrader();
  }

  async claimReward(): Promise<void> {
    const locked = this.isLastChanceLocked();
    const lost = this.lost;
    if (!locked && (!lost || this.state !== 'upgrader' || this.upgraderSelection || this.upgraderSpin)) return;
    if (!await this.hooks.watchAd()) {
      const status = this.upgraderView?.status ?? this.lockMessage;
      status?.setText('Просмотр не засчитан. Попробуй ещё раз.');
      return;
    }
    if (locked) {
      writeStoredInteger(LAST_CHANCE_LOCK_KEY, 0);
      this.clearExpiredLock(true);
    } else if (lost && lost === this.lost && this.state === 'upgrader') {
      this.weapons.setWeaponLevel(lost.key, lost.level);
      this.lost = undefined;
      this.upgraderResult = undefined;
      this.upgraderView?.stopResult();
      this.refreshUpgrader();
      this.upgraderView?.headline.setText('ПРЕДМЕТ ВОЗВРАЩЁН');
      this.hooks.onChange();
    }
    playCue(this.scene, 'upgrade');
  }

  closeUpgrader(): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked()) return;
    this.lost = undefined;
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

  clearExpiredLock(skip = false): void {
    if (this.lastChanceLockedUntil <= 0 || (!skip && this.isLastChanceLocked())) return;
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
    this.lockMessage = this.hooks.showOverlay('МИНУТНЫЙ ПЕРЕРЫВ', '', 'СНЯТЬ ПЕРЕРЫВ ЗА РЕКЛАМУ');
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
