import Phaser from 'phaser';

// Все правила первого прототипа можно менять здесь.
const PLAYER_SPEED = 245;
const PLAYER_RADIUS = 17;
const JOYSTICK_RADIUS = 54;
const JOYSTICK_KNOB_RADIUS = 20;
const JOYSTICK_DEAD_ZONE = 6;
const MAX_HEALTH = 10;
const MAX_WEAPON_LEVEL = 10;
const VAMPIRE_XP = 5;
const STALIN_XP = 4;
const MEGA_XP = 8;
const VIP_XP = 10;
const HEAL_PICKUP_AMOUNT = 3;
const HEAL_PICKUP_FIRST_MIN = 10;
const HEAL_PICKUP_FIRST_MAX = 18;
const HEAL_PICKUP_INTERVAL_MIN = 18;
const HEAL_PICKUP_INTERVAL_MAX = 28;
const HEAL_PICKUP_LIFETIME = 40;
const MAX_HEAL_PICKUPS = 3;
const STALIN_FIRST_SECONDS = 30;
const STALIN_CHANCE = 0.03;
const MAX_HEALERS = 3;
const STALIN_HEALTH = 10;
const STALIN_SPEED = 175;
const STALIN_KEEP_DISTANCE = 220;
const STALIN_HEAL_RADIUS = 140;
const STALIN_HEAL_INTERVAL = 1.5;
const STALIN_HEAL_AMOUNT = 1;
const COFFIN_FIRST_SECONDS = 60;
const COFFIN_INTERVAL = 60;
const COFFIN_LIFETIME = 120;
const MAX_COFFINS = 2;
const HELPER_SECONDS = 15;
const HELPER_ATTACK_FACTOR = 1.5;
const HELPER_SPEED_FACTOR = 1.4;
const HELPER_HEAL_INTERVAL = 1;
const LEVEL_ZONE_RADIUS = 70;
const LEVEL_ZONE_SECONDS = 8;
const LEVEL_ZONE_LIFETIME = 45;
const LEVEL_ZONE_FIRST_MIN = 25;
const LEVEL_ZONE_FIRST_MAX = 35;
const LEVEL_ZONE_INTERVAL_MIN = 40;
const LEVEL_ZONE_INTERVAL_MAX = 55;
const VIP_POWER_FACTOR = 3;
const POTATO_DAMAGE = 4;
const POTATO_RADIUS_FACTOR = 1.25;
const POTATO_SHOT_COOLDOWN = 0.9;
const OBJECTIVE_ARROW_PADDING = 24;
const OBJECTIVE_ARROW_SPACING = 22;
const CRYSTAL_REOPEN_DISTANCE = 50;
const TIMATI_DAMAGE = 3;
const TIMATI_COOLDOWN_FACTOR = 0.55;
const ADAM_BEAM_INTERVAL = 3;
const ADAM_BEAM_LENGTH = 330;
const ADAM_BEAM_WIDTH = 44;
const ADAM_BEAM_DAMAGE = 8;
const DIFFICULTY_RAMP_SECONDS = 180;
const BEST_SCORE_KEY = 'zombie-chipsi-bazuki.best-score';
const UI_WIDTH = 480;
const UI_HEIGHT = 800;
const UI_SCALE = 1.5;
const WORLD = { left: 0, right: 3200, top: 0, bottom: 4200 };
const CAMERA_FOLLOW = 0.12;
const ZOMBIE_DESPAWN_DISTANCE = 1000;
const MIN_SPAWN_DISTANCE = 180;
const ZOMBIE_RADIUS = 16;
const ZOMBIE_HEALTH = 2;
const ROCKET_DAMAGE = 1;
const BULLET_DAMAGE = 1;
const ACE_SHIELD_HEALTH = 12;
const ZOMBIE_SPEED = 43;
const ZOMBIE_SPEED_GAIN = 32;
const VAMPIRE_NAME = 'Вампир-Зомби-Сосальщик 3';
const VAMPIRE_FIRST_SPAWN_SECONDS = 20;
const VAMPIRE_SPAWN_CHANCE = 0.18;
const VAMPIRE_EARLY_SECONDS = 180;
const VAMPIRE_EARLY_SPAWN_FACTOR = 3;
const MAX_VAMPIRES = 8;
const VAMPIRE_HEALTH = 6;
const VAMPIRE_SPEED = 175;
const VAMPIRE_SPEED_GAIN = 25;
const VAMPIRE_FEED_SPEED_FACTOR = 0.65;
const VAMPIRE_SLOW_FACTOR = 0.65;
const VAMPIRE_TETHER_DISTANCE = 24;
const VAMPIRE_DRAIN_INTERVAL = 1.2;
const VAMPIRE_DRAIN_DAMAGE = 1;
const VIP_NAME = 'Чикатилло';
const VIP_FIRST_SECONDS = 240;
const VIP_SPAWN_SECONDS = 120;
const VIP_SPAWN_DISTANCE = 200;
const VIP_RADIUS = 26;
const VIP_HEALTH = 90;
const VIP_SPEED = 88;
const VIP_ATTACK_RADIUS = 105;
const VIP_ATTACK_WINDUP = 0.75;
const VIP_ATTACK_COOLDOWN = 2.8;
const VIP_ATTACK_DAMAGE = 2;
const MEGA_NAME = 'МЕГА ЗОМБАК!';
const MEGA_FIRST_SPAWN_SECONDS = 180;
const MEGA_SPAWN_CHANCE = 0.08;
const MAX_MEGA_ZOMBIES = 3;
const MEGA_RADIUS = 48;
const MEGA_HEALTH = 18;
const MEGA_SPEED = 32;
const MEGA_ATTACK_RADIUS = 120;
const MEGA_ATTACK_WINDUP = 0.9;
const MEGA_ATTACK_COOLDOWN = 3.2;
const MEGA_ATTACK_DAMAGE = 3;
const CHAIR_NAME = 'СТУЛ';
const CHAIR_RADIUS = 22;
const CHAIR_HEALTH = 4;
const CHAIR_LIFETIME = 15;
const CHAIR_FIRST_SPAWN_MIN = 12;
const CHAIR_FIRST_SPAWN_MAX = 20;
const CHAIR_SPAWN_MIN = 18;
const CHAIR_SPAWN_MAX = 28;
const MAX_CHAIRS = 3;
const SPAWN_INTERVAL = 0.9;
const MIN_SPAWN_INTERVAL = 0.2;
const SPAWN_MINUTE_GAIN = 0.2;
const INITIAL_ENEMY_LIMIT = 24;
const ENEMY_LIMIT_PER_MINUTE = 12;
const MAX_ZOMBIES = 120;
const ACE_SPAWN_CHANCE = 0.12;
const ACE_FIRST_SPAWN_SECONDS = 6;
const ACE_SPAWN_COOLDOWN = 6;
const ACE_ANNOUNCEMENT_DURATION = 1200;
const MAX_ACTIVE_ACES = 2;
const ACE_CARD_WIDTH = 42;
const ACE_CARD_HEIGHT = 54;
const ACE_CARD_OFFSET = 60;
const ACE_HIT_PADDING = 18;
const ACE_SWIPE_MIN_AXIS = 14;
const ACE_SWIPE_MAX_AXIS_RATIO = 2;
const ACE_SWIPE_MIN_STRAIGHTNESS = 0.85;
const ROCKET_SPEED = 510;
const ROCKET_LIFETIME = 1.05;
const SHOT_COOLDOWN = 1.6;
const BLAST_RADIUS = 45;
const RELOAD_UPGRADE_FACTOR = 0.85;
const MIN_SHOT_COOLDOWN = 0.4;
const BLAST_RADIUS_UPGRADE = 15;
const MAX_SALVO_ROCKETS = 5;
const LEVELS_PER_EXTRA_ROCKET = 3;
const SALVO_SPREAD = 0.2;
const COMPANION_SPEED = 280;
const COMPANION_FOLLOW_DISTANCE = 58;
const COMPANION_FOLLOW_RESPONSE = 3.2;
const DJIGAN_SHOT_COOLDOWN = 1.8;
const DJIGAN_RELOAD_FACTOR = 0.88;
const DJIGAN_MIN_COOLDOWN = 0.65;
const BULLET_SPEED = 430;
const BULLET_LIFETIME = 1.3;
const BULLET_RADIUS = 4;
const LUX_RADIUS = 78;
const LUX_RADIUS_GAIN = 8;
const LUX_MAX_RADIUS = 200;
const LUX_DAMAGE = 1;
const LUX_DAMAGE_GAIN = 0.5;
const LUX_TICK_INTERVAL = 0.6;
const DRONE_SPEED = 1000;
const DRONE_BLAST_RADIUS = 140;
const DRONE_DAMAGE = 8;
const DRONE_MAX_RANGE = 1000;
const DRONE_COLOR = 0x8ce8ff;
const DRONE_PICKUP_RADIUS = 34;
const DRONE_FIRST_SPAWN_MIN = 8;
const DRONE_FIRST_SPAWN_MAX = 15;
const DRONE_SPAWN_MIN = 25;
const DRONE_SPAWN_MAX = 40;
const DRONE_PICKUP_SPAWN_DISTANCE = 180;
const DRONE_PICKUP_DESPAWN_DISTANCE = 1000;
const FIRST_LEVEL_XP = 5;
const LEVEL_XP_GAIN = 3;
const HURT_COOLDOWN = 1.2;
const CHIP_PICKUP_RADIUS = 29;
const CHIP_MAGNET_RADIUS = 100;
const CHIP_ATTRACT_SPEED = 360;
const MAX_CHIPS = 80;
const UPGRADER_FIRST_SPAWN_MIN = 10;
const UPGRADER_FIRST_SPAWN_MAX = 18;
const UPGRADER_SPAWN_MIN = 35;
const UPGRADER_SPAWN_MAX = 55;
const UPGRADER_SPAWN_DISTANCE_MIN = 150;
const UPGRADER_SPAWN_DISTANCE_MAX = 220;
const UPGRADER_INTERACT_DISTANCE = 85;
const UPGRADER_DESPAWN_DISTANCE = 1000;
const UPGRADER_MAX_LEVEL_GAIN = 5;
const UPGRADER_BASE_CHANCE = 0.8;
const UPGRADER_CHANCE_FACTOR = 0.6;
const UPGRADER_MIN_CHANCE = 0.01;
const UPGRADER_SPIN_SECONDS = 3;
const UPGRADER_SPIN_TURNS = 5;
const UPGRADER_WHEEL_RADIUS = 84;
const UPGRADER_WHEEL_X = 240;
const UPGRADER_WHEEL_Y = 325;
const UPGRADER_SLIDER_LEFT = 64;
const UPGRADER_SLIDER_RIGHT = 416;
const LAST_CHANCE_NAME = 'Последний шанс отыграться';
const LAST_CHANCE_CHANCE = 0.5;
const LAST_CHANCE_REWARD_COUNT = 2;
const LAST_CHANCE_LOCK_MS = 60_000;
const LAST_CHANCE_LOCK_KEY = 'zombie-chipsi-bazuki.last-chance-lock';
const ARENA = { left: 16, right: 464, top: 148, bottom: 686 };
const COLORS = { cream: '#f3edda', muted: '#a4b7ad', yellow: '#ffd36a' };

type Keys = Record<'up' | 'down' | 'left' | 'right' | 'start' | 'restart' | 'pause' | 'escape' | 'interact' | 'upgrade1' | 'upgrade2' | 'upgrade3', Phaser.Input.Keyboard.Key>;
type Ace = { card: Phaser.GameObjects.Container; shield: Phaser.GameObjects.Arc; health: number };
type ZombieKind = 'normal' | 'vampire' | 'vip' | 'mega' | 'chair' | 'healer';
type Zombie = { body: Phaser.GameObjects.Container; kind: ZombieKind; radius: number;
  speed: number; health: number; maxHealth: number; draining: boolean; ace?: Ace;
  healthBar?: Phaser.GameObjects.Graphics; attackIn: number; life?: number; power?: number; healIn?: number;
  attack?: { marker: Phaser.GameObjects.Arc; remaining: number } };
type AceSwipe = { zombie: Zombie; pointerId: number; startX: number; startY: number; lastX: number; lastY: number;
  travel: number; bounds: Phaser.Geom.Rectangle };
type Rocket = { body: Phaser.GameObjects.Container; vx: number; vy: number; life: number; radius: number; damage: number; color: number };
type Bullet = { body: Phaser.GameObjects.Arc; vx: number; vy: number; life: number; damage: number };
type HelperKind = 'lenin' | 'mafanya' | 'woman';
type Helper = { body: Phaser.GameObjects.Container; kind: HelperKind; remaining: number; healIn: number };
type LevelZone = { body: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text; progress: Phaser.GameObjects.Graphics; held: number; life: number };
type Coffin = { body: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text; life: number };
type ObjectiveIndicator = { body: Phaser.GameObjects.Container; arrow: Phaser.GameObjects.Triangle; label: Phaser.GameObjects.Text };
type Drone = { body: Phaser.GameObjects.Container; marker: Phaser.GameObjects.Arc;
  targetX: number; targetY: number; radius: number; damage: number };
type WeaponChoice = 'bazooka' | 'djigan' | 'lux';
type UpgraderItem = WeaponChoice | 'lastChance';
const WEAPONS: WeaponChoice[] = ['bazooka', 'djigan', 'lux'];
type State = 'ready' | 'playing' | 'paused' | 'upgrading' | 'upgrader' | 'crystal' | 'locked' | 'ended';
type UpgraderView = {
  input: Phaser.GameObjects.Text; output: Phaser.GameObjects.Text;
  chance: Phaser.GameObjects.Text; target: Phaser.GameObjects.Text; status: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Graphics; pointer: Phaser.GameObjects.Container;
  slider: Phaser.GameObjects.Container; knob: Phaser.GameObjects.Arc;
  rollButton: Phaser.GameObjects.Rectangle; rollLabel: Phaser.GameObjects.Text;
  exitButton: Phaser.GameObjects.Rectangle;
  items: { weapon: UpgraderItem; button: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }[];
};

export class GameScene extends Phaser.Scene {
  private world!: Phaser.GameObjects.Layer;
  private ui!: Phaser.GameObjects.Layer;
  private player!: Phaser.GameObjects.Container;
  private drainLinks!: Phaser.GameObjects.Graphics;
  private statusText!: Phaser.GameObjects.Text;
  private playerSlowed = false;
  private drainIn = 0;
  private vipCount = 0;
  private nextVipAt = VIP_FIRST_SECONDS;
  private immortalWeapons = new Set<WeaponChoice>();
  private powerCrystalPickups: Phaser.GameObjects.Container[] = [];
  private selectedCrystal?: Phaser.GameObjects.Container;
  private dismissedCrystals = new Set<Phaser.GameObjects.Container>();
  private objectiveIndicators: ObjectiveIndicator[] = [];
  private crystalChoices: WeaponChoice[] = [];
  private crystalInteract!: Phaser.GameObjects.Container;
  private playerSkin?: Phaser.GameObjects.Container;
  private immortalEffects!: Phaser.GameObjects.Graphics;
  private facing = new Phaser.Math.Vector2(1, 0);
  private beamIn = ADAM_BEAM_INTERVAL;
  private healPickups: { body: Phaser.GameObjects.Container; life: number }[] = [];
  private nextHealAt = 0;
  private coffins: Coffin[] = [];
  private nextCoffinAt = COFFIN_FIRST_SECONDS;
  private helper?: Helper;
  private levelZone?: LevelZone;
  private nextLevelZoneAt = 0;
  private nextChairAt = 0;
  private bazooka!: Phaser.GameObjects.Container;
  private companion?: Phaser.GameObjects.Container;
  private companionGun?: Phaser.GameObjects.Container;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Keys;
  private hud!: Phaser.GameObjects.Text;
  private healthBar!: Phaser.GameObjects.Graphics;
  private reloadBar!: Phaser.GameObjects.Graphics;
  private levelText!: Phaser.GameObjects.Text;
  private aceAnnouncement!: Phaser.GameObjects.Container;
  private overlay!: Phaser.GameObjects.Container;
  private joystickBase!: Phaser.GameObjects.Arc;
  private joystickKnob!: Phaser.GameObjects.Arc;
  private joystickPointerId: number | null = null;
  private joystickDirection = new Phaser.Math.Vector2();
  private aceSwipe?: AceSwipe;
  private aceSwipeTrail!: Phaser.GameObjects.Graphics;
  private nextAceAt = ACE_FIRST_SPAWN_SECONDS;
  private zombies: Zombie[] = [];
  private rockets: Rocket[] = [];
  private bullets: Bullet[] = [];
  private upgradeChoices: WeaponChoice[] = [];
  private chips: Phaser.GameObjects.Container[] = [];
  private state: State = 'ready';
  private health = MAX_HEALTH;
  private score = 0;
  private bestScore = 0;
  private kills = 0;
  private elapsed = 0;
  private spawnIn = 0.6;
  private reload = 0;
  private invulnerable = 0;
  private level = 1;
  private experience = 0;
  private nextLevelXp = FIRST_LEVEL_XP;
  private bazookaLevel = 1;
  private shotCooldown = SHOT_COOLDOWN;
  private blastRadius = BLAST_RADIUS;
  private salvoRockets = 1;
  private companionLevel = 0;
  private companionReload = 0;
  private luxLevel = 0;
  private aura?: Phaser.GameObjects.Arc;
  private auraIn = 0;
  private droneCharge = false;
  private dronePickup?: Phaser.GameObjects.Container;
  private nextDronePickupAt = 0;
  private drones: Drone[] = [];
  private droneAiming = false;
  private droneAimPointerId: number | null = null;
  private droneTarget?: Phaser.Math.Vector2;
  private dronePreview!: Phaser.GameObjects.Graphics;
  private droneHint!: Phaser.GameObjects.Container;
  private upgrader?: Phaser.GameObjects.Container;
  private upgraderInteract!: Phaser.GameObjects.Container;
  private interactLabel!: Phaser.GameObjects.Text;
  private nextUpgraderAt = 0;
  private upgraderView?: UpgraderView;
  private upgraderSelection?: UpgraderItem;
  private upgraderTargetLevel = 0;
  private upgraderResult?: { weapon: UpgraderItem; level: number; won: boolean };
  private upgraderSliderPointer: number | null = null;
  private upgraderSpin?: { weapon: UpgraderItem; level: number; chance: number;
    from: number; travel: number; elapsed: number };
  private lastChanceAvailable = false;
  private lastChanceRewards: WeaponChoice[] = [];
  private lastChanceLockedUntil = 0;
  private lastLockDisplayedSecond = -1;
  private lockMessage?: Phaser.GameObjects.Text;

  constructor() { super('GameScene'); }

  create(): void {
    // Scene.restart сохраняет экземпляр сцены: сбрасываем весь игровой раунд.
    this.zombies = []; this.rockets = []; this.chips = [];
    this.bullets = []; this.upgradeChoices = [];
    this.companion = undefined; this.companionGun = undefined;
    this.companionLevel = 0; this.companionReload = 0;
    this.luxLevel = 0; this.aura = undefined; this.auraIn = 0;
    this.droneCharge = false; this.dronePickup = undefined; this.drones = [];
    this.nextDronePickupAt = Phaser.Math.Between(DRONE_FIRST_SPAWN_MIN, DRONE_FIRST_SPAWN_MAX);
    this.nextChairAt = Phaser.Math.Between(CHAIR_FIRST_SPAWN_MIN, CHAIR_FIRST_SPAWN_MAX);
    this.droneAiming = false; this.droneAimPointerId = null; this.droneTarget = undefined;
    this.playerSlowed = false; this.drainIn = 0;
    this.vipCount = 0; this.nextVipAt = VIP_FIRST_SECONDS;
    this.immortalWeapons.clear(); this.powerCrystalPickups = []; this.playerSkin = undefined;
    this.selectedCrystal = undefined; this.dismissedCrystals.clear(); this.crystalChoices = [];
    this.objectiveIndicators = [];
    this.facing.set(1, 0); this.beamIn = ADAM_BEAM_INTERVAL;
    this.healPickups = []; this.nextHealAt = Phaser.Math.Between(HEAL_PICKUP_FIRST_MIN, HEAL_PICKUP_FIRST_MAX);
    this.coffins = []; this.nextCoffinAt = COFFIN_FIRST_SECONDS; this.helper = undefined;
    this.levelZone = undefined; this.nextLevelZoneAt = Phaser.Math.Between(LEVEL_ZONE_FIRST_MIN, LEVEL_ZONE_FIRST_MAX);
    this.lastChanceAvailable = false; this.lastChanceRewards = []; this.lastLockDisplayedSecond = -1;
    this.lockMessage = undefined;
    this.lastChanceLockedUntil = Math.max(this.lastChanceLockedUntil, this.readLastChanceLock());
    this.upgrader = undefined; this.upgraderView = undefined; this.upgraderSelection = undefined;
    this.upgraderSpin = undefined; this.upgraderResult = undefined; this.upgraderSliderPointer = null;
    this.upgraderTargetLevel = 0;
    this.nextUpgraderAt = Phaser.Math.Between(UPGRADER_FIRST_SPAWN_MIN, UPGRADER_FIRST_SPAWN_MAX);
    this.joystickPointerId = null; this.joystickDirection.set(0, 0);
    this.aceSwipe = undefined; this.nextAceAt = ACE_FIRST_SPAWN_SECONDS;
    this.state = 'ready'; this.health = MAX_HEALTH;
    this.score = 0; this.kills = 0; this.elapsed = 0;
    this.spawnIn = 0.6; this.reload = 0; this.invulnerable = 0;
    this.level = 1; this.experience = 0; this.nextLevelXp = FIRST_LEVEL_XP;
    this.bazookaLevel = 1;
    this.shotCooldown = SHOT_COOLDOWN; this.blastRadius = BLAST_RADIUS; this.salvoRockets = 1;
    this.bestScore = Math.max(this.bestScore, this.readBestScore());
    this.world = this.add.layer();
    this.ui = this.add.layer();
    this.drawArena();
    this.createPlayer();
    const camera = this.cameras.main;
    camera.setViewport(ARENA.left * UI_SCALE, ARENA.top * UI_SCALE,
      (ARENA.right - ARENA.left) * UI_SCALE, (ARENA.bottom - ARENA.top) * UI_SCALE)
      .setZoom(UI_SCALE).setBounds(WORLD.left, WORLD.top, WORLD.right - WORLD.left, WORLD.bottom - WORLD.top)
      .startFollow(this.player, false, CAMERA_FOLLOW, CAMERA_FOLLOW);
    camera.centerOn(this.player.x, this.player.y);
    const uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    uiCamera.setZoom(UI_SCALE).centerOn(UI_WIDTH / 2, UI_HEIGHT / 2);
    // Интерфейс и мир рисуются своими камерами, включая объекты, добавленные позже.
    camera.ignore(this.ui);
    uiCamera.ignore(this.world);
    this.createHud();
    this.createControls();
    if (this.isLastChanceLocked()) this.showLastChanceLock();
    else this.showOverlay('ЗОМБИ, ЧИПСЫ, БАЗУКИ',
      'ИРКУТСК. Выживай и собирай чипсы!\n\nWASD / стрелки — движение\nЗажми мышь или палец и потяни — стик\nОружие стреляет автоматически.\nЖёлтые чипсы — опыт, красные — ХП.\n\nТуз: разрежь карту по диагонали.\nКристалл VIP улучшает оружие ур. 10.\nГроб и Апгрейдер: подойти и E.', 'ПОГНАЛИ  /  ENTER');
    const pauseOnBlur = (): void => { if (this.state === 'playing') this.togglePause(); };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur);
    });
  }

  update(_time: number, delta: number): void {
    if (this.isLastChanceLocked()) { this.updateLastChanceLock(); return; }
    if (this.lastChanceLockedUntil > 0) {
      this.lastChanceLockedUntil = 0; this.lastLockDisplayedSecond = 0;
      if (this.upgraderView) this.refreshUpgrader();
    }
    if (this.state === 'locked') {
      this.overlay.destroy(); this.lockMessage = undefined; this.state = 'ready';
      this.showOverlay('МОЖНО ИГРАТЬ СНОВА', 'Минутный перерыв закончился.\n\nНачни новый забег и собери оружие.', 'ПОГНАЛИ / ENTER');
    }
    if (this.upgraderSpin?.weapon === 'lastChance') {
      this.updateUpgraderSpin(Math.min(delta / 1000, 0.05)); return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.restart) && this.state !== 'ready') {
      this.scene.restart(); return;
    }
    if (this.state === 'upgrader') {
      this.updateUpgraderSpin(Math.min(delta / 1000, 0.05));
      if (Phaser.Input.Keyboard.JustDown(this.keys.escape)) this.closeUpgrader();
      return;
    }
    if (this.state === 'crystal') {
      if (Phaser.Input.Keyboard.JustDown(this.keys.escape) || Phaser.Input.Keyboard.JustDown(this.keys.start)) this.closeCrystalMenu();
      else if (Phaser.Input.Keyboard.JustDown(this.keys.upgrade1)) this.chooseImmortal(0);
      else if (Phaser.Input.Keyboard.JustDown(this.keys.upgrade2)) this.chooseImmortal(1);
      else if (Phaser.Input.Keyboard.JustDown(this.keys.upgrade3)) this.chooseImmortal(2);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.start)) {
      if (this.state === 'ready') this.startRound();
      else if (this.state === 'paused') this.togglePause();
      else if (this.state === 'ended') { this.scene.restart(); return; }
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.pause) || Phaser.Input.Keyboard.JustDown(this.keys.escape)) {
      this.togglePause();
    }
    if (this.state === 'upgrading') {
      if (Phaser.Input.Keyboard.JustDown(this.keys.upgrade1)) this.chooseUpgrade(0);
      else if (Phaser.Input.Keyboard.JustDown(this.keys.upgrade2)) this.chooseUpgrade(1);
      else if (Phaser.Input.Keyboard.JustDown(this.keys.upgrade3)) this.chooseUpgrade(2);
      return;
    }
    if (this.state !== 'playing') return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this.interactNearby();
      if (this.state !== 'playing') return;
    }
    // Большая награда может оставить опыт ещё для одного выбора после закрытия меню.
    if (this.experience >= this.nextLevelXp) {
      this.gainExperience(0);
      if (this.state !== 'playing') return;
    }

    // Ограничение шага не даёт объектам перескочить друг через друга при лаге.
    const seconds = Math.min(delta / 1000, 0.05);
    this.elapsed += seconds;
    this.reload = Math.max(0, this.reload - seconds);
    this.invulnerable = Math.max(0, this.invulnerable - seconds);
    this.drainIn = Math.max(0, this.drainIn - seconds);
    this.refreshVampireDrain();
    this.movePlayer(seconds);
    if (this.elapsed >= this.nextVipAt) this.spawnVip();
    if (this.elapsed >= this.nextChairAt) this.spawnChair();
    this.updateUpgraderObject();
    this.updateMapEvents(seconds);
    this.updateHelper(seconds);
    this.aimAndShoot();
    this.updateCompanion(seconds);
    this.spawnIn -= seconds;
    if (this.spawnIn <= 0) {
      this.spawnZombie();
      this.spawnIn = this.spawnInterval();
    }
    this.moveZombies(seconds);
    if (this.state !== 'playing') return;
    this.moveRockets(seconds);
    this.moveBullets(seconds);
    this.moveDrones(seconds);
    this.updateAura(seconds);
    this.collectChips(seconds);
    if (this.state === 'playing') {
      this.collectMapPickups();
      if (this.state === 'playing') { this.updateLevelZone(seconds); this.updateDronePickup(); }
    }
    this.player.alpha = this.invulnerable > 0 ? 0.55 + Math.sin(this.elapsed * 35) * 0.25 : 1;
    this.updateHud();
  }

  private drawArena(): void {
    this.add.text(UI_WIDTH / 2, 16, 'ЗОМБИ, ЧИПСЫ, БАЗУКИ', {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '24px', fontStyle: 'bold', color: COLORS.cream,
    }).setOrigin(0.5, 0).addToDisplayList(this.ui);
    const g = this.add.graphics().addToDisplayList(this.world);
    const width = WORLD.right - WORLD.left;
    const height = WORLD.bottom - WORLD.top;
    g.fillStyle(0x21352d).fillRect(WORLD.left, WORLD.top, width, height);
    g.lineStyle(1, 0x2b4237);
    for (let x = WORLD.left + 24; x < WORLD.right; x += 40) g.lineBetween(x, WORLD.top, x, WORLD.bottom);
    for (let y = WORLD.top + 24; y < WORLD.bottom; y += 40) g.lineBetween(WORLD.left, y, WORLD.right, y);
    g.lineStyle(4, 0x4b6652).strokeRect(WORLD.left, WORLD.top, width, height);
    // Декорации обозначают место действия, но не мешают перемещению.
    g.fillStyle(0x254a62).fillRect(180, WORLD.top, 190, height);
    for (const [x, y, label] of [[480, 680, 'ИРКУТСК · АНГАРА'], [1500, 1800, 'УЛ. КАРЛА МАРКСА'],
      [2360, 2780, '130-Й КВАРТАЛ'], [980, 3280, 'ИРКУТСК']] as const) {
      g.fillStyle(0x4a4133).fillRoundedRect(x, y, 210, 70, 8);
      this.add.text(x + 105, y + 35, label, { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '14px',
        color: '#bdb696' }).setOrigin(0.5).setDepth(0.1).addToDisplayList(this.world);
    }
    this.add.text(464, 42, 'ИРКУТСК', { resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '10px',
      color: COLORS.muted }).setOrigin(1, 0).addToDisplayList(this.ui);
    this.add.text(16, 702, 'WASD / стрелки · стик мышью или пальцем', {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '15px', color: COLORS.cream,
    }).addToDisplayList(this.ui);
    this.add.text(16, 726, 'Г: гроб · А: апгрейдер · К: кристалл · E рядом', {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: COLORS.muted,
    }).addToDisplayList(this.ui);
    const pause = this.add.rectangle(126, 769, 216, 42, 0x31473b).setInteractive({ useHandCursor: true }).addToDisplayList(this.ui);
    const restart = this.add.rectangle(354, 769, 216, 42, 0x31473b).setInteractive({ useHandCursor: true }).addToDisplayList(this.ui);
    this.add.text(126, 769, 'ПАУЗА  /  P', { resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    this.add.text(354, 769, 'ЗАНОВО  /  R', { resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    this.bindButton(pause, () => this.togglePause());
    this.bindButton(restart, () => this.scene.restart());
  }

  private createPlayer(): void {
    this.player = this.add.container((WORLD.left + WORLD.right) / 2, (WORLD.top + WORLD.bottom) / 2, [
      this.add.ellipse(0, 14, 38, 14, 0x101f18, 0.5),
      this.add.circle(0, 0, PLAYER_RADIUS, 0xf3edda).setStrokeStyle(3, 0x15271e),
      this.add.rectangle(0, 10, 25, 12, 0xda8b50),
      this.add.rectangle(-5, -3, 4, 4, 0x21352d),
      this.add.rectangle(5, -3, 4, 4, 0x21352d),
    ]).setDepth(3).addToDisplayList(this.world);
    this.bazooka = this.add.container(0, 4, [
      this.add.rectangle(19, 0, 32, 12, 0x728e66).setStrokeStyle(2, 0x15271e),
      this.add.rectangle(34, 0, 7, 16, 0xbed0a3),
    ]);
    this.player.add(this.bazooka);
    this.drainLinks = this.add.graphics().setDepth(4).addToDisplayList(this.world);
    this.dronePreview = this.add.graphics().setDepth(6).addToDisplayList(this.world);
    this.immortalEffects = this.add.graphics().setDepth(3.5).addToDisplayList(this.world);
  }

  private createHud(): void {
    this.hud = this.add.text(16, 52, '', {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '17px', color: COLORS.cream, lineSpacing: 4,
    }).addToDisplayList(this.ui);
    this.healthBar = this.add.graphics().addToDisplayList(this.ui);
    this.reloadBar = this.add.graphics().addToDisplayList(this.ui);
    this.levelText = this.add.text(16, 100, '', {
      resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '12px', color: COLORS.yellow,
    }).addToDisplayList(this.ui);
    this.statusText = this.add.text(UI_WIDTH / 2, 135, '', { resolution: UI_SCALE,
      fontFamily: 'system-ui', fontSize: '11px', fontStyle: 'bold', color: '#e4a1ff' })
      .setOrigin(0.5, 0).addToDisplayList(this.ui);
    this.add.text(16, 116, 'ЗДОРОВЬЕ', { resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '10px', color: COLORS.muted }).addToDisplayList(this.ui);
    this.add.text(240, 116, 'БАЗУКА', { resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '10px', color: COLORS.muted }).addToDisplayList(this.ui);
    this.aceAnnouncement = this.add.container(UI_WIDTH / 2, ARENA.top + 34, [
      this.add.rectangle(0, 0, 432, 50, 0x1b2e25, 0.95).setStrokeStyle(2, 0x8bbcff),
      this.add.text(0, 0, 'ТУЗ ПОРВАН!', { resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '30px',
        fontStyle: 'bold', color: '#b9d9ff' }).setOrigin(0.5),
    ]).setDepth(9).setVisible(false).addToDisplayList(this.ui);
    const interactButton = this.add.rectangle(240, 656, 288, 40, 0xffd36a)
      .setStrokeStyle(2, 0xf3edda).setInteractive({ useHandCursor: true });
    this.interactLabel = this.add.text(240, 656, 'АПГРЕЙДЕР  /  E', { resolution: UI_SCALE, fontFamily: 'system-ui',
      fontSize: '17px', fontStyle: 'bold', color: '#15271e' }).setOrigin(0.5);
    this.upgraderInteract = this.add.container(0, 0, [interactButton, this.interactLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    this.bindButton(interactButton, () => this.interactNearby());
    const crystalButton = this.add.rectangle(240, 606, 320, 40, 0x864bba)
      .setStrokeStyle(2, 0xddb9ff).setInteractive({ useHandCursor: true });
    const crystalLabel = this.add.text(240, 606, 'КРИСТАЛЛ ТАНОСА  /  E', { resolution: UI_SCALE, fontFamily: 'system-ui',
      fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
    this.crystalInteract = this.add.container(0, 0, [crystalButton, crystalLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    this.bindButton(crystalButton, () => this.openCrystalMenu());
    this.droneHint = this.add.container(240, ARENA.top + 22, [
      this.add.rectangle(0, 0, 432, 34, 0x15271e, 0.95).setStrokeStyle(1, DRONE_COLOR),
      this.add.text(0, 0, 'FPV: укажи цель · Отпусти для запуска', { resolution: UI_SCALE,
        fontFamily: 'system-ui', fontSize: '13px', color: '#b9ebff' }).setOrigin(0.5),
    ]).setDepth(8.5).setVisible(false).addToDisplayList(this.ui);
    this.updateHud();
  }

  private createControls(): void {
    if (!this.input.keyboard) throw new Error('Keyboard input is unavailable.');
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      up: 'W', down: 'S', left: 'A', right: 'D', start: 'ENTER',
      restart: 'R', pause: 'P', escape: 'ESC', interact: 'E',
      upgrade1: 'ONE', upgrade2: 'TWO', upgrade3: 'THREE',
    }) as Keys;
    this.input.keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT']);
    this.input.mouse?.disableContextMenu();
    this.joystickBase = this.add.circle(0, 0, JOYSTICK_RADIUS, 0x0e1d17, 0.35)
      .setStrokeStyle(2, 0xffd36a, 0.55).setDepth(8).setVisible(false).addToDisplayList(this.ui);
    this.joystickKnob = this.add.circle(0, 0, JOYSTICK_KNOB_RADIUS, 0xffd36a, 0.55)
      .setStrokeStyle(2, 0xf3edda, 0.7).setDepth(8).setVisible(false).addToDisplayList(this.ui);
    this.aceSwipeTrail = this.add.graphics().setDepth(8).addToDisplayList(this.ui);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    const releaseJoystick = (pointer: Phaser.Input.Pointer): void => {
      if (this.droneAiming && pointer.id === this.droneAimPointerId && !this.isPointerPressed(pointer)) {
        if (this.pointerInArena(pointer)) {
          this.updateDroneTarget(pointer); this.launchDrone();
        } else this.cancelDroneAim();
      }
      if (pointer.id === this.upgraderSliderPointer && !this.isPointerPressed(pointer)) this.upgraderSliderPointer = null;
      if (pointer.id === this.aceSwipe?.pointerId && !this.isPointerPressed(pointer)) {
        this.updateAceSwipe(pointer);
        this.cancelAceSwipe();
      }
      if (pointer.id === this.joystickPointerId && !this.isPointerPressed(pointer)) this.stopJoystick();
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, releaseJoystick);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, releaseJoystick);
    this.input.on(Phaser.Input.Events.GAME_OUT, this.stopPointerControls, this);
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.state !== 'playing' || !this.isPointerPressed(pointer)) return;
    if (this.droneAiming) {
      if (this.droneAimPointerId === null && this.pointerInArena(pointer)) {
        this.droneAimPointerId = pointer.id; this.updateDroneTarget(pointer);
      }
      return;
    }
    if (this.aceSwipe) return;
    const x = pointer.x / UI_SCALE;
    const y = pointer.y / UI_SCALE;
    if (x < ARENA.left || x > ARENA.right || y < ARENA.top || y > ARENA.bottom) return;
    const zombie = this.zombies.find(candidate => candidate.ace
      && Phaser.Geom.Rectangle.Contains(this.aceScreenBounds(candidate.ace), x, y));
    if (zombie?.ace) {
      this.aceSwipe = { zombie, pointerId: pointer.id, startX: x, startY: y,
        lastX: x, lastY: y, travel: 0, bounds: this.aceScreenBounds(zombie.ace) };
      return;
    }
    this.startJoystick(pointer);
  }

  private aceScreenBounds(ace: Ace): Phaser.Geom.Rectangle {
    // Карта живёт на большой карте; жест и его след — в неподвижном интерфейсе.
    const point = this.cameras.main.matrixCombined.transformPoint(ace.card.x, ace.card.y);
    return new Phaser.Geom.Rectangle(point.x / UI_SCALE - ACE_CARD_WIDTH / 2 - ACE_HIT_PADDING,
      point.y / UI_SCALE - ACE_CARD_HEIGHT / 2 - ACE_HIT_PADDING,
      ACE_CARD_WIDTH + ACE_HIT_PADDING * 2, ACE_CARD_HEIGHT + ACE_HIT_PADDING * 2);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.droneAiming) {
      if (pointer.id === this.droneAimPointerId && this.isPointerPressed(pointer)) this.updateDroneTarget(pointer);
      return;
    }
    if (this.state === 'upgrader') {
      if (pointer.id === this.upgraderSliderPointer && this.isPointerPressed(pointer)) this.setUpgraderSlider(pointer.x / UI_SCALE);
      return;
    }
    if (!this.aceSwipe) { this.updateJoystick(pointer); return; }
    if (pointer.id !== this.aceSwipe.pointerId) { this.updateJoystick(pointer); return; }
    if (!this.isPointerPressed(pointer)) { this.cancelAceSwipe(); return; }
    this.updateAceSwipe(pointer);
  }

  private updateAceSwipe(pointer: Phaser.Input.Pointer): void {
    const swipe = this.aceSwipe;
    if (!swipe || pointer.id !== swipe.pointerId || this.state !== 'playing') return;
    const x = pointer.x / UI_SCALE;
    const y = pointer.y / UI_SCALE;
    swipe.travel += Math.hypot(x - swipe.lastX, y - swipe.lastY);
    swipe.lastX = x; swipe.lastY = y;
    this.aceSwipeTrail.clear().lineStyle(3, 0xb9d9ff, 0.9)
      .lineBetween(swipe.startX, swipe.startY, x, y);
    const dx = Math.abs(x - swipe.startX);
    const dy = Math.abs(y - swipe.startY);
    if (Math.min(dx, dy) < ACE_SWIPE_MIN_AXIS || Math.max(dx, dy) / Math.min(dx, dy) > ACE_SWIPE_MAX_AXIS_RATIO) return;
    // Ломаная из горизонтального и вертикального движений не считается диагональным разрезом.
    if (Math.hypot(dx, dy) / swipe.travel < ACE_SWIPE_MIN_STRAIGHTNESS) return;
    const cut = new Phaser.Geom.Line(swipe.startX, swipe.startY, x, y);
    if (!Phaser.Geom.Intersects.LineToRectangle(cut, swipe.bounds)) return;
    this.tearAce(swipe.zombie);
    this.cancelAceSwipe();
  }

  private cancelAceSwipe(): void {
    this.aceSwipe = undefined;
    this.aceSwipeTrail.clear();
  }

  private stopPointerControls(): void {
    this.cancelDroneAim();
    this.upgraderSliderPointer = null;
    this.stopJoystick();
    this.cancelAceSwipe();
  }

  private startJoystick(pointer: Phaser.Input.Pointer): void {
    const x = pointer.x / UI_SCALE;
    const y = pointer.y / UI_SCALE;
    if (this.state !== 'playing' || this.joystickPointerId !== null || !this.isPointerPressed(pointer)
      || x < ARENA.left || x > ARENA.right || y < ARENA.top || y > ARENA.bottom) return;
    // Центр остаётся в точке нажатия, независимо от положения игрока.
    this.joystickPointerId = pointer.id;
    this.joystickBase.setPosition(x, y).setVisible(true);
    this.joystickKnob.setPosition(x, y).setVisible(true);
    this.joystickDirection.set(0, 0);
  }

  private updateJoystick(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.joystickPointerId) return;
    if (!this.isPointerPressed(pointer)) { this.stopJoystick(); return; }
    const dx = pointer.x / UI_SCALE - this.joystickBase.x;
    const dy = pointer.y / UI_SCALE - this.joystickBase.y;
    const distance = Math.hypot(dx, dy);
    const length = distance || 1;
    const knobOffset = Math.min(distance, JOYSTICK_RADIUS);
    this.joystickKnob.setPosition(this.joystickBase.x + dx / length * knobOffset,
      this.joystickBase.y + dy / length * knobOffset);
    const strength = Phaser.Math.Clamp((distance - JOYSTICK_DEAD_ZONE) / (JOYSTICK_RADIUS - JOYSTICK_DEAD_ZONE), 0, 1);
    this.joystickDirection.set(dx / length * strength, dy / length * strength);
  }

  private stopJoystick(): void {
    this.joystickPointerId = null;
    this.joystickDirection.set(0, 0);
    this.joystickBase.setVisible(false);
    this.joystickKnob.setVisible(false);
  }

  private isPointerPressed(pointer: Phaser.Input.Pointer): boolean {
    return pointer.wasTouch ? pointer.isDown : pointer.leftButtonDown();
  }

  private bindButton(button: Phaser.GameObjects.Rectangle, action: () => void): void {
    let pressedPointerId: number | null = null;
    button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isPointerPressed(pointer)) pressedPointerId = pointer.id;
    });
    button.on('pointerout', () => { pressedPointerId = null; });
    button.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const clicked = pressedPointerId === pointer.id;
      pressedPointerId = null;
      if (clicked) action();
    });
  }

  private startRound(): void {
    if (this.isLastChanceLocked()) return;
    this.overlay.destroy();
    this.state = 'playing';
    this.input.keyboard?.resetKeys();
  }

  private movePlayer(seconds: number): void {
    let dx = Number(this.keys.right.isDown || this.cursors.right.isDown) - Number(this.keys.left.isDown || this.cursors.left.isDown);
    let dy = Number(this.keys.down.isDown || this.cursors.down.isDown) - Number(this.keys.up.isDown || this.cursors.up.isDown);
    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      dx /= length; dy /= length;
    } else {
      this.updateJoystick(this.input.activePointer);
      dx = this.joystickDirection.x;
      dy = this.joystickDirection.y;
    }
    if (dx !== 0 || dy !== 0) this.facing.set(dx, dy).normalize();
    const step = PLAYER_SPEED * (this.playerSlowed ? VAMPIRE_SLOW_FACTOR : 1)
      * (this.helper?.kind === 'woman' ? HELPER_SPEED_FACTOR : 1) * seconds;
    this.player.x = Phaser.Math.Clamp(this.player.x + dx * step,
      WORLD.left + PLAYER_RADIUS, WORLD.right - PLAYER_RADIUS);
    this.player.y = Phaser.Math.Clamp(this.player.y + dy * step,
      WORLD.top + PLAYER_RADIUS, WORLD.bottom - PLAYER_RADIUS);
  }

  private aimAndShoot(): void {
    if (this.bazookaLevel === 0) return;
    const nearest = this.nearestZombie(this.player);
    if (!nearest) return;
    const angle = Math.atan2(nearest.body.y - this.player.y, nearest.body.x - this.player.x);
    this.bazooka.rotation = angle;
    if (this.reload > 0) return;
    for (let i = 0; i < this.salvoRockets; i += 1) {
      this.fireRocket(angle + (i - (this.salvoRockets - 1) / 2) * SALVO_SPREAD);
    }
    this.reload = this.shotCooldown;
  }

  private nearestZombie(origin: Phaser.GameObjects.Container): Zombie | undefined {
    return this.zombies.reduce<Zombie | undefined>((best, zombie) =>
      !best || this.distance(zombie.body, origin) < this.distance(best.body, origin) ? zombie : best, undefined);
  }

  private createCompanion(): void {
    const x = Phaser.Math.Clamp(this.player.x - COMPANION_FOLLOW_DISTANCE, WORLD.left + PLAYER_RADIUS, WORLD.right - PLAYER_RADIUS);
    const timati = this.immortalWeapons.has('djigan');
    this.companion = this.add.container(x, this.player.y, [
      this.add.ellipse(0, 18, 42, 14, 0x101f18, 0.5),
      this.add.rectangle(0, 12, 30, 23, timati ? 0x242832 : 0xe7e3d7).setStrokeStyle(2, 0x15271e),
      this.add.ellipse(-18, 10, 11, 22, 0xd5a47c),
      this.add.ellipse(18, 10, 11, 22, 0xd5a47c),
      this.add.circle(0, -6, 18, 0xd5a47c).setStrokeStyle(2, 0x664631),
      this.add.ellipse(-5, -17, 13, 4, 0xebc5a0),
      this.add.ellipse(0, 5, 29, 22, 0x3b2920),
      this.add.rectangle(-7, -7, 9, 5, timati ? 0x243a37 : 0xb93838),
      this.add.rectangle(7, -7, 9, 5, timati ? 0x243a37 : 0xb93838),
      this.add.rectangle(-7, -11, 11, 3, 0x3b2920).setRotation(-0.12),
      this.add.rectangle(7, -11, 11, 3, 0x3b2920).setRotation(0.12),
      this.add.rectangle(0, 1, 8, 3, 0xd5a47c),
      this.add.text(0, -39, timati ? '★ ТИМАТИ' : 'ДЖИГАН', {
        resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '11px', color: COLORS.yellow,
        stroke: '#15271e', strokeThickness: 3,
      }).setOrigin(0.5),
    ]).setDepth(3).addToDisplayList(this.world);
    if (timati) {
      for (const [hx, hy] of [[-14, -19], [-7, -23], [0, -24], [7, -23], [14, -19]]) {
        this.companion.add(this.add.circle(hx, hy, 6, 0x3b2920).setStrokeStyle(1, 0x684831));
      }
      this.companion.add(this.add.arc(0, 10, 12, 10, 170, false, 0xffd36a, 0).setStrokeStyle(2, 0xffd36a));
    }
    this.companionGun = this.add.container(0, 12, [
      this.add.rectangle(19, 0, 23, 8, 0x343a39).setStrokeStyle(2, 0x101f18),
      this.add.rectangle(13, 5, 7, 11, 0x343a39),
    ]);
    this.companion.add(this.companionGun);
    if (timati) {
      this.companionGun.removeAll(true);
      this.companionGun.add([
        this.add.rectangle(22, 0, 34, 6, 0x343a39), this.add.rectangle(43, -2, 12, 3, 0x101f18),
        this.add.rectangle(7, 0, 15, 8, 0xb77638), this.add.rectangle(25, 7, 8, 14, 0x343a39).setRotation(-0.2),
      ]);
    }
  }

  private updateCompanion(seconds: number): void {
    if (!this.companion || !this.companionGun) return;
    const dx = this.player.x - this.companion.x;
    const dy = this.player.y - this.companion.y;
    const distance = Math.hypot(dx, dy);
    const gap = Math.max(0, distance - COMPANION_FOLLOW_DISTANCE);
    const step = Math.min(COMPANION_SPEED * seconds, gap * (1 - Math.exp(-COMPANION_FOLLOW_RESPONSE * seconds)));
    if (gap > 0) {
      this.companion.x += dx / distance * step;
      this.companion.y += dy / distance * step;
    }
    this.companionReload = Math.max(0, this.companionReload - seconds);
    const nearest = this.nearestZombie(this.companion);
    if (!nearest) return;
    const angle = Math.atan2(nearest.body.y - this.companion.y, nearest.body.x - this.companion.x);
    this.companionGun.rotation = angle;
    if (this.companionReload > 0) return;
    const body = this.add.circle(this.companion.x, this.companion.y, BULLET_RADIUS, 0xffe6a5).setDepth(4).addToDisplayList(this.world);
    this.bullets.push({ body, vx: Math.cos(angle) * BULLET_SPEED, vy: Math.sin(angle) * BULLET_SPEED, life: BULLET_LIFETIME,
      damage: this.immortalWeapons.has('djigan') ? TIMATI_DAMAGE : BULLET_DAMAGE });
    this.companionReload = this.companionCooldown(this.companionLevel)
      * (this.immortalWeapons.has('djigan') ? TIMATI_COOLDOWN_FACTOR : 1);
  }

  private moveBullets(seconds: number): void {
    for (let i = this.bullets.length - 1; i >= 0; i -= 1) {
      const bullet = this.bullets[i];
      // Проверяем всю траекторию кадра, чтобы пуля не пролетала сквозь близкого врага.
      const startX = bullet.body.x;
      const startY = bullet.body.y;
      const dx = bullet.vx * seconds;
      const dy = bullet.vy * seconds;
      bullet.body.x += dx; bullet.body.y += dy; bullet.life -= seconds;
      const lengthSquared = dx * dx + dy * dy;
      const hit = this.zombies.findIndex(zombie => {
        const t = lengthSquared === 0 ? 0 : Phaser.Math.Clamp(
          ((zombie.body.x - startX) * dx + (zombie.body.y - startY) * dy) / lengthSquared, 0, 1);
        return Phaser.Math.Distance.Between(startX + t * dx, startY + t * dy, zombie.body.x, zombie.body.y)
          <= zombie.radius + BULLET_RADIUS;
      });
      const outside = bullet.body.x < WORLD.left || bullet.body.x > WORLD.right
        || bullet.body.y < WORLD.top || bullet.body.y > WORLD.bottom;
      if (hit < 0 && !outside && bullet.life > 0) continue;
      if (hit >= 0) this.damageZombie(hit, bullet.damage);
      bullet.body.destroy(); this.bullets.splice(i, 1);
    }
  }

  private fireRocket(angle: number): void {
    const potato = this.immortalWeapons.has('bazooka');
    const body = this.add.container(this.player.x + Math.cos(angle) * 35, this.player.y + Math.sin(angle) * 35, potato ? [
      this.add.ellipse(0, 0, 23, 15, 0xcda46b).setStrokeStyle(2, 0x795637),
      this.add.circle(-5, -3, 1.5, 0x795637), this.add.circle(4, 3, 1.5, 0x795637),
      this.add.circle(7, -2, 1, 0x795637),
    ] : [
      this.add.triangle(-11, 0, 0, -4, 0, 4, -15, 0, 0xffa65c),
      this.add.rectangle(0, 0, 17, 7, 0xf3edda),
      this.add.triangle(10, 0, 0, -5, 0, 5, 9, 0, 0xffd36a),
    ]).setRotation(angle).setDepth(4).addToDisplayList(this.world);
    this.rockets.push({ body, vx: Math.cos(angle) * ROCKET_SPEED, vy: Math.sin(angle) * ROCKET_SPEED, life: ROCKET_LIFETIME,
      radius: this.blastRadius * (potato ? POTATO_RADIUS_FACTOR : 1), damage: potato ? POTATO_DAMAGE : ROCKET_DAMAGE,
      color: potato ? 0xe8bd78 : 0xffd36a });
  }

  private spawnZombie(): void {
    if (this.zombies.length >= this.enemyLimit()) return;
    const view = this.cameras.main.worldView;
    const xAlong = Phaser.Math.Between(Math.ceil(view.left), Math.floor(view.right));
    const yAlong = Phaser.Math.Between(Math.ceil(view.top), Math.floor(view.bottom));
    const positions = [
      { x: view.left - ZOMBIE_RADIUS, y: yAlong }, { x: view.right + ZOMBIE_RADIUS, y: yAlong },
      { x: xAlong, y: view.top - ZOMBIE_RADIUS }, { x: xAlong, y: view.bottom + ZOMBIE_RADIUS },
    ].map(point => ({
      x: Phaser.Math.Clamp(point.x, WORLD.left + ZOMBIE_RADIUS, WORLD.right - ZOMBIE_RADIUS),
      y: Phaser.Math.Clamp(point.y, WORLD.top + ZOMBIE_RADIUS, WORLD.bottom - ZOMBIE_RADIUS),
    })).filter(point => !view.contains(point.x, point.y)
      && Phaser.Math.Distance.Between(point.x, point.y, this.player.x, this.player.y) >= MIN_SPAWN_DISTANCE);
    if (positions.length === 0) return;
    const { x, y } = Phaser.Utils.Array.GetRandom(positions);
    // Появление за текущим обзором работает и в центре карты, и у её границ.
    const roll = Math.random();
    const vampireChance = this.vampireSpawnChance();
    const megaChance = this.elapsed >= MEGA_FIRST_SPAWN_SECONDS ? MEGA_SPAWN_CHANCE : 0;
    const healer = this.elapsed >= STALIN_FIRST_SECONDS
      && this.zombies.filter(zombie => zombie.kind === 'healer').length < MAX_HEALERS
      && roll >= vampireChance + megaChance
      && roll < vampireChance + megaChance + STALIN_CHANCE;
    const vampire = this.elapsed >= VAMPIRE_FIRST_SPAWN_SECONDS
      && this.zombies.filter(zombie => zombie.kind === 'vampire').length < MAX_VAMPIRES
      && roll < vampireChance;
    const mega = this.elapsed >= MEGA_FIRST_SPAWN_SECONDS
      && this.zombies.filter(zombie => zombie.kind === 'mega').length < MAX_MEGA_ZOMBIES
      && roll >= vampireChance && roll < vampireChance + megaChance;
    this.zombies.push(this.createZombie(x, y, healer ? 'healer' : vampire ? 'vampire' : mega ? 'mega' : 'normal'));
    this.trySpawnAce();
  }

  private createZombie(x: number, y: number, kind: ZombieKind): Zombie {
    const vampire = kind === 'vampire';
    const vip = kind === 'vip';
    const mega = kind === 'mega';
    const chair = kind === 'chair';
    const healer = kind === 'healer';
    const power = vip ? VIP_POWER_FACTOR ** Math.max(0, this.vipCount - 1) : 1;
    const body = this.add.container(x, y, healer ? [
      this.add.circle(0, 0, STALIN_HEAL_RADIUS, 0x72edaf, 0.05).setStrokeStyle(1, 0x72edaf, 0.3),
      this.add.rectangle(0, 12, 29, 25, 0x346a92), this.add.circle(0, -7, 17, 0xd7b18e),
      this.add.ellipse(0, -20, 32, 10, 0x655043),
      this.add.rectangle(-6, -8, 5, 3, 0x253c43), this.add.rectangle(6, -8, 5, 3, 0x253c43),
      this.add.text(0, -37, 'СТАЛИН · ХИЛ', { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '11px',
        fontStyle: 'bold', color: '#72edaf', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
    ] : chair ? [
      this.add.ellipse(0, 27, 62, 18, 0x101f18, 0.5),
      this.add.rectangle(-19, 24, 8, 30, 0x805332), this.add.rectangle(19, 24, 8, 30, 0x805332),
      this.add.rectangle(0, -12, 44, 34, 0xb88752).setStrokeStyle(3, 0x5d3e29),
      this.add.rectangle(-11, -12, 5, 22, 0x805332), this.add.rectangle(11, -12, 5, 22, 0x805332),
      this.add.rectangle(0, 9, 54, 12, 0xd3a66e).setStrokeStyle(3, 0x5d3e29),
      this.add.text(0, -39, CHAIR_NAME, { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '13px',
        fontStyle: 'bold', color: '#e7c797', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
    ] : mega ? [
      this.add.ellipse(0, 54, 116, 32, 0x101f18, 0.6),
      this.add.rectangle(0, 27, 82, 66, 0x4a5740).setStrokeStyle(4, 0x203020),
      this.add.ellipse(-50, 22, 30, 64, 0x90a765), this.add.ellipse(50, 22, 30, 64, 0x90a765),
      this.add.circle(0, -21, 38, 0x90a765).setStrokeStyle(4, 0x203020),
      this.add.rectangle(-13, -24, 11, 9, 0xf0ac4c), this.add.rectangle(13, -24, 11, 9, 0xf0ac4c),
      this.add.rectangle(0, -4, 26, 7, 0x203020),
      this.add.text(0, -103, MEGA_NAME, { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '16px',
        fontStyle: 'bold', color: '#ffce77', stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5, 1),
    ] : vip ? [
      this.add.ellipse(0, 27, 66, 20, 0x101f18, 0.6),
      this.add.rectangle(0, 15, 46, 37, 0x39332f).setStrokeStyle(3, 0x160f0e),
      this.add.circle(0, -8, 22, 0xbeb5a1).setStrokeStyle(3, 0x302321),
      this.add.rectangle(-9, -10, 14, 8, 0x6b2525), this.add.rectangle(9, -10, 14, 8, 0x6b2525),
      this.add.rectangle(0, -10, 6, 3, 0x160f0e),
      this.add.triangle(0, 17, -6, -12, 6, -12, 0, 13, 0xc54436),
      this.add.text(0, -62, `VIP ${this.vipCount} · ${VIP_NAME.toUpperCase()} ×${power}`, { resolution: UI_SCALE,
        fontFamily: 'system-ui', fontSize: '14px', fontStyle: 'bold', color: '#ff9b86',
        stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5, 1),
    ] : vampire ? [
      this.add.ellipse(0, 15, 42, 14, 0x101f18, 0.5),
      this.add.triangle(0, 7, -22, 17, 0, -16, 22, 17, 0x663177),
      this.add.circle(0, -4, 14, 0xc49dcc).setStrokeStyle(2, 0x38203c),
      this.add.rectangle(-5, -6, 5, 4, 0xff566e), this.add.rectangle(5, -6, 5, 4, 0xff566e),
      this.add.triangle(-4, 3, -2, -3, 2, -3, 0, 4, 0xffffff),
      this.add.triangle(4, 3, -2, -3, 2, -3, 0, 4, 0xffffff),
      this.add.text(0, -35, 'ВАМПИР\nСОСАЛЬЩИК 3', { resolution: UI_SCALE, fontFamily: 'system-ui',
        fontSize: '9px', fontStyle: 'bold', color: '#e4a1ff', align: 'center',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1),
    ] : [
      this.add.ellipse(0, 13, 34, 12, 0x101f18, 0.4),
      this.add.rectangle(0, 8, 25, 19, 0x647968),
      this.add.circle(0, -4, ZOMBIE_RADIUS - 3, 0x95b879).setStrokeStyle(2, 0x15271e),
      this.add.rectangle(-5, -5, 4, 4, 0x17261d),
      this.add.rectangle(5, -5, 4, 4, 0x17261d),
      this.add.rectangle(2, 3, 8, 3, 0x17261d),
    ]).setName(healer ? 'Сталин' : chair ? CHAIR_NAME : mega ? MEGA_NAME : vip ? VIP_NAME : vampire ? VAMPIRE_NAME : 'Зомби').setDepth(2).addToDisplayList(this.world);
    const health = healer ? STALIN_HEALTH : chair ? CHAIR_HEALTH : mega ? MEGA_HEALTH : vip ? VIP_HEALTH * power : vampire ? VAMPIRE_HEALTH : ZOMBIE_HEALTH;
    const zombie: Zombie = { body, kind, radius: chair ? CHAIR_RADIUS : mega ? MEGA_RADIUS : vip ? VIP_RADIUS : ZOMBIE_RADIUS,
      health, maxHealth: health, draining: false, attackIn: 0, power, healIn: STALIN_HEAL_INTERVAL,
      life: chair ? CHAIR_LIFETIME : undefined,
      speed: healer ? STALIN_SPEED : chair ? 0 : mega ? MEGA_SPEED : vip ? VIP_SPEED : vampire ? VAMPIRE_SPEED + this.difficulty() * VAMPIRE_SPEED_GAIN
        : ZOMBIE_SPEED + this.difficulty() * ZOMBIE_SPEED_GAIN };
    if (vip || mega) {
      zombie.healthBar = this.add.graphics(); body.add(zombie.healthBar);
      this.updateEnemyHealthBar(zombie);
    }
    return zombie;
  }

  private spawnChair(): void {
    this.nextChairAt = this.elapsed + Phaser.Math.Between(CHAIR_SPAWN_MIN, CHAIR_SPAWN_MAX);
    if (this.zombies.length >= this.enemyLimit() || this.zombies.filter(zombie => zombie.kind === 'chair').length >= MAX_CHAIRS) return;
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * MIN_SPAWN_DISTANCE,
      WORLD.left + CHAIR_RADIUS, WORLD.right - CHAIR_RADIUS);
    const y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * MIN_SPAWN_DISTANCE,
      WORLD.top + CHAIR_RADIUS, WORLD.bottom - CHAIR_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= PLAYER_RADIUS + CHAIR_RADIUS) return;
    this.zombies.push(this.createZombie(x, y, 'chair'));
  }

  private spawnVip(): void {
    this.vipCount += 1;
    this.nextVipAt += VIP_SPAWN_SECONDS;
    if (this.zombies.length >= this.enemyLimit()) {
      // Сохраняем живых VIP: их награду нельзя потерять из-за следующего появления.
      const ordinary = this.zombies.findIndex(zombie => zombie.kind !== 'vip');
      if (ordinary >= 0) this.removeZombie(ordinary);
      else { this.vipCount -= 1; return; }
    }
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * VIP_SPAWN_DISTANCE, WORLD.left + VIP_RADIUS, WORLD.right - VIP_RADIUS);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * VIP_SPAWN_DISTANCE, WORLD.top + VIP_RADIUS, WORLD.bottom - VIP_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < MIN_SPAWN_DISTANCE) {
      x = this.player.x + (this.player.x < WORLD.right / 2 ? VIP_SPAWN_DISTANCE : -VIP_SPAWN_DISTANCE);
      y = Phaser.Math.Clamp(this.player.y, WORLD.top + VIP_RADIUS, WORLD.bottom - VIP_RADIUS);
    }
    this.zombies.push(this.createZombie(x, y, 'vip'));
    this.floatText(this.player.x, this.player.y - 60, `VIP: ${VIP_NAME}!`, '#ff9b86');
  }

  private updateEnemyHealthBar(zombie: Zombie): void {
    const width = zombie.kind === 'mega' ? 100 : 84;
    const y = zombie.kind === 'mega' ? -86 : -48;
    zombie.healthBar?.clear().fillStyle(0x3b2323).fillRoundedRect(-width / 2, y, width, 8, 2)
      .fillStyle(0xff715c).fillRoundedRect(-width / 2, y, width * Math.max(0, zombie.health / zombie.maxHealth), 8, 2);
  }

  private trySpawnAce(): void {
    if (this.elapsed < this.nextAceAt || this.zombies.filter(zombie => zombie.ace).length >= MAX_ACTIVE_ACES
      || Math.random() >= ACE_SPAWN_CHANCE) return;
    // Карта появляется над уже вошедшим на арену зомби, чтобы её сразу можно было увидеть и порвать.
    const view = this.cameras.main.worldView;
    const candidates = this.zombies.filter(zombie => !zombie.ace && (zombie.kind === 'normal' || zombie.kind === 'vampire')
      && zombie.body.x >= view.left + ZOMBIE_RADIUS && zombie.body.x <= view.right - ZOMBIE_RADIUS
      && zombie.body.y >= view.top + ACE_CARD_OFFSET + ACE_CARD_HEIGHT / 2
      && zombie.body.y <= view.bottom - ZOMBIE_RADIUS);
    if (candidates.length === 0) return;
    this.addAce(Phaser.Utils.Array.GetRandom(candidates));
    this.nextAceAt = this.elapsed + ACE_SPAWN_COOLDOWN;
  }

  private addAce(zombie: Zombie): void {
    if (zombie.ace || (zombie.kind !== 'normal' && zombie.kind !== 'vampire')) return;
    const card = this.add.container(0, 0, [
      this.add.rectangle(0, 0, ACE_CARD_WIDTH + ACE_HIT_PADDING * 2, ACE_CARD_HEIGHT + ACE_HIT_PADDING * 2,
        0x8bbcff, 0.07).setStrokeStyle(1, 0x8bbcff, 0.25),
      this.add.rectangle(0, 0, ACE_CARD_WIDTH, ACE_CARD_HEIGHT, 0xf3edda).setStrokeStyle(2, 0x8bbcff),
      this.add.text(-15, -22, 'A', { resolution: UI_SCALE, fontFamily: 'serif', fontSize: '14px', fontStyle: 'bold', color: '#23354a' }),
      this.add.text(0, 2, '♠', { resolution: UI_SCALE, fontFamily: 'serif', fontSize: '27px', color: '#23354a' }).setOrigin(0.5),
      this.add.text(15, 22, 'A', { resolution: UI_SCALE, fontFamily: 'serif', fontSize: '14px', fontStyle: 'bold', color: '#23354a' }).setOrigin(1, 1),
      this.add.text(0, -36, '↗ / ↘', { resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '12px', color: '#b9d9ff',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(6).addToDisplayList(this.world);
    const shield = this.add.circle(zombie.body.x, zombie.body.y, zombie.radius + 10, 0x8bbcff, 0.12)
      .setStrokeStyle(3, 0x8bbcff, 0.8).setDepth(2).addToDisplayList(this.world);
    zombie.ace = { card, shield, health: ACE_SHIELD_HEALTH };
    this.updateAcePosition(zombie);
    this.floatText(card.x, card.y - 45, 'ТУЗ! Порви по диагонали', '#b9d9ff');
  }

  private updateAcePosition(zombie: Zombie): void {
    if (!zombie.ace) return;
    zombie.ace.shield.setPosition(zombie.body.x, zombie.body.y);
    zombie.ace.card.setPosition(
      Phaser.Math.Clamp(zombie.body.x, WORLD.left + ACE_CARD_WIDTH / 2, WORLD.right - ACE_CARD_WIDTH / 2),
      Math.max(WORLD.top + ACE_CARD_HEIGHT / 2, zombie.body.y - ACE_CARD_OFFSET));
  }

  private tearAce(zombie: Zombie): void {
    if (!zombie.ace) return;
    const { card } = zombie.ace;
    const halfWidth = ACE_CARD_WIDTH / 2;
    const halfHeight = ACE_CARD_HEIGHT / 2;
    // Две бумажные половинки разлетаются вдоль диагонального разрыва.
    for (const side of [-1, 1]) {
      const points = side === -1
        ? [{ x: -halfWidth, y: -halfHeight }, { x: halfWidth, y: -halfHeight }, { x: halfWidth, y: halfHeight }]
        : [{ x: -halfWidth, y: -halfHeight }, { x: -halfWidth, y: halfHeight }, { x: halfWidth, y: halfHeight }];
      const fragment = this.add.graphics().setPosition(card.x, card.y).setDepth(7).addToDisplayList(this.world);
      const vertices = points.map(point => new Phaser.Math.Vector2(point.x, point.y));
      fragment.fillStyle(0xf3edda).fillPoints(vertices, true);
      fragment.lineStyle(2, 0x8bbcff).strokePoints(vertices, true);
      this.tweens.add({ targets: fragment, x: card.x + side * 24, y: card.y - side * 20,
        rotation: side * 0.3, alpha: 0, duration: 320, onComplete: () => fragment.destroy() });
    }
    this.floatText(card.x, card.y - 32, 'Туз порван!', '#b9d9ff');
    this.showAceAnnouncement();
    this.removeAce(zombie);
  }

  private removeAce(zombie: Zombie): void {
    if (!zombie.ace) return;
    if (this.aceSwipe?.zombie === zombie) this.cancelAceSwipe();
    this.tweens.killTweensOf(zombie.ace.shield);
    zombie.ace.card.destroy(); zombie.ace.shield.destroy(); zombie.ace = undefined;
  }

  private showAceAnnouncement(): void {
    this.tweens.killTweensOf(this.aceAnnouncement);
    this.aceAnnouncement.setVisible(true).setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.aceAnnouncement, alpha: 0, delay: ACE_ANNOUNCEMENT_DURATION,
      duration: 250, onComplete: () => this.aceAnnouncement.setVisible(false) });
  }

  private moveZombies(seconds: number): void {
    for (let i = this.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.zombies[i];
      if (zombie.life !== undefined) {
        zombie.life -= seconds;
        if (zombie.life <= 0) { this.removeZombie(i); continue; }
      }
      // Убежавшие далеко враги освобождают лимит; награда за них не выдаётся.
      if (zombie.kind !== 'vip' && zombie.kind !== 'chair' && this.distance(zombie.body, this.player) > ZOMBIE_DESPAWN_DISTANCE) {
        this.removeZombie(i);
        continue;
      }
      zombie.attackIn = Math.max(0, zombie.attackIn - seconds);
      if (zombie.kind === 'healer') { this.updateHealer(zombie, seconds); continue; }
      if (zombie.attack) {
        this.updateEnemyAttack(zombie, seconds);
        if (this.state !== 'playing') return;
        continue;
      }
      const angle = Math.atan2(this.player.y - zombie.body.y, this.player.x - zombie.body.x);
      const speed = zombie.speed * (zombie.draining ? VAMPIRE_FEED_SPEED_FACTOR : 1);
      zombie.body.x += Math.cos(angle) * speed * seconds;
      zombie.body.y += Math.sin(angle) * speed * seconds;
      this.updateAcePosition(zombie);
      if (this.distance(zombie.body, this.player) > PLAYER_RADIUS + zombie.radius) continue;
      if (zombie.kind === 'vampire') zombie.draining = true;
      else if (zombie.kind === 'vip' || zombie.kind === 'mega') {
        if (zombie.attackIn <= 0) {
          const stats = this.enemyAttackStats(zombie.kind);
          zombie.attack = { remaining: stats.windup,
            marker: this.add.circle(zombie.body.x, zombie.body.y, stats.radius, 0xff4d3d, 0.14)
              .setStrokeStyle(3, 0xff715c, 0.85).setDepth(1.5).addToDisplayList(this.world) };
        }
      }
      else this.hurtPlayer(1, zombie.kind === 'chair' ? 'Стул: −1 здоровье' : '−1 здоровье');
      if (this.state !== 'playing') return;
    }
    this.refreshVampireDrain();
    if (this.playerSlowed && this.drainIn <= 0 && this.hurtPlayer(VAMPIRE_DRAIN_DAMAGE, 'Вампир высасывает ХП!')) {
      this.drainIn = VAMPIRE_DRAIN_INTERVAL;
    }
  }

  private enemyAttackStats(kind: ZombieKind): { radius: number; windup: number; cooldown: number; damage: number } {
    return kind === 'mega'
      ? { radius: MEGA_ATTACK_RADIUS, windup: MEGA_ATTACK_WINDUP, cooldown: MEGA_ATTACK_COOLDOWN, damage: MEGA_ATTACK_DAMAGE }
      : { radius: VIP_ATTACK_RADIUS, windup: VIP_ATTACK_WINDUP, cooldown: VIP_ATTACK_COOLDOWN, damage: VIP_ATTACK_DAMAGE };
  }

  private updateEnemyAttack(zombie: Zombie, seconds: number): void {
    const attack = zombie.attack;
    if (!attack) return;
    const stats = this.enemyAttackStats(zombie.kind);
    attack.remaining -= seconds;
    attack.marker.setAlpha(0.5 + 0.5 * (1 - Math.max(0, attack.remaining) / stats.windup));
    if (attack.remaining > 0) return;
    const { x, y } = attack.marker;
    attack.marker.destroy(); zombie.attack = undefined; zombie.attackIn = stats.cooldown;
    const flash = this.add.circle(x, y, stats.radius, 0xff4d3d, 0.3)
      .setStrokeStyle(3, 0xff9b86).setDepth(4).addToDisplayList(this.world);
    this.tweens.add({ targets: flash, alpha: 0, duration: 250, onComplete: () => flash.destroy() });
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= stats.radius + PLAYER_RADIUS) {
      const damage = stats.damage * (zombie.power ?? 1);
      this.hurtPlayer(damage, `${zombie.kind === 'mega' ? MEGA_NAME : 'VIP'}: удар −${damage} ХП`);
    }
  }

  private refreshVampireDrain(): void {
    this.drainLinks.clear().lineStyle(3, 0xc97bf5, 0.65);
    this.playerSlowed = false;
    for (const zombie of this.zombies) {
      if (!zombie.draining) continue;
      if (this.distance(zombie.body, this.player) > PLAYER_RADIUS + zombie.radius + VAMPIRE_TETHER_DISTANCE) {
        zombie.draining = false; continue;
      }
      this.playerSlowed = true;
      this.drainLinks.lineBetween(zombie.body.x, zombie.body.y, this.player.x, this.player.y);
    }
  }

  private hurtPlayer(damage: number, label: string): boolean {
    if (this.invulnerable > 0 || this.state !== 'playing') return false;
    this.health = Math.max(0, this.health - damage);
    this.invulnerable = HURT_COOLDOWN;
    this.cameras.main.shake(100, 0.004);
    this.floatText(this.player.x, this.player.y - 35, label, '#ff987d');
    if (this.health <= 0) this.endRound();
    return true;
  }

  private moveRockets(seconds: number): void {
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const rocket = this.rockets[i];
      rocket.body.x += rocket.vx * seconds;
      rocket.body.y += rocket.vy * seconds;
      rocket.life -= seconds;
      const hit = this.zombies.some(zombie => this.distance(zombie.body, rocket.body) < zombie.radius + 9);
      const outside = rocket.body.x < WORLD.left || rocket.body.x > WORLD.right || rocket.body.y < WORLD.top || rocket.body.y > WORLD.bottom;
      if (!hit && !outside && rocket.life > 0) continue;
      this.explode(rocket.body.x, rocket.body.y, rocket.radius, rocket.damage, rocket.color);
      rocket.body.destroy();
      this.rockets.splice(i, 1);
    }
  }

  private explode(x: number, y: number, radius = this.blastRadius, damage = ROCKET_DAMAGE, color = 0xffd36a): void {
    const flash = this.add.circle(x, y, radius, color, 0.2).setStrokeStyle(3, color).setDepth(4).addToDisplayList(this.world);
    this.tweens.add({ targets: flash, alpha: 0, scale: 1.18, duration: 230, onComplete: () => flash.destroy() });
    for (let i = this.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.zombies[i];
      if (Phaser.Math.Distance.Between(x, y, zombie.body.x, zombie.body.y) > radius + zombie.radius) continue;
      this.damageZombie(i, damage);
    }
  }

  private damageZombie(index: number, damage: number): void {
    damage *= this.helper?.kind === 'lenin' ? HELPER_ATTACK_FACTOR : 1;
    const zombie = this.zombies[index];
    if (!zombie) return;
    if (zombie.ace) {
      const absorbed = Math.min(damage, zombie.ace.health);
      zombie.ace.health -= absorbed; damage -= absorbed;
      const shield = zombie.ace.shield;
      this.tweens.killTweensOf(shield);
      shield.setScale(1.12).setAlpha(1);
      this.tweens.add({ targets: shield, scale: 1, alpha: 0.7, duration: 180 });
      if (zombie.ace.health <= 0) this.removeAce(zombie);
    }
    zombie.health -= damage;
    this.updateEnemyHealthBar(zombie);
    if (zombie.health > 0) {
      this.tweens.killTweensOf(zombie.body);
      zombie.body.setAlpha(0.65);
      this.tweens.add({ targets: zombie.body, alpha: 1, duration: 150 });
      return;
    }
    const xp = zombie.kind === 'mega' ? MEGA_XP : zombie.kind === 'vampire' ? VAMPIRE_XP
      : zombie.kind === 'healer' ? STALIN_XP : zombie.kind === 'vip' ? VIP_XP : 1;
    this.dropChips(zombie.body.x, zombie.body.y, xp);
    if (zombie.kind === 'vip') this.dropPowerCrystal(zombie.body.x, zombie.body.y);
    this.kills += 1;
    this.removeZombie(index);
  }

  private removeZombie(index: number): void {
    const zombie = this.zombies[index];
    if (!zombie) return;
    this.removeAce(zombie);
    zombie.attack?.marker.destroy();
    this.tweens.killTweensOf(zombie.body);
    zombie.body.destroy(); this.zombies.splice(index, 1);
    this.refreshVampireDrain();
  }

  private dropChips(x: number, y: number, xp = 1): void {
    if (this.chips.length >= MAX_CHIPS) this.chips.shift()?.destroy();
    // Добыча всегда остаётся внутри доступного поля, даже при взрыве у края.
    x = Phaser.Math.Clamp(x, WORLD.left + 16, WORLD.right - 16);
    y = Phaser.Math.Clamp(y, WORLD.top + 16, WORLD.bottom - 16);
    this.chips.push(this.add.container(x, y, [
      this.add.rectangle(0, 0, 20, 25, 0xffd36a).setStrokeStyle(2, 0x71562a),
      this.add.rectangle(0, -8, 18, 4, 0xe88e46),
      this.add.ellipse(0, 2, 11, 8, 0xffefb4).setRotation(-0.4),
      this.add.text(0, -27, xp > 1 ? `+${xp} XP` : '', { resolution: UI_SCALE, fontSize: '12px', color: COLORS.yellow,
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setData('xp', xp).setDepth(1).addToDisplayList(this.world));
  }

  private collectChips(seconds: number): void {
    for (let i = this.chips.length - 1; i >= 0; i -= 1) {
      const chip = this.chips[i];
      const distance = this.distance(chip, this.player);
      if (distance <= CHIP_MAGNET_RADIUS && distance > CHIP_PICKUP_RADIUS) {
        const step = Math.min(CHIP_ATTRACT_SPEED * seconds, distance);
        chip.x += (this.player.x - chip.x) / distance * step;
        chip.y += (this.player.y - chip.y) / distance * step;
      }
      if (this.distance(chip, this.player) > CHIP_PICKUP_RADIUS) continue;
      this.score += 1;
      this.saveBestScore();
      const xp = Number(chip.getData('xp')) || 1;
      this.chips[i].destroy(); this.chips.splice(i, 1);
      this.floatText(this.player.x, this.player.y - 30, `+${xp} опыт`, COLORS.yellow);
      this.gainExperience(xp);
      if (this.state !== 'playing') break;
    }
  }

  private gainExperience(amount: number): void {
    this.experience += amount;
    if (this.experience < this.nextLevelXp) return;
    this.experience -= this.nextLevelXp;
    this.grantPlayerLevel();
  }

  private grantPlayerLevel(): void {
    this.nextLevelXp += LEVEL_XP_GAIN; this.level += 1;
    this.showUpgradeChoices();
  }

  private bazookaStats(level: number): { shotCooldown: number; blastRadius: number; salvoRockets: number } {
    const upgrades = level - 1;
    return {
      shotCooldown: Math.max(MIN_SHOT_COOLDOWN, SHOT_COOLDOWN * RELOAD_UPGRADE_FACTOR ** upgrades),
      blastRadius: BLAST_RADIUS + BLAST_RADIUS_UPGRADE * upgrades,
      salvoRockets: Math.min(MAX_SALVO_ROCKETS, 1 + Math.floor(upgrades / LEVELS_PER_EXTRA_ROCKET)),
    };
  }

  private companionCooldown(level: number): number {
    return Math.max(DJIGAN_MIN_COOLDOWN, DJIGAN_SHOT_COOLDOWN * DJIGAN_RELOAD_FACTOR ** (level - 1));
  }

  private luxStats(level: number): { radius: number; damage: number } {
    const upgrades = Math.max(0, level - 1);
    return { radius: Math.min(LUX_MAX_RADIUS, LUX_RADIUS + LUX_RADIUS_GAIN * upgrades),
      damage: LUX_DAMAGE + LUX_DAMAGE_GAIN * upgrades };
  }

  private pointerInArena(pointer: Phaser.Input.Pointer): boolean {
    const x = pointer.x / UI_SCALE;
    const y = pointer.y / UI_SCALE;
    return x >= ARENA.left && x <= ARENA.right && y >= ARENA.top && y <= ARENA.bottom;
  }

  private beginDroneAim(): void {
    if (this.state !== 'playing' || !this.droneCharge) return;
    this.stopPointerControls(); this.droneAiming = true; this.updateDroneAimPreview();
  }

  private cancelDroneAim(): void {
    this.droneAiming = false; this.droneAimPointerId = null; this.droneTarget = undefined;
    this.dronePreview.clear(); this.updateDroneAimPreview();
  }

  private updateDroneTarget(pointer: Phaser.Input.Pointer): void {
    if (!this.droneAiming || !this.pointerInArena(pointer)) return;
    // Координаты цели берём из камеры мира, а не из неподвижного интерфейса.
    const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    point.x = Phaser.Math.Clamp(point.x, WORLD.left, WORLD.right);
    point.y = Phaser.Math.Clamp(point.y, WORLD.top, WORLD.bottom);
    const offset = point.clone().subtract(new Phaser.Math.Vector2(this.player.x, this.player.y));
    if (offset.length() > DRONE_MAX_RANGE) point.set(this.player.x, this.player.y).add(offset.setLength(DRONE_MAX_RANGE));
    this.droneTarget = point; this.updateDroneAimPreview();
  }

  private updateDroneAimPreview(): void {
    this.droneHint.setVisible(this.droneAiming && this.state === 'playing');
    this.dronePreview.clear();
    if (!this.droneAiming || !this.droneTarget) return;
    const { x, y } = this.droneTarget;
    this.dronePreview.fillStyle(DRONE_COLOR, 0.08).fillCircle(x, y, DRONE_BLAST_RADIUS)
      .lineStyle(2, DRONE_COLOR, 0.8).strokeCircle(x, y, DRONE_BLAST_RADIUS)
      .lineBetween(this.player.x, this.player.y, x, y)
      .lineBetween(x - 9, y, x + 9, y).lineBetween(x, y - 9, x, y + 9);
  }

  private launchDrone(): void {
    if (this.state !== 'playing' || !this.droneAiming || !this.droneTarget || !this.droneCharge) return;
    const { x, y } = this.droneTarget;
    const body = this.createDroneBody(this.player.x, this.player.y)
      .setRotation(Math.atan2(y - this.player.y, x - this.player.x)).setDepth(4);
    const marker = this.add.circle(x, y, DRONE_BLAST_RADIUS, DRONE_COLOR, 0.03).setStrokeStyle(1, DRONE_COLOR, 0.45)
      .setDepth(1.5).addToDisplayList(this.world);
    this.drones.push({ body, marker, targetX: x, targetY: y, radius: DRONE_BLAST_RADIUS, damage: DRONE_DAMAGE });
    this.droneCharge = false; this.cancelDroneAim();
  }

  private createDroneBody(x: number, y: number): Phaser.GameObjects.Container {
    return this.add.container(x, y, [
      this.add.rectangle(0, 0, 30, 4, 0x527e8b).setRotation(0.65),
      this.add.rectangle(0, 0, 30, 4, 0x527e8b).setRotation(-0.65),
      ...[[-12, -9], [-12, 9], [12, -9], [12, 9]].map(([px, py]) =>
        this.add.circle(px, py, 7, 0x15271e).setStrokeStyle(2, DRONE_COLOR)),
      this.add.rectangle(0, 0, 16, 10, DRONE_COLOR), this.add.circle(9, 0, 3, 0xf3edda),
    ]).addToDisplayList(this.world);
  }

  private updateDronePickup(): void {
    if (this.state !== 'playing') return;
    if (this.dronePickup && this.distance(this.dronePickup, this.player) > DRONE_PICKUP_DESPAWN_DISTANCE) {
      this.dronePickup.destroy(); this.dronePickup = undefined;
    }
    if (!this.dronePickup && !this.droneCharge && this.elapsed >= this.nextDronePickupAt) this.spawnDronePickup();
    if (!this.droneCharge && this.dronePickup && this.distance(this.dronePickup, this.player) <= DRONE_PICKUP_RADIUS) {
      this.dronePickup.destroy(); this.dronePickup = undefined; this.droneCharge = true;
    }
    // После паузы/прокачки заряженная активка снова предлагает выбрать цель.
    if (this.droneCharge && !this.droneAiming) this.beginDroneAim();
  }

  private spawnDronePickup(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * DRONE_PICKUP_SPAWN_DISTANCE,
      WORLD.left + DRONE_PICKUP_RADIUS, WORLD.right - DRONE_PICKUP_RADIUS);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * DRONE_PICKUP_SPAWN_DISTANCE,
      WORLD.top + 64, WORLD.bottom - DRONE_PICKUP_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= DRONE_PICKUP_RADIUS) {
      x = this.player.x + (this.player.x < WORLD.right / 2 ? DRONE_PICKUP_SPAWN_DISTANCE : -DRONE_PICKUP_SPAWN_DISTANCE);
      y = this.player.y;
    }
    this.dronePickup = this.createDroneBody(x, y).setDepth(1);
    this.dronePickup.addAt(this.add.circle(0, 0, 24, DRONE_COLOR, 0.1).setStrokeStyle(2, DRONE_COLOR, 0.7), 0);
    this.dronePickup.add(this.add.text(0, -35, 'FPV · АКТИВКА\nПОДБЕРИ И ВЫБЕРИ ЦЕЛЬ', { resolution: UI_SCALE,
      fontFamily: 'system-ui', fontSize: '11px', fontStyle: 'bold', color: '#b9ebff', align: 'center',
      stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5, 1));
    this.nextDronePickupAt = this.elapsed + Phaser.Math.Between(DRONE_SPAWN_MIN, DRONE_SPAWN_MAX);
  }

  private moveDrones(seconds: number): void {
    for (let i = this.drones.length - 1; i >= 0; i -= 1) {
      const drone = this.drones[i];
      const dx = drone.targetX - drone.body.x;
      const dy = drone.targetY - drone.body.y;
      const distance = Math.hypot(dx, dy);
      const step = DRONE_SPEED * seconds;
      if (distance > step) {
        drone.body.x += dx / distance * step; drone.body.y += dy / distance * step;
        continue;
      }
      this.explode(drone.targetX, drone.targetY, drone.radius, drone.damage, DRONE_COLOR);
      drone.body.destroy(); drone.marker.destroy(); this.drones.splice(i, 1);
    }
  }

  private updateAura(seconds: number): void {
    if (!this.aura || this.luxLevel === 0) return;
    this.aura.setPosition(this.player.x, this.player.y);
    this.updateAdamEffects(seconds);
    this.auraIn = Math.max(0, this.auraIn - seconds);
    if (this.auraIn > 0) return;
    this.auraIn = LUX_TICK_INTERVAL;
    const { radius, damage } = this.luxStats(this.luxLevel);
    for (let i = this.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.zombies[i];
      if (this.distance(zombie.body, this.player) <= radius + zombie.radius) this.damageZombie(i, damage);
    }
  }

  private refreshImmortalSkin(): void {
    const potato = this.immortalWeapons.has('bazooka');
    this.bazooka.removeAll(true);
    this.bazooka.add(potato ? [
      this.add.rectangle(19, 0, 44, 18, 0xd6c9a5).setStrokeStyle(2, 0x795637),
      this.add.rectangle(43, 0, 8, 24, 0x8d7654),
      this.add.ellipse(8, 9, 19, 14, 0x997043).setStrokeStyle(1, 0x795637),
      this.add.ellipse(43, 0, 14, 12, 0xcda46b), this.add.circle(44, -2, 1.5, 0x795637),
    ] : [
      this.add.rectangle(19, 0, 32, 12, 0x728e66).setStrokeStyle(2, 0x15271e),
      this.add.rectangle(34, 0, 7, 16, 0xbed0a3),
    ]);
    const adam = this.immortalWeapons.has('lux');
    (this.player.getAt(1) as Phaser.GameObjects.Arc).setFillStyle(adam ? 0xffe1aa : 0xf3edda)
      .setStrokeStyle(3, adam ? 0xffd36a : 0x15271e);
    (this.player.getAt(2) as Phaser.GameObjects.Rectangle).setFillStyle(adam ? 0xffd36a : 0xda8b50);
    this.playerSkin?.destroy(); this.playerSkin = undefined;
    if (adam) {
      this.playerSkin = this.add.container(0, 0, [
        this.add.ellipse(0, -21, 36, 8, 0xffd36a, 0).setStrokeStyle(2, 0xffd36a),
        this.add.triangle(-11, -14, -8, 6, 0, -10, 8, 6, 0xe3b45b),
        this.add.triangle(11, -14, -8, 6, 0, -10, 8, 6, 0xe3b45b),
        this.add.text(0, -36, 'TRUE ADAM', { resolution: UI_SCALE, fontSize: '11px', fontStyle: 'bold',
          color: '#ffdf6a', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
      ]); this.player.add(this.playerSkin);
    } else { this.immortalEffects.clear(); this.beamIn = ADAM_BEAM_INTERVAL; }
    this.aura?.setFillStyle(adam ? 0xffd36a : 0xbe8bff, 0.1).setStrokeStyle(2, adam ? 0xffdf6a : 0xd8baff, 0.7);
  }

  private updateAdamEffects(seconds: number): void {
    if (!this.immortalWeapons.has('lux')) return;
    const { radius } = this.luxStats(this.luxLevel);
    const g = this.immortalEffects.clear().lineStyle(2, 0xffd36a, 0.65);
    for (let i = 0; i < 12; i += 1) {
      const angle = this.elapsed * 0.8 + i * Math.PI / 6;
      const x = this.player.x + Math.cos(angle) * radius;
      const y = this.player.y + Math.sin(angle) * radius;
      g.lineBetween(x - 4, y, x + 4, y).lineBetween(x, y - 4, x, y + 4);
    }
    this.beamIn -= seconds;
    if (this.beamIn > 0) return;
    this.beamIn = ADAM_BEAM_INTERVAL;
    const endX = this.player.x + this.facing.x * ADAM_BEAM_LENGTH;
    const endY = this.player.y + this.facing.y * ADAM_BEAM_LENGTH;
    const beam = this.add.graphics().setDepth(4).addToDisplayList(this.world);
    beam.lineStyle(ADAM_BEAM_WIDTH, 0xffd36a, 0.28).lineBetween(this.player.x, this.player.y, endX, endY)
      .lineStyle(7, 0xfff1b1, 0.9).lineBetween(this.player.x, this.player.y, endX, endY);
    this.tweens.add({ targets: beam, alpha: 0, duration: 350, onComplete: () => beam.destroy() });
    for (let i = this.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.zombies[i];
      const dx = zombie.body.x - this.player.x; const dy = zombie.body.y - this.player.y;
      const along = dx * this.facing.x + dy * this.facing.y;
      const across = Math.abs(dx * this.facing.y - dy * this.facing.x);
      if (along >= 0 && along <= ADAM_BEAM_LENGTH && across <= ADAM_BEAM_WIDTH / 2 + zombie.radius) {
        this.damageZombie(i, ADAM_BEAM_DAMAGE);
      }
    }
  }

  private dropPowerCrystal(x: number, y: number): void {
    const body = this.add.container(x, y, [
      this.add.circle(0, 0, 26, 0xb987ff, 0.16).setStrokeStyle(2, 0xddb9ff),
      this.add.polygon(0, 0, [0, -23, 16, -8, 10, 18, 0, 26, -10, 18, -16, -8], 0xb987ff)
        .setStrokeStyle(2, 0xf2dfff),
      this.add.text(0, -39, 'КРИСТАЛ СИЛЫ ТАНОСА', { resolution: UI_SCALE, fontSize: '11px', fontStyle: 'bold',
        color: '#ddb9ff', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(2.5).addToDisplayList(this.world);
    this.powerCrystalPickups.push(body);
  }

  private collectMapPickups(): void {
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      if (this.distance(this.healPickups[i].body, this.player) > CHIP_PICKUP_RADIUS) continue;
      this.healPlayer(HEAL_PICKUP_AMOUNT);
      this.healPickups[i].body.destroy(); this.healPickups.splice(i, 1);
    }
    for (const crystal of this.dismissedCrystals) {
      if (!this.powerCrystalPickups.includes(crystal) || this.distance(crystal, this.player) > CRYSTAL_REOPEN_DISTANCE) {
        this.dismissedCrystals.delete(crystal);
      }
    }
    for (const crystal of this.powerCrystalPickups) {
      if (this.dismissedCrystals.has(crystal) || this.distance(crystal, this.player) > DRONE_PICKUP_RADIUS) continue;
      this.openCrystalMenu(crystal); return;
    }
  }

  private grantImmortal(weapon: WeaponChoice): void {
    if (this.weaponLevel(weapon) !== MAX_WEAPON_LEVEL || this.immortalWeapons.has(weapon)) return;
    this.immortalWeapons.add(weapon); this.setWeaponLevel(weapon, MAX_WEAPON_LEVEL);
    if (weapon === 'djigan') {
      const position = this.companion ? { x: this.companion.x, y: this.companion.y } : undefined;
      this.companion?.destroy(); this.createCompanion();
      if (position) this.companion?.setPosition(position.x, position.y);
      this.companionReload = 0;
    }
    this.floatText(this.player.x, this.player.y - 55, `ИММОРТАЛКА: ${this.weaponName(weapon)}!`, '#ffdf6a');
  }

  private nearbyPowerCrystal(): Phaser.GameObjects.Container | undefined {
    return this.powerCrystalPickups.reduce<Phaser.GameObjects.Container | undefined>((nearest, crystal) => {
      if (this.distance(crystal, this.player) > DRONE_PICKUP_RADIUS) return nearest;
      return !nearest || this.distance(crystal, this.player) < this.distance(nearest, this.player) ? crystal : nearest;
    }, undefined);
  }

  private openCrystalMenu(crystal = this.nearbyPowerCrystal()): void {
    if (this.state !== 'playing' || !crystal || !this.powerCrystalPickups.includes(crystal)
      || this.distance(crystal, this.player) > DRONE_PICKUP_RADIUS) return;
    this.selectedCrystal = crystal;
    this.stopPointerControls(); this.input.keyboard?.resetKeys(); this.tweens.pauseAll();
    this.state = 'crystal'; this.crystalChoices = [...WEAPONS];
    this.crystalInteract.setVisible(false); this.upgraderInteract.setVisible(false);
    const shade = this.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, 0x101315, 0.97).setInteractive();
    const heading = this.add.text(240, 40, 'КРИСТАЛ СИЛЫ\nТАНОСА', { resolution: UI_SCALE, fontFamily: 'system-ui',
      fontSize: '27px', fontStyle: 'bold', color: '#ddb9ff', align: 'center' }).setOrigin(0.5, 0);
    const hint = this.add.text(240, 119, 'Выбери оружие уровня 10.\nОдин кристалл — одна имморталка.\nБез выбора кристалл останется на карте.', { resolution: UI_SCALE,
      fontFamily: 'system-ui', fontSize: '16px', color: COLORS.cream, align: 'center', lineSpacing: 4 }).setOrigin(0.5, 0);
    this.overlay = this.add.container(0, 0, [shade, heading, hint]).setDepth(10).addToDisplayList(this.ui);
    const forms: Record<WeaponChoice, string> = { bazooka: `КАРТОШКАМЁТ\nМощный залп картошки · КД ${POTATO_SHOT_COOLDOWN.toFixed(1).replace('.', ',')} с`,
      djigan: 'ТИМАТИ\nКалаш, урон и быстрый огонь', lux: 'TRUE ADAM\nЗолотая аура и направленная полоса' };
    for (let index = 0; index < this.crystalChoices.length; index += 1) {
      const weapon = this.crystalChoices[index]; const y = 278 + index * 145;
      const available = this.canBecomeImmortal(weapon);
      const card = this.add.rectangle(240, y, 432, 127, available ? 0x453459 : 0x25352d)
        .setStrokeStyle(2, available ? 0xddb9ff : 0x536657);
      if (available) { card.setInteractive({ useHandCursor: true }); this.bindButton(card, () => this.chooseImmortal(index)); }
      const label = this.add.text(40, y - 51, forms[weapon], { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '18px',
        color: available ? '#f2dfff' : '#a4b7ad', lineSpacing: 5, wordWrap: { width: 392 } });
      const status = this.add.text(40, y + 21, this.immortalWeapons.has(weapon) ? 'ИММОРТАЛКА УЖЕ ЕСТЬ'
        : available ? `[ ${index + 1} ] ПОЛУЧИТЬ ИММОРТАЛКУ` : `НЕДОСТУПНО · УРОВЕНЬ ${this.weaponLevel(weapon)}/10`,
        { resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '13px', color: available ? '#ddb9ff' : COLORS.muted });
      this.overlay.add([card, label, status]);
    }
    const exit = this.add.rectangle(240, 730, 400, 46, 0x864bba).setInteractive({ useHandCursor: true });
    const exitLabel = this.add.text(240, 730, 'ОСТАВИТЬ КРИСТАЛЛ И ВЫЙТИ', { resolution: UI_SCALE,
      fontFamily: 'system-ui', fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
    this.bindButton(exit, () => this.closeCrystalMenu()); this.overlay.add([exit, exitLabel]);
  }

  private canBecomeImmortal(weapon: WeaponChoice): boolean {
    return this.weaponLevel(weapon) === MAX_WEAPON_LEVEL && !this.immortalWeapons.has(weapon);
  }

  private chooseImmortal(index: number): void {
    const weapon = this.crystalChoices[index];
    const crystal = this.selectedCrystal;
    if (this.state !== 'crystal' || !crystal || !this.powerCrystalPickups.includes(crystal)
      || !weapon || !this.canBecomeImmortal(weapon)) return;
    this.grantImmortal(weapon);
    crystal.destroy(); this.powerCrystalPickups.splice(this.powerCrystalPickups.indexOf(crystal), 1);
    this.closeCrystalMenu();
  }

  private closeCrystalMenu(): void {
    if (this.state !== 'crystal') return;
    if (this.selectedCrystal && this.powerCrystalPickups.includes(this.selectedCrystal)) this.dismissedCrystals.add(this.selectedCrystal);
    this.selectedCrystal = undefined;
    this.overlay.destroy(); this.crystalChoices = []; this.state = 'playing';
    this.input.keyboard?.resetKeys(); this.tweens.resumeAll(); this.stopPointerControls();
    this.updateInteractionPrompt(); this.updateHud();
  }

  private updateHealer(zombie: Zombie, seconds: number): void {
    const distance = this.distance(zombie.body, this.player);
    const allies = this.zombies.filter(ally => ally !== zombie && ally.kind !== 'healer');
    const nearest = allies.reduce<Zombie | undefined>((best, ally) => !best
      || this.distance(ally.body, zombie.body) < this.distance(best.body, zombie.body) ? ally : best, undefined);
    const target = new Phaser.Math.Vector2();
    if (distance < STALIN_KEEP_DISTANCE) {
      target.set(zombie.body.x - this.player.x, zombie.body.y - this.player.y);
      if (target.lengthSq() === 0) target.set(1, 0);
    } else if (nearest && this.distance(nearest.body, zombie.body) > STALIN_HEAL_RADIUS * 0.6) {
      target.set(nearest.body.x - zombie.body.x, nearest.body.y - zombie.body.y);
    }
    if (target.lengthSq() > 0) {
      target.normalize().scale(zombie.speed * seconds);
      const x = Phaser.Math.Clamp(zombie.body.x + target.x, WORLD.left + ZOMBIE_RADIUS, WORLD.right - ZOMBIE_RADIUS);
      const y = Phaser.Math.Clamp(zombie.body.y + target.y, WORLD.top + ZOMBIE_RADIUS, WORLD.bottom - ZOMBIE_RADIUS);
      // Не приближаемся к игроку вслед за союзником, уже атакующим в упор.
      if (distance < STALIN_KEEP_DISTANCE || Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) >= STALIN_KEEP_DISTANCE) {
        zombie.body.setPosition(x, y);
      }
    }
    zombie.healIn = Math.max(0, (zombie.healIn ?? 0) - seconds);
    if (zombie.healIn > 0) return;
    zombie.healIn = STALIN_HEAL_INTERVAL;
    for (const ally of this.zombies) {
      if (ally === zombie) continue;
      if (this.distance(ally.body, zombie.body) > STALIN_HEAL_RADIUS || ally.health >= ally.maxHealth) continue;
      ally.health = Math.min(ally.maxHealth, ally.health + STALIN_HEAL_AMOUNT);
      this.updateEnemyHealthBar(ally); this.floatText(ally.body.x, ally.body.y - 24, '+ХП', '#72edaf');
    }
  }

  private nearbyPosition(distance = MIN_SPAWN_DISTANCE): Phaser.Math.Vector2 {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const point = new Phaser.Math.Vector2(
      Phaser.Math.Clamp(this.player.x + Math.cos(angle) * distance, WORLD.left + 80, WORLD.right - 80),
      Phaser.Math.Clamp(this.player.y + Math.sin(angle) * distance, WORLD.top + 80, WORLD.bottom - 80));
    if (point.distance(new Phaser.Math.Vector2(this.player.x, this.player.y)) < 70) {
      point.set(this.player.x + (this.player.x < WORLD.right / 2 ? distance : -distance), this.player.y);
    }
    return point;
  }

  private updateMapEvents(seconds: number): void {
    for (let i = this.healPickups.length - 1; i >= 0; i -= 1) {
      const pickup = this.healPickups[i]; pickup.life -= seconds;
      if (pickup.life <= 0 || this.distance(pickup.body, this.player) > ZOMBIE_DESPAWN_DISTANCE) {
        pickup.body.destroy(); this.healPickups.splice(i, 1);
      }
    }
    if (this.elapsed >= this.nextHealAt) {
      this.nextHealAt = this.elapsed + Phaser.Math.Between(HEAL_PICKUP_INTERVAL_MIN, HEAL_PICKUP_INTERVAL_MAX);
      if (this.healPickups.length < MAX_HEAL_PICKUPS) this.spawnHealPickup();
    }
    let expiredCoffins = 0;
    for (let i = this.coffins.length - 1; i >= 0; i -= 1) {
      const coffin = this.coffins[i]; coffin.life -= seconds;
      coffin.label.setText(`ГРОБ · ${Math.max(0, Math.ceil(coffin.life))} с`);
      if (coffin.life > 0) continue;
      coffin.body.destroy(); this.coffins.splice(i, 1); expiredCoffins += 1;
    }
    // Не найденный за две минуты гроб заменяется сразу, даже между минутными спавнами.
    for (let i = 0; i < expiredCoffins; i += 1) this.spawnCoffin();
    if (this.elapsed >= this.nextCoffinAt) {
      this.nextCoffinAt += COFFIN_INTERVAL;
      this.spawnCoffin();
    }
    if (!this.levelZone && this.elapsed >= this.nextLevelZoneAt) this.spawnLevelZone();
    this.updateInteractionPrompt();
  }

  private spawnHealPickup(): void {
    const point = this.nearbyPosition();
    const body = this.add.container(point.x, point.y, [
      this.add.rectangle(0, 0, 24, 30, 0xd95650).setStrokeStyle(2, 0xffbcb0),
      this.add.rectangle(0, 0, 14, 5, 0xfff1b1), this.add.rectangle(0, 0, 5, 14, 0xfff1b1),
      this.add.text(0, -30, '+3 ХП', { resolution: UI_SCALE, fontSize: '12px', color: '#ffbcb0',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(1).addToDisplayList(this.world);
    this.healPickups.push({ body, life: HEAL_PICKUP_LIFETIME });
  }

  private healPlayer(amount: number): void {
    const gain = Math.min(amount, MAX_HEALTH - this.health);
    this.health += gain;
    if (gain > 0) this.floatText(this.player.x, this.player.y - 30, `+${gain} ХП`, '#72edaf');
  }

  private spawnCoffin(): void {
    if (this.coffins.length >= MAX_COFFINS) return;
    const x = Phaser.Math.Between(WORLD.left + 80, WORLD.right - 80);
    const y = Phaser.Math.Between(WORLD.top + 80, WORLD.bottom - 80);
    const label = this.add.text(0, -53, `ГРОБ · ${COFFIN_LIFETIME} с`, { resolution: UI_SCALE, fontSize: '12px', color: '#ffdf6a',
      stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const body = this.add.container(x, y, [
      this.add.rectangle(0, 0, 42, 74, 0x5c3b32).setStrokeStyle(3, 0xd7b576),
      this.add.rectangle(0, -9, 22, 5, 0xd7b576), this.add.rectangle(0, -4, 5, 31, 0xd7b576),
      label,
    ]).setDepth(1).addToDisplayList(this.world);
    this.coffins.push({ body, label, life: COFFIN_LIFETIME });
    this.floatText(this.player.x, this.player.y - 55, 'На карте появился гроб!', '#ffdf6a');
  }

  private nearbyCoffin(): Coffin | undefined {
    return this.coffins.reduce<Coffin | undefined>((nearest, coffin) => {
      if (this.distance(coffin.body, this.player) > UPGRADER_INTERACT_DISTANCE) return nearest;
      return !nearest || this.distance(coffin.body, this.player) < this.distance(nearest.body, this.player) ? coffin : nearest;
    }, undefined);
  }

  private canUseCoffin(): boolean {
    return this.state === 'playing' && this.nearbyCoffin() !== undefined;
  }

  private interactNearby(): void {
    if (this.canUseCoffin()) this.openCoffin();
    else if (this.nearbyPowerCrystal()) this.openCrystalMenu();
    else if (this.canUseUpgrader()) this.openUpgrader();
  }

  private updateInteractionPrompt(): void {
    this.upgraderInteract.setVisible(this.canUseCoffin() || this.canUseUpgrader());
    this.interactLabel.setText(this.canUseCoffin() ? 'ОТКРЫТЬ ГРОБ  /  E' : 'АПГРЕЙДЕР  /  E');
  }

  private helperName(kind: HelperKind): string {
    return kind === 'lenin' ? 'ЛЕНИН' : kind === 'mafanya' ? 'МАФАНЯ' : 'ЖЕНЩИНА';
  }

  private helperEffect(kind: HelperKind): string {
    return kind === 'lenin' ? 'АТАКА ×1,5' : kind === 'mafanya' ? 'ЛЕЧЕНИЕ' : 'СКОРОСТЬ ×1,4';
  }

  private openCoffin(): void {
    if (!this.canUseCoffin()) return;
    const coffin = this.nearbyCoffin();
    if (!coffin) return;
    coffin.body.destroy(); this.coffins.splice(this.coffins.indexOf(coffin), 1);
    this.spawnHelper(Phaser.Utils.Array.GetRandom<HelperKind>(['lenin', 'mafanya', 'woman']));
    this.updateInteractionPrompt();
  }

  private spawnHelper(kind: HelperKind): void {
    this.helper?.body.destroy();
    const color = kind === 'lenin' ? 0xc74438 : kind === 'mafanya' ? 0x72edaf : 0xeba0d6;
    const body = this.add.container(this.player.x - 55, this.player.y + 30, [
      this.add.circle(0, 0, 25, color, 0.1).setStrokeStyle(2, color),
      this.add.rectangle(0, 11, 26, 23, color), this.add.circle(0, -6, 15, 0xe0b28d),
      this.add.ellipse(0, -17, 28, 7, kind === 'woman' ? 0x7b4a2f : 0x47352a),
      this.add.text(0, -34, this.helperName(kind), { resolution: UI_SCALE, fontSize: '11px', color: '#fff1b1',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(3).addToDisplayList(this.world);
    if (kind === 'lenin') body.add(this.add.triangle(0, 6, -6, -6, 6, -6, 0, 6, 0x6b3723));
    if (kind === 'mafanya') body.add(this.add.text(0, 9, '+', { fontSize: '21px', color: '#15271e' }).setOrigin(0.5));
    if (kind === 'woman') body.add(this.add.ellipse(14, -4, 9, 29, 0x7b4a2f));
    this.helper = { body, kind, remaining: HELPER_SECONDS, healIn: HELPER_HEAL_INTERVAL };
    this.floatText(this.player.x, this.player.y - 55, `${this.helperName(kind)}: ${this.helperEffect(kind)} на 15 с!`, '#ffdf6a');
  }

  private updateHelper(seconds: number): void {
    const helper = this.helper;
    if (!helper) return;
    helper.remaining -= seconds;
    if (helper.remaining <= 0) { helper.body.destroy(); this.helper = undefined; return; }
    helper.body.x = Phaser.Math.Linear(helper.body.x, this.player.x - 55, 1 - Math.exp(-COMPANION_FOLLOW_RESPONSE * seconds));
    helper.body.y = Phaser.Math.Linear(helper.body.y, this.player.y + 30, 1 - Math.exp(-COMPANION_FOLLOW_RESPONSE * seconds));
    if (helper.kind !== 'mafanya') return;
    helper.healIn -= seconds;
    if (helper.healIn <= 0) { this.healPlayer(1); helper.healIn = HELPER_HEAL_INTERVAL; }
  }

  private spawnLevelZone(): void {
    const point = this.nearbyPosition();
    const ring = this.add.circle(0, 0, LEVEL_ZONE_RADIUS, 0x8ce8ff, 0.08).setStrokeStyle(3, 0x8ce8ff, 0.6);
    const label = this.add.text(0, 0, 'ЗОНА УРОВНЯ\nСТОЙ 8 с', { resolution: UI_SCALE, fontSize: '14px', align: 'center',
      fontStyle: 'bold', color: '#b9ebff', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const progress = this.add.graphics();
    const body = this.add.container(point.x, point.y, [ring, label, progress]).setDepth(0.5).addToDisplayList(this.world);
    this.levelZone = { body, label, progress, held: 0, life: LEVEL_ZONE_LIFETIME };
  }

  private updateLevelZone(seconds: number): void {
    const zone = this.levelZone;
    if (!zone || this.state !== 'playing') return;
    zone.life -= seconds;
    zone.held = this.distance(zone.body, this.player) <= LEVEL_ZONE_RADIUS - PLAYER_RADIUS ? zone.held + seconds : 0;
    zone.label.setText(`ЗОНА УРОВНЯ\n${Math.max(0, LEVEL_ZONE_SECONDS - zone.held).toFixed(1)} с`);
    zone.progress.clear().lineStyle(5, 0x8ce8ff, 1).beginPath()
      .arc(0, 0, LEVEL_ZONE_RADIUS, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, zone.held / LEVEL_ZONE_SECONDS)).strokePath();
    if (zone.held >= LEVEL_ZONE_SECONDS || zone.life <= 0 || this.distance(zone.body, this.player) > ZOMBIE_DESPAWN_DISTANCE) {
      const completed = zone.held >= LEVEL_ZONE_SECONDS;
      zone.body.destroy(); this.levelZone = undefined;
      this.nextLevelZoneAt = this.elapsed + Phaser.Math.Between(LEVEL_ZONE_INTERVAL_MIN, LEVEL_ZONE_INTERVAL_MAX);
      if (completed) this.grantPlayerLevel();
    }
  }

  private canUseUpgrader(): boolean {
    return this.state === 'playing' && this.upgrader !== undefined
      && this.distance(this.upgrader, this.player) <= UPGRADER_INTERACT_DISTANCE;
  }

  private updateUpgraderObject(): void {
    if (this.upgrader && this.distance(this.upgrader, this.player) > UPGRADER_DESPAWN_DISTANCE) {
      this.upgrader.destroy(); this.upgrader = undefined;
    }
    if (!this.upgrader && this.elapsed >= this.nextUpgraderAt) this.spawnUpgrader();
    this.updateInteractionPrompt();
  }

  private spawnUpgrader(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const distance = Phaser.Math.Between(UPGRADER_SPAWN_DISTANCE_MIN, UPGRADER_SPAWN_DISTANCE_MAX);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * distance, WORLD.left + 40, WORLD.right - 40);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * distance, WORLD.top + 60, WORLD.bottom - 40);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < UPGRADER_INTERACT_DISTANCE) {
      x = this.player.x + (this.player.x < WORLD.right / 2 ? distance : -distance);
      y = this.player.y;
    }
    this.upgrader = this.add.container(x, y, [
      this.add.ellipse(0, 28, 66, 20, 0x101f18, 0.6),
      this.add.rectangle(0, 4, 52, 52, 0x263d35).setStrokeStyle(3, 0xb6ef42),
      this.add.text(0, 0, '⇧', { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '40px',
        fontStyle: 'bold', color: '#b6ef42' }).setOrigin(0.5),
      this.add.text(0, -42, 'АПГРЕЙДЕР', { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '15px',
        fontStyle: 'bold', color: '#b6ef42', stroke: '#15271e', strokeThickness: 4 }).setOrigin(0.5),
    ]).setDepth(1).addToDisplayList(this.world);
    this.nextUpgraderAt = this.elapsed + Phaser.Math.Between(UPGRADER_SPAWN_MIN, UPGRADER_SPAWN_MAX);
    this.floatText(this.player.x, this.player.y - 45, 'Апгрейдер появился рядом!', '#b6ef42');
  }

  private openUpgrader(): void {
    if (!this.canUseUpgrader()) return;
    this.stopPointerControls(); this.input.keyboard?.resetKeys(); this.tweens.pauseAll();
    this.state = 'upgrader'; this.upgraderInteract.setVisible(false);
    this.upgraderSelection = undefined; this.upgraderResult = undefined; this.upgraderSpin = undefined;
    const shade = this.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, 0x101315, 0.98).setInteractive();
    this.overlay = this.add.container(0, 0, [shade]).setDepth(10).addToDisplayList(this.ui);
    const text = (x: number, y: number, label: string, size = 16, color: string = COLORS.cream): Phaser.GameObjects.Text => {
      const object = this.add.text(x, y, label, { resolution: UI_SCALE, fontFamily: 'system-ui',
        fontSize: `${size}px`, color, align: 'center', wordWrap: { width: 424 }, lineSpacing: 4 }).setOrigin(0.5);
      this.overlay.add(object); return object;
    };
    text(240, 38, '⇧  АПГРЕЙДЕР', 28, '#b6ef42').setFontStyle('bold');
    text(240, 87, 'Выбери предмет и желаемый уровень.\nЧем выше уровень, тем меньше шанс.', 16);
    text(240, 137, 'НЕУДАЧА УНИЧТОЖАЕТ ВЫБРАННЫЙ ПРЕДМЕТ', 12, '#ffa882');
    const ring = this.add.graphics();
    const leftSlot = this.add.rectangle(76, 325, 104, 100, 0x202a25).setStrokeStyle(2, 0x536657);
    const rightSlot = this.add.rectangle(404, 325, 104, 100, 0x202a25).setStrokeStyle(2, 0xb6ef42);
    const pointer = this.add.container(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, [
      this.add.triangle(103, 0, 0, -7, 0, 7, -16, 0, 0xffd36a),
    ]).setRotation(Math.PI / 2);
    this.overlay.add([ring, leftSlot, rightSlot, pointer]);
    text(76, 254, 'ПРЕДМЕТ', 12, COLORS.muted);
    text(404, 254, 'РЕЗУЛЬТАТ', 12, '#b6ef42');
    const input = text(76, 325, 'ВЫБЕРИ\nПРЕДМЕТ', 13).setWordWrapWidth(96);
    const output = text(404, 325, '—', 13, '#b6ef42').setWordWrapWidth(96);
    const chance = text(240, 314, '—', 27, '#b6ef42').setFontStyle('bold');
    text(240, 349, 'ШАНС УСПЕХА', 11, COLORS.muted);
    const target = text(240, 446, 'Выбери предмет внизу', 17);
    const track = this.add.rectangle(240, 485, UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT, 32, 0x28372d)
      .setStrokeStyle(1, 0x536657).setInteractive({ useHandCursor: true });
    const knob = this.add.circle(UPGRADER_SLIDER_LEFT, 485, 17, 0xb6ef42).setStrokeStyle(2, 0xf3edda);
    const slider = this.add.container(0, 0, [track, knob]); this.overlay.add(slider);
    track.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.state !== 'upgrader' || this.upgraderSpin || !this.upgraderSelection || !this.isPointerPressed(p)) return;
      this.upgraderSliderPointer = p.id; this.setUpgraderSlider(p.x / UI_SCALE);
    });
    text(240, 532, 'ТВОИ ПРЕДМЕТЫ', 15, COLORS.muted);
    const items: UpgraderView['items'] = [];
    for (const [index, weapon] of WEAPONS.entries()) {
      const x = 88 + index * 152;
      const button = this.add.rectangle(x, 595, 132, 84, 0x26372d).setStrokeStyle(2, 0x536657)
        .setInteractive({ useHandCursor: true });
      this.overlay.add(button);
      const label = text(x, 595, '', 14);
      this.bindButton(button, () => this.selectUpgraderWeapon(weapon));
      items.push({ weapon, button, label });
    }
    const secretButton = this.add.rectangle(240, 595, 376, 84, 0x3c3020).setStrokeStyle(2, 0xffd36a)
      .setInteractive({ useHandCursor: true });
    this.overlay.add(secretButton);
    const secretLabel = text(240, 595, LAST_CHANCE_NAME.toUpperCase().replace(' ОТЫГРАТЬСЯ', '\nОТЫГРАТЬСЯ'), 17, COLORS.yellow);
    this.bindButton(secretButton, () => this.selectUpgraderWeapon('lastChance'));
    items.push({ weapon: 'lastChance', button: secretButton, label: secretLabel });
    const status = text(240, 680, 'Выбери предмет. Попытки не ограничены.', 15);
    const rollButton = this.add.rectangle(154, 744, 232, 48, 0xb6ef42).setInteractive({ useHandCursor: true });
    const exitButton = this.add.rectangle(360, 744, 160, 48, 0x31473b).setInteractive({ useHandCursor: true });
    this.overlay.add([rollButton, exitButton]);
    const rollLabel = text(154, 744, 'АПГРЕЙД', 19, '#15271e').setFontStyle('bold');
    text(360, 744, 'ВЫЙТИ', 18);
    text(240, 785, 'Esc — выйти после завершения попытки', 12, COLORS.muted);
    this.bindButton(rollButton, () => this.startUpgraderSpin());
    this.bindButton(exitButton, () => this.closeUpgrader());
    this.upgraderView = { input, output, chance, target, status, ring, pointer, slider, knob,
      rollButton, rollLabel, exitButton, items };
    this.refreshUpgrader();
  }

  private upgraderItemLevel(item: UpgraderItem): number {
    return item === 'lastChance' ? this.lastChanceAvailable && !this.hasWeapons() ? 1 : 0 : this.weaponLevel(item);
  }

  private upgraderItemName(item: UpgraderItem): string {
    return item === 'lastChance' ? 'ПОСЛЕДНИЙ\nШАНС' : this.weaponName(item);
  }

  private selectUpgraderWeapon(weapon: UpgraderItem): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon !== 'lastChance' && this.weaponLevel(weapon) >= MAX_WEAPON_LEVEL) {
      this.upgraderView?.status.setText('МАКСИМУМ 10.\nОсобую форму можно получить с VIP.'); return;
    }
    this.upgraderSelection = weapon;
    this.upgraderTargetLevel = weapon === 'lastChance' ? 0 : this.weaponLevel(weapon) + 1;
    this.upgraderResult = undefined; this.lastChanceRewards = [];
    this.refreshUpgrader();
  }

  private setUpgraderSlider(x: number): void {
    if (!this.upgraderSelection || this.upgraderSelection === 'lastChance' || this.upgraderSpin || this.isLastChanceLocked()) return;
    const fraction = Phaser.Math.Clamp((x - UPGRADER_SLIDER_LEFT) / (UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT), 0, 1);
    this.upgraderTargetLevel = this.weaponLevel(this.upgraderSelection) + 1
      + Math.round(fraction * (Math.min(UPGRADER_MAX_LEVEL_GAIN, MAX_WEAPON_LEVEL - this.weaponLevel(this.upgraderSelection)) - 1));
    this.refreshUpgrader();
  }

  private upgraderChance(gain: number): number {
    return Math.max(UPGRADER_MIN_CHANCE, UPGRADER_BASE_CHANCE * UPGRADER_CHANCE_FACTOR ** (gain - 1));
  }

  private drawUpgraderRing(chance: number): void {
    const ring = this.upgraderView!.ring;
    ring.clear().lineStyle(18, 0x27312b).strokeCircle(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, UPGRADER_WHEEL_RADIUS);
    ring.lineStyle(1, 0x536657).strokeCircle(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, 98);
    const start = Math.PI / 2 - Math.PI * chance;
    const green = new Phaser.Display.Color(142, 235, 32);
    const orange = new Phaser.Display.Color(255, 156, 49);
    const segments = 64;
    for (let i = 0; i < segments && chance > 0; i += 1) {
      const warmth = 1 - Math.abs(2 * i / (segments - 1) - 1);
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(green, orange, 100, warmth * 100);
      ring.lineStyle(18, Phaser.Display.Color.GetColor(color.r, color.g, color.b));
      ring.beginPath().arc(UPGRADER_WHEEL_X, UPGRADER_WHEEL_Y, UPGRADER_WHEEL_RADIUS,
        start + Math.PI * 2 * chance * i / segments, start + Math.PI * 2 * chance * (i + 1) / segments).strokePath();
    }
  }

  private refreshUpgrader(): void {
    const view = this.upgraderView;
    if (!view) return;
    const weapon = this.upgraderSelection;
    const secret = weapon === 'lastChance';
    const spinning = this.upgraderSpin !== undefined;
    const locked = this.isLastChanceLocked();
    const current = weapon ? this.upgraderItemLevel(weapon) : 0;
    const chance = secret ? LAST_CHANCE_CHANCE : weapon ? this.upgraderChance(this.upgraderTargetLevel - current) : 0;
    if (!this.upgraderResult || weapon) {
      view.chance.setText(weapon ? `${(chance * 100).toFixed(2)}%` : '—');
      this.drawUpgraderRing(chance);
    }
    view.input.setText(secret ? 'ПОСЛЕДНИЙ\nШАНС' : weapon ? `${this.upgraderItemName(weapon)}\nУР. ${current}` : 'ВЫБЕРИ\nПРЕДМЕТ');
    view.output.setText(secret ? '2 СЛУЧАЙНЫХ\nОРУЖИЯ' : weapon ? `${this.upgraderItemName(weapon)}\nУР. ${this.upgraderTargetLevel}`
      : this.upgraderResult?.won ? this.upgraderResult.weapon === 'lastChance'
        ? this.lastChanceRewards.map(item => this.weaponName(item)).join('\n')
        : `${this.weaponName(this.upgraderResult.weapon)}\nУР. ${this.upgraderResult.level}\n✓ ПОЛУЧЕН` : '—');
    view.target.setText(secret ? 'Выигрыш: 2 оружия · проигрыш: перерыв 60 с'
      : weapon ? `Уровень ${current} → ${this.upgraderTargetLevel}  (+${this.upgraderTargetLevel - current})`
      : 'Выбери предмет внизу');
    view.slider.setVisible(weapon !== undefined && !secret).setAlpha(spinning ? 0.4 : 1);
    if (weapon && !secret) view.knob.x = UPGRADER_SLIDER_LEFT + (this.upgraderTargetLevel - current - 1)
      / Math.max(1, Math.min(UPGRADER_MAX_LEVEL_GAIN, MAX_WEAPON_LEVEL - current) - 1) * (UPGRADER_SLIDER_RIGHT - UPGRADER_SLIDER_LEFT);
    for (const item of view.items) {
      const level = this.upgraderItemLevel(item.weapon);
      item.button.setVisible(level > 0).setAlpha(spinning ? 0.4 : 1)
        .setStrokeStyle(2, item.weapon === weapon ? 0xb6ef42 : 0x536657);
      item.label.setVisible(level > 0).setText(item.weapon === 'lastChance'
        ? 'ПОСЛЕДНИЙ ШАНС\nОТЫГРАТЬСЯ' : `${this.weaponName(item.weapon)}\n${level >= MAX_WEAPON_LEVEL ? 'МАКСИМУМ' : `УРОВЕНЬ ${level}`}`);
    }
    view.rollButton.setAlpha(weapon && !spinning && !locked ? 1 : 0.35);
    view.rollLabel.setText(spinning ? 'КРУТИТСЯ…' : locked ? 'ПЕРЕРЫВ' : secret ? 'ДЕПНУТЬ' : 'АПГРЕЙД');
    view.exitButton.setAlpha(spinning || locked ? 0.35 : 1);
    view.status.setText(locked ? `ПОСЛЕДНИЙ ШАНС ПРОИГРАН.\nПродолжение через ${this.lastChanceLockSeconds()} с.`
      : spinning ? 'Стрелка решает исход. Дождись остановки.'
      : secret ? 'Шанс 50%. Предмет расходуется за одну попытку.'
      : this.lastChanceAvailable ? 'ВСЁ ОРУЖИЕ ПОТЕРЯНО.\nОткрыт секретный предмет — последний шанс!'
      : this.upgraderResult?.weapon === 'lastChance' ? this.upgraderResult.won
        ? 'ОТЫГРАЛСЯ! Получены два разных оружия уровня 1.'
        : 'Минутный перерыв закончился.\nТеперь можно выйти и продолжить без оружия.'
      : this.upgraderResult ? this.upgraderResult.won
        ? 'УСПЕХ! Предмет улучшен и возвращён в инвентарь.'
        : !this.hasWeapons()
          ? 'ПРОИГРЫШ. Предметов не осталось.\nНажми «Выйти», чтобы продолжить без оружия.'
          : 'ПРОИГРЫШ. Предмет потерян.\nВыбери другой или выйди в игру.'
        : !this.hasWeapons()
          ? 'Предметов нет. Нажми «Выйти».\nНовое оружие можно получить за уровень игрока.'
          : 'Выбери предмет. Попытки не ограничены.');
  }

  private startUpgraderSpin(): void {
    const weapon = this.upgraderSelection;
    if (this.state !== 'upgrader' || !weapon || this.upgraderSpin || this.isLastChanceLocked() || this.upgraderItemLevel(weapon) === 0) return;
    if (weapon !== 'lastChance' && this.weaponLevel(weapon) >= MAX_WEAPON_LEVEL) return;
    const chance = weapon === 'lastChance' ? LAST_CHANCE_CHANCE
      : this.upgraderChance(this.upgraderTargetLevel - this.weaponLevel(weapon));
    const from = Phaser.Math.Angle.Normalize(this.upgraderView!.pointer.rotation);
    // Равномерная конечная точка. Исход определяется той же дугой, которая нарисована на экране.
    const end = Math.random() * Math.PI * 2;
    const travel = Math.PI * 2 * UPGRADER_SPIN_TURNS + Phaser.Math.Angle.Normalize(end - from);
    this.upgraderSpin = { weapon, level: this.upgraderTargetLevel, chance, from, travel, elapsed: 0 };
    this.upgraderSliderPointer = null; this.refreshUpgrader();
  }

  private updateUpgraderSpin(seconds: number): void {
    const spin = this.upgraderSpin;
    if (!spin || !this.upgraderView) return;
    spin.elapsed = Math.min(UPGRADER_SPIN_SECONDS, spin.elapsed + seconds);
    const progress = spin.elapsed / UPGRADER_SPIN_SECONDS;
    this.upgraderView.pointer.rotation = spin.from + spin.travel * (1 - (1 - progress) ** 3);
    if (progress < 1) return;
    const won = Math.abs(Phaser.Math.Angle.Wrap(this.upgraderView.pointer.rotation - Math.PI / 2)) <= Math.PI * spin.chance;
    if (spin.weapon === 'lastChance') {
      this.lastChanceAvailable = false;
      if (won) {
        this.lastChanceRewards = Phaser.Utils.Array.Shuffle([...WEAPONS]).slice(0, LAST_CHANCE_REWARD_COUNT);
        for (const weapon of this.lastChanceRewards) this.setWeaponLevel(weapon, 1);
      } else {
        this.lastChanceLockedUntil = Date.now() + LAST_CHANCE_LOCK_MS;
        this.lastLockDisplayedSecond = -1;
        try { localStorage.setItem(LAST_CHANCE_LOCK_KEY, String(this.lastChanceLockedUntil)); }
        catch { /* Если хранилище недоступно, перерыв сохраняется в текущей странице. */ }
        this.stopPointerControls();
      }
      this.input.keyboard?.resetKeys();
    } else {
      this.setWeaponLevel(spin.weapon, won ? spin.level : 0);
      if (!won && !this.hasWeapons()) this.lastChanceAvailable = true;
    }
    this.upgraderResult = { weapon: spin.weapon, level: spin.level, won };
    this.upgraderSpin = undefined; this.upgraderSelection = undefined;
    this.refreshUpgrader();
  }

  private closeUpgrader(): void {
    if (this.state !== 'upgrader' || this.upgraderSpin || this.isLastChanceLocked()) return;
    this.overlay.destroy(); this.upgraderView = undefined; this.upgraderSelection = undefined;
    this.upgraderResult = undefined; this.upgraderSliderPointer = null;
    this.state = 'playing'; this.tweens.resumeAll(); this.input.keyboard?.resetKeys();
    this.stopPointerControls(); this.updateUpgraderObject(); this.updateHud();
  }

  private chooseUpgrade(index: number): void {
    const weapon = this.upgradeChoices[index];
    if (this.state !== 'upgrading' || !weapon) return;
    this.setWeaponLevel(weapon, this.weaponLevel(weapon) + 1);
    this.upgradeChoices = [];
    this.overlay.destroy();
    this.state = 'playing';
    this.tweens.resumeAll();
    this.input.keyboard?.resetKeys();
    this.updateHud();
  }

  private weaponLevel(weapon: WeaponChoice): number {
    return weapon === 'bazooka' ? this.bazookaLevel : weapon === 'djigan' ? this.companionLevel : this.luxLevel;
  }

  private weaponName(weapon: WeaponChoice): string {
    if (this.immortalWeapons.has(weapon)) return weapon === 'bazooka' ? 'КАРТОШКАМЁТ' : weapon === 'djigan' ? 'ТИМАТИ' : 'TRUE ADAM';
    return weapon === 'bazooka' ? 'БАЗУКА' : weapon === 'djigan' ? 'ДЖИГАН' : 'ЛУКСМАКСИНГ';
  }

  private hasWeapons(): boolean {
    return WEAPONS.some(weapon => this.weaponLevel(weapon) > 0);
  }

  private setWeaponLevel(weapon: WeaponChoice, level: number): void {
    level = Phaser.Math.Clamp(level, 0, MAX_WEAPON_LEVEL);
    if (level === 0) this.immortalWeapons.delete(weapon);
    if (level > 0) this.lastChanceAvailable = false;
    if (weapon === 'bazooka') {
      this.bazookaLevel = level;
      this.bazooka.setVisible(level > 0);
      const stats = this.bazookaStats(Math.max(1, level));
      this.shotCooldown = this.immortalWeapons.has('bazooka') ? POTATO_SHOT_COOLDOWN : stats.shotCooldown;
      this.blastRadius = stats.blastRadius;
      this.salvoRockets = stats.salvoRockets;
      this.reload = Math.min(this.reload, this.shotCooldown);
      if (level === 0) {
        this.rockets.forEach(rocket => rocket.body.destroy()); this.rockets = []; this.reload = 0;
      }
    } else if (weapon === 'djigan') {
      this.companionLevel = level;
      if (level > 0) {
        if (!this.companion) this.createCompanion();
        this.companionReload = Math.min(this.companionReload, this.companionCooldown(level));
      } else {
        this.companion?.destroy(); this.companion = undefined; this.companionGun = undefined;
        this.bullets.forEach(bullet => bullet.body.destroy()); this.bullets = []; this.companionReload = 0;
      }
    } else {
      this.luxLevel = level; this.auraIn = 0;
      if (level > 0) {
        const { radius } = this.luxStats(level);
        if (!this.aura) this.aura = this.add.circle(this.player.x, this.player.y, radius, 0xbe8bff, 0.1)
          .setStrokeStyle(2, 0xd8baff, 0.6).setDepth(0.5).addToDisplayList(this.world);
        else this.aura.setRadius(radius);
      } else { this.aura?.destroy(); this.aura = undefined; }
    }
    this.refreshImmortalSkin(); this.updateHud();
  }

  private showUpgradeChoices(): void {
    const choices = WEAPONS.filter(weapon => this.weaponLevel(weapon) < MAX_WEAPON_LEVEL);
    if (choices.length === 0) {
      this.floatText(this.player.x, this.player.y - 40, `УРОВЕНЬ ${this.level} · оружие на максимуме`, COLORS.yellow);
      return;
    }
    this.stopPointerControls();
    this.state = 'upgrading';
    this.upgradeChoices = Phaser.Utils.Array.Shuffle(choices).slice(0, 3);
    this.tweens.pauseAll();
    const centerX = UI_WIDTH / 2;
    const shade = this.add.rectangle(centerX, UI_HEIGHT / 2, UI_WIDTH, UI_HEIGHT, 0x0e1d17, 0.92).setInteractive();
    const heading = this.add.text(centerX, 40, `УРОВЕНЬ ${this.level}\nВЫБЕРИ ОРУЖИЕ`, {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '26px', fontStyle: 'bold', color: COLORS.yellow, align: 'center',
    }).setOrigin(0.5, 0);
    const hint = this.add.text(centerX, 112, 'Прокачай оружие или найми компаньона.\nОдин выбор за уровень.', {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: COLORS.cream, align: 'center',
    }).setOrigin(0.5, 0);
    this.overlay = this.add.container(0, 0, [shade, heading, hint]).setDepth(10).addToDisplayList(this.ui);
    const next = this.bazookaStats(this.bazookaLevel + 1);
    const auraNext = this.luxStats(this.luxLevel + 1);
    for (let index = 0; index < 3; index += 1) {
      const y = 246 + index * 192;
      const weapon = this.upgradeChoices[index];
      const available = weapon !== undefined;
      const hiring = weapon !== undefined && this.weaponLevel(weapon) === 0;
      const card = this.add.rectangle(centerX, y, 432, 172, 0x253c30)
        .setStrokeStyle(2, available ? 0xffd36a : 0x57704e);
      if (available) {
        card.setInteractive({ useHandCursor: true });
        card.on('pointerover', () => card.setFillStyle(0x36523c));
        card.on('pointerout', () => card.setFillStyle(0x253c30));
        this.bindButton(card, () => this.chooseUpgrade(index));
      }
      const title = this.add.text(40, y - 72, weapon ? this.weaponName(weapon) : '—', {
        resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '21px', fontStyle: 'bold', color: COLORS.yellow,
      });
      const category = this.add.text(40, y - 43, weapon === 'djigan' ? 'КОМПАНЬОН' : weapon === 'lux' ? 'ОРУЖИЕ · АУРА' : 'ОРУЖИЕ', {
        resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '12px', color: COLORS.muted,
      });
      const description = this.add.text(40, y - 20, weapon === 'bazooka'
        ? hiring ? `Получить базуку · уровень 1\nПерезарядка: ${SHOT_COOLDOWN.toFixed(2)} с\nРадиус: ${BLAST_RADIUS}\nРакет: 1`
          : `Уровень ${this.bazookaLevel} → ${this.bazookaLevel + 1}\nПерезарядка: ${this.shotCooldown.toFixed(2)} → ${next.shotCooldown.toFixed(2)} с\nРадиус: ${this.blastRadius} → ${next.blastRadius}\nРакет: ${this.salvoRockets} → ${next.salvoRockets}`
        : weapon === 'djigan'
          ? `${hiring ? 'Нанять · уровень 1' : `Уровень ${this.companionLevel} → ${this.companionLevel + 1}`}\nХодит рядом, стреляет сам\nПерезарядка:\n${hiring ? `${DJIGAN_SHOT_COOLDOWN.toFixed(2)} с` : `${this.companionCooldown(this.companionLevel).toFixed(2)} → ${this.companionCooldown(this.companionLevel + 1).toFixed(2)} с`}`
          : weapon === 'lux'
            ? `${hiring ? 'Получить ауру · уровень 1' : `Уровень ${this.luxLevel} → ${this.luxLevel + 1}`}\nРадиус: ${hiring ? auraNext.radius : `${this.luxStats(this.luxLevel).radius} → ${auraNext.radius}`}\nУрон за импульс: ${hiring ? auraNext.damage : `${this.luxStats(this.luxLevel).damage} → ${auraNext.damage}`}\nИмпульс каждые ${LUX_TICK_INTERVAL.toFixed(2)} с`
          : 'Нет другого оружия', {
        resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: COLORS.cream,
        lineSpacing: 4, wordWrap: { width: 392 },
      });
      const keyHint = this.add.text(440, y - 67, available ? `[ ${index + 1} ] ${hiring ? weapon === 'djigan' ? 'НАНЯТЬ' : 'ВЗЯТЬ' : 'ПРОКАЧАТЬ'}` : 'ПУСТО', {
        resolution: UI_SCALE, fontFamily: 'monospace', fontSize: '14px', color: available ? COLORS.yellow : COLORS.muted,
      }).setOrigin(1, 0);
      this.overlay.add([card, title, category, description, keyHint]);
    }
  }

  private updateHud(): void {
    const time = Math.floor(this.elapsed);
    this.hud.setText(`ЧИПСЫ ${this.score}    ЗОМБИ ${this.kills}\nВРЕМЯ ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}    РЕКОРД ${this.bestScore}`);
    this.updateDroneAimPreview();
    this.crystalInteract.setVisible(this.state === 'playing' && this.nearbyPowerCrystal() !== undefined);
    this.updateObjectiveIndicators();
    this.statusText.setText(this.helper ? `${this.helperName(this.helper.kind)} · ${this.helperEffect(this.helper.kind)} · ${Math.ceil(this.helper.remaining)} с`
      : this.playerSlowed ? 'ВАМПИР: ЗАМЕДЛЕНИЕ И ВЫСАСЫВАНИЕ ХП' : '');
    this.levelText.setText(`УР. ${this.level} · XP ${this.experience}/${this.nextLevelXp} · Б ${this.bazookaLevel || '—'}${this.immortalWeapons.has('bazooka') ? '★' : ''} · Д ${this.companionLevel || '—'}${this.immortalWeapons.has('djigan') ? '★' : ''} · А ${this.luxLevel || '—'}${this.immortalWeapons.has('lux') ? '★' : ''}`);
    this.healthBar.clear();
    for (let i = 0; i < MAX_HEALTH; i += 1) {
      this.healthBar.fillStyle(i < this.health ? 0x95b879 : 0x31473b).fillRoundedRect(84 + i * 13, 119, 10, 8, 2);
    }
    this.reloadBar.clear().fillStyle(0x31473b).fillRect(292, 120, 172, 5);
    this.reloadBar.fillStyle(0xffd36a).fillRect(292, 120, this.bazookaLevel > 0
      ? 172 * Phaser.Math.Clamp(1 - this.reload / this.shotCooldown, 0, 1) : 0, 5);
  }

  private updateObjectiveIndicators(): void {
    this.objectiveIndicators.forEach(indicator => indicator.body.setVisible(false));
    if (this.state !== 'playing') return;
    const targets = [
      ...this.coffins.map(coffin => ({ body: coffin.body, code: 'Г', color: 0xffd36a })),
      ...(this.upgrader ? [{ body: this.upgrader, code: 'А', color: 0xb6ef42 }] : []),
      ...this.powerCrystalPickups.map(body => ({ body, code: 'К', color: 0xb987ff })),
    ];
    const centerX = (ARENA.left + ARENA.right) / 2;
    const centerY = (ARENA.top + ARENA.bottom) / 2;
    const halfWidth = (ARENA.right - ARENA.left) / 2 - OBJECTIVE_ARROW_PADDING;
    const halfHeight = (ARENA.bottom - ARENA.top) / 2 - OBJECTIVE_ARROW_PADDING;
    let used = 0;
    for (const target of targets) {
      const point = this.cameras.main.matrixCombined.transformPoint(target.body.x, target.body.y);
      point.x /= UI_SCALE; point.y /= UI_SCALE;
      if (point.x >= ARENA.left && point.x <= ARENA.right && point.y >= ARENA.top && point.y <= ARENA.bottom) continue;
      const dx = point.x - centerX; const dy = point.y - centerY;
      const scale = Math.min(halfWidth / Math.abs(dx), halfHeight / Math.abs(dy));
      let x = centerX + dx * scale; let y = centerY + dy * scale;
      const verticalEdge = Math.abs(x - centerX) >= halfWidth - 1;
      const shift = (verticalEdge ? y > centerY : x > centerX) ? -OBJECTIVE_ARROW_SPACING : OBJECTIVE_ARROW_SPACING;
      // Соседние цели получают отдельные метки, даже если лежат в одном направлении.
      for (let i = 0; i < used; i += 1) {
        if (Phaser.Math.Distance.Between(x, y, this.objectiveIndicators[i].body.x, this.objectiveIndicators[i].body.y) >= OBJECTIVE_ARROW_SPACING) continue;
        if (verticalEdge) y = Phaser.Math.Clamp(y + shift, centerY - halfHeight, centerY + halfHeight);
        else x = Phaser.Math.Clamp(x + shift, centerX - halfWidth, centerX + halfWidth);
      }
      if (used === this.objectiveIndicators.length) this.objectiveIndicators.push(this.createObjectiveIndicator());
      const indicator = this.objectiveIndicators[used++];
      indicator.body.setPosition(x, y).setVisible(true);
      indicator.arrow.setFillStyle(target.color).setRotation(Math.atan2(point.y - y, point.x - x));
      indicator.label.setText(target.code).setColor(`#${target.color.toString(16).padStart(6, '0')}`);
    }
  }

  private createObjectiveIndicator(): ObjectiveIndicator {
    const arrow = this.add.triangle(0, 0, 0, 0, 0, 12, 14, 6, 0xffd36a).setStrokeStyle(1, 0x15271e);
    const label = this.add.text(0, 14, '', { resolution: UI_SCALE, fontFamily: 'system-ui', fontSize: '10px',
      fontStyle: 'bold', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const body = this.add.container(0, 0, [arrow, label]).setDepth(7.5).setVisible(false).addToDisplayList(this.ui);
    return { body, arrow, label };
  }

  private floatText(x: number, y: number, label: string, color: string): void {
    const text = this.add.text(x, y, label, {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold', color,
      stroke: '#15271e', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(5).addToDisplayList(this.world);
    this.tweens.add({ targets: text, y: y - 26, alpha: 0, duration: 650, onComplete: () => text.destroy() });
  }

  private togglePause(): void {
    if (this.state === 'playing') {
      this.state = 'paused'; this.tweens.pauseAll();
      this.showOverlay('ПЕРЕКУС?', 'Игра на паузе.\n\nP / Esc / Enter — продолжить\nR — начать новый забег', 'ПРОДОЛЖИТЬ');
    } else if (this.state === 'paused') {
      this.overlay.destroy(); this.state = 'playing'; this.tweens.resumeAll();
      this.input.keyboard?.resetKeys();
    }
  }

  private endRound(): void {
    this.state = 'ended'; this.updateHud();
    this.showOverlay('ЗОМБИ ДОБРАЛИСЬ ДО ТЕБЯ',
      `Ты продержался ${Math.floor(this.elapsed)} сек.\n\nСъедено чипсов: ${this.score}\nРекорд: ${this.bestScore}\nПобеждено зомби: ${this.kills}\n\nЕщё один забег? R / Enter — заново.`, 'ЕЩЁ РАЗ');
  }

  private showOverlay(title: string, message: string, buttonLabel: string): Phaser.GameObjects.Text {
    this.stopPointerControls();
    const centerX = UI_WIDTH / 2;
    const centerY = UI_HEIGHT / 2;
    const shade = this.add.rectangle(centerX, centerY, UI_WIDTH, UI_HEIGHT, 0x0e1d17, 0.88).setInteractive();
    const panel = this.add.rectangle(centerX, centerY, 448, 620, 0x1b2e25).setStrokeStyle(2, 0x57704e);
    const heading = this.add.text(centerX, 122, title, {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '26px', fontStyle: 'bold', color: COLORS.yellow,
      align: 'center', wordWrap: { width: 408 },
    }).setOrigin(0.5, 0);
    const body = this.add.text(centerX, 206, message, {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '20px', color: COLORS.cream, align: 'center', lineSpacing: 8,
      wordWrap: { width: 396 },
    }).setOrigin(0.5, 0);
    const button = this.add.rectangle(centerX, 646, 360, 60, 0xffd36a).setInteractive({ useHandCursor: true });
    const label = this.add.text(centerX, 646, buttonLabel, {
      resolution: UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#1b2e25',
    }).setOrigin(0.5);
    button.on('pointerover', () => button.setFillStyle(0xffe6a5));
    button.on('pointerout', () => button.setFillStyle(0xffd36a));
    this.bindButton(button, () => {
      if (this.state === 'ready') this.startRound();
      else if (this.state === 'paused') this.togglePause();
      else if (this.state === 'ended') this.scene.restart();
    });
    this.overlay = this.add.container(0, 0, [shade, panel, heading, body, button, label]).setDepth(10).addToDisplayList(this.ui);
    return body;
  }

  private readLastChanceLock(): number {
    try {
      const saved = Number(localStorage.getItem(LAST_CHANCE_LOCK_KEY));
      return Number.isSafeInteger(saved) && saved > Date.now() ? saved : 0;
    } catch { return 0; }
  }

  private isLastChanceLocked(): boolean {
    return this.lastChanceLockedUntil > Date.now();
  }

  private lastChanceLockSeconds(): number {
    return Math.max(0, Math.ceil((this.lastChanceLockedUntil - Date.now()) / 1000));
  }

  private showLastChanceLock(): void {
    this.state = 'locked';
    this.lockMessage = this.showOverlay('МИНУТНЫЙ ПЕРЕРЫВ', '', 'ПОДОЖДИ…');
    this.updateLastChanceLock();
  }

  private updateLastChanceLock(): void {
    this.input.keyboard?.resetKeys();
    const seconds = this.lastChanceLockSeconds();
    if (seconds === this.lastLockDisplayedSecond) return;
    this.lastLockDisplayedSecond = seconds;
    if (this.upgraderView) this.refreshUpgrader();
    else this.lockMessage?.setText(`Последний шанс проигран.\n\nПродолжение через ${seconds} с.\n\nПерерыв идёт по реальному времени\nи сохраняется при обновлении страницы.`);
  }

  private difficulty(): number {
    return Phaser.Math.Clamp(this.elapsed / DIFFICULTY_RAMP_SECONDS, 0, 1);
  }

  private spawnInterval(): number {
    const minute = Math.floor(this.elapsed / 60);
    return Math.max(MIN_SPAWN_INTERVAL, SPAWN_INTERVAL / (1 + minute * SPAWN_MINUTE_GAIN));
  }

  private enemyLimit(): number {
    return Math.min(MAX_ZOMBIES, INITIAL_ENEMY_LIMIT + Math.floor(this.elapsed / 60) * ENEMY_LIMIT_PER_MINUTE);
  }

  private vampireSpawnChance(): number {
    return VAMPIRE_SPAWN_CHANCE / (this.elapsed < VAMPIRE_EARLY_SECONDS ? VAMPIRE_EARLY_SPAWN_FACTOR : 1);
  }

  private readBestScore(): number {
    try {
      const saved = Number(localStorage.getItem(BEST_SCORE_KEY));
      return Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
    } catch { return 0; }
  }

  private saveBestScore(): void {
    if (this.score <= this.bestScore) return;
    this.bestScore = Math.max(this.score, this.readBestScore());
    try { localStorage.setItem(BEST_SCORE_KEY, String(this.bestScore)); }
    catch { /* Если хранилище недоступно, рекорд остаётся до закрытия игры. */ }
  }

  private distance(a: Phaser.GameObjects.Container, b: Phaser.GameObjects.Container): number {
    return Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
  }
}
