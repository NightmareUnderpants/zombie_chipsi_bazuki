import type Phaser from 'phaser';
import { COLORS, UI_FONT_FAMILY, UI_HEIGHT, UI_SCALE, UI_WIDTH } from '../settings/screen';
import {
  LAST_CHANCE_NAME,
  UPGRADER_POINTER_OFFSET,
  UPGRADER_SLIDER_LEFT,
  UPGRADER_SLIDER_RIGHT,
  UPGRADER_WHEEL_RADIUS,
  UPGRADER_WHEEL_X,
  UPGRADER_WHEEL_Y,
} from '../settings/upgrader';
import { backdrop, INK, plate, pixelButton } from '../ui/pixelUi';
import { PASSIVES, WEAPONS } from '../settings/weapons';
import { bindButton } from '../input/buttons';
import type { WeaponChoice } from '../weapons/Weapons';

export type UpgraderItem = WeaponChoice | 'lastChance';

export type UpgraderView = {
  overlay: Phaser.GameObjects.Container;
  input: Phaser.GameObjects.Text; output: Phaser.GameObjects.Text;
  inputIcon: Phaser.GameObjects.Image; outputIcon: Phaser.GameObjects.Image;
  headline: Phaser.GameObjects.Text;
  reward: Phaser.GameObjects.Container; rewardLabel: Phaser.GameObjects.Text;
  animateResult(won: boolean): void;
  stopResult(): void;
  rollFrame: Phaser.GameObjects.Graphics;
  outputGlow: Phaser.GameObjects.Graphics;
  chance: Phaser.GameObjects.Text; target: Phaser.GameObjects.Text; status: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Graphics; pointer: Phaser.GameObjects.Container;
  slider: Phaser.GameObjects.Container; knob: Phaser.GameObjects.Arc;
  rollButton: Phaser.GameObjects.Rectangle; rollLabel: Phaser.GameObjects.Text;
  exitButton: Phaser.GameObjects.Rectangle;
  items: { icon?: Phaser.GameObjects.Image; frame?: Phaser.GameObjects.Graphics; weapon: UpgraderItem; button: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }[];
};

interface ViewActions {
  startSlider(pointer: Phaser.Input.Pointer): void;
  select(weapon: UpgraderItem): void;
  reward(): void;
  spin(): void;
  close(): void;
}

export function createUpgraderView(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, actions: ViewActions): UpgraderView {
  const shade = scene.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, INK).setInteractive();
  const overlay = scene.add.container(0, 0, [shade, backdrop(scene, 0.15)]).setDepth(10).addToDisplayList(ui);
  const text = (x: number, y: number, label: string, size = 16, color: string = COLORS.cream): Phaser.GameObjects.Text => {
    const object = scene.add.text(x, y, label, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
      fontSize: `${size}px`, color, align: 'center', wordWrap: { width: 424 }, lineSpacing: 4 }).setOrigin(0.5);
    overlay.add(object); return object;
  };
  text(240, 47, 'АПГРЕЙДЕР', 34, '#ffcf65').setFontStyle('900').setStroke('#190f2c', 7).setShadow(0, 4, '#a24232', 0, true, true);
  overlay.add(plate(scene, 240, 133, 434, 90, 0x221f40, 0x7160aa));
  const headline = text(240, 118, '', 23).setFontStyle('bold');
  const status = text(240, 151, '', 14);
  const ring = scene.add.graphics();
  const leftSlot = plate(scene, 72, 325, 104, 110, 0x292644, 0x9286be);
  const rightSlot = plate(scene, 408, 325, 104, 110, 0x143439, 0x55eac8);
  text(72, 249, 'СЕЙЧАС', 14, '#d6c9ff').setFontStyle('bold');
  text(408, 249, 'РЕЗУЛЬТАТ', 14, '#73fada').setFontStyle('bold');
  const outputGlow = scene.add.graphics().setPosition(408, 325).setVisible(false);
  for (const width of [12, 8, 4]) {
    outputGlow.lineStyle(width, 0x55eac8, 0.12).strokeRoundedRect(-52, -55, 104, 110, 4);
  }
  const pointer = scene.add.container(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, [
    scene.add.triangle(UPGRADER_WHEEL_RADIUS + UPGRADER_POINTER_OFFSET, 0, 0, -7, 0, 7, -16, 0, 0xffd36a),
  ]).setRotation(Math.PI / 2);
  overlay.add([ring, leftSlot, rightSlot, outputGlow, pointer]);
  const inputIcon = scene.add.image(72, 312, 'bazooka').setDisplaySize(70, 70).setVisible(false);
  const outputIcon = scene.add.image(408, 312, 'bazooka').setDisplaySize(70, 70).setVisible(false);
  overlay.add([inputIcon, outputIcon]);
  const input = text(72, 325, '?', 16).setFontStyle('bold');
  const output = text(408, 325, '?', 16, '#75ffdf').setFontStyle('bold');
  const chance = text(240, 314, '—', 27, '#75ffdf').setFontStyle('bold');
  text(240, 349, 'ШАНС УСПЕХА', 11, COLORS.muted);
  const target = text(240, 446, 'Выбери предмет внизу', 17);
  const track = scene.add.rectangle(240, 485, UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT, 32, 0x322c53)
    .setStrokeStyle(1, 0x9186bd).setInteractive({ useHandCursor: true });
  const knob = scene.add.circle(UPGRADER_SLIDER_LEFT, 485, 17, 0xffce65).setStrokeStyle(2, 0xf3edda);
  const slider = scene.add.container(0, 0, [track, knob]); overlay.add(slider);
  track.on('pointerdown', actions.startSlider);
  text(240, 542, 'ТВОИ ПРЕДМЕТЫ', 15, '#cec3ef').setFontStyle('bold');
  const items: UpgraderView['items'] = [];
  for (const weapon of WEAPONS) {
    const edge = PASSIVES.includes(weapon) ? 0x62c5ff : 0xffc653;
    const frame = plate(scene, 0, 616, 68, 96, 0x262141, edge);
    const button = scene.add.rectangle(0, 616, 68, 96, 0xfff1b1, 0).setInteractive({ useHandCursor: true });
    const icon = scene.add.image(0, 605, weapon).setDisplaySize(52, 52);
    overlay.add([frame, button, icon]);
    const label = text(0, 645, '', 14).setFontStyle('bold');
    bindButton(button, () => actions.select(weapon));
    items.push({ weapon, button, label, icon, frame });
  }
  const secretButton = scene.add.rectangle(240, 595, 376, 84, 0xa42330).setStrokeStyle(2, 0xff7a78)
    .setInteractive({ useHandCursor: true });
  overlay.add(secretButton);
  const secretLabel = text(240, 595, LAST_CHANCE_NAME, 20, '#fff1ef');
  bindButton(secretButton, () => actions.select('lastChance'));
  items.push({ weapon: 'lastChance', button: secretButton, label: secretLabel });
  const ad = pixelButton(scene, 0, 0, 424, 48, 0x602796, 0xc28aff);
  const rewardLabel = text(0, 0, '', 17).setFontStyle('bold');
  const reward = scene.add.container(240, 485, [ad.frame, ad.hit, rewardLabel]).setVisible(false);
  overlay.add(reward);
  bindButton(ad.hit, actions.reward);
  const roll = pixelButton(scene, 148, 735, 246, 60, 0xffc653, 0xffeda0);
  const exit = pixelButton(scene, 372, 735, 166, 60, 0xa92e40, 0xff7781);
  const rollButton = roll.hit;
  const exitButton = exit.hit;
  overlay.add([roll.frame, rollButton, exit.frame, exitButton]);
  const rollLabel = text(148, 735, 'АПГРЕЙД', 19, '#24152c').setFontStyle('bold');
  text(372, 735, 'ВЫЙТИ', 18).setFontStyle('bold');
  // World tweens are paused while this menu is open.
  const sparks = scene.add.graphics();
  overlay.add(sparks);
  let stop = () => {};
  function animateResult(won: boolean) {
    stop();
    let elapsed = 0;
    const animate = (_now: number, delta: number) => {
      elapsed += delta;
      const t = Math.min(1, elapsed / 850);
      sparks.clear();
      if (t >= 1) { stop(); return; }
      if (won) {
        headline.setScale(1 + 0.2 * Math.sin(t * Math.PI * 3) * (1 - t));
        for (let i = 0; i < 22; i++) {
          const angle = i * Math.PI / 11;
          const radius = 44 + (i % 3 + 2) * 32 * t;
          sparks.fillStyle(i % 2 ? 0xffcf65 : 0x70ffda, 1 - t)
            .fillRect(408 + Math.cos(angle) * radius, 312 + Math.sin(angle) * radius + 50 * t * t, 5, 7);
        }
      } else {
        headline.setX(240 + Math.sin(t * 48) * 10 * (1 - t));
        sparks.fillStyle(0xff304f, 0.26 * (1 - t) ** 3).fillRect(0, 0, UI_WIDTH, UI_HEIGHT);
      }
    };
    stop = () => {
      scene.events.off('update', animate);
      sparks.clear();
      headline.setX(240).setScale(1);
    };
    scene.events.on('update', animate);
  }
  overlay.once('destroy', () => stop());
  bindButton(rollButton, actions.spin);
  bindButton(exitButton, actions.close);
  return { overlay, reward, rewardLabel, input, output, inputIcon, outputIcon, headline, animateResult, stopResult: () => stop(), rollFrame: roll.frame, outputGlow, chance, target, status, ring, pointer, slider, knob,
    rollButton, rollLabel, exitButton, items };
}
