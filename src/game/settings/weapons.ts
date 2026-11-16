import type { WeaponChoice } from '../weapons/Weapons';

export const MAX_WEAPON_LEVEL = 10;
export const WEAPON_SLOT_COUNT = 3;
export const STARTING_WEAPON_LEVELS: Record<WeaponChoice, number> = { bazooka: 1, djigan: 0, lux: 0, slap: 0 };
export const WEAPON_NAMES: Record<WeaponChoice, string> = { bazooka: 'БАЗУКА', djigan: 'ДЖИГАН', lux: 'ЛУКСМАКСИНГ', slap: 'Шлепок' };
export const IMMORTAL_NAMES: Record<WeaponChoice, string> = {
  bazooka: 'КАРТОШКАМЁТ', djigan: 'ТИМАТИ', lux: 'TRUE ADAM', slap: 'Жоски шлепок',
};
export const WEAPONS: WeaponChoice[] = ['bazooka', 'djigan', 'lux', 'slap'];

// Базука и Картошкамёт
export const POTATO_DAMAGE = 4;
export const POTATO_RADIUS_FACTOR = 1.25;
export const POTATO_SHOT_COOLDOWN = 0.9;
export const ROCKET_DAMAGE = 1;
export const ROCKET_HIT_RADIUS = 9;
export const ROCKET_LAUNCH_OFFSET = 35;
export const BASE_SALVO_ROCKETS = 1;
export const ROCKET_COLOR = 0xffd36a;
export const POTATO_COLOR = 0xe8bd78;
export const ROCKET_SPEED = 510;
export const ROCKET_LIFETIME = 1.05;
export const SHOT_COOLDOWN = 1.6;
export const BLAST_RADIUS = 45;
export const RELOAD_UPGRADE_FACTOR = 0.85;
export const MIN_SHOT_COOLDOWN = 0.4;
export const BLAST_RADIUS_UPGRADE = 15;
export const MAX_SALVO_ROCKETS = 5;
export const LEVELS_PER_EXTRA_ROCKET = 3;
export const SALVO_SPREAD = 0.2;

// Джиган и Тимати
export const TIMATI_DAMAGE = 3;
export const TIMATI_COOLDOWN_FACTOR = 0.55;
export const BULLET_DAMAGE = 1;
export const COMPANION_SPEED = 280;
export const COMPANION_FOLLOW_DISTANCE = 58;
export const COMPANION_FOLLOW_RESPONSE = 3.2;
export const DJIGAN_SHOT_COOLDOWN = 1.8;
export const DJIGAN_RELOAD_FACTOR = 0.88;
export const DJIGAN_MIN_COOLDOWN = 0.65;
export const BULLET_SPEED = 430;
export const BULLET_LIFETIME = 1.3;
export const BULLET_RADIUS = 4;

// Луксмаксинг и TRUE ADAM
export const ADAM_BEAM_INTERVAL = 3;
export const ADAM_BEAM_LENGTH = 330;
export const ADAM_BEAM_WIDTH = 44;
export const ADAM_BEAM_DAMAGE = 8;
export const LUX_RADIUS = 78;
export const LUX_RADIUS_GAIN = 8;
export const LUX_MAX_RADIUS = 200;
export const LUX_DAMAGE = 0.8;
export const LUX_DAMAGE_GAIN = 0.5;
export const LUX_TICK_INTERVAL = 0.6;

// Шлепок и Жоски шлепок
export const SLAP_COOLDOWN = 0.55;
export const SLAP_SWING_SECONDS = 0.1;
export const SLAP_DAMAGE = 1;
export const SLAP_DAMAGE_GAIN = 0.5;
export const SLAP_OFFSET_X = 42;
export const SLAP_OFFSET_Y = 36;
export const SLAP_RADIUS_X = 100;
export const SLAP_RADIUS_Y = 48;
export const SLAP_ARCANA_RANGE_MULTIPLIER = 2;
export const SLAP_COLOR = 0xffffff;
export const SLAP_ARCANA_COLOR = 0xff3434;
