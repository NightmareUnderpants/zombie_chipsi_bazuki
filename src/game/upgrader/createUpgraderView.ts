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
import { WEAPONS } from '../settings/weapons';
import { bindButton } from '../input/buttons';
import type { WeaponChoice } from '../weapons/Weapons';

export type UpgraderItem = WeaponChoice | 'lastChance';

export type UpgraderView = {
  overlay: Phaser.GameObjects.Container;
  input: Phaser.GameObjects.Text; output: Phaser.GameObjects.Text;
  outputGlow: Phaser.GameObjects.Graphics;
  chance: Phaser.GameObjects.Text; target: Phaser.GameObjects.Text; status: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Graphics; pointer: Phaser.GameObjects.Container;
  slider: Phaser.GameObjects.Container; knob: Phaser.GameObjects.Arc;
  rollButton: Phaser.GameObjects.Rectangle; rollLabel: Phaser.GameObjects.Text;
  exitButton: Phaser.GameObjects.Rectangle;
  items: { weapon: UpgraderItem; button: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }[];
};

interface ViewActions {
  startSlider(pointer: Phaser.Input.Pointer): void;
  select(weapon: UpgraderItem): void;
  spin(): void;
  close(): void;
}

export function createUpgraderView(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, actions: ViewActions): UpgraderView {
  const shade = scene.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, 0x101315, 0.98).setInteractive();
  const overlay = scene.add.container(0, 0, [shade]).setDepth(10).addToDisplayList(ui);
  const text = (x: number, y: number, label: string, size = 16, color: string = COLORS.cream): Phaser.GameObjects.Text => {
    const object = scene.add.text(x, y, label, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
      fontSize: `${size}px`, color, align: 'center', wordWrap: { width: 424 }, lineSpacing: 4 }).setOrigin(0.5);
    overlay.add(object); return object;
  };
  text(240, 38, '⇧  АПГРЕЙДЕР', 28, '#b6ef42').setFontStyle('bold');
  const ring = scene.add.graphics();
  const leftSlot = scene.add.rectangle(76, 325, 104, 100, 0x202a25).setStrokeStyle(2, 0x536657);
  const rightSlot = scene.add.rectangle(404, 325, 104, 100, 0x202a25).setStrokeStyle(2, 0xb6ef42);
  const outputGlow = scene.add.graphics().setPosition(404, 325).setVisible(false);
  for (const width of [12, 8, 4]) {
    outputGlow.lineStyle(width, 0xb6ef42, 0.12).strokeRoundedRect(-52, -50, 104, 100, 4);
  }
  const pointer = scene.add.container(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, [
    scene.add.triangle(UPGRADER_WHEEL_RADIUS + UPGRADER_POINTER_OFFSET, 0, 0, -7, 0, 7, -16, 0, 0xffd36a),
  ]).setRotation(Math.PI / 2);
  overlay.add([ring, leftSlot, rightSlot, outputGlow, pointer]);
  const input = text(76, 325, 'ВЫБЕРИ\nПРЕДМЕТ', 13).setWordWrapWidth(96);
  const output = text(404, 325, '—', 13, '#cfff86').setWordWrapWidth(96).setShadow(0, 0, '#b6ef42', 9, true, true);
  const chance = text(240, 314, '—', 27, '#b6ef42').setFontStyle('bold');
  text(240, 349, 'ШАНС УСПЕХА', 11, COLORS.muted);
  const target = text(240, 446, 'Выбери предмет внизу', 17);
  const track = scene.add.rectangle(240, 485, UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT, 32, 0x28372d)
    .setStrokeStyle(1, 0x536657).setInteractive({ useHandCursor: true });
  const knob = scene.add.circle(UPGRADER_SLIDER_LEFT, 485, 17, 0xb6ef42).setStrokeStyle(2, 0xf3edda);
  const slider = scene.add.container(0, 0, [track, knob]); overlay.add(slider);
  track.on('pointerdown', actions.startSlider);
  text(240, 532, 'ТВОИ ПРЕДМЕТЫ', 15, COLORS.muted);
  const items: UpgraderView['items'] = [];
  for (const [index, weapon] of WEAPONS.entries()) {
    const x = 66 + index * 116;
    const button = scene.add.rectangle(x, 595, 108, 84, 0x26372d).setStrokeStyle(2, 0x536657)
      .setInteractive({ useHandCursor: true });
    overlay.add(button);
    const label = text(x, 595, '', 13).setWordWrapWidth(104);
    bindButton(button, () => actions.select(weapon));
    items.push({ weapon, button, label });
  }
  const secretButton = scene.add.rectangle(240, 595, 376, 84, 0xa42330).setStrokeStyle(2, 0xff7a78)
    .setInteractive({ useHandCursor: true });
  overlay.add(secretButton);
  const secretLabel = text(240, 595, LAST_CHANCE_NAME, 20, '#fff1ef');
  bindButton(secretButton, () => actions.select('lastChance'));
  items.push({ weapon: 'lastChance', button: secretButton, label: secretLabel });
  const status = text(240, 680, '', 15);
  const rollButton = scene.add.rectangle(154, 744, 232, 48, 0xb6ef42).setInteractive({ useHandCursor: true });
  const exitButton = scene.add.rectangle(360, 744, 160, 48, 0x31473b).setInteractive({ useHandCursor: true });
  overlay.add([rollButton, exitButton]);
  const rollLabel = text(154, 744, 'АПГРЕЙД', 19, '#15271e').setFontStyle('bold');
  text(360, 744, 'ВЫЙТИ', 18);
  bindButton(rollButton, actions.spin);
  bindButton(exitButton, actions.close);
  return { overlay, input, output, outputGlow, chance, target, status, ring, pointer, slider, knob,
    rollButton, rollLabel, exitButton, items };
}
