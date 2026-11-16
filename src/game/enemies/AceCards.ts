import Phaser from 'phaser';
import {
  ACE_CARD_HEIGHT,
  ACE_CARD_OFFSET,
  ACE_CARD_WIDTH,
  ACE_FIRST_SPAWN_SECONDS,
  ACE_HIT_PADDING,
  ACE_SHIELD_HEALTH,
  ACE_SPAWN_CHANCE,
  ACE_SPAWN_COOLDOWN,
  MAX_ACTIVE_ACES,
} from '../settings/ace';
import { ACE_TEAR_EFFECT } from '../settings/effects';
import { ZOMBIE_RADIUS } from '../settings/enemies';
import { UI_FONT_FAMILY, UI_SCALE, UI_SERIF_FONT_FAMILY } from '../settings/screen';
import { WORLD } from '../settings/world';
import { floatText } from '../ui/floatText';
import type { Enemy } from './Enemy';

export class AceCards {
  private nextAceAt = ACE_FIRST_SPAWN_SECONDS;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly zombies: readonly Enemy[],
    private readonly onRemoved: (enemy: Enemy) => void,
    private readonly onTorn: (enemy: Enemy) => void) {}

  trySpawnAce(elapsed: number): void {
    if (elapsed < this.nextAceAt || this.zombies.filter(zombie => zombie.ace).length >= MAX_ACTIVE_ACES
      || Math.random() >= ACE_SPAWN_CHANCE) return;
    // Карта появляется над уже вошедшим на арену зомби, чтобы её сразу можно было увидеть и порвать.
    const view = this.scene.cameras.main.worldView;
    const candidates = this.zombies.filter(zombie => !zombie.ace && zombie.kind === 'normal'
      && zombie.body.x >= view.left + ZOMBIE_RADIUS && zombie.body.x <= view.right - ZOMBIE_RADIUS
      && zombie.body.y >= view.top + ACE_CARD_OFFSET + ACE_CARD_HEIGHT / 2
      && zombie.body.y <= view.bottom - ZOMBIE_RADIUS);
    if (candidates.length === 0) return;
    this.addAce(Phaser.Utils.Array.GetRandom(candidates));
    this.nextAceAt = elapsed + ACE_SPAWN_COOLDOWN;
  }

  private addAce(zombie: Enemy): void {
    if (zombie.ace || zombie.kind !== 'normal') return;
    const card = this.scene.add.container(0, 0, [
      this.scene.add.rectangle(0, 0, ACE_CARD_WIDTH + ACE_HIT_PADDING * 2, ACE_CARD_HEIGHT + ACE_HIT_PADDING * 2,
        0x8bbcff, 0.07).setStrokeStyle(1, 0x8bbcff, 0.25),
      this.scene.add.rectangle(0, 0, ACE_CARD_WIDTH, ACE_CARD_HEIGHT, 0xf3edda).setStrokeStyle(2, 0x8bbcff),
      this.scene.add.text(-15, -22, 'A', { resolution: UI_SCALE, fontFamily: UI_SERIF_FONT_FAMILY, fontSize: '14px', fontStyle: 'bold', color: '#23354a' }),
      this.scene.add.text(0, 2, '♠', { resolution: UI_SCALE, fontFamily: UI_SERIF_FONT_FAMILY, fontSize: '27px', color: '#23354a' }).setOrigin(0.5),
      this.scene.add.text(15, 22, 'A', { resolution: UI_SCALE, fontFamily: UI_SERIF_FONT_FAMILY, fontSize: '14px', fontStyle: 'bold', color: '#23354a' }).setOrigin(1, 1),
      this.scene.add.text(0, -36, '↗ / ↘', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '12px', color: '#b9d9ff',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(6).addToDisplayList(this.world);
    const shield = this.scene.add.circle(zombie.body.x, zombie.body.y, zombie.radius + 10, 0x8bbcff, 0.12)
      .setStrokeStyle(3, 0x8bbcff, 0.8).setDepth(2).addToDisplayList(this.world);
    zombie.ace = { card, shield, health: ACE_SHIELD_HEALTH };
    this.updateAcePosition(zombie);
    floatText(this.scene, this.world, card.x, card.y - 45, 'ТУЗ! Порви по диагонали', '#b9d9ff');
  }

  updateAcePosition(zombie: Enemy): void {
    if (!zombie.ace) return;
    zombie.ace.shield.setPosition(zombie.body.x, zombie.body.y);
    zombie.ace.card.setPosition(
      Phaser.Math.Clamp(zombie.body.x, WORLD.left + ACE_CARD_WIDTH / 2, WORLD.right - ACE_CARD_WIDTH / 2),
      Math.max(WORLD.top + ACE_CARD_HEIGHT / 2, zombie.body.y - ACE_CARD_OFFSET));
  }

  tearAce(zombie: Enemy): void {
    if (!zombie.ace) return;
    const { card } = zombie.ace;
    const halfWidth = ACE_CARD_WIDTH / 2;
    const halfHeight = ACE_CARD_HEIGHT / 2;
    // Две бумажные половинки разлетаются вдоль диагонального разрыва.
    for (const side of [-1, 1]) {
      const points = side === -1
        ? [{ x: -halfWidth, y: -halfHeight }, { x: halfWidth, y: -halfHeight }, { x: halfWidth, y: halfHeight }]
        : [{ x: -halfWidth, y: -halfHeight }, { x: -halfWidth, y: halfHeight }, { x: halfWidth, y: halfHeight }];
      const fragment = this.scene.add.graphics().setPosition(card.x, card.y).setDepth(7).addToDisplayList(this.world);
      const vertices = points.map(point => new Phaser.Math.Vector2(point.x, point.y));
      fragment.fillStyle(0xf3edda).fillPoints(vertices, true);
      fragment.lineStyle(2, 0x8bbcff).strokePoints(vertices, true);
      this.scene.tweens.add({ targets: fragment, x: card.x + side * ACE_TEAR_EFFECT.x, y: card.y - side * ACE_TEAR_EFFECT.y,
        rotation: side * ACE_TEAR_EFFECT.rotation, alpha: 0, duration: ACE_TEAR_EFFECT.duration, onComplete: () => fragment.destroy() });
    }
    floatText(this.scene, this.world, card.x, card.y - 32, 'Туз порван!', '#b9d9ff');
    this.removeAce(zombie);
    this.onTorn(zombie);
  }

  removeAce(zombie: Enemy): void {
    if (!zombie.ace) return;
    this.onRemoved(zombie);
    this.scene.tweens.killTweensOf(zombie.ace.shield);
    zombie.ace.card.destroy(); zombie.ace.shield.destroy(); zombie.ace = undefined;
  }

}
