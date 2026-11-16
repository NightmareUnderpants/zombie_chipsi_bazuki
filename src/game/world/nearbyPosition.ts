import Phaser from 'phaser';
import {
  MAP_OBJECT_MIN_PLAYER_DISTANCE,
  MAP_OBJECT_SPAWN_DISTANCE,
  MAP_OBJECT_WORLD_MARGIN,
  WORLD,
} from '../settings/world';
import type { Player } from '../player/Player';

export function nearbyPosition(player: Player, {
  distance = MAP_OBJECT_SPAWN_DISTANCE,
  margin = MAP_OBJECT_WORLD_MARGIN,
  minDistance = MAP_OBJECT_MIN_PLAYER_DISTANCE,
} = {}): Phaser.Math.Vector2 {
  const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
  const point = new Phaser.Math.Vector2(
    Phaser.Math.Clamp(player.x + Math.cos(angle) * distance, WORLD.left + margin, WORLD.right - margin),
    Phaser.Math.Clamp(player.y + Math.sin(angle) * distance, WORLD.top + margin, WORLD.bottom - margin));
  if (Phaser.Math.Distance.BetweenPoints(point, player) < minDistance) {
    point.x = player.x + (player.x < WORLD.right / 2 ? distance : -distance);
    point.y = Phaser.Math.Clamp(player.y, WORLD.top + margin, WORLD.bottom - margin);
  }
  return point;
}
