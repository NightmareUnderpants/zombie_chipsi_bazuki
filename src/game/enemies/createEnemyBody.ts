import type Phaser from 'phaser';
import {
  CHAIR_NAME,
  MEGA_NAME,
  HEALER_HEAL_RADIUS,
  HEALER_NAME,
  VAMPIRE_NAME,
  VIP_NAME,
  ZOMBIE_RADIUS,
} from '../settings/enemies';
import { UI_FONT_FAMILY, UI_SCALE } from '../settings/screen';
import type { EnemyKind } from './Enemy';
export function createEnemyBody(scene: Phaser.Scene, world: Phaser.GameObjects.Layer,
  x: number, y: number, kind: EnemyKind, vipNumber: number, power: number, blue: boolean): Phaser.GameObjects.Container {
  const vampire = kind === 'vampire';
  const vip = kind === 'vip';
  const mega = kind === 'mega';
  const chair = kind === 'chair';
  const healer = kind === 'healer';
  return scene.add.container(x, y, healer ? [
    scene.add.circle(0, 0, HEALER_HEAL_RADIUS, 0x72edaf, 0.05).setStrokeStyle(1, 0x72edaf, 0.3),
    scene.add.rectangle(0, 12, 29, 25, 0x346a92), scene.add.circle(0, -7, 17, 0xd7b18e),
    scene.add.ellipse(0, -20, 32, 10, 0x655043),
    scene.add.rectangle(-6, -8, 5, 3, 0x253c43), scene.add.rectangle(6, -8, 5, 3, 0x253c43),
    scene.add.text(0, -37, HEALER_NAME, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '11px',
      fontStyle: 'bold', color: '#72edaf', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
  ] : chair ? [
    scene.add.ellipse(0, 27, 62, 18, 0x101f18, 0.5),
    scene.add.rectangle(-19, 24, 8, 30, 0x805332), scene.add.rectangle(19, 24, 8, 30, 0x805332),
    scene.add.rectangle(0, -12, 44, 34, 0xb88752).setStrokeStyle(3, 0x5d3e29),
    scene.add.rectangle(-11, -12, 5, 22, 0x805332), scene.add.rectangle(11, -12, 5, 22, 0x805332),
    scene.add.rectangle(0, 9, 54, 12, 0xd3a66e).setStrokeStyle(3, 0x5d3e29),
    ...[-16, 0, 16].map(px => scene.add.triangle(px, -36, -5, 8, 0, -8, 5, 8, 0xe2c19a).setStrokeStyle(1, 0x5d3e29)),
    ...[-18, -6, 6, 18].map(px => scene.add.triangle(px, 4, -4, 6, 0, -6, 4, 6, 0xf7d5a6).setStrokeStyle(1, 0x5d3e29)),
    scene.add.text(0, -50, CHAIR_NAME, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '13px',
      fontStyle: 'bold', color: '#e7c797', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
  ] : mega ? [
    scene.add.ellipse(0, 54, 116, 32, 0x101f18, 0.6),
    scene.add.rectangle(0, 27, 82, 66, 0x4a5740).setStrokeStyle(4, 0x203020),
    scene.add.ellipse(-50, 22, 30, 64, 0x90a765), scene.add.ellipse(50, 22, 30, 64, 0x90a765),
    scene.add.circle(0, -21, 38, 0x90a765).setStrokeStyle(4, 0x203020),
    scene.add.rectangle(-13, -24, 11, 9, 0xf0ac4c), scene.add.rectangle(13, -24, 11, 9, 0xf0ac4c),
    scene.add.rectangle(0, -4, 26, 7, 0x203020),
  ] : vip ? [
    scene.add.ellipse(0, 27, 66, 20, 0x101f18, 0.6),
    scene.add.rectangle(0, 15, 46, 37, 0x39332f).setStrokeStyle(3, 0x160f0e),
    scene.add.circle(0, -8, 22, 0xbeb5a1).setStrokeStyle(3, 0x302321),
    scene.add.rectangle(-9, -10, 14, 8, 0x6b2525), scene.add.rectangle(9, -10, 14, 8, 0x6b2525),
    scene.add.rectangle(0, -10, 6, 3, 0x160f0e),
    scene.add.triangle(0, 17, -6, -12, 6, -12, 0, 13, 0xc54436),
    scene.add.text(0, -62, `VIP ${vipNumber} · ${VIP_NAME.toUpperCase()} ×${power}`, { resolution: UI_SCALE,
      fontFamily: UI_FONT_FAMILY, fontSize: '14px', fontStyle: 'bold', color: '#ff9b86',
      stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5, 1),
  ] : vampire ? [
    scene.add.ellipse(0, 15, 42, 14, 0x101f18, 0.5),
    scene.add.triangle(0, 7, -22, 17, 0, -16, 22, 17, 0x663177),
    scene.add.circle(0, -4, 14, 0xc49dcc).setStrokeStyle(2, 0x38203c),
    scene.add.rectangle(-5, -6, 5, 4, 0xff566e), scene.add.rectangle(5, -6, 5, 4, 0xff566e),
    scene.add.triangle(-4, 3, -2, -3, 2, -3, 0, 4, 0xffffff),
    scene.add.triangle(4, 3, -2, -3, 2, -3, 0, 4, 0xffffff),
    scene.add.text(0, -23, VAMPIRE_NAME, { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '10px',
      fontStyle: 'bold', color: '#e0bcf4', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
  ] : [
    scene.add.ellipse(0, 13, 34, 12, 0x101f18, 0.4),
    scene.add.rectangle(0, 8, 25, 19, blue ? 0x365b9c : 0x647968),
    scene.add.circle(0, -4, ZOMBIE_RADIUS - 3, blue ? 0x70bdff : 0x95b879).setStrokeStyle(2, 0x15271e),
    scene.add.rectangle(-5, -5, 4, 4, 0x17261d),
    scene.add.rectangle(5, -5, 4, 4, 0x17261d),
    scene.add.rectangle(2, 3, 8, 3, 0x17261d),
  ]).setName(healer ? HEALER_NAME : chair ? CHAIR_NAME : mega ? MEGA_NAME : vip ? VIP_NAME : vampire ? VAMPIRE_NAME : 'Зомби').setDepth(2).addToDisplayList(world);
}
