import { STAFF, BOSSES } from '../settings/factory';
import type Phaser from 'phaser';
import {
  CHAIR_NAME, MEGA_NAME, HEALER_HEAL_RADIUS, HEALER_NAME, VAMPIRE_NAME, VIP_NAME,
} from '../settings/enemies';
import { UI_FONT_FAMILY, UI_SCALE } from '../settings/screen';
import type { EnemyKind } from './Enemy';

const enemies = {
  normal: { name: 'Зомби', texture: 'zombie', size: 40 },
  vampire: { name: VAMPIRE_NAME, texture: 'vampire', size: 48 },
  chair: { name: CHAIR_NAME, texture: 'chair', size: 64 },
  healer: { name: HEALER_NAME, texture: 'healer', size: 48 },
  mega: { name: MEGA_NAME, texture: 'mega', size: 130 },
  courier: { name: STAFF.courier.name, texture: 'courier', size: 48 },
  salt: { name: STAFF.salt.name, texture: 'salt', size: 44 },
  lid: { name: STAFF.lid.name, texture: 'lid', size: 44 },
} satisfies Record<Exclude<EnemyKind, 'vip'>, { name: string; texture: string; size: number }>;

const bossTextures = ['vipOne', 'vipTwo', 'baron', 'dispatcher', 'director'];
export const ENEMY_TEXTURES = [...Object.values(enemies).map(enemy => enemy.texture), 'zombieBlue', ...bossTextures];

export function createEnemyBody(scene: Phaser.Scene, world: Phaser.GameObjects.Layer,
  x: number, y: number, kind: EnemyKind, vipNumber: number, power: number, blue: boolean): Phaser.GameObjects.Container {
  const bossIndex = Math.max(0, vipNumber - 1);
  const { name, texture, size } = kind === 'vip'
    ? { name: BOSSES[bossIndex].name, texture: bossTextures[bossIndex], size: 78 }
    : enemies[kind];
  const body = scene.add.container(x, y).setName(name).setDepth(2).addToDisplayList(world);
  if (kind === 'healer') {
    body.add(scene.add.circle(0, 0, HEALER_HEAL_RADIUS, 0x72edaf, 0.05).setStrokeStyle(1, 0x72edaf, 0.3));
  }
  body.add(scene.add.ellipse(0, size * 0.36, size * 0.78, size * 0.22, 0x101f18, 0.5));
  body.add(scene.add.image(0, 0, blue && kind === 'normal' ? 'zombieBlue' : texture)
    .setDisplaySize(size, size).setName('sprite'));

  if (kind !== 'normal' && kind !== 'mega') {
    const boss = kind === 'vip';
    const title = boss && vipNumber <= 2 ? `VIP ${bossIndex + 1} · ${VIP_NAME.toUpperCase()} ×${power}` : name;
    const color = boss ? '#ffae93' : kind === 'healer' ? '#72edaf' : kind === 'vampire' ? '#e0bcf4' : '#fff1d2';
    body.add(scene.add.text(0, boss ? -54 : -size / 2 - 2, title.toUpperCase(), {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold',
      fontSize: boss ? '15px' : kind === 'vampire' ? '10px' : '12px',
      color, stroke: '#171323', strokeThickness: 3,
    }).setOrigin(0.5, 1));
  }
  return body;
}
