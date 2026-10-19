import Phaser from 'phaser';
import * as C from './gameConfig';
import type { Ace, EnemyKind } from './types';

export class Enemy {
  readonly body: Phaser.GameObjects.Container;
  readonly radius: number;
  readonly speed: number;
  health: number;
  readonly maxHealth: number;
  draining = false;
  ace?: Ace;
  healthBar?: Phaser.GameObjects.Graphics;
  attackIn = 0;
  life?: number;
  readonly power: number;
  healIn = C.STALIN_HEAL_INTERVAL;
  attack?: { marker: Phaser.GameObjects.Arc; remaining: number };

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    x: number, y: number, public readonly kind: EnemyKind, difficulty: number, vipNumber = 1) {
    const vampire = kind === 'vampire';
    const vip = kind === 'vip';
    const mega = kind === 'mega';
    const chair = kind === 'chair';
    const healer = kind === 'healer';
    const power = vip ? C.VIP_POWER_FACTOR ** Math.max(0, vipNumber - 1) : 1;
    const body = this.scene.add.container(x, y, healer ? [
      this.scene.add.circle(0, 0, C.STALIN_HEAL_RADIUS, 0x72edaf, 0.05).setStrokeStyle(1, 0x72edaf, 0.3),
      this.scene.add.rectangle(0, 12, 29, 25, 0x346a92), this.scene.add.circle(0, -7, 17, 0xd7b18e),
      this.scene.add.ellipse(0, -20, 32, 10, 0x655043),
      this.scene.add.rectangle(-6, -8, 5, 3, 0x253c43), this.scene.add.rectangle(6, -8, 5, 3, 0x253c43),
      this.scene.add.text(0, -37, `${C.STALIN_NAME.toUpperCase()} · ХИЛ`, { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '11px',
        fontStyle: 'bold', color: '#72edaf', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
    ] : chair ? [
      this.scene.add.ellipse(0, 27, 62, 18, 0x101f18, 0.5),
      this.scene.add.rectangle(-19, 24, 8, 30, 0x805332), this.scene.add.rectangle(19, 24, 8, 30, 0x805332),
      this.scene.add.rectangle(0, -12, 44, 34, 0xb88752).setStrokeStyle(3, 0x5d3e29),
      this.scene.add.rectangle(-11, -12, 5, 22, 0x805332), this.scene.add.rectangle(11, -12, 5, 22, 0x805332),
      this.scene.add.rectangle(0, 9, 54, 12, 0xd3a66e).setStrokeStyle(3, 0x5d3e29),
      this.scene.add.text(0, -39, C.CHAIR_NAME, { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '13px',
        fontStyle: 'bold', color: '#e7c797', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
    ] : mega ? [
      this.scene.add.ellipse(0, 54, 116, 32, 0x101f18, 0.6),
      this.scene.add.rectangle(0, 27, 82, 66, 0x4a5740).setStrokeStyle(4, 0x203020),
      this.scene.add.ellipse(-50, 22, 30, 64, 0x90a765), this.scene.add.ellipse(50, 22, 30, 64, 0x90a765),
      this.scene.add.circle(0, -21, 38, 0x90a765).setStrokeStyle(4, 0x203020),
      this.scene.add.rectangle(-13, -24, 11, 9, 0xf0ac4c), this.scene.add.rectangle(13, -24, 11, 9, 0xf0ac4c),
      this.scene.add.rectangle(0, -4, 26, 7, 0x203020),
      this.scene.add.text(0, -103, C.MEGA_NAME, { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '16px',
        fontStyle: 'bold', color: '#ffce77', stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5, 1),
    ] : vip ? [
      this.scene.add.ellipse(0, 27, 66, 20, 0x101f18, 0.6),
      this.scene.add.rectangle(0, 15, 46, 37, 0x39332f).setStrokeStyle(3, 0x160f0e),
      this.scene.add.circle(0, -8, 22, 0xbeb5a1).setStrokeStyle(3, 0x302321),
      this.scene.add.rectangle(-9, -10, 14, 8, 0x6b2525), this.scene.add.rectangle(9, -10, 14, 8, 0x6b2525),
      this.scene.add.rectangle(0, -10, 6, 3, 0x160f0e),
      this.scene.add.triangle(0, 17, -6, -12, 6, -12, 0, 13, 0xc54436),
      this.scene.add.text(0, -62, `VIP ${vipNumber} · ${C.VIP_NAME.toUpperCase()} ×${power}`, { resolution: C.UI_SCALE,
        fontFamily: 'system-ui', fontSize: '14px', fontStyle: 'bold', color: '#ff9b86',
        stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5, 1),
    ] : vampire ? [
      this.scene.add.ellipse(0, 15, 42, 14, 0x101f18, 0.5),
      this.scene.add.triangle(0, 7, -22, 17, 0, -16, 22, 17, 0x663177),
      this.scene.add.circle(0, -4, 14, 0xc49dcc).setStrokeStyle(2, 0x38203c),
      this.scene.add.rectangle(-5, -6, 5, 4, 0xff566e), this.scene.add.rectangle(5, -6, 5, 4, 0xff566e),
      this.scene.add.triangle(-4, 3, -2, -3, 2, -3, 0, 4, 0xffffff),
      this.scene.add.triangle(4, 3, -2, -3, 2, -3, 0, 4, 0xffffff),
      this.scene.add.text(0, -35, 'ВАМПИР\nСОСАЛЬЩИК 3', { resolution: C.UI_SCALE, fontFamily: 'system-ui',
        fontSize: '9px', fontStyle: 'bold', color: '#e4a1ff', align: 'center',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
    ] : [
      this.scene.add.ellipse(0, 13, 34, 12, 0x101f18, 0.4),
      this.scene.add.rectangle(0, 8, 25, 19, 0x647968),
      this.scene.add.circle(0, -4, C.ZOMBIE_RADIUS - 3, 0x95b879).setStrokeStyle(2, 0x15271e),
      this.scene.add.rectangle(-5, -5, 4, 4, 0x17261d),
      this.scene.add.rectangle(5, -5, 4, 4, 0x17261d),
      this.scene.add.rectangle(2, 3, 8, 3, 0x17261d),
    ]).setName(healer ? C.STALIN_NAME : chair ? C.CHAIR_NAME : mega ? C.MEGA_NAME : vip ? C.VIP_NAME : vampire ? C.VAMPIRE_NAME : 'Зомби').setDepth(2).addToDisplayList(this.world);
    const health = healer ? C.STALIN_HEALTH : chair ? C.CHAIR_HEALTH : mega ? C.MEGA_HEALTH : vip ? C.VIP_HEALTH * power : vampire ? C.VAMPIRE_HEALTH : C.ZOMBIE_HEALTH;

    this.body = body; this.health = health; this.maxHealth = health; this.power = power;
    this.radius = chair ? C.CHAIR_RADIUS : mega ? C.MEGA_RADIUS : vip ? C.VIP_RADIUS : C.ZOMBIE_RADIUS;
    this.life = chair ? C.CHAIR_LIFETIME : undefined;
    this.speed = healer ? C.STALIN_SPEED : chair ? 0 : mega ? C.MEGA_SPEED : vip ? C.VIP_SPEED
      : vampire ? C.VAMPIRE_SPEED + difficulty * C.VAMPIRE_SPEED_GAIN : C.ZOMBIE_SPEED + difficulty * C.ZOMBIE_SPEED_GAIN;
    if (vip || mega) { this.healthBar = scene.add.graphics(); body.add(this.healthBar); this.updateHealthBar(); }
  }

  updateHealthBar(): void {
    const width = this.kind === 'mega' ? 100 : 84;
    const y = this.kind === 'mega' ? -86 : -48;
    this.healthBar?.clear().fillStyle(0x3b2323).fillRoundedRect(-width / 2, y, width, 8, 2)
      .fillStyle(0xff715c).fillRoundedRect(-width / 2, y, width * Math.max(0, this.health / this.maxHealth), 8, 2);
  }

  destroy(): void {
    this.ace?.card.destroy(); this.ace?.shield.destroy(); this.attack?.marker.destroy();
    this.scene.tweens.killTweensOf(this.body); this.body.destroy();
  }
}
