import { updateVisibility } from '../shared/updateVisibility';
import { STAFF, type Staff } from '../settings/factory';
import { updateFactoryEnemy } from './updateFactoryEnemy';
import Phaser from 'phaser';
import { ACE_BLAST_COLOR, ACE_BLAST_DAMAGE, ACE_BLAST_RADIUS } from '../settings/ace';
import { ENEMY_ATTACK_FLASH_DURATION, ENEMY_HIT_EFFECT, SHIELD_HIT_EFFECT } from '../settings/effects';
import {
  CHAIR_CONTACT_DAMAGE,
  CHAIR_XP,
  MEGA_ATTACK_COOLDOWN,
  MEGA_ATTACK_DAMAGE,
  MEGA_ATTACK_RADIUS,
  MEGA_ATTACK_WINDUP,
  MEGA_FIRST_SPAWN_SECONDS,
  MEGA_XP,
  HEALER_XP,
  VAMPIRE_DRAIN_DAMAGE,
  VAMPIRE_DRAIN_INTERVAL,
  VAMPIRE_TETHER_DISTANCE,
  VAMPIRE_XP,
  VIP_ATTACK_COOLDOWN,
  VIP_ATTACK_DAMAGE,
  VIP_ATTACK_RADIUS,
  VIP_ATTACK_WINDUP,
  VIP_DIAGONAL_COOLDOWN,
  VIP_DIAGONAL_DAMAGE,
  VIP_DIAGONAL_LENGTH,
  VIP_DIAGONAL_TRIGGER_DISTANCE,
  VIP_DIAGONAL_WIDTH,
  VIP_DIAGONAL_WINDUP,
  VIP_XP,
  ZOMBIE_CONTACT_DAMAGE,
  ZOMBIE_DESPAWN_DISTANCE,
  ZOMBIE_XP,
} from '../settings/enemies';
import { PLAYER_RADIUS } from '../settings/player';
import { HELPER_ATTACK_FACTOR } from '../settings/world';
import { distanceBetween } from '../shared/distanceBetween';
import type { State } from '../run/RunProgress';
import type { Player } from '../player/Player';
import type { MapObjects } from '../world/MapObjects';
import { explode } from '../weapons/explode';
import type { Enemy, EnemyKind } from './Enemy';
import { EnemySpawner } from './EnemySpawner';
import { AceCards } from './AceCards';
import { updateHealer } from './updateHealer';

interface EnemyHooks {
  state(): State;
  elapsed(): number;
  hurtPlayer(damage: number): boolean;
  onKill(final: boolean): void;
  onAceRemoved(enemy: Enemy): void;
}

export class EnemySystem {
  private readonly drainLinks: Phaser.GameObjects.Graphics;
  private phaseTwo = false;
  readonly zombies: Enemy[] = [];
  readonly spawner: EnemySpawner;
  readonly aces: AceCards;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, private readonly map: MapObjects, private readonly hooks: EnemyHooks) {
    this.aces = new AceCards(scene, world, this.zombies, hooks.onAceRemoved, zombie => {
      explode(scene, world, this, zombie.body.x, zombie.body.y, ACE_BLAST_RADIUS, ACE_BLAST_DAMAGE, ACE_BLAST_COLOR);
    });
    this.spawner = new EnemySpawner(scene, world, player, this.zombies, {
      elapsed: hooks.elapsed,
      phase: () => this.phase,
      removeZombie: index => this.removeZombie(index),
      onSpawn: () => this.aces.trySpawnAce(hooks.elapsed()),
    });
    this.drainLinks = scene.add.graphics().setDepth(4).addToDisplayList(world);
  }

  private get state(): State { return this.hooks.state(); }
  get phase(): 1 | 2 { return this.phaseTwo ? 2 : 1; }

  updateEvents(seconds = 0): void {
    if (!this.phaseTwo && this.hooks.elapsed() >= MEGA_FIRST_SPAWN_SECONDS) {
      this.phaseTwo = true;
    }
    this.spawner.updateEvents(seconds);
  }

  moveZombies(seconds: number): void {
    for (let i = this.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.zombies[i];
      // Учитываем подписи, область лечения и щит. Симуляция продолжается вне кадра.
      const padding = zombie.kind === 'healer' ? 150 : zombie.kind === 'normal' ? 40 : 120;
      updateVisibility(zombie.body, padding);
      if (zombie.life !== undefined) {
        zombie.life -= seconds;
        if (zombie.life <= 0) { this.removeZombie(i); continue; }
      }
      // Убежавшие далеко враги освобождают лимит; награда за них не выдаётся.
      if (zombie.kind !== 'vip' && zombie.kind !== 'chair' && distanceBetween(zombie.body, this.player) > ZOMBIE_DESPAWN_DISTANCE) {
        this.removeZombie(i);
        continue;
      }
      zombie.attackIn = Math.max(0, zombie.attackIn - seconds);
      if (zombie.kind === 'vip') zombie.diagonalIn = Math.max(0, zombie.diagonalIn - seconds);
      if (updateFactoryEnemy(zombie, this.player, seconds, this.hooks.elapsed(), this.scene, this.world,
        this.hooks.hurtPlayer, this.spawner)) {
        this.aces.updateAcePosition(zombie);
        if (this.state !== 'playing') return;
        continue;
      }
      if (zombie.kind === 'healer') { updateHealer(this.scene, this.player, this.zombies, zombie, seconds); continue; }
      if (zombie.attack) {
        this.updateEnemyAttack(zombie, seconds);
        if (this.state !== 'playing') return;
        continue;
      }
      if (zombie.kind === 'vip' && zombie.diagonalIn === 0
        && distanceBetween(zombie.body, this.player) <= VIP_DIAGONAL_TRIGGER_DISTANCE) {
        this.startDiagonalAttack(zombie);
        continue;
      }
      zombie.moveToward(this.player, seconds);
      this.aces.updateAcePosition(zombie);
      if (distanceBetween(zombie.body, this.player) > PLAYER_RADIUS + zombie.radius) continue;
      if (zombie.kind === 'vampire') zombie.draining = true;
      else if (zombie.kind === 'vip' || zombie.kind === 'mega') {
        if (zombie.attackIn <= 0) {
          const stats = this.enemyAttackStats(zombie.kind);
          zombie.attack = { remaining: stats.windup,
            marker: this.scene.add.circle(zombie.body.x, zombie.body.y, stats.radius, 0xff4d3d, 0.14)
              .setStrokeStyle(3, 0xff715c, 0.85).setDepth(1.5).addToDisplayList(this.world) };
        }
      }
      else {
        const damage = zombie.kind === 'chair' ? CHAIR_CONTACT_DAMAGE : ZOMBIE_CONTACT_DAMAGE;
        this.hooks.hurtPlayer(damage);
      }
      if (this.state !== 'playing') return;
    }
    this.refreshVampireDrain();
    if (this.player.playerSlowed && this.player.drainIn <= 0 && this.hooks.hurtPlayer(VAMPIRE_DRAIN_DAMAGE)) {
      this.player.drainIn = VAMPIRE_DRAIN_INTERVAL;
    }
  }

  private enemyAttackStats(kind: EnemyKind): { radius: number; windup: number; cooldown: number; damage: number } {
    return kind === 'mega'
      ? { radius: MEGA_ATTACK_RADIUS, windup: MEGA_ATTACK_WINDUP, cooldown: MEGA_ATTACK_COOLDOWN, damage: MEGA_ATTACK_DAMAGE }
      : { radius: VIP_ATTACK_RADIUS, windup: VIP_ATTACK_WINDUP, cooldown: VIP_ATTACK_COOLDOWN, damage: VIP_ATTACK_DAMAGE };
  }

  private updateEnemyAttack(zombie: Enemy, seconds: number): void {
    const attack = zombie.attack;
    if (!attack) return;
    const { angle, marker } = attack;
    const stats = this.enemyAttackStats(zombie.kind);
    const windup = angle === undefined ? stats.windup : VIP_DIAGONAL_WINDUP;
    attack.remaining -= seconds;
    marker.setAlpha(0.5 + 0.5 * (1 - Math.max(0, attack.remaining) / windup));
    if (attack.remaining > 0) return;
    const { x, y } = marker;
    zombie.attack = undefined;
    zombie.attackIn = stats.cooldown;
    marker.setAlpha(1).setFillStyle(0xff4d3d, 0.3).setStrokeStyle(3, 0xff9b86).setDepth(4);
    this.scene.tweens.add({ targets: marker, alpha: 0, duration: ENEMY_ATTACK_FLASH_DURATION, onComplete: () => marker.destroy() });
    const hit = angle === undefined
      ? Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= stats.radius + PLAYER_RADIUS
      : this.diagonalHitsPlayer(x, y, angle);
    if (hit) {
      const damage = (angle === undefined ? stats.damage : VIP_DIAGONAL_DAMAGE) * zombie.power;
      this.hooks.hurtPlayer(damage);
    }
  }

  private startDiagonalAttack(zombie: Enemy): void {
    const dx = this.player.x - zombie.body.x;
    const dy = this.player.y - zombie.body.y;
    const angle = Math.atan2(dy < 0 ? -1 : 1, dx < 0 ? -1 : 1);
    const x = zombie.body.x + Math.cos(angle) * VIP_DIAGONAL_LENGTH / 2;
    const y = zombie.body.y + Math.sin(angle) * VIP_DIAGONAL_LENGTH / 2;
    const marker = this.scene.add.rectangle(x, y, VIP_DIAGONAL_LENGTH, VIP_DIAGONAL_WIDTH, 0xff4d3d, 0.2)
      .setRotation(angle).setStrokeStyle(3, 0xff715c).setDepth(1.5).addToDisplayList(this.world);
    zombie.attack = { marker, angle, remaining: VIP_DIAGONAL_WINDUP };
    zombie.diagonalIn = VIP_DIAGONAL_COOLDOWN;
  }

  private diagonalHitsPlayer(x: number, y: number, angle: number): boolean {
    const dx = this.player.x - x;
    const dy = this.player.y - y;
    const along = dx * Math.cos(angle) + dy * Math.sin(angle);
    const across = -dx * Math.sin(angle) + dy * Math.cos(angle);
    const outsideX = Math.max(0, Math.abs(along) - VIP_DIAGONAL_LENGTH / 2);
    const outsideY = Math.max(0, Math.abs(across) - VIP_DIAGONAL_WIDTH / 2);
    return Math.hypot(outsideX, outsideY) <= PLAYER_RADIUS;
  }

  refreshVampireDrain(): void {
    this.drainLinks.clear().lineStyle(3, 0xc97bf5, 0.65);
    this.player.playerSlowed = false;
    for (const zombie of this.zombies) {
      if (!zombie.draining) continue;
      if (distanceBetween(zombie.body, this.player) > PLAYER_RADIUS + zombie.radius + VAMPIRE_TETHER_DISTANCE) {
        zombie.draining = false; continue;
      }
      this.player.playerSlowed = true;
      this.drainLinks.lineBetween(zombie.body.x, zombie.body.y, this.player.x, this.player.y);
    }
  }

  damageZombie(index: number, damage: number, source: { x: number; y: number } = this.player, applyBonus = true): void {
    damage *= applyBonus && this.map.coffins.helper?.kind === 'lenin' ? HELPER_ATTACK_FACTOR : 1;
    const zombie = this.zombies[index];
    if (!zombie) return;
    if (zombie.ace) {
      const absorbed = Math.min(damage, zombie.ace.health);
      zombie.ace.health -= absorbed; damage -= absorbed;
      const shield = zombie.ace.shield;
      this.scene.tweens.killTweensOf(shield);
      shield.setScale(SHIELD_HIT_EFFECT.scale).setAlpha(1);
      this.scene.tweens.add({ targets: shield, scale: 1, alpha: SHIELD_HIT_EFFECT.alpha, duration: SHIELD_HIT_EFFECT.duration });
      if (zombie.ace.health <= 0) this.aces.removeAce(zombie);
    }
    if (zombie.shield?.visible && (source.x - zombie.body.x) * Math.cos(zombie.facing)
      + (source.y - zombie.body.y) * Math.sin(zombie.facing) > 0) damage *= 0.5;
    zombie.health -= damage;
    zombie.updateHealthBar();
    if (zombie.health > 0) {
      if (!zombie.body.visible) return;
      this.scene.tweens.killTweensOf(zombie.body);
      zombie.body.setAlpha(ENEMY_HIT_EFFECT.alpha);
      this.scene.tweens.add({ targets: zombie.body, alpha: 1, duration: ENEMY_HIT_EFFECT.duration });
      return;
    }
    this.killZombie(index);
  }

  killZombie(index: number): void {
    const zombie = this.zombies[index];
    if (!zombie) return;
    const xp = zombie.kind in STAFF ? STAFF[zombie.kind as Staff].xp : zombie.kind === 'mega' ? MEGA_XP : zombie.kind === 'vampire' ? VAMPIRE_XP
      : zombie.kind === 'healer' ? HEALER_XP : zombie.kind === 'vip' ? VIP_XP
      : zombie.kind === 'chair' ? CHAIR_XP : ZOMBIE_XP;
    this.map.pickups.dropChips(zombie.body.x, zombie.body.y, xp);
    if (zombie.kind === 'vip' && zombie.boss !== 5) this.map.pickups.dropPowerCrystal(zombie.body.x, zombie.body.y);
    this.map.pickups.tryDropMagnet(zombie.body.x, zombie.body.y);
    this.hooks.onKill(zombie.boss === 5);
    this.removeZombie(index);
  }

  private removeZombie(index: number): void {
    const zombie = this.zombies[index];
    if (!zombie) return;
    this.aces.removeAce(zombie);
    this.spawner.onEnemyRemoved(zombie);
    zombie.destroy(); this.zombies.splice(index, 1);
    this.refreshVampireDrain();
  }

  nearestZombie(origin: { x: number; y: number }): Enemy | undefined {
    let best: Enemy | undefined;
    let minSquared = Infinity;
    for (const zombie of this.zombies) {
      const dx = zombie.body.x - origin.x;
      const dy = zombie.body.y - origin.y;
      const squared = dx * dx + dy * dy;
      if (squared < minSquared) { minSquared = squared; best = zombie; }
    }
    return best;
  }
}
