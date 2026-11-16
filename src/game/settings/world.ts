import type { HelperKind } from '../world/Coffins';

export const LOCATION_NAME = 'ИРКУТСК';
export const WORLD = { left: 0, right: 3200, top: 0, bottom: 4200 };
export const MAP_GRID = { offset: 24, step: 40, color: 0x2b4237, background: 0x21352d, border: 0x4b6652 };
export const MAP_RIVER = { x: 180, width: 190, color: 0x254a62 };
export const MAP_LANDMARKS = [
  { x: 480, y: 680, label: 'ИРКУТСК · АНГАРА' },
  { x: 1500, y: 1800, label: 'УЛ. КАРЛА МАРКСА' },
  { x: 2360, y: 2780, label: '130-Й КВАРТАЛ' },
  { x: 980, y: 3280, label: 'ИРКУТСК' },
];
export const COFFIN_FIRST_SECONDS = 60;
export const COFFIN_INTERVAL = 60;
export const COFFIN_LIFETIME = 120;
export const MAX_COFFINS = 2;
export const COFFIN_INTERACT_DISTANCE = 85;
export const MAP_OBJECT_WORLD_MARGIN = 80;
export const MAP_OBJECT_MIN_PLAYER_DISTANCE = 70;
export const MAP_OBJECT_SPAWN_DISTANCE = 180;
export const HELPERS: HelperKind[] = ['lenin', 'mafanya', 'woman'];
export const HELPER_NAMES: Record<HelperKind, string> = { lenin: 'ЛЕНИН', mafanya: 'МАФАНЯ', woman: 'ЖЕНЩИНА' };
export const HELPER_COLORS: Record<HelperKind, number> = { lenin: 0xc74438, mafanya: 0x72edaf, woman: 0xeba0d6 };
export const HELPER_SECONDS = 15;
export const HELPER_ATTACK_FACTOR = 1.5;
export const HELPER_SPEED_FACTOR = 1.4;
export const HELPER_HEAL_INTERVAL = 1;
export const HELPER_HEAL_AMOUNT = 1;
export const HELPER_FOLLOW_OFFSET = { x: -55, y: 30 };
export const HELPER_FOLLOW_RESPONSE = 3.2;
export const LEVEL_ZONE_RADIUS = 210;
export const LEVEL_ZONE_SECONDS = 3;
export const LEVEL_ZONE_CHIPS_MIN = 10;
export const LEVEL_ZONE_CHIPS_MAX = 20;
export const LEVEL_ZONE_CHIP_SPREAD = 70;
export const LEVEL_ZONE_SPAWN_DISTANCE = LEVEL_ZONE_RADIUS + MAP_OBJECT_MIN_PLAYER_DISTANCE;
export const LEVEL_ZONE_LIFETIME = 45;
export const LEVEL_ZONE_DESPAWN_DISTANCE = 1000;
export const LEVEL_ZONE_FIRST_MIN = 25;
export const LEVEL_ZONE_FIRST_MAX = 35;
export const LEVEL_ZONE_INTERVAL_MIN = 40;
export const LEVEL_ZONE_INTERVAL_MAX = 55;
