import { impact, playCue } from '../combatEffects';
import Phaser from 'phaser';
import { EXPLOSION_EFFECT } from '../settings/effects';
import type { EnemySystem } from '../enemies/EnemySystem';

const DRONE_BOSS_FRACTION = 0.05;
const DRONE_BOSS_LIMIT = 25;

export function explode(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, enemies: EnemySystem,
  x: number, y: number, radius: number, damage: number | 'lethal', color: number,
  sound: 'boom' | 'bazBlast' | 'potatoPop' = 'boom'): void {
  impact(scene, world, 'blast', x, y, radius * 2);
  playCue(scene, sound);
  const flash = scene.add.circle(x, y, radius, color, EXPLOSION_EFFECT.alpha).setStrokeStyle(3, color).setDepth(4).addToDisplayList(world);
  scene.tweens.add({ targets: flash, alpha: 0, scale: EXPLOSION_EFFECT.scale, duration: EXPLOSION_EFFECT.duration, onComplete: () => flash.destroy() });
  for (let i = enemies.zombies.length - 1; i >= 0; i -= 1) {
    const zombie = enemies.zombies[i];
    if (Phaser.Math.Distance.Between(x, y, zombie.body.x, zombie.body.y) > radius + zombie.radius) continue;
    if (damage !== 'lethal') enemies.damageZombie(i, damage, { x, y });
    else if (zombie.kind === 'vip') {
      const hit = Math.min(DRONE_BOSS_LIMIT, zombie.maxHealth * DRONE_BOSS_FRACTION);
      enemies.damageZombie(i, hit, { x, y }, false);
    } else enemies.killZombie(i);
  }
}
