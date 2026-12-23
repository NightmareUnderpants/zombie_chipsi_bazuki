import { impact, playCue } from '../combatEffects';
import Phaser from 'phaser';
import type { Player } from '../player/Player';
import type { Enemy } from '../enemies/Enemy';
import type { EnemySystem } from '../enemies/EnemySystem';
import { distanceBetween as distance } from '../shared/distanceBetween';

const DISC = { reach: 260, speed: 500, spread: 25, radius: 14, reload: 2 };
const SODA = { flight: 0.45, height: 75, reload: 3, duration: 2, interval: 0.5, burst: 12 };
const CHEESE_RANGE = 350;

class Item {
  level = 0;
  immortal = false;
  timer = 0;
  constructor(private clear: () => void) {}
  setLevel(level: number, immortal: boolean): void {
    this.level = level;
    this.immortal = immortal;
    if (!level) { this.timer = 0; this.clear(); }
  }
}

type Disc = {
  sprite: Phaser.GameObjects.Image;
  direction: Phaser.Math.Vector2;
  remaining: number;
  hits: Set<Enemy>;
};

export class SnackWeapons {
  private discs: Disc[] = [];
  private fizz?: Phaser.GameObjects.Graphics;
  private fizzTime = 0;
  private bottle?: { sprite: Phaser.GameObjects.Image; x: number; y: number; fromX: number; fromY: number; age: number };
  private puddle?: Phaser.GameObjects.Arc;
  private ticks = 0;
  private tickIn = 0;
  readonly items = {
    cutter: new Item(() => { this.discs.forEach(d => d.sprite.destroy()); this.discs = []; }),
    soda: new Item(() => {
      this.bottle?.sprite.destroy(); this.bottle = undefined;
      this.fizz?.destroy(); this.fizz = undefined; this.puddle?.destroy(); this.puddle = undefined;
      for (const e of this.enemies.zombies) e.slowed = false; }),
    cheese: new Item(() => {}),
  };

  constructor(private scene: Phaser.Scene, private world: Phaser.GameObjects.Layer,
    private player: Player, private enemies: EnemySystem) {}

  stats(key: keyof SnackWeapons['items'], level: number) {
    switch (key) {
      case 'cutter': return { description: 'Диски бьют туда и обратно', label: 'Дисков',
        damage: level && 2 + Math.floor((level - 1) / 2), value: level && (level >= 6 ? 2 : 1) };
      case 'soda': return { description: 'Лужа замедляет на 20%', label: 'Радиус',
        damage: level && 1 + Math.floor(level / 4), value: level && 70 + 5 * (level - 1) };
      case 'cheese': return { description: 'Бьёт самого живучего', label: 'Перезарядка, с',
        damage: level && 5 + 2 * (level - 1), value: level && (level >= 5 ? 1.2 : 1.5) };
    }
  }

  update(dt: number, fireStep = dt): void {
    const { cutter, soda, cheese } = this.items;
    if (cutter.level) {
      if ((cutter.timer -= fireStep) <= 0) this.launch(cutter);
      this.moveDiscs(dt, this.stats('cutter', cutter.level).damage);
    }
    if (soda.level) this.updateSoda(dt, soda, fireStep);
    if (cheese.level && (cheese.timer -= fireStep) <= 0) this.fireCheese(cheese);
  }

  private launch(item: Item): void {
    const target = this.enemies.nearestZombie(this.player);
    if (!target) return;
    item.timer = DISC.reload;
    const angle = Phaser.Math.Angle.BetweenPoints(this.player, target.body);
    const offsets = this.stats('cutter', item.level).value === 2 ? [0, DISC.spread] : [0];
    if (item.immortal) offsets.push(180, 180 + DISC.spread);
    for (const offset of offsets) {
      playCue(this.scene, 'disc');
      const sprite = this.scene.add.image(this.player.x, this.player.y, item.immortal ? 'arc-cutter' : 'cutter')
        .setDisplaySize(32, 32).setDepth(5).addToDisplayList(this.world);
      this.discs.push({ sprite, direction: new Phaser.Math.Vector2().setToPolar(angle + Phaser.Math.DegToRad(offset)),
        remaining: DISC.reach, hits: new Set() });
    }
  }

  private moveDiscs(dt: number, damage: number): void {
    for (let i = this.discs.length - 1; i >= 0; i--) {
      const d = this.discs[i], p = d.sprite;
      const back = d.remaining <= 0;
      const left = back ? distance(p, this.player) : d.remaining;
      if (back) d.direction.set(this.player.x - p.x, this.player.y - p.y).normalize();
      const step = Math.min(left, DISC.speed * dt);
      p.x += d.direction.x * step;
      p.y += d.direction.y * step;
      p.rotation += dt * 15;
      const list = this.enemies.zombies;
      for (let j = list.length - 1; j >= 0; j--) {
        const enemy = list[j];
        if (d.hits.has(enemy) || distance(enemy.body, p) > enemy.radius + DISC.radius) continue;
        impact(this.scene, this.world, 'slap', enemy.body.x, enemy.body.y, 38, d.direction.x < 0);
        d.hits.add(enemy);
        this.enemies.damageZombie(j, damage, p);
      }
      if (!back) {
        d.remaining -= step;
        if (!d.remaining) d.hits.clear();
      } else if (step === left) { p.destroy(); this.discs.splice(i, 1); }
    }
  }

  private updateSoda(dt: number, item: Item, fireStep: number): void {
    const list = this.enemies.zombies;
    const { value: radius, damage } = this.stats('soda', item.level);
    if ((item.timer -= fireStep) <= 0 && list.length && !this.bottle && !this.puddle) {
      const sorted = [...list].sort((a,b) => distance(a.body,this.player) - distance(b.body,this.player));
      const center = sorted.find(a => sorted.some(b => a !== b && distance(a.body,b.body) <= radius)) ?? sorted[0];
      const { x, y } = center.body;
      playCue(this.scene, 'disc');
      const sprite = this.scene.add.image(this.player.x, this.player.y, item.immortal ? 'arc-soda' : 'soda').setDisplaySize(36, 36)
        .setDepth(6).addToDisplayList(this.world);
      this.bottle = { sprite, x, y, fromX: this.player.x, fromY: this.player.y, age: 0 };
      item.timer = SODA.reload;
    }
    const bottle = this.bottle;
    if (bottle) {
      bottle.age += dt;
      const t = Math.min(1, bottle.age / SODA.flight);
      bottle.sprite.setPosition(Phaser.Math.Linear(bottle.fromX, bottle.x, t),
        Phaser.Math.Linear(bottle.fromY, bottle.y, t) - 4 * SODA.height * t * (1 - t)).setRotation(t * Math.PI * 2);
      if (t < 1) return;
      bottle.sprite.destroy();
      this.bottle = undefined;
      playCue(this.scene, 'soda');
      this.puddle = this.scene.add.circle(bottle.x, bottle.y, radius, 0x381309, 0.82)
        .setStrokeStyle(2, 0xc2612d).setDepth(1).addToDisplayList(this.world);
      this.fizzTime = 0;
      this.fizz = this.scene.add.graphics().setPosition(bottle.x, bottle.y)
        .setDepth(1.1).addToDisplayList(this.world);
      this.ticks = SODA.duration / SODA.interval;
      this.tickIn = SODA.interval;
    }
    const pool = this.puddle;
    for (const e of list) e.slowed = false;
    if (!pool) return;
    this.drawFizz(pool.radius, dt);
    this.tickIn -= dt;
    const hit = this.tickIn <= 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i];
      if (distance(e.body, pool) > pool.radius) continue;
      if (e.kind !== 'vip') e.slowed = true;
      if (hit) this.enemies.damageZombie(i, damage + (item.immortal && this.ticks === 1 ? SODA.burst : 0), pool);
    }
    if (hit) {
      this.tickIn += SODA.interval;
      if (--this.ticks === 0) {
        for (const e of list) e.slowed = false;
        this.fizz?.destroy();
        this.fizz = undefined;
        this.puddle = undefined;
        this.scene.tweens.add({ targets: pool, scale: item.immortal ? 1.4 : 1, alpha: 0, duration: 160,
          onComplete: () => pool.destroy() });
      }
    }
  }

  private drawFizz(radius: number, dt: number): void {
    const foam = this.fizz;
    if (!foam) return;
    this.fizzTime += dt;
    foam.clear().lineStyle(4, 0xa64c20, 0.6).strokeCircle(0, 0, radius - 4);
    const count = Math.round(radius / 3);
    for (let i = 0; i < count; i++) {
      const phase = this.fizzTime * (1.2 + i % 4 * 0.25) + i * 0.618;
      const age = phase % 1;
      const angle = i * 2.4 + Math.floor(phase) * 0.7;
      const r = (radius - 14) * Math.sqrt((i + 1) / count);
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r + 8 - age * 16;
      const size = 1 + age * (3 + i % 4);
      const alpha = Math.sin(age * Math.PI);
      foam.fillStyle(0xd07837, alpha * 0.45).fillCircle(x, y, size)
        .lineStyle(1.3, 0xffce88, alpha).strokeCircle(x, y, size)
        .fillStyle(0xfff1cc, alpha).fillCircle(x - size / 3, y - size / 3, 1.1);
    }
  }

  private fireCheese(item: Item): void {
    const list = this.enemies.zombies;
    const target = list.reduce<Enemy | undefined>((best, e) =>
      (!best || e.health > best.health) && distance(e.body, this.player) <= CHEESE_RANGE ? e : best, undefined);
    if (!target) return;
    const { damage, value } = this.stats('cheese', item.level);
    item.timer = value;
    const others = item.immortal ? list.filter(e => e !== target)
      .sort((a,b) => distance(a.body,target.body) - distance(b.body,target.body)).slice(0,2) : [];
    playCue(this.scene, 'cheese');
    const beam = this.scene.add.graphics().setDepth(5).addToDisplayList(this.world).lineStyle(4, 0xffdd52);
    for (const enemy of [...others, target]) {
      const source = enemy === target ? this.player : target.body;
      beam.lineBetween(source.x, source.y, enemy.body.x, enemy.body.y)
        .fillStyle(0xfff198).fillCircle(enemy.body.x, enemy.body.y, 8);
      const spark = this.scene.add.image(enemy.body.x, enemy.body.y, item.immortal ? 'arc-cheese' : 'cheese')
        .setDisplaySize(22, 22).setDepth(5).addToDisplayList(this.world);
      this.scene.tweens.add({ targets: spark, y: spark.y - 28, angle: 90, alpha: 0, duration: 230,
        onComplete: () => spark.destroy() });
      this.enemies.damageZombie(list.indexOf(enemy), enemy === target ? damage : damage / 2, source);
    }
    this.scene.tweens.add({ targets: beam, alpha: 0, duration: 140, onComplete: () => beam.destroy() });
  }
}
