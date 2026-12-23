import Phaser from 'phaser';
import {
  HEALER_ALLY_APPROACH_FACTOR,
  HEALER_HEAL_AMOUNT,
  HEALER_HEAL_INTERVAL,
  HEALER_HEAL_RADIUS,
  HEALER_KEEP_DISTANCE,
  ZOMBIE_RADIUS,
} from '../settings/enemies';
import { WORLD } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import type { Player } from '../player/Player';
import type { Enemy } from './Enemy';

export function updateHealer(scene: Phaser.Scene,
  player: Player, zombies: readonly Enemy[], zombie: Enemy, seconds: number): void {
  const distance = distanceBetween(zombie.body, player);
  let nearest: Enemy | undefined;
  let bestSquared = Infinity;
  if (distance >= HEALER_KEEP_DISTANCE) {
    for (const ally of zombies) {
      if (ally.kind === 'healer') continue;
      const dx = ally.body.x - zombie.body.x, dy = ally.body.y - zombie.body.y;
      const squared = dx * dx + dy * dy;
      if (squared < bestSquared) { bestSquared = squared; nearest = ally; }
    }
  }
  const target = new Phaser.Math.Vector2();
  if (distance < HEALER_KEEP_DISTANCE) {
    target.set(zombie.body.x - player.x, zombie.body.y - player.y);
    if (target.lengthSq() === 0) target.set(1, 0);
  } else if (nearest && bestSquared > (HEALER_HEAL_RADIUS * HEALER_ALLY_APPROACH_FACTOR) ** 2) {
    target.set(nearest.body.x - zombie.body.x, nearest.body.y - zombie.body.y);
  }
  if (target.lengthSq() > 0) {
    target.normalize().scale(zombie.speed * seconds);
    const x = Phaser.Math.Clamp(zombie.body.x + target.x, WORLD.left + ZOMBIE_RADIUS, WORLD.right - ZOMBIE_RADIUS);
    const y = Phaser.Math.Clamp(zombie.body.y + target.y, WORLD.top + ZOMBIE_RADIUS, WORLD.bottom - ZOMBIE_RADIUS);
    // Не приближаемся к игроку вслед за союзником, уже атакующим в упор.
    if (distance < HEALER_KEEP_DISTANCE || Phaser.Math.Distance.Between(x, y, player.x, player.y) >= HEALER_KEEP_DISTANCE) {
      zombie.body.setPosition(x, y);
    }
  }
  zombie.healIn = Math.max(0, (zombie.healIn ?? 0) - seconds);
  if (zombie.healIn > 0) return;
  zombie.healIn = HEALER_HEAL_INTERVAL;
  for (const ally of zombies) {
    if (ally === zombie) continue;
    if (distanceBetween(ally.body, zombie.body) > HEALER_HEAL_RADIUS || ally.health >= ally.maxHealth) continue;
    ally.health = Math.min(ally.maxHealth, ally.health + HEALER_HEAL_AMOUNT);
    ally.updateHealthBar();
    showHealGlow(scene, ally);
  }
}

function showHealGlow(scene: Phaser.Scene, ally: Enemy): void {
  if (!ally.healGlow) {
    ally.healGlow = scene.add.circle(0, 0, ally.radius + 8, 0x72edaf, 0.25)
      .setStrokeStyle(3, 0x72edaf, 0.9);
    ally.body.addAt(ally.healGlow, 0);
  }
  const glow = ally.healGlow;
  scene.tweens.killTweensOf(glow);
  glow.setVisible(true).setScale(0.9).setAlpha(1);
  scene.tweens.add({ targets: glow, scale: 1.35, alpha: 0, duration: 650,
    onComplete: () => glow.setVisible(false) });
}
