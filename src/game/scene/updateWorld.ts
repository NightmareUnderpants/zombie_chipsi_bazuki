import { PLAYER_HIT_EFFECT } from '../settings/effects';
import { HELPER_SPEED_FACTOR } from '../settings/world';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';
import type { Weapons } from '../weapons/Weapons';
import type { MapObjects } from '../world/MapObjects';
import type { Drone } from '../weapons/Drone';
import type { Controls } from '../input/Controls';
import type { GameHud } from '../ui/GameHud';
import type { RunProgress } from '../run/RunProgress';

export interface WorldSystems {
  player: Player;
  enemies: EnemySystem;
  weapons: Weapons;
  map: MapObjects;
  drone: Drone;
  controls: Controls;
  hud: GameHud;
}

export function updateWorld(round: RunProgress, systems: WorldSystems, seconds: number): void {
  const { player, enemies, weapons, map, drone, controls, hud } = systems;
  round.elapsed += seconds;
  weapons.bazooka.reload = Math.max(0, weapons.bazooka.reload - seconds);
  player.updateTimers(seconds);
  enemies.refreshVampireDrain();
  player.move(controls.direction(), seconds, map.coffins.helper?.kind === 'woman' ? HELPER_SPEED_FACTOR : 1);
  enemies.updateEvents(seconds);
  map.station.update();
  map.updateEvents(seconds);
  map.coffins.updateHelper(seconds);
  weapons.bazooka.aimAndShoot();
  weapons.companion.update(seconds);
  enemies.spawner.updateSpawn(seconds);
  enemies.moveZombies(seconds);
  if (round.state !== 'playing') return;
  weapons.bazooka.moveRockets(seconds);
  weapons.companion.moveBullets(seconds);
  weapons.aura.update(seconds);
  weapons.slap.update(seconds);
  map.pickups.collectChips(seconds);
  if (round.state === 'playing') {
    map.pickups.collectMapPickups();
    if (round.state === 'playing') {
      map.levelZone.update(seconds);
      drone.updateDronePickup(seconds);
    }
  }
  const { alpha, flickerSpeed, flickerAmplitude } = PLAYER_HIT_EFFECT;
  player.alpha = player.invulnerable > 0
    ? alpha + Math.sin(round.elapsed * flickerSpeed) * flickerAmplitude
    : 1;
  hud.updateHud();
}
