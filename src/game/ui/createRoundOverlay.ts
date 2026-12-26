import type { RunProgress } from '../run/RunProgress';
import type { Player } from '../player/Player';
import { adsAvailable } from '../../rewardedAds';
import { IMMORTAL_NAMES, PASSIVES, WEAPONS, WEAPON_NAMES } from '../settings/weapons';
import type { WeaponChoice } from '../weapons/Weapons';
import { backdrop, GOLD, INK, pixelButton, plate } from './pixelUi';
import { enabled } from '../../analytics';
import type Phaser from 'phaser';
import { COLORS, GAME_TITLE, UI_FONT_FAMILY, UI_HEIGHT, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { bindButton } from '../input/buttons';

export function createStartOverlay(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, onStart: () => void, onAd: () => void): Phaser.GameObjects.Container {
  const x = UI_WIDTH / 2;
  const y = UI_HEIGHT / 2;
  const shade = scene.add.rectangle(x, y, UI_WIDTH, UI_HEIGHT, 0x0e1d17).setInteractive();
  const title = scene.add.text(x, 109, GAME_TITLE, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '37px', fontStyle: '900', color: COLORS.yellow,
    stroke: '#120f27', strokeThickness: 8, shadow: { offsetY: 6, color: '#a24232', fill: true, stroke: true },
  }).setOrigin(0.5);
  title.setScale(Math.min(1, 446 / title.width));
  const controls = scene.add.text(x, 191, [
    'Двигайся с помощью WASD или стрелок',
    'На телефоне веди пальцем по экрану',
    'Базука стреляет сама. Собирай чипсы!',
  ], {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '19px',
    align: 'center', lineSpacing: 4, color: COLORS.cream,
    backgroundColor: '#171835', padding: { x: 12, y: 6 },
  }).setOrigin(0.5);
  const hero = scene.add.image(x, 363, 'hero').setDisplaySize(234, 234);
  const launcher = scene.add.image(x + 76, 382, 'bazooka').setDisplaySize(162, 162).setRotation(-0.2);
  const chips = scene.add.image(132, 427, 'chips').setDisplaySize(90, 90).setRotation(-0.2);
  const goal = scene.add.text(x, 519, 'Продержись 15 минут', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '22px', color: COLORS.cream,
  }).setOrigin(0.5);
  const { frame, hit: button } = pixelButton(scene, x, 583, 328, 60, GOLD, 0xfff0ac);
  const label = scene.add.text(x, 581, 'Старт', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '28px', fontStyle: '900', color: '#24152c',
  }).setOrigin(0.5);
  const notice = scene.add.text(x, 780, enabled ? 'При старте Яндекс Метрика соберёт статистику игры' : '', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '15px', color: COLORS.cream,
    align: 'center', wordWrap: { width: 380 },
  }).setOrigin(0.5);
  const credits = scene.add.text(x, 742, [
    'Музыка · Kevin MacLeod · Incompetech · CC BY 4.0',
    'Pixel Peeker Polka – faster, Bit Quest, Mega Hyper Ultrastorm',
    '8bit Dungeon Boss, 8bit Dungeon Level · обработка громкости',
  ], {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '13px', lineSpacing: 4,
    color: '#cfb9ed', align: 'center',
  }).setOrigin(0.5);
  bindButton(button, onStart);
  const overlay = scene.add.container(0, 0, [shade, backdrop(scene, 1), title, controls, hero, launcher, chips, goal, frame, button, label, notice, credits])
    .setDepth(10).addToDisplayList(ui);
  const ad = pixelButton(scene, x, 660, 328, 64, 0x602796, 0xc28aff);
  const adTitle = scene.add.text(x, adsAvailable() ? 648 : 660, 'НАЧАТЬ ИГРУ С АРКАНОЙ', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold', fontSize: '19px',
  }).setOrigin(0.5);
  const status = scene.add.text(x, 674, adsAvailable() ? '▶ За просмотр рекламы' : '', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '14px', color: '#f4e3ff',
  }).setOrigin(0.5).setName('adStatus');
  bindButton(ad.hit, onAd);
  const stars = scene.add.graphics();
  overlay.add(stars);
  const titleScale = title.scaleX;
  const heroScale = hero.scaleY;
  let time = 0;
  function animate(_now: number, delta: number) {
    time += delta / 1000;
    const breath = Math.sin(time * 3);
    hero.setScale(hero.scaleX, heroScale * (1 + breath * 0.024)).setY(363 - breath * 2.8);
    launcher.setY(382 - breath * 4).setRotation(-0.2 + breath * 0.04);
    chips.setY(427 + 6 * Math.sin(time * 2)).setAngle(-12 + 6 * breath);
    title.setScale(titleScale * (0.98 + 0.02 * breath)).setY(109 + 5 * Math.sin(time * 2)).setAngle(breath);
    stars.clear();
    [[54, 68], [410, 156], [100, 274], [394, 306], [62, 460], [416, 432]].forEach(([sx, sy], i) => {
      const glow = (1 + Math.sin(time * 4 + i * 2)) / 2;
      const r = 2 + Math.round(7 * glow);
      stars.fillStyle(0xffe399, glow).fillRect(sx - r, sy - 2, r * 2, 4).fillRect(sx - 2, sy - r, 4, r * 2);
    });
  }
  scene.events.on('update', animate);
  overlay.once('destroy', () => scene.events.off('update', animate));
  overlay.add([ad.frame, ad.hit, adTitle, status]);
  return overlay;
}

export function createArcanaStart(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer,
  select: (key: WeaponChoice) => void): Phaser.GameObjects.Container {
  const shade = scene.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, INK).setInteractive();
  const heading = scene.add.text(240, 43, 'ВЫБЕРИ СТАРТОВУЮ АРКАНУ', {
    fontFamily: UI_FONT_FAMILY, fontSize: '24px', fontStyle: 'bold', resolution: UI_SCALE, color: '#ead1ff',
  }).setOrigin(0.5);
  const overlay = scene.add.container(0, 0, [shade, backdrop(scene, 0.22), heading]).setDepth(10).addToDisplayList(ui);
  const weapons = WEAPONS.filter(key => !PASSIVES.includes(key));
  overlay.add(scene.add.text(240, 531, 'КОМПАНЬОНЫ  +  БАЗУКА', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '17px', color: '#91d9ff',
  }).setOrigin(0.5));
  [...weapons, ...PASSIVES].forEach((key, index) => {
    const companion = PASSIVES.includes(key);
    const y = 110 + index * 73 + (companion ? 42 : 0);
    const { frame, hit } = pixelButton(scene, 240, y, 428, 64, companion ? 0x183754 : 0x422464, companion ? 0x62c5ff : 0xc28aff);
    const icon = scene.add.image(76, y, 'arc-' + key).setDisplaySize(54, 54);
    const text = scene.add.text(124, y, WEAPON_NAMES[key] + '\n' + IMMORTAL_NAMES[key], {
      fontFamily: UI_FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', resolution: UI_SCALE, lineSpacing: 4,
    }).setOrigin(0, 0.5);
    bindButton(hit, () => select(key));
    overlay.add([frame, hit, icon, text]);
  });
  return overlay;
}

export function createRoundOverlay(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer,
  title: string, message: string, buttonLabel: string, onClick: () => void, onRestart?: () => void) {
  const centerX = UI_WIDTH / 2;
  const centerY = UI_HEIGHT / 2;
  const shade = scene.add.rectangle(centerX, centerY, UI_WIDTH, UI_HEIGHT, INK, 0.87).setInteractive();
  const panel = plate(scene, centerX, centerY, 448, 620, 0x201e39, 0x7867a1);
  const heading = scene.add.text(centerX, 122, title, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.yellow,
    align: 'center', wordWrap: { width: 408 },
  }).setOrigin(0.5, 0);
  const body = scene.add.text(centerX, 206, message, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '20px', color: COLORS.cream, align: 'center', lineSpacing: 8,
    wordWrap: { width: 396 },
  }).setOrigin(0.5, 0);
  const { frame, hit: button } = pixelButton(scene, centerX, 646, 360, 60, GOLD, 0xfff0ac);
  const label = scene.add.text(centerX, 646, buttonLabel, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '20px', fontStyle: 'bold', color: '#1b2e25',
  }).setOrigin(0.5);
  bindButton(button, onClick);
  const overlay = scene.add.container(0, 0, [shade, backdrop(scene, 0.34), panel, heading, body, frame, button, label]).setDepth(10).addToDisplayList(ui);
  if (onRestart) {
    const { frame: secondary, hit: restart } = pixelButton(scene, centerX, 572, 360, 52, 0x414063, 0x918ebd);
    const restartLabel = scene.add.text(centerX, 572, 'РЕСТАРТ', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: COLORS.cream,
    }).setOrigin(0.5);
    bindButton(restart, onRestart);
    overlay.add([secondary, restart, restartLabel]);
  }
  return { overlay, body };
}

export function createDefeatOverlay(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, player: Player,
  round: RunProgress, done: () => void, restart: () => void) {
  const x = UI_WIDTH / 2;
  const shade = scene.add.rectangle(x, UI_HEIGHT / 2, UI_WIDTH, UI_HEIGHT, INK).setInteractive().setAlpha(0);
  const style = { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold', fontSize: '22px' };
  const title = scene.add.text(x, 160, 'ВЫ ПРОИГРАЛИ', {
    ...style, fontSize: '42px', color: '#ff887a', stroke: '#47182d', strokeThickness: 6,
  }).setOrigin(0.5).setAlpha(0);
  const panel = plate(scene, x, 400, 422, 340, 0x201e39, 0x9888c9).setAlpha(0);
  const overlay = scene.add.container(0, 0, [shade, title, panel]).setDepth(10).addToDisplayList(ui);
  const seconds = Math.floor(round.elapsed);
  const clock = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  const rows = [
    ['ВРЕМЯ', clock], ['УРОВЕНЬ', round.level], ['УБИТО ЗОМБИ', round.kills],
    ['ОЧКИ', round.score], ['РЕКОРД', round.bestScore],
  ].map(([label, value], i) => {
    const row = scene.add.container(x, 280 + i * 60, [
      scene.add.text(-168, 0, String(label), { ...style, color: COLORS.cream }).setOrigin(0, 0.5),
      scene.add.text(168, 0, String(value), { ...style, color: COLORS.yellow }).setOrigin(1, 0.5),
    ]).setAlpha(0);
    overlay.add(row);
    return row;
  });
  const shakeMs = 660;
  const panelAt = shakeMs + 480;
  const firstRowAt = panelAt + 360;
  const rowMs = 210;
  let elapsed = 0;
  const progress = (start: number, duration: number) => Math.min(1, Math.max(0, (elapsed - start) / duration));
  function animate(_now: number, delta: number) {
    elapsed += Math.min(delta, 100);
    player.updateTimers(delta / 1000);
    const shake = 1 - progress(0, shakeMs);
    player.setAngle(10 * shake * Math.sin(elapsed / 16)).setAlpha(shake && Math.floor(elapsed / 66) % 2 ? 0.25 : 1);
    const reveal = progress(shakeMs, 380);
    shade.setAlpha(0.86 * reveal);
    title.setAlpha(reveal).setY(160 - 35 * (1 - reveal) ** 2);
    panel.setAlpha(progress(panelAt, 180));
    rows.forEach((row, i) => {
      const t = progress(firstRowAt + i * rowMs, rowMs);
      row.setAlpha(t).setX(x - 30 * (1 - t) ** 2);
    });
    if (elapsed < firstRowAt + rows.length * rowMs) return;
    scene.events.off('update', animate);
    const { frame, hit } = pixelButton(scene, x, 646, 360, 60, GOLD, 0xfff0ac);
    overlay.add([frame, hit, scene.add.text(x, 646, 'ЕЩЁ РАЗ', { ...style, color: '#24152c' }).setOrigin(0.5)]);
    bindButton(hit, restart);
    done();
  }
  scene.events.on('update', animate);
  overlay.once('destroy', () => scene.events.off('update', animate));
  return overlay;
}
