import Phaser from 'phaser';
import * as C from './gameConfig';
import { distanceBetween, floatText } from './utils';
import type { State } from './types';
import { Enemy } from './Enemy';
import type { EnemyKind } from './types';
import type { Player } from './Player';
import type { MapObjects } from './MapObjects';

interface EnemyHooks {
  state(): State;
  elapsed(): number;
  hurtPlayer(damage: number, label: string): boolean;
  onKill(): void;
  onAceTorn(): void;
  onAceRemoved(enemy: Enemy): void;
  onPhaseTwo(): void;
}

export class EnemySystem {
  private drainLinks!: Phaser.GameObjects.Graphics;
  private vipCount = 0;
  private openingVip?: Enemy;
  private phaseTwo = false;
  private nextVipAt = C.VIP_FIRST_SECONDS;
  private nextChairAt = 0;
  private nextAceAt = C.ACE_FIRST_SPAWN_SECONDS;
  zombies: Enemy[] = [];
  private spawnIn = C.INITIAL_SPAWN_DELAY;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    readonly player: Player, readonly map: MapObjects, private readonly hooks: EnemyHooks) {
    this.nextChairAt = Phaser.Math.Between(C.CHAIR_FIRST_SPAWN_MIN, C.CHAIR_FIRST_SPAWN_MAX);
    this.drainLinks = scene.add.graphics().setDepth(4).addToDisplayList(world);
  }
  private get state(): State { return this.hooks.state(); }
  get phase(): 1 | 2 { return this.phaseTwo ? 2 : 1; }
  private get elapsed(): number { return this.hooks.elapsed(); }
  private createZombie(x: number, y: number, kind: EnemyKind): Enemy { return new Enemy(this.scene, this.world, x, y, kind, this.difficulty(), this.vipCount); }
  updateEvents(): void {
    if (this.elapsed >= this.nextVipAt) this.spawnVip();
    if (this.elapsed >= this.nextChairAt) this.spawnChair();
  }
  updateSpawn(seconds: number): void {
    this.spawnIn -= seconds;
    if (this.spawnIn <= 0) { this.spawnZombie(); this.spawnIn = this.spawnInterval(); }
  }
  private spawnZombie(): void {
    if (this.zombies.length >= this.enemyLimit()) return;
    const view = this.scene.cameras.main.worldView;
    const xAlong = Phaser.Math.Between(Math.ceil(view.left), Math.floor(view.right));
    const yAlong = Phaser.Math.Between(Math.ceil(view.top), Math.floor(view.bottom));
    const positions = [
      { x: view.left - C.ZOMBIE_RADIUS, y: yAlong }, { x: view.right + C.ZOMBIE_RADIUS, y: yAlong },
      { x: xAlong, y: view.top - C.ZOMBIE_RADIUS }, { x: xAlong, y: view.bottom + C.ZOMBIE_RADIUS },
    ].map(point => ({
      x: Phaser.Math.Clamp(point.x, C.WORLD.left + C.ZOMBIE_RADIUS, C.WORLD.right - C.ZOMBIE_RADIUS),
      y: Phaser.Math.Clamp(point.y, C.WORLD.top + C.ZOMBIE_RADIUS, C.WORLD.bottom - C.ZOMBIE_RADIUS),
    })).filter(point => !view.contains(point.x, point.y)
      && Phaser.Math.Distance.Between(point.x, point.y, this.player.x, this.player.y) >= C.MIN_SPAWN_DISTANCE);
    if (positions.length === 0) return;
    const { x, y } = Phaser.Utils.Array.GetRandom(positions);
    // Появление за текущим обзором работает и в центре карты, и у её границ.
    const roll = Math.random();
    const vampireChance = this.vampireSpawnChance();
    const megaChance = this.phaseTwo ? C.MEGA_SPAWN_CHANCE : 0;
    const healer = this.elapsed >= C.STALIN_FIRST_SECONDS
      && this.zombies.filter(zombie => zombie.kind === 'healer').length < C.MAX_HEALERS
      && roll >= vampireChance + megaChance
      && roll < vampireChance + megaChance + C.STALIN_CHANCE;
    const vampire = this.elapsed >= C.VAMPIRE_FIRST_SPAWN_SECONDS
      && this.zombies.filter(zombie => zombie.kind === 'vampire').length < C.MAX_VAMPIRES
      && roll < vampireChance;
    const mega = this.phaseTwo
      && this.zombies.filter(zombie => zombie.kind === 'mega').length < C.MAX_MEGA_ZOMBIES
      && roll >= vampireChance && roll < vampireChance + megaChance;
    this.zombies.push(this.createZombie(x, y, healer ? 'healer' : vampire ? 'vampire' : mega ? 'mega' : 'normal'));
    this.trySpawnAce();
  }

  private spawnChair(): void {
    this.nextChairAt = this.elapsed + Phaser.Math.Between(C.CHAIR_SPAWN_MIN, C.CHAIR_SPAWN_MAX);
    if (this.zombies.length >= this.enemyLimit() || this.zombies.filter(zombie => zombie.kind === 'chair').length >= C.MAX_CHAIRS) return;
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * C.MIN_SPAWN_DISTANCE,
      C.WORLD.left + C.CHAIR_RADIUS, C.WORLD.right - C.CHAIR_RADIUS);
    const y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * C.MIN_SPAWN_DISTANCE,
      C.WORLD.top + C.CHAIR_RADIUS, C.WORLD.bottom - C.CHAIR_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= C.PLAYER_RADIUS + C.CHAIR_RADIUS) return;
    this.zombies.push(this.createZombie(x, y, 'chair'));
  }

  private spawnVip(): void {
    this.vipCount += 1;
    this.nextVipAt += C.VIP_SPAWN_SECONDS;
    if (this.zombies.length >= this.enemyLimit()) {
      // Сохраняем живых VIP: их награду нельзя потерять из-за следующего появления.
      const ordinary = this.zombies.findIndex(zombie => zombie.kind !== 'vip');
      if (ordinary >= 0) this.removeZombie(ordinary);
      else { this.vipCount -= 1; return; }
    }
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    let x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * C.VIP_SPAWN_DISTANCE, C.WORLD.left + C.VIP_RADIUS, C.WORLD.right - C.VIP_RADIUS);
    let y = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * C.VIP_SPAWN_DISTANCE, C.WORLD.top + C.VIP_RADIUS, C.WORLD.bottom - C.VIP_RADIUS);
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < C.MIN_SPAWN_DISTANCE) {
      x = this.player.x + (this.player.x < C.WORLD.right / 2 ? C.VIP_SPAWN_DISTANCE : -C.VIP_SPAWN_DISTANCE);
      y = Phaser.Math.Clamp(this.player.y, C.WORLD.top + C.VIP_RADIUS, C.WORLD.bottom - C.VIP_RADIUS);
    }
    const vip = this.createZombie(x, y, 'vip');
    this.zombies.push(vip);
    if (this.vipCount === 1) this.openingVip = vip;
    floatText(this.scene, this.world, this.player.x, this.player.y - 60, `VIP: ${C.VIP_NAME}!`, '#ff9b86');
  }

  private trySpawnAce(): void {
    if (this.elapsed < this.nextAceAt || this.zombies.filter(zombie => zombie.ace).length >= C.MAX_ACTIVE_ACES
      || Math.random() >= C.ACE_SPAWN_CHANCE) return;
    // Карта появляется над уже вошедшим на арену зомби, чтобы её сразу можно было увидеть и порвать.
    const view = this.scene.cameras.main.worldView;
    const candidates = this.zombies.filter(zombie => !zombie.ace && (zombie.kind === 'normal' || zombie.kind === 'vampire')
      && zombie.body.x >= view.left + C.ZOMBIE_RADIUS && zombie.body.x <= view.right - C.ZOMBIE_RADIUS
      && zombie.body.y >= view.top + C.ACE_CARD_OFFSET + C.ACE_CARD_HEIGHT / 2
      && zombie.body.y <= view.bottom - C.ZOMBIE_RADIUS);
    if (candidates.length === 0) return;
    this.addAce(Phaser.Utils.Array.GetRandom(candidates));
    this.nextAceAt = this.elapsed + C.ACE_SPAWN_COOLDOWN;
  }

  private addAce(zombie: Enemy): void {
    if (zombie.ace || (zombie.kind !== 'normal' && zombie.kind !== 'vampire')) return;
    const card = this.scene.add.container(0, 0, [
      this.scene.add.rectangle(0, 0, C.ACE_CARD_WIDTH + C.ACE_HIT_PADDING * 2, C.ACE_CARD_HEIGHT + C.ACE_HIT_PADDING * 2,
        0x8bbcff, 0.07).setStrokeStyle(1, 0x8bbcff, 0.25),
      this.scene.add.rectangle(0, 0, C.ACE_CARD_WIDTH, C.ACE_CARD_HEIGHT, 0xf3edda).setStrokeStyle(2, 0x8bbcff),
      this.scene.add.text(-15, -22, 'A', { resolution: C.UI_SCALE, fontFamily: 'serif', fontSize: '14px', fontStyle: 'bold', color: '#23354a' }),
      this.scene.add.text(0, 2, '♠', { resolution: C.UI_SCALE, fontFamily: 'serif', fontSize: '27px', color: '#23354a' }).setOrigin(0.5),
      this.scene.add.text(15, 22, 'A', { resolution: C.UI_SCALE, fontFamily: 'serif', fontSize: '14px', fontStyle: 'bold', color: '#23354a' }).setOrigin(1, 1),
      this.scene.add.text(0, -36, '↗ / ↘', { resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '12px', color: '#b9d9ff',
        stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]).setDepth(6).addToDisplayList(this.world);
    const shield = this.scene.add.circle(zombie.body.x, zombie.body.y, zombie.radius + 10, 0x8bbcff, 0.12)
      .setStrokeStyle(3, 0x8bbcff, 0.8).setDepth(2).addToDisplayList(this.world);
    zombie.ace = { card, shield, health: C.ACE_SHIELD_HEALTH };
    this.updateAcePosition(zombie);
    floatText(this.scene, this.world, card.x, card.y - 45, 'ТУЗ! Порви по диагонали', '#b9d9ff');
  }

  private updateAcePosition(zombie: Enemy): void {
    if (!zombie.ace) return;
    zombie.ace.shield.setPosition(zombie.body.x, zombie.body.y);
    zombie.ace.card.setPosition(
      Phaser.Math.Clamp(zombie.body.x, C.WORLD.left + C.ACE_CARD_WIDTH / 2, C.WORLD.right - C.ACE_CARD_WIDTH / 2),
      Math.max(C.WORLD.top + C.ACE_CARD_HEIGHT / 2, zombie.body.y - C.ACE_CARD_OFFSET));
  }

  tearAce(zombie: Enemy): void {
    if (!zombie.ace) return;
    const { card } = zombie.ace;
    const halfWidth = C.ACE_CARD_WIDTH / 2;
    const halfHeight = C.ACE_CARD_HEIGHT / 2;
    // Две бумажные половинки разлетаются вдоль диагонального разрыва.
    for (const side of [-1, 1]) {
      const points = side === -1
        ? [{ x: -halfWidth, y: -halfHeight }, { x: halfWidth, y: -halfHeight }, { x: halfWidth, y: halfHeight }]
        : [{ x: -halfWidth, y: -halfHeight }, { x: -halfWidth, y: halfHeight }, { x: halfWidth, y: halfHeight }];
      const fragment = this.scene.add.graphics().setPosition(card.x, card.y).setDepth(7).addToDisplayList(this.world);
      const vertices = points.map(point => new Phaser.Math.Vector2(point.x, point.y));
      fragment.fillStyle(0xf3edda).fillPoints(vertices, true);
      fragment.lineStyle(2, 0x8bbcff).strokePoints(vertices, true);
      this.scene.tweens.add({ targets: fragment, x: card.x + side * C.ACE_TEAR_EFFECT.x, y: card.y - side * C.ACE_TEAR_EFFECT.y,
        rotation: side * C.ACE_TEAR_EFFECT.rotation, alpha: 0, duration: C.ACE_TEAR_EFFECT.duration, onComplete: () => fragment.destroy() });
    }
    floatText(this.scene, this.world, card.x, card.y - 32, 'Туз порван!', '#b9d9ff');
    this.hooks.onAceTorn();
    this.removeAce(zombie);
  }

  private removeAce(zombie: Enemy): void {
    if (!zombie.ace) return;
    this.hooks.onAceRemoved(zombie);
    this.scene.tweens.killTweensOf(zombie.ace.shield);
    zombie.ace.card.destroy(); zombie.ace.shield.destroy(); zombie.ace = undefined;
  }

  moveZombies(seconds: number): void {
    for (let i = this.zombies.length - 1; i >= 0; i -= 1) {
      const zombie = this.zombies[i];
      if (zombie.life !== undefined) {
        zombie.life -= seconds;
        if (zombie.life <= 0) { this.removeZombie(i); continue; }
      }
      // Убежавшие далеко враги освобождают лимит; награда за них не выдаётся.
      if (zombie.kind !== 'vip' && zombie.kind !== 'chair' && distanceBetween(zombie.body, this.player) > C.ZOMBIE_DESPAWN_DISTANCE) {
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
      const speed = zombie.speed * (zombie.draining ? C.VAMPIRE_FEED_SPEED_FACTOR : 1);
      zombie.body.x += Math.cos(angle) * speed * seconds;
      zombie.body.y += Math.sin(angle) * speed * seconds;
      this.updateAcePosition(zombie);
      if (distanceBetween(zombie.body, this.player) > C.PLAYER_RADIUS + zombie.radius) continue;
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
        const damage = zombie.kind === 'chair' ? C.CHAIR_CONTACT_DAMAGE : C.ZOMBIE_CONTACT_DAMAGE;
        this.hooks.hurtPlayer(damage, zombie.kind === 'chair' ? `Стул: −${damage} здоровье` : `−${damage} здоровье`);
      }
      if (this.state !== 'playing') return;
    }
    this.refreshVampireDrain();
    if (this.player.playerSlowed && this.player.drainIn <= 0 && this.hooks.hurtPlayer(C.VAMPIRE_DRAIN_DAMAGE, 'Вампир высасывает ХП!')) {
      this.player.drainIn = C.VAMPIRE_DRAIN_INTERVAL;
    }
  }

  private enemyAttackStats(kind: EnemyKind): { radius: number; windup: number; cooldown: number; damage: number } {
    return kind === 'mega'
      ? { radius: C.MEGA_ATTACK_RADIUS, windup: C.MEGA_ATTACK_WINDUP, cooldown: C.MEGA_ATTACK_COOLDOWN, damage: C.MEGA_ATTACK_DAMAGE }
      : { radius: C.VIP_ATTACK_RADIUS, windup: C.VIP_ATTACK_WINDUP, cooldown: C.VIP_ATTACK_COOLDOWN, damage: C.VIP_ATTACK_DAMAGE };
  }

  private updateEnemyAttack(zombie: Enemy, seconds: number): void {
    const attack = zombie.attack;
    if (!attack) return;
    const stats = this.enemyAttackStats(zombie.kind);
    attack.remaining -= seconds;
    attack.marker.setAlpha(0.5 + 0.5 * (1 - Math.max(0, attack.remaining) / stats.windup));
    if (attack.remaining > 0) return;
    const { x, y } = attack.marker;
    attack.marker.destroy(); zombie.attack = undefined; zombie.attackIn = stats.cooldown;
    const flash = this.scene.add.circle(x, y, stats.radius, 0xff4d3d, 0.3)
      .setStrokeStyle(3, 0xff9b86).setDepth(4).addToDisplayList(this.world);
    this.scene.tweens.add({ targets: flash, alpha: 0, duration: C.ENEMY_ATTACK_FLASH_DURATION, onComplete: () => flash.destroy() });
    if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= stats.radius + C.PLAYER_RADIUS) {
      const damage = stats.damage * (zombie.power ?? 1);
      this.hooks.hurtPlayer(damage, `${zombie.kind === 'mega' ? C.MEGA_NAME : 'VIP'}: удар −${damage} ХП`);
    }
  }

  refreshVampireDrain(): void {
    this.drainLinks.clear().lineStyle(3, 0xc97bf5, 0.65);
    this.player.playerSlowed = false;
    for (const zombie of this.zombies) {
      if (!zombie.draining) continue;
      if (distanceBetween(zombie.body, this.player) > C.PLAYER_RADIUS + zombie.radius + C.VAMPIRE_TETHER_DISTANCE) {
        zombie.draining = false; continue;
      }
      this.player.playerSlowed = true;
      this.drainLinks.lineBetween(zombie.body.x, zombie.body.y, this.player.x, this.player.y);
    }
  }

  damageZombie(index: number, damage: number): void {
    damage *= this.map.helper?.kind === 'lenin' ? C.HELPER_ATTACK_FACTOR : 1;
    const zombie = this.zombies[index];
    if (!zombie) return;
    if (zombie.ace) {
      const absorbed = Math.min(damage, zombie.ace.health);
      zombie.ace.health -= absorbed; damage -= absorbed;
      const shield = zombie.ace.shield;
      this.scene.tweens.killTweensOf(shield);
      shield.setScale(C.SHIELD_HIT_EFFECT.scale).setAlpha(1);
      this.scene.tweens.add({ targets: shield, scale: 1, alpha: C.SHIELD_HIT_EFFECT.alpha, duration: C.SHIELD_HIT_EFFECT.duration });
      if (zombie.ace.health <= 0) this.removeAce(zombie);
    }
    zombie.health -= damage;
    zombie.updateHealthBar();
    if (zombie.health > 0) {
      this.scene.tweens.killTweensOf(zombie.body);
      zombie.body.setAlpha(C.ENEMY_HIT_EFFECT.alpha);
      this.scene.tweens.add({ targets: zombie.body, alpha: 1, duration: C.ENEMY_HIT_EFFECT.duration });
      return;
    }
    const xp = zombie.kind === 'mega' ? C.MEGA_XP : zombie.kind === 'vampire' ? C.VAMPIRE_XP
      : zombie.kind === 'healer' ? C.STALIN_XP : zombie.kind === 'vip' ? C.VIP_XP
      : zombie.kind === 'chair' ? C.CHAIR_XP : C.ZOMBIE_XP;
    this.map.dropChips(zombie.body.x, zombie.body.y, xp);
    if (zombie.kind === 'vip') this.map.dropPowerCrystal(zombie.body.x, zombie.body.y);
    if (zombie === this.openingVip) {
      this.openingVip = undefined;
      this.phaseTwo = true;
      this.hooks.onPhaseTwo();
    }
    this.hooks.onKill();
    this.removeZombie(index);
  }

  private removeZombie(index: number): void {
    const zombie = this.zombies[index];
    if (!zombie) return;
    this.removeAce(zombie);
    zombie.destroy(); this.zombies.splice(index, 1);
    this.refreshVampireDrain();
  }

  private updateHealer(zombie: Enemy, seconds: number): void {
    const distance = distanceBetween(zombie.body, this.player);
    const allies = this.zombies.filter(ally => ally !== zombie && ally.kind !== 'healer');
    const nearest = allies.reduce<Enemy | undefined>((best, ally) => !best
      || distanceBetween(ally.body, zombie.body) < distanceBetween(best.body, zombie.body) ? ally : best, undefined);
    const target = new Phaser.Math.Vector2();
    if (distance < C.STALIN_KEEP_DISTANCE) {
      target.set(zombie.body.x - this.player.x, zombie.body.y - this.player.y);
      if (target.lengthSq() === 0) target.set(1, 0);
    } else if (nearest && distanceBetween(nearest.body, zombie.body) > C.STALIN_HEAL_RADIUS * C.STALIN_ALLY_APPROACH_FACTOR) {
      target.set(nearest.body.x - zombie.body.x, nearest.body.y - zombie.body.y);
    }
    if (target.lengthSq() > 0) {
      target.normalize().scale(zombie.speed * seconds);
      const x = Phaser.Math.Clamp(zombie.body.x + target.x, C.WORLD.left + C.ZOMBIE_RADIUS, C.WORLD.right - C.ZOMBIE_RADIUS);
      const y = Phaser.Math.Clamp(zombie.body.y + target.y, C.WORLD.top + C.ZOMBIE_RADIUS, C.WORLD.bottom - C.ZOMBIE_RADIUS);
      // Не приближаемся к игроку вслед за союзником, уже атакующим в упор.
      if (distance < C.STALIN_KEEP_DISTANCE || Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) >= C.STALIN_KEEP_DISTANCE) {
        zombie.body.setPosition(x, y);
      }
    }
    zombie.healIn = Math.max(0, (zombie.healIn ?? 0) - seconds);
    if (zombie.healIn > 0) return;
    zombie.healIn = C.STALIN_HEAL_INTERVAL;
    for (const ally of this.zombies) {
      if (ally === zombie) continue;
      if (distanceBetween(ally.body, zombie.body) > C.STALIN_HEAL_RADIUS || ally.health >= ally.maxHealth) continue;
      ally.health = Math.min(ally.maxHealth, ally.health + C.STALIN_HEAL_AMOUNT);
      ally.updateHealthBar(); floatText(this.scene, this.world, ally.body.x, ally.body.y - 24, `+${C.STALIN_HEAL_AMOUNT} ХП`, '#72edaf');
    }
  }

  private difficulty(): number {
    return Phaser.Math.Clamp(this.elapsed / C.DIFFICULTY_RAMP_SECONDS, 0, 1);
  }

  private spawnInterval(): number {
    const minute = Math.floor(this.elapsed / 60);
    return Math.max(C.MIN_SPAWN_INTERVAL, C.SPAWN_INTERVAL / (1 + minute * C.SPAWN_MINUTE_GAIN));
  }

  private enemyLimit(): number {
    return Math.min(C.MAX_ZOMBIES, C.INITIAL_ENEMY_LIMIT + Math.floor(this.elapsed / 60) * C.ENEMY_LIMIT_PER_MINUTE);
  }

  private vampireSpawnChance(): number {
    return C.VAMPIRE_SPAWN_CHANCE / (this.elapsed < C.VAMPIRE_EARLY_SECONDS ? C.VAMPIRE_EARLY_SPAWN_FACTOR : 1);
  }

  nearestZombie(origin: Phaser.GameObjects.Container): Enemy | undefined {
    return this.zombies.reduce<Enemy | undefined>((best, zombie) =>
      !best || distanceBetween(zombie.body, origin) < distanceBetween(best.body, origin) ? zombie : best, undefined);
  }
}
