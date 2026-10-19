import type Phaser from 'phaser';
import type { Enemy as Zombie } from './Enemy';

export type Keys = Record<'up' | 'down' | 'left' | 'right' | 'start' | 'restart' | 'pause' | 'escape' | 'interact' | 'upgrade1' | 'upgrade2' | 'upgrade3', Phaser.Input.Keyboard.Key>;
export type Ace = { card: Phaser.GameObjects.Container; shield: Phaser.GameObjects.Arc; health: number };
export type ZombieKind = 'normal' | 'vampire' | 'vip' | 'mega' | 'chair' | 'healer';
export type AceSwipe = { zombie: Zombie; pointerId: number; startX: number; startY: number; lastX: number; lastY: number;
  travel: number; bounds: Phaser.Geom.Rectangle };
export type Rocket = { body: Phaser.GameObjects.Container; vx: number; vy: number; life: number; radius: number; damage: number; color: number };
export type Bullet = { body: Phaser.GameObjects.Arc; vx: number; vy: number; life: number; damage: number };
export type HelperKind = 'lenin' | 'mafanya' | 'woman';
export type Helper = { body: Phaser.GameObjects.Container; kind: HelperKind; remaining: number; healIn: number };
export type LevelZone = { body: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text; progress: Phaser.GameObjects.Graphics; held: number; life: number };
export type Coffin = { body: Phaser.GameObjects.Container; label: Phaser.GameObjects.Text; life: number };
export type ObjectiveIndicator = { body: Phaser.GameObjects.Container; arrow: Phaser.GameObjects.Triangle; label: Phaser.GameObjects.Text };
export type FlyingDrone = { body: Phaser.GameObjects.Container; marker: Phaser.GameObjects.Arc;
  targetX: number; targetY: number; radius: number; damage: number };
export type WeaponChoice = 'bazooka' | 'djigan' | 'lux';
export type UpgraderItem = WeaponChoice | 'lastChance';
export type State = 'ready' | 'playing' | 'paused' | 'upgrading' | 'upgrader' | 'crystal' | 'locked' | 'ended';
export type UpgraderView = {
  input: Phaser.GameObjects.Text; output: Phaser.GameObjects.Text;
  chance: Phaser.GameObjects.Text; target: Phaser.GameObjects.Text; status: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Graphics; pointer: Phaser.GameObjects.Container;
  slider: Phaser.GameObjects.Container; knob: Phaser.GameObjects.Arc;
  rollButton: Phaser.GameObjects.Rectangle; rollLabel: Phaser.GameObjects.Text;
  exitButton: Phaser.GameObjects.Rectangle;
  items: { weapon: UpgraderItem; button: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }[];
};

