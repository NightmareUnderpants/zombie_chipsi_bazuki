import Phaser from 'phaser';
import type { HelperKind, Keys, WeaponChoice } from './types';

// Настройки баланса и запуска. Геометрия моделей остаётся в классах персонажей.

// Экран, камера и границы мира
export const UI_WIDTH = 480;
export const UI_HEIGHT = 800;
export const UI_SCALE = 1.5;
export const WORLD = { left: 0, right: 3200, top: 0, bottom: 4200 };
export const CAMERA_FOLLOW = 0.12;
export const ARENA = { left: 16, right: 464, top: 148, bottom: 686 };
export const COLORS = { cream: '#f3edda', muted: '#a4b7ad', yellow: '#ffd36a' };
export const CANVAS_WIDTH = UI_WIDTH * UI_SCALE;
export const CANVAS_HEIGHT = UI_HEIGHT * UI_SCALE;
export const GAME_BACKGROUND = '#15271e';
export const ACTIVE_POINTERS = 2;
export const MAX_FRAME_SECONDS = 0.05;
export const UI_FONT_FAMILY = 'system-ui, sans-serif';
export const UI_MONO_FONT_FAMILY = 'monospace';
export const UI_SERIF_FONT_FAMILY = 'serif';

// Параметры движка. Родительский элемент и сцена подключаются в config.ts.
export const ENGINE_CONFIG = {
  type: Phaser.AUTO,
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  backgroundColor: GAME_BACKGROUND,
  input: { activePointers: ACTIVE_POINTERS },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
} satisfies Phaser.Types.Core.GameConfig;

// Игрок и управление
export const PLAYER_SPEED = 245;
export const PLAYER_RADIUS = 17;
export const JOYSTICK_RADIUS = 54;
export const JOYSTICK_KNOB_RADIUS = 20;
export const JOYSTICK_DEAD_ZONE = 6;
export const MAX_HEALTH = 10;
export const HURT_COOLDOWN = 1.2;
export const KEY_BINDINGS: Record<keyof Keys, string> = {
  up: 'W', down: 'S', left: 'A', right: 'D', start: 'ENTER',
  restart: 'R', pause: 'P', escape: 'ESC', interact: 'E',
  upgrade1: 'ONE', upgrade2: 'TWO', upgrade3: 'THREE',
};
export const CAPTURED_KEYS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

// Сложность и обычные враги
export const DIFFICULTY_RAMP_SECONDS = 180;
export const ZOMBIE_DESPAWN_DISTANCE = 1000;
export const MIN_SPAWN_DISTANCE = 180;
export const ZOMBIE_RADIUS = 16;
export const ZOMBIE_HEALTH = 2;
export const ZOMBIE_CONTACT_DAMAGE = 1;
export const ZOMBIE_XP = 1;
export const ZOMBIE_SPEED = 43;
export const ZOMBIE_SPEED_GAIN = 32;
export const SPAWN_INTERVAL = 0.9;
export const MIN_SPAWN_INTERVAL = 0.2;
export const SPAWN_MINUTE_GAIN = 0.2;
export const INITIAL_ENEMY_LIMIT = 24;
export const ENEMY_LIMIT_PER_MINUTE = 12;
export const MAX_ZOMBIES = 120;
export const INITIAL_SPAWN_DELAY = 0.6;

// Вампир
export const VAMPIRE_XP = 5;
export const VAMPIRE_NAME = 'Вампир-Зомби-Сосальщик 3';
export const VAMPIRE_FIRST_SPAWN_SECONDS = 20;
export const VAMPIRE_SPAWN_CHANCE = 0.18;
export const VAMPIRE_EARLY_SECONDS = 180;
export const VAMPIRE_EARLY_SPAWN_FACTOR = 3;
export const MAX_VAMPIRES = 8;
export const VAMPIRE_HEALTH = 6;
export const VAMPIRE_SPEED = 175;
export const VAMPIRE_SPEED_GAIN = 25;
export const VAMPIRE_FEED_SPEED_FACTOR = 0.65;
export const VAMPIRE_SLOW_FACTOR = 0.65;
export const VAMPIRE_TETHER_DISTANCE = 24;
export const VAMPIRE_DRAIN_INTERVAL = 1.2;
export const VAMPIRE_DRAIN_DAMAGE = 1;

// VIP
export const VIP_XP = 10;
export const VIP_POWER_FACTOR = 3;
export const VIP_NAME = 'Чикатилло';
export const VIP_FIRST_SECONDS = 0;
export const VIP_SPAWN_SECONDS = 120;
export const VIP_SPAWN_DISTANCE = 200;
export const VIP_RADIUS = 26;
export const VIP_HEALTH = 90;
export const VIP_SPEED = 88;
export const VIP_ATTACK_RADIUS = 105;
export const VIP_ATTACK_WINDUP = 0.75;
export const VIP_ATTACK_COOLDOWN = 2.8;
export const VIP_ATTACK_DAMAGE = 2;

// Мега-зомбак
export const MEGA_XP = 8;
export const MEGA_NAME = 'МЕГА ЗОМБАК!';
// Мега-зомбаки открываются после убийства стартового VIP, без порога по времени.
export const PHASE_ANNOUNCEMENT_DURATION = 2500;
export const MEGA_SPAWN_CHANCE = 0.08;
export const MAX_MEGA_ZOMBIES = 3;
export const MEGA_RADIUS = 48;
export const MEGA_HEALTH = 18;
export const MEGA_SPEED = 32;
export const MEGA_ATTACK_RADIUS = 120;
export const MEGA_ATTACK_WINDUP = 0.9;
export const MEGA_ATTACK_COOLDOWN = 3.2;
export const MEGA_ATTACK_DAMAGE = 3;

// Стул
export const CHAIR_NAME = 'СТУЛ';
export const CHAIR_RADIUS = 22;
export const CHAIR_HEALTH = 4;
export const CHAIR_CONTACT_DAMAGE = 1;
export const CHAIR_XP = 1;
export const CHAIR_LIFETIME = 15;
export const CHAIR_FIRST_SPAWN_MIN = 12;
export const CHAIR_FIRST_SPAWN_MAX = 20;
export const CHAIR_SPAWN_MIN = 18;
export const CHAIR_SPAWN_MAX = 28;
export const MAX_CHAIRS = 3;

// Сталин
export const STALIN_XP = 4;
export const STALIN_NAME = 'Сталин';
export const STALIN_FIRST_SECONDS = 30;
export const STALIN_CHANCE = 0.03;
export const MAX_HEALERS = 3;
export const STALIN_HEALTH = 10;
export const STALIN_SPEED = 175;
export const STALIN_KEEP_DISTANCE = 220;
export const STALIN_HEAL_RADIUS = 140;
export const STALIN_HEAL_INTERVAL = 1.5;
export const STALIN_HEAL_AMOUNT = 1;
export const STALIN_ALLY_APPROACH_FACTOR = 0.6;

// Щит и разрыв туза
export const ACE_SHIELD_HEALTH = 12;
export const ACE_SPAWN_CHANCE = 0.12;
export const ACE_FIRST_SPAWN_SECONDS = 6;
export const ACE_SPAWN_COOLDOWN = 6;
export const ACE_ANNOUNCEMENT_DURATION = 1200;
export const MAX_ACTIVE_ACES = 2;
export const ACE_CARD_WIDTH = 42;
export const ACE_CARD_HEIGHT = 54;
export const ACE_CARD_OFFSET = 60;
export const ACE_HIT_PADDING = 18;
export const ACE_SWIPE_MIN_AXIS = 14;
export const ACE_SWIPE_MAX_AXIS_RATIO = 2;
export const ACE_SWIPE_MIN_STRAIGHTNESS = 0.85;

// Общие настройки оружия и базука / Картошкамёт
export const MAX_WEAPON_LEVEL = 10;
export const STARTING_WEAPON_LEVELS: Record<WeaponChoice, number> = { bazooka: 1, djigan: 0, lux: 0 };
export const UPGRADE_CHOICE_COUNT = 3;
export const WEAPON_NAMES: Record<WeaponChoice, string> = { bazooka: 'БАЗУКА', djigan: 'ДЖИГАН', lux: 'ЛУКСМАКСИНГ' };
export const IMMORTAL_NAMES: Record<WeaponChoice, string> = { bazooka: 'КАРТОШКАМЁТ', djigan: 'ТИМАТИ', lux: 'TRUE ADAM' };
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
export const WEAPONS: WeaponChoice[] = ['bazooka', 'djigan', 'lux'];

// Джиган / Тимати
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

// Луксмаксинг / TRUE ADAM
export const ADAM_BEAM_INTERVAL = 3;
export const ADAM_BEAM_LENGTH = 330;
export const ADAM_BEAM_WIDTH = 44;
export const ADAM_BEAM_DAMAGE = 8;
export const LUX_RADIUS = 78;
export const LUX_RADIUS_GAIN = 8;
export const LUX_MAX_RADIUS = 200;
export const LUX_DAMAGE = 1;
export const LUX_DAMAGE_GAIN = 0.5;
export const LUX_TICK_INTERVAL = 0.6;

// FPV-активка
export const DRONE_SPEED = 1000;
export const DRONE_BLAST_RADIUS = 140;
export const DRONE_DAMAGE = 8;
export const DRONE_MAX_RANGE = 1000;
export const DRONE_COLOR = 0x8ce8ff;
export const DRONE_PICKUP_RADIUS = 34;
export const DRONE_FIRST_SPAWN_MIN = 8;
export const DRONE_FIRST_SPAWN_MAX = 15;
export const DRONE_SPAWN_MIN = 25;
export const DRONE_SPAWN_MAX = 40;
export const DRONE_PICKUP_SPAWN_DISTANCE = 180;
export const DRONE_PICKUP_DESPAWN_DISTANCE = 1000;
export const DRONE_PICKUP_TOP_MARGIN = 64;

// Опыт, чипсы, лечебные пачки и рекорд
export const HEAL_PICKUP_AMOUNT = 3;
export const HEAL_PICKUP_RADIUS = 29;
export const HEAL_PICKUP_DESPAWN_DISTANCE = 1000;
export const HEAL_PICKUP_FIRST_MIN = 10;
export const HEAL_PICKUP_FIRST_MAX = 18;
export const HEAL_PICKUP_INTERVAL_MIN = 18;
export const HEAL_PICKUP_INTERVAL_MAX = 28;
export const HEAL_PICKUP_LIFETIME = 40;
export const MAX_HEAL_PICKUPS = 3;
export const BEST_SCORE_KEY = 'zombie-chipsi-bazuki.best-score';
export const FIRST_LEVEL_XP = 5;
export const STARTING_PLAYER_LEVEL = 1;
export const CHIP_XP = 1;
export const CHIP_SCORE = 1;
export const CHIP_WORLD_MARGIN = 16;
export const LEVEL_XP_GAIN = 3;
export const CHIP_PICKUP_RADIUS = 29;
export const CHIP_MAGNET_RADIUS = 100;
export const CHIP_ATTRACT_SPEED = 360;
export const MAX_CHIPS = 80;

// Гробы, помощники и зона уровня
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
export const LEVEL_ZONE_RADIUS = 70;
export const LEVEL_ZONE_SECONDS = 8;
export const LEVEL_ZONE_LIFETIME = 45;
export const LEVEL_ZONE_DESPAWN_DISTANCE = 1000;
export const LEVEL_ZONE_FIRST_MIN = 25;
export const LEVEL_ZONE_FIRST_MAX = 35;
export const LEVEL_ZONE_INTERVAL_MIN = 40;
export const LEVEL_ZONE_INTERVAL_MAX = 55;

// Апгрейдер и последний шанс
export const UPGRADER_FIRST_SPAWN_MIN = 10;
export const UPGRADER_FIRST_SPAWN_MAX = 18;
export const UPGRADER_SPAWN_MIN = 35;
export const UPGRADER_SPAWN_MAX = 55;
export const UPGRADER_SPAWN_DISTANCE_MIN = 150;
export const UPGRADER_SPAWN_DISTANCE_MAX = 220;
export const UPGRADER_INTERACT_DISTANCE = 85;
export const UPGRADER_DESPAWN_DISTANCE = 1000;
export const UPGRADER_WORLD_MARGIN = { left: 40, right: 40, top: 60, bottom: 40 };
export const UPGRADER_MAX_LEVEL_GAIN = 5;
export const UPGRADER_BASE_CHANCE = 0.8;
export const UPGRADER_CHANCE_FACTOR = 0.6;
export const UPGRADER_MIN_CHANCE = 0.01;
export const UPGRADER_SPIN_SECONDS = 3;
export const UPGRADER_SPIN_TURNS = 5;
export const UPGRADER_SPIN_EASE_POWER = 3;
export const UPGRADER_RING_SEGMENTS = 64;
export const UPGRADER_RING_WIDTH = 18;
export const UPGRADER_RING_OUTER_OFFSET = 14;
export const UPGRADER_POINTER_OFFSET = 19;
export const UPGRADER_RING_COLORS = { start: { r: 142, g: 235, b: 32 }, middle: { r: 255, g: 156, b: 49 } };
export const UPGRADER_WHEEL_RADIUS = 84;
export const UPGRADER_WHEEL_X = 240;
export const UPGRADER_WHEEL_Y = 325;
export const UPGRADER_SLIDER_LEFT = 64;
export const UPGRADER_SLIDER_RIGHT = 416;
export const LAST_CHANCE_NAME = 'Последний шанс отыграться';
export const LAST_CHANCE_CHANCE = 0.5;
export const LAST_CHANCE_REWARD_COUNT = 2;
export const LAST_CHANCE_REWARD_LEVEL = 1;
export const LAST_CHANCE_LOCK_MS = 60_000;
export const LAST_CHANCE_LOCK_KEY = 'zombie-chipsi-bazuki.last-chance-lock';

// Кристаллы и указатели
export const OBJECTIVE_ARROW_PADDING = 24;
export const OBJECTIVE_ARROW_SPACING = 22;
export const CRYSTAL_REOPEN_DISTANCE = 50;
export const CRYSTAL_PICKUP_RADIUS = 34;

// Визуальные эффекты: время в миллисекундах, частота мерцания в радианах/с.
export const FLOAT_TEXT_EFFECT = { rise: 26, duration: 650 };
export const PLAYER_HIT_EFFECT = { shakeDuration: 100, shakeIntensity: 0.004, alpha: 0.55, flickerSpeed: 35, flickerAmplitude: 0.25 };
export const ENEMY_HIT_EFFECT = { alpha: 0.65, duration: 150 };
export const SHIELD_HIT_EFFECT = { scale: 1.12, alpha: 0.7, duration: 180 };
export const ACE_TEAR_EFFECT = { x: 24, y: 20, rotation: 0.3, duration: 320 };
export const ENEMY_ATTACK_FLASH_DURATION = 250;
export const EXPLOSION_EFFECT = { alpha: 0.2, scale: 1.18, duration: 230 };
export const ADAM_EFFECT = { sparkCount: 12, rotationSpeed: 0.8, beamDuration: 350 };
export const ANNOUNCEMENT_FADE_DURATION = 250;
