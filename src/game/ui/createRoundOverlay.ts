import { enabled } from '../../analytics';
import type Phaser from 'phaser';
import { COLORS, GAME_TITLE, UI_FONT_FAMILY, UI_HEIGHT, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { bindButton } from '../input/buttons';

export function createStartOverlay(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, onStart: () => void): Phaser.GameObjects.Container {
  const x = UI_WIDTH / 2;
  const y = UI_HEIGHT / 2;
  const shade = scene.add.rectangle(x, y, UI_WIDTH, UI_HEIGHT, 0x0e1d17).setInteractive();
  const title = scene.add.text(x, 68, GAME_TITLE, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.yellow,
  }).setOrigin(0.5);
  const button = scene.add.rectangle(x, y, 240, 62, 0xffd36a).setInteractive({ useHandCursor: true });
  const label = scene.add.text(x, y, 'Старт', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '24px', fontStyle: 'bold', color: '#15271e',
  }).setOrigin(0.5);
  const notice = scene.add.text(x, y + 80, enabled ? 'При старте Яндекс Метрика соберёт статистику игры' : '', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '15px', color: COLORS.cream,
    align: 'center', wordWrap: { width: 380 },
  }).setOrigin(0.5);
  bindButton(button, onStart);
  return scene.add.container(0, 0, [shade, title, button, label, notice]).setDepth(10).addToDisplayList(ui);
}

export function createRoundOverlay(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer,
  title: string, message: string, buttonLabel: string, onClick: () => void, onRestart?: () => void) {
  const centerX = UI_WIDTH / 2;
  const centerY = UI_HEIGHT / 2;
  const shade = scene.add.rectangle(centerX, centerY, UI_WIDTH, UI_HEIGHT, 0x0e1d17, 0.88).setInteractive();
  const panel = scene.add.rectangle(centerX, centerY, 448, 620, 0x1b2e25).setStrokeStyle(2, 0x57704e);
  const heading = scene.add.text(centerX, 122, title, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.yellow,
    align: 'center', wordWrap: { width: 408 },
  }).setOrigin(0.5, 0);
  const body = scene.add.text(centerX, 206, message, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '20px', color: COLORS.cream, align: 'center', lineSpacing: 8,
    wordWrap: { width: 396 },
  }).setOrigin(0.5, 0);
  const button = scene.add.rectangle(centerX, 646, 360, 60, 0xffd36a).setInteractive({ useHandCursor: true });
  const label = scene.add.text(centerX, 646, buttonLabel, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '20px', fontStyle: 'bold', color: '#1b2e25',
  }).setOrigin(0.5);
  button.on('pointerover', () => button.setFillStyle(0xffe6a5));
  button.on('pointerout', () => button.setFillStyle(0xffd36a));
  bindButton(button, onClick);
  const overlay = scene.add.container(0, 0, [shade, panel, heading, body, button, label]).setDepth(10).addToDisplayList(ui);
  if (onRestart) {
    const restart = scene.add.rectangle(centerX, 572, 360, 52, 0x31473b)
      .setStrokeStyle(2, 0x657e69).setInteractive({ useHandCursor: true });
    const restartLabel = scene.add.text(centerX, 572, 'РЕСТАРТ', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: COLORS.cream,
    }).setOrigin(0.5);
    restart.on('pointerover', () => restart.setFillStyle(0x36523c));
    restart.on('pointerout', () => restart.setFillStyle(0x31473b));
    bindButton(restart, onRestart);
    overlay.add([restart, restartLabel]);
  }
  return { overlay, body };
}
