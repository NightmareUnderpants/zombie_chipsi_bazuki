import { playCue } from '../combatEffects';
import { BOSSES, HORDE_TIMES, MEGA_TIMES, STAFF, STAFF_INTERVAL, type Staff } from '../settings/factory';
import Phaser from 'phaser';
import {
  BLUE_ZOMBIE_CHANCE,
  BLUE_ZOMBIE_FIRST_SECONDS,
  CHAIR_FIRST_SPAWN_MAX,
  CHAIR_FIRST_SPAWN_MIN,
  CHAIR_RADIUS,
  CHAIR_SPAWN_MAX,
  CHAIR_SPAWN_MIN,
  DIFFICULTY_RAMP_SECONDS,
  ENEMY_LIMIT_PER_MINUTE,
  INITIAL_ENEMY_LIMIT,
  INITIAL_SPAWN_DELAY,
  MAX_CHAIRS,
  MAX_HEALERS,
  MAX_MEGA_ZOMBIES,
  MAX_VAMPIRES,
  MAX_ZOMBIES,
  MEGA_SPAWN_CHANCE,
  MIN_SPAWN_DISTANCE,
  MIN_SPAWN_INTERVAL,
  SPAWN_INTERVAL,
  SPAWN_MINUTE_GAIN,
  SPAWN_WAVE_DURATION,
  SPAWN_WAVE_MULTIPLIER,
  HEALER_CHANCE,
  HEALER_FIRST_SECONDS,
  VAMPIRE_EARLY_SECONDS,
  VAMPIRE_EARLY_SPAWN_FACTOR,
  VAMPIRE_FIRST_SPAWN_SECONDS,
  VAMPIRE_SPAWN_CHANCE,
  VIP_FIRST_SECONDS,
  VIP_ENEMY_SPAWN_RATE,
  VIP_RADIUS,
  VIP_REDUCED_SPAWN_SECONDS,
  VIP_SPAWN_DISTANCE,
  ZOMBIE_RADIUS,
} from '../settings/enemies';
import { PLAYER_RADIUS } from '../settings/player';
import { WORLD } from '../settings/world';
import { floatText } from '../ui/floatText';
import type { Player } from '../player/Player';
import { Enemy, type EnemyKind } from './Enemy';

interface SpawnHooks {
  elapsed(): number;
  phase(): 1 | 2;
  removeZombie(index: number): void;
  onSpawn(): void;
}

export class EnemySpawner {
  private nextStaff = STAFF.courier.at;
  private introduced = new Set<Staff>();
  private vipCount = 0;
  private nextVipAt = VIP_FIRST_SECONDS;
  private nextChairAt: number;
  private spawnIn = INITIAL_SPAWN_DELAY;
  private reducedSpawnFor?: Enemy;
  private reducedSpawnUntil = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly zombies: Enemy[], private readonly hooks: SpawnHooks) {
    this.nextChairAt = Phaser.Math.Between(CHAIR_FIRST_SPAWN_MIN, CHAIR_FIRST_SPAWN_MAX);
  }

  private get elapsed(): number { return this.hooks.elapsed(); }

  createZombie(x: number, y: number, kind: EnemyKind, blue = false): Enemy {
    return new Enemy(this.scene, this.world, x, y, kind, this.difficulty(), this.vipCount, blue);
  }
  updateEvents(seconds: number): void {
    if (this.reducedSpawnFor && this.elapsed >= this.reducedSpawnUntil && this.reducedSpawnFor.boss !== 5) {
      const index = this.zombies.indexOf(this.reducedSpawnFor);
      if (index >= 0) this.hooks.removeZombie(index);
    }
    if (this.elapsed >= this.nextVipAt) this.spawnVip();
    if (this.elapsed >= BOSSES[4].at && !this.reducedSpawnFor) return;
    this.nextChairAt += seconds * (1 - this.spawnRate());
    if (this.elapsed >= this.nextChairAt) this.spawnChair();
  }
  updateSpawn(seconds: number): void {
    this.spawnIn -= seconds * this.spawnRate();
    if (this.spawnIn <= 0) { this.spawnZombie(); this.spawnIn = this.spawnInterval(); }
  }

  onEnemyRemoved(enemy: Enemy): void {
    if (this.reducedSpawnFor === enemy) this.reducedSpawnFor = undefined;
  }

  private spawnRate(): number {
    if (this.reducedSpawnFor && this.elapsed < this.reducedSpawnUntil) return VIP_ENEMY_SPAWN_RATE;
    return this.breakTime() ? 0.5 : 1;
  }
  private breakTime(): boolean {
    return (this.elapsed >= 330 && this.elapsed < 360) || (this.elapsed >= 810 && this.elapsed < 840);
  }

  private staffChoice(): Staff | undefined {
    if (this.breakTime() || this.elapsed < this.nextStaff && this.introduced.size === 3) return;
    const available = (Object.keys(STAFF) as Staff[]).filter(kind => {
      if (this.reducedSpawnFor?.boss === 5 && kind !== 'lid') return false;
      if (kind === 'courier' && ((this.elapsed >= 540 && this.elapsed < 570) || this.reducedSpawnFor?.boss === 4)) return false;
      return this.elapsed >= STAFF[kind].at && this.zombies.filter(e => e.kind === kind).length < STAFF[kind].limit;
    });
    const first = available.find(kind => !this.introduced.has(kind));
    if (!first && (this.elapsed < this.nextStaff || !available.length)) return;
    const kind = first ?? Phaser.Utils.Array.GetRandom(available);
    this.introduced.add(kind);
    this.nextStaff = this.elapsed + STAFF_INTERVAL;
    return kind;
  }

  summonPair(): void {
    this.spawnAtEdge('normal');
    this.spawnAtEdge('normal');
  }

  private spawnZombie(): void {
    if (this.zombies.length >= this.enemyLimit()) return;
    if (this.elapsed >= BOSSES[4].at && !this.reducedSpawnFor) return this.spawnAtEdge('normal');
    const staff = this.staffChoice();
    if (staff) return this.spawnAtEdge(staff);
    const active = (at: number) => this.elapsed >= at && this.elapsed < at + SPAWN_WAVE_DURATION;
    const normalWave = HORDE_TIMES.some(active);
    const megaWave = MEGA_TIMES.some(active);
    const roll = Math.random();
    const vampireChance = this.vampireSpawnChance();
    const megaRate = megaWave ? SPAWN_WAVE_MULTIPLIER : 1;
    const megaChance = this.hooks.phase() === 2 ? MEGA_SPAWN_CHANCE * megaRate : 0;
    const mega = roll >= vampireChance && roll < vampireChance + megaChance
      && this.zombies.filter(zombie => zombie.kind === 'mega').length < MAX_MEGA_ZOMBIES * megaRate;
    if (normalWave && this.elapsed < MEGA_TIMES[1]) {
      for (let i = 0; i < SPAWN_WAVE_MULTIPLIER; i++) this.spawnAtEdge('normal');
    } else if (mega) {
      this.spawnAtEdge('mega');
    } else if (normalWave && roll >= vampireChance) {
      for (let i = 0; i < SPAWN_WAVE_MULTIPLIER; i += 1) this.spawnAtEdge('normal');
    } else if (this.elapsed >= VAMPIRE_FIRST_SPAWN_SECONDS && roll < vampireChance
      && this.zombies.filter(zombie => zombie.kind === 'vampire').length < MAX_VAMPIRES) {
      this.spawnAtEdge('vampire');
    } else if (!megaWave && this.elapsed >= HEALER_FIRST_SECONDS
      && roll >= vampireChance + megaChance && roll < vampireChance + megaChance + HEALER_CHANCE
      && this.zombies.filter(zombie => zombie.kind === 'healer').length < MAX_HEALERS) {
      this.spawnAtEdge('healer');
    } else {
      this.spawnAtEdge('normal');
    }
  }

  private spawnAtEdge(kind: EnemyKind): void {
    if (this.zombies.length >= this.enemyLimit()) return;
    const view = this.scene.cameras.main.worldView;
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
    const blue = kind === 'normal' && this.elapsed >= BLUE_ZOMBIE_FIRST_SECONDS && Math.random() < BLUE_ZOMBIE_CHANCE;
    this.zombies.push(this.createZombie(x, y, kind, blue));
    this.hooks.onSpawn();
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
    this.nextVipAt = BOSSES[this.vipCount]?.at ?? Infinity;
    if (this.zombies.length >= this.enemyLimit()) {
      // Сохраняем живых VIP: их награду нельзя потерять из-за следующего появления.
      const ordinary = this.zombies.findIndex(zombie => zombie.kind !== 'vip');
      if (ordinary >= 0) this.hooks.removeZombie(ordinary);
      else { this.vipCount -= 1; return; }
    }
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * VIP_SPAWN_DISTANCE, WORLD.left + VIP_RADIUS, WORLD.right - VIP_RADIUS);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * VIP_SPAWN_DISTANCE, WORLD.top + VIP_RADIUS, WORLD.bottom - VIP_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < MIN_SPAWN_DISTANCE) {
      x = this.player.x + (this.player.x < WORLD.right / 2 ? VIP_SPAWN_DISTANCE : -VIP_SPAWN_DISTANCE);
      y = Phaser.Math.Clamp(this.player.y, WORLD.top + VIP_RADIUS, WORLD.bottom - VIP_RADIUS);
    }
    playCue(this.scene, 'boss');
    const vip = this.createZombie(x, y, 'vip');
    this.zombies.push(vip);
    this.reducedSpawnFor = vip;
    this.reducedSpawnUntil = BOSSES[this.vipCount - 1].at + VIP_REDUCED_SPAWN_SECONDS;
    floatText(this.scene, this.world, this.player.x, this.player.y - 60, `VIP: ${BOSSES[this.vipCount - 1].name.toUpperCase()}!`, '#ff9b86');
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

}
