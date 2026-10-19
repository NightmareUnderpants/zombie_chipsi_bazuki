import Phaser from 'phaser';
import * as C from './gameConfig';
import { bindButton, isPointerPressed } from './utils';
import type { WeaponChoice, UpgraderItem, State, UpgraderView } from './types';

import type { Weapons } from './Weapons';
import type { MapObjects } from './MapObjects';

interface UpgraderHooks {
  state(): State;
  setState(state: State): void;
  stopControls(): void;
  onChange(): void;
  onLock(until: number): void;
  showOverlay(title: string, message: string, button: string): Phaser.GameObjects.Text;
}

export class Upgrader {
  upgraderView?: UpgraderView;
  private upgraderSelection?: UpgraderItem;
  private upgraderTargetLevel = 0;
  private upgraderResult?: { weapon: UpgraderItem; level: number; won: boolean };
  upgraderSliderPointer: number | null = null;
  upgraderSpin?: { weapon: UpgraderItem; level: number; chance: number;
    from: number; travel: number; elapsed: number };
  lastChanceAvailable = false;
  private lastChanceRewards: WeaponChoice[] = [];
  lastChanceLockedUntil = 0;
  lastLockDisplayedSecond = -1;
  lockMessage?: Phaser.GameObjects.Text;
  overlay!: Phaser.GameObjects.Container;
  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer,
    readonly weapons: Weapons, readonly map: MapObjects, private readonly hooks: UpgraderHooks, previousLock = 0) {
    this.lastChanceLockedUntil = Math.max(previousLock, this.readLastChanceLock());
  }
  private get state(): State { return this.hooks.state(); }
  private set state(state: State) { this.hooks.setState(state); }
  openUpgrader(): void {
    if (!this.map.canUseUpgrader()) return;
    this.hooks.stopControls(); this.scene.input.keyboard?.resetKeys(); this.scene.tweens.pauseAll();
    this.state = 'upgrader';
    this.upgraderSelection = undefined; this.upgraderResult = undefined; this.upgraderSpin = undefined;
    const shade = this.scene.add.rectangle(240, 400, C.UI_WIDTH, C.UI_HEIGHT, 0x101315, 0.98).setInteractive();
    this.overlay = this.scene.add.container(0, 0, [shade]).setDepth(10).addToDisplayList(this.ui);
    const text = (x: number, y: number, label: string, size = 16, color: string = C.COLORS.cream): Phaser.GameObjects.Text => {
      const object = this.scene.add.text(x, y, label, { resolution: C.UI_SCALE, fontFamily: 'system-ui',
        fontSize: `${size}px`, color, align: 'center', wordWrap: { width: 424 }, lineSpacing: 4 }).setOrigin(0.5);
      this.overlay.add(object); return object;
    };
    text(240, 38, '⇧  АПГРЕЙДЕР', 28, '#b6ef42').setFontStyle('bold');
    text(240, 87, 'Выбери предмет и желаемый уровень.\nЧем выше уровень, тем меньше шанс.', 16);
    text(240, 137, 'НЕУДАЧА УНИЧТОЖАЕТ ВЫБРАННЫЙ ПРЕДМЕТ', 12, '#ffa882');
    const ring = this.scene.add.graphics();
    const leftSlot = this.scene.add.rectangle(76, 325, 104, 100, 0x202a25).setStrokeStyle(2, 0x536657);
    const rightSlot = this.scene.add.rectangle(404, 325, 104, 100, 0x202a25).setStrokeStyle(2, 0xb6ef42);
    const pointer = this.scene.add.container(C.UPGRADER_WHEEL_X, C.UPGRADER_WHEEL_Y, [
      this.scene.add.triangle(C.UPGRADER_WHEEL_RADIUS + C.UPGRADER_POINTER_OFFSET, 0, 0, -7, 0, 7, -16, 0, 0xffd36a),
    ]).setRotation(Math.PI / 2);
    this.overlay.add([ring, leftSlot, rightSlot, pointer]);
    text(76, 254, 'ПРЕДМЕТ', 12, C.COLORS.muted);
    text(404, 254, 'РЕЗУЛЬТАТ', 12, '#b6ef42');
    const input = text(76, 325, 'ВЫБЕРИ\nПРЕДМЕТ', 13).setWordWrapWidth(96);
    const output = text(404, 325, '—', 13, '#b6ef42').setWordWrapWidth(96);
    const chance = text(240, 314, '—', 27, '#b6ef42').setFontStyle('bold');
    text(240, 349, 'ШАНС УСПЕХА', 11, C.COLORS.muted);
    const target = text(240, 446, 'Выбери предмет внизу', 17);
    const track = this.scene.add.rectangle(240, 485, C.UPGRADER_SLIDER_RIGHT - C.UPGRADER_SLIDER_LEFT, 32, 0x28372d)
      .setStrokeStyle(1, 0x536657).setInteractive({ useHandCursor: true });
    const knob = this.scene.add.circle(C.UPGRADER_SLIDER_LEFT, 485, 17, 0xb6ef42).setStrokeStyle(2, 0xf3edda);
    const slider = this.scene.add.container(0, 0, [track, knob]); this.overlay.add(slider);
    track.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.state !== 'upgrader' || this.upgraderSpin || !this.upgraderSelection || !isPointerPressed(p)) return;
      this.upgraderSliderPointer = p.id; this.setUpgraderSlider(p.x / C.UI_SCALE);
    });
    text(240, 532, 'ТВОИ ПРЕДМЕТЫ', 15, C.COLORS.muted);
    const items: UpgraderView['items'] = [];
    for (const [index, weapon] of C.WEAPONS.entries()) {
      const x = 88 + index * 152;
      const button = this.scene.add.rectangle(x, 595, 132, 84, 0x26372d).setStrokeStyle(2, 0x536657)
        .setInteractive({ useHandCursor: true });
      this.overlay.add(button);
      const label = text(x, 595, '', 14);
      bindButton(button, () => this.selectUpgraderWeapon(weapon));
      items.push({ weapon, button, label });
    }
    const secretButton = this.scene.add.rectangle(240, 595, 376, 84, 0x3c3020).setStrokeStyle(2, 0xffd36a)
      .setInteractive({ useHandCursor: true });
    this.overlay.add(secretButton);
    const secretLabel = text(240, 595, C.LAST_CHANCE_NAME.toUpperCase().replace(' ОТЫГРАТЬСЯ', '\nОТЫГРАТЬСЯ'), 17, C.COLORS.yellow);
    bindButton(secretButton, () => this.selectUpgraderWeapon('lastChance'));
    items.push({ weapon: 'lastChance', button: secretButton, label: secretLabel });
    const status = text(240, 680, 'Выбери предмет. Попытки не ограничены.', 15);
    const rollButton = this.scene.add.rectangle(154, 744, 232, 48, 0xb6ef42).setInteractive({ useHandCursor: true });
    const exitButton = this.scene.add.rectangle(360, 744, 160, 48, 0x31473b).setInteractive({ useHandCursor: true });
    this.overlay.add([rollButton, exitButton]);
    const rollLabel = text(154, 744, 'АПГРЕЙД', 19, '#15271e').setFontStyle('bold');
    text(360, 744, 'ВЫЙТИ', 18);
    text(240, 785, 'Esc — выйти после завершения попытки', 12, C.COLORS.muted);
    bindButton(rollButton, () => this.startUpgraderSpin());
    bindButton(exitButton, () => this.closeUpgrader());
    this.upgraderView = { input, output, chance, target, status, ring, pointer, slider, knob,
      rollButton, rollLabel, exitButton, items };
    this.refreshUpgrader();
  }

  private upgraderItemLevel(item: UpgraderItem): number {
    return item === 'lastChance' ? this.lastChanceAvailable && !this.weapons.hasWeapons() ? 1 : 0 : this.weapons.weaponLevel(item);
  }

  private upgraderItemName(item: UpgraderItem): string {
    return item === 'lastChance' ? 'ПОСЛЕДНИЙ\nШАНС' : this.weapons.weaponName(item);
  }

  private selectUpgraderWeapon(weapon: UpgraderItem): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon !== 'lastChance' && this.weapons.weaponLevel(weapon) >= C.MAX_WEAPON_LEVEL) {
      this.upgraderView?.status.setText(`МАКСИМУМ ${C.MAX_WEAPON_LEVEL}.\nОсобую форму можно получить с VIP.`); return;
    }
    this.upgraderSelection = weapon;
    this.upgraderTargetLevel = weapon === 'lastChance' ? 0 : this.weapons.weaponLevel(weapon) + 1;
    this.upgraderResult = undefined; this.lastChanceRewards = [];
    this.refreshUpgrader();
  }

  setUpgraderSlider(x: number): void {
    if (!this.upgraderSelection || this.upgraderSelection === 'lastChance' || this.upgraderSpin || this.isLastChanceLocked()) return;
    const fraction = Phaser.Math.Clamp((x - C.UPGRADER_SLIDER_LEFT) / (C.UPGRADER_SLIDER_RIGHT - C.UPGRADER_SLIDER_LEFT), 0, 1);
    this.upgraderTargetLevel = this.weapons.weaponLevel(this.upgraderSelection) + 1
      + Math.round(fraction * (Math.min(C.UPGRADER_MAX_LEVEL_GAIN, C.MAX_WEAPON_LEVEL - this.weapons.weaponLevel(this.upgraderSelection)) - 1));
    this.refreshUpgrader();
  }

  private upgraderChance(gain: number): number {
    return Math.max(C.UPGRADER_MIN_CHANCE, C.UPGRADER_BASE_CHANCE * C.UPGRADER_CHANCE_FACTOR ** (gain - 1));
  }

  private drawUpgraderRing(chance: number): void {
    const ring = this.upgraderView!.ring;
    ring.clear().lineStyle(C.UPGRADER_RING_WIDTH, 0x27312b).strokeCircle(C.UPGRADER_WHEEL_X, C.UPGRADER_WHEEL_Y, C.UPGRADER_WHEEL_RADIUS);
    ring.lineStyle(1, 0x536657).strokeCircle(C.UPGRADER_WHEEL_X, C.UPGRADER_WHEEL_Y, C.UPGRADER_WHEEL_RADIUS + C.UPGRADER_RING_OUTER_OFFSET);
    const start = Math.PI / 2 - Math.PI * chance;
    const green = new Phaser.Display.Color(C.UPGRADER_RING_COLORS.start.r, C.UPGRADER_RING_COLORS.start.g, C.UPGRADER_RING_COLORS.start.b);
    const orange = new Phaser.Display.Color(C.UPGRADER_RING_COLORS.middle.r, C.UPGRADER_RING_COLORS.middle.g, C.UPGRADER_RING_COLORS.middle.b);
    const segments = C.UPGRADER_RING_SEGMENTS;
    for (let i = 0; i < segments && chance > 0; i += 1) {
      const warmth = 1 - Math.abs(2 * i / (segments - 1) - 1);
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(green, orange, 100, warmth * 100);
      ring.lineStyle(C.UPGRADER_RING_WIDTH, Phaser.Display.Color.GetColor(color.r, color.g, color.b));
      ring.beginPath().arc(C.UPGRADER_WHEEL_X, C.UPGRADER_WHEEL_Y, C.UPGRADER_WHEEL_RADIUS,
        start + Math.PI * 2 * chance * i / segments, start + Math.PI * 2 * chance * (i + 1) / segments).strokePath();
    }
  }

  refreshUpgrader(): void {
    const view = this.upgraderView;
    if (!view) return;
    const weapon = this.upgraderSelection;
    const secret = weapon === 'lastChance';
    const spinning = this.upgraderSpin !== undefined;
    const locked = this.isLastChanceLocked();
    const current = weapon ? this.upgraderItemLevel(weapon) : 0;
    const chance = secret ? C.LAST_CHANCE_CHANCE : weapon ? this.upgraderChance(this.upgraderTargetLevel - current) : 0;
    if (!this.upgraderResult || weapon) {
      view.chance.setText(weapon ? `${(chance * 100).toFixed(2)}%` : '—');
      this.drawUpgraderRing(chance);
    }
    view.input.setText(secret ? 'ПОСЛЕДНИЙ\nШАНС' : weapon ? `${this.upgraderItemName(weapon)}\nУР. ${current}` : 'ВЫБЕРИ\nПРЕДМЕТ');
    view.output.setText(secret ? `${C.LAST_CHANCE_REWARD_COUNT} СЛУЧАЙНЫХ\nОРУЖИЯ` : weapon ? `${this.upgraderItemName(weapon)}\nУР. ${this.upgraderTargetLevel}`
      : this.upgraderResult?.won ? this.upgraderResult.weapon === 'lastChance'
        ? this.lastChanceRewards.map(item => this.weapons.weaponName(item)).join('\n')
        : `${this.weapons.weaponName(this.upgraderResult.weapon)}\nУР. ${this.upgraderResult.level}\n✓ ПОЛУЧЕН` : '—');
    view.target.setText(secret ? 'Выигрыш: 2 оружия · проигрыш: перерыв 60 с'
      : weapon ? `Уровень ${current} → ${this.upgraderTargetLevel}  (+${this.upgraderTargetLevel - current})`
      : 'Выбери предмет внизу');
    view.slider.setVisible(weapon !== undefined && !secret).setAlpha(spinning ? 0.4 : 1);
    if (weapon && !secret) view.knob.x = C.UPGRADER_SLIDER_LEFT + (this.upgraderTargetLevel - current - 1)
      / Math.max(1, Math.min(C.UPGRADER_MAX_LEVEL_GAIN, C.MAX_WEAPON_LEVEL - current) - 1) * (C.UPGRADER_SLIDER_RIGHT - C.UPGRADER_SLIDER_LEFT);
    for (const item of view.items) {
      const level = this.upgraderItemLevel(item.weapon);
      item.button.setVisible(level > 0).setAlpha(spinning ? 0.4 : 1)
        .setStrokeStyle(2, item.weapon === weapon ? 0xb6ef42 : 0x536657);
      item.label.setVisible(level > 0).setText(item.weapon === 'lastChance'
        ? 'ПОСЛЕДНИЙ ШАНС\nОТЫГРАТЬСЯ' : `${this.weapons.weaponName(item.weapon)}\n${level >= C.MAX_WEAPON_LEVEL ? 'МАКСИМУМ' : `УРОВЕНЬ ${level}`}`);
    }
    view.rollButton.setAlpha(weapon && !spinning && !locked ? 1 : 0.35);
    view.rollLabel.setText(spinning ? 'КРУТИТСЯ…' : locked ? 'ПЕРЕРЫВ' : secret ? 'ДЕПНУТЬ' : 'АПГРЕЙД');
    view.exitButton.setAlpha(spinning || locked ? 0.35 : 1);
    view.status.setText(locked ? `ПОСЛЕДНИЙ ШАНС ПРОИГРАН.\nПродолжение через ${this.lastChanceLockSeconds()} с.`
      : spinning ? 'Стрелка решает исход. Дождись остановки.'
      : secret ? `Шанс ${C.LAST_CHANCE_CHANCE * 100}%. Предмет расходуется за одну попытку.`
      : this.lastChanceAvailable ? 'ВСЁ ОРУЖИЕ ПОТЕРЯНО.\nОткрыт секретный предмет — последний шанс!'
      : this.upgraderResult?.weapon === 'lastChance' ? this.upgraderResult.won
        ? `ОТЫГРАЛСЯ! Получено оружия: ${C.LAST_CHANCE_REWARD_COUNT}, уровень ${C.LAST_CHANCE_REWARD_LEVEL}.`
        : 'Минутный перерыв закончился.\nТеперь можно выйти и продолжить без оружия.'
      : this.upgraderResult ? this.upgraderResult.won
        ? 'УСПЕХ! Предмет улучшен и возвращён в инвентарь.'
        : !this.weapons.hasWeapons()
          ? 'ПРОИГРЫШ. Предметов не осталось.\nНажми «Выйти», чтобы продолжить без оружия.'
          : 'ПРОИГРЫШ. Предмет потерян.\nВыбери другой или выйди в игру.'
        : !this.weapons.hasWeapons()
          ? 'Предметов нет. Нажми «Выйти».\nНовое оружие можно получить за уровень игрока.'
          : 'Выбери предмет. Попытки не ограничены.');
  }

  private startUpgraderSpin(): void {
    const weapon = this.upgraderSelection;
    if (this.state !== 'upgrader' || !weapon || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon !== 'lastChance' && this.weapons.weaponLevel(weapon) >= C.MAX_WEAPON_LEVEL) return;
    const chance = weapon === 'lastChance' ? C.LAST_CHANCE_CHANCE
      : this.upgraderChance(this.upgraderTargetLevel - this.weapons.weaponLevel(weapon));
    const from = Phaser.Math.Angle.Normalize(this.upgraderView!.pointer.rotation);
    // Равномерная конечная точка. Исход определяется той же дугой, которая нарисована на экране.
    const end = Math.random() * Math.PI * 2;
    const travel = Math.PI * 2 * C.UPGRADER_SPIN_TURNS + Phaser.Math.Angle.Normalize(end - from);
    this.upgraderSpin = { weapon, level: this.upgraderTargetLevel, chance, from, travel, elapsed: 0 };
    this.upgraderSliderPointer = null; this.refreshUpgrader();
  }

  updateUpgraderSpin(seconds: number): void {
    const spin = this.upgraderSpin;
    if (!spin || !this.upgraderView) return;
    spin.elapsed = Math.min(C.UPGRADER_SPIN_SECONDS, spin.elapsed + seconds);
    const progress = spin.elapsed / C.UPGRADER_SPIN_SECONDS;
    this.upgraderView.pointer.rotation = spin.from + spin.travel * (1 - (1 - progress) ** C.UPGRADER_SPIN_EASE_POWER);
    if (progress < 1) return;
    const won = Math.abs(Phaser.Math.Angle.Wrap(this.upgraderView.pointer.rotation - Math.PI / 2)) <= Math.PI * spin.chance;
    if (spin.weapon === 'lastChance') {
      this.lastChanceAvailable = false;
      if (won) {
        this.lastChanceRewards = Phaser.Utils.Array.Shuffle([...C.WEAPONS]).slice(0, C.LAST_CHANCE_REWARD_COUNT);
        for (const weapon of this.lastChanceRewards) this.weapons.setWeaponLevel(weapon, C.LAST_CHANCE_REWARD_LEVEL);
      } else {
        this.lastChanceLockedUntil = Date.now() + C.LAST_CHANCE_LOCK_MS;
        this.hooks.onLock(this.lastChanceLockedUntil);
        this.lastLockDisplayedSecond = -1;
        try { localStorage.setItem(C.LAST_CHANCE_LOCK_KEY, String(this.lastChanceLockedUntil)); }
        catch { /* Если хранилище недоступно, перерыв сохраняется в текущей странице. */ }
        this.hooks.stopControls();
      }
      this.scene.input.keyboard?.resetKeys();
    } else {
      this.weapons.setWeaponLevel(spin.weapon, won ? spin.level : 0);
      if (!won && !this.weapons.hasWeapons()) this.lastChanceAvailable = true;
    }
    this.upgraderResult = { weapon: spin.weapon, level: spin.level, won };
    this.upgraderSpin = undefined; this.upgraderSelection = undefined;
    this.refreshUpgrader();
  }

  closeUpgrader(): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked()) return;
    this.overlay.destroy(); this.upgraderView = undefined; this.upgraderSelection = undefined;
    this.upgraderResult = undefined; this.upgraderSliderPointer = null;
    this.state = 'playing'; this.scene.tweens.resumeAll(); this.scene.input.keyboard?.resetKeys();
    this.hooks.stopControls(); this.map.updateUpgraderObject(); this.hooks.onChange();
  }

  private readLastChanceLock(): number {
    try {
      const saved = Number(localStorage.getItem(C.LAST_CHANCE_LOCK_KEY));
      return Number.isSafeInteger(saved) && saved > Date.now() ? saved : 0;
    } catch { return 0; }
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
