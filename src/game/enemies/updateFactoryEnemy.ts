import Phaser from 'phaser';
import type { Enemy } from './Enemy';
import type { EnemySpawner } from './EnemySpawner';
import type { Player } from '../player/Player';
import { distanceBetween } from '../shared/distanceBetween';
import { FINAL_PHASE } from '../settings/factory';
import { PLAYER_RADIUS } from '../settings/player';
import { WORLD } from '../settings/world';

const DASH = { cooldown: 5, warning: 0.9, length: 260, duration: 0.5, damage: 2 };
const SALT = { cooldown: 6, warning: 1.2, range: 250, radius: 65, damage: 2 };
const FRYER = { cooldown: 5, warning: 1.3, inner: 110, outer: 240, rest: 2 };
const LANES = { cooldown: 6, warning: 1.5, width: 90, length: 600 };
const BOSS_DAMAGE = 3;
const SHIELD_TIME = 3, OPEN_TIME = 2;

function dash(e: Enemy, player: Player, dt: number, hurt: (damage: number) => boolean): void {
  const step = Math.min(e.dash, dt) * DASH.length / DASH.duration;
  e.dash = Math.max(0, e.dash - dt);
  e.body.x = Phaser.Math.Clamp(e.body.x + step * Math.cos(e.facing), WORLD.left, WORLD.right);
  e.body.y = Phaser.Math.Clamp(e.body.y + step * Math.sin(e.facing), WORLD.top, WORLD.bottom);
  if (distanceBetween(e.body, player) <= e.radius + PLAYER_RADIUS) hurt(DASH.damage);
}

function markLanes(g: Phaser.GameObjects.Graphics, player: Player): () => boolean {
  const { x, y } = player;
  const { width, length } = LANES;
  const safe = Phaser.Math.Between(-1, 1);
  const top = y - length / 2;
  for (let lane = -1; lane <= 1; lane++) {
    const center = x + lane * width;
    if (lane === safe) {
      g.fillStyle(0x71ffba).fillTriangle(center - 12, y - 52, center + 12, y - 52, center, y - 34);
      continue;
    }
    const left = center - width / 2;
    g.fillStyle(0xff463d, 0.3).fillRect(left, top, width, length);
    g.lineStyle(2, 0xff8367).strokeRect(left, top, width, length);
    for (let row = 0; row < length; row += 20) g.lineBetween(left, top + row + 18, left + width, top + row);
  }
  return () => {
    const lane = Math.floor((player.x - x) / width + 0.5);
    return Math.abs(lane) <= 1 && lane !== safe && Math.abs(player.y - y) <= length / 2;
  };
}

function markOil(g: Phaser.GameObjects.Graphics, e: Enemy, player: Player, ring: boolean): () => boolean {
  const { x, y } = e.body;
  const { inner, outer } = FRYER;
  if (ring) g.lineStyle(outer - inner, 0xff7034, 0.35).strokeCircle(x, y, (outer + inner) / 2)
    .lineStyle(3, 0xff9966).strokeCircle(x, y, outer);
  else g.fillStyle(0xff7034, 0.4).fillCircle(x, y, inner);
  g.lineStyle(3, 0xff9966).strokeCircle(x, y, inner);
  return () => {
    const d = distanceBetween(player, { x, y });
    return ring ? d >= inner && d <= outer : d < inner;
  };
}

export function updateFactoryEnemy(e: Enemy, player: Player, dt: number, elapsed: number,
  scene: Phaser.Scene, world: Phaser.GameObjects.Layer, hurt: (damage: number) => boolean,
  spawner: EnemySpawner): boolean {
  if (e.kind === 'lid') {
    e.age += dt;
    const guarded = e.age % (SHIELD_TIME + OPEN_TIME) < SHIELD_TIME;
    if (guarded) {
      if (e.age <= dt || !e.shield?.visible) e.facing = Phaser.Math.Angle.BetweenPoints(e.body, player);
      e.moveToward(player, dt);
    }
    e.shield?.setVisible(guarded).setRotation(e.facing);
    if (distanceBetween(e.body, player) <= PLAYER_RADIUS + e.radius) hurt(1);
    return true;
  }
  if (e.kind !== 'courier' && e.kind !== 'salt' && e.boss < 3) return false;
  if (e.pattern) {
    const attack = e.pattern;
    attack.remaining -= dt;
    if (attack.remaining <= 0) {
      e.pattern = undefined;
      attack.marker.destroy();
      attack.resolve();
    }
    return true;
  }
  if (e.dash > 0) { dash(e, player, dt, hurt); return true; }
  if (e.rest > 0) { e.rest -= dt; return true; }
  const salt = e.kind === 'salt';
  const range = salt ? SALT.range : e.kind === 'courier' ? DASH.length : FRYER.outer;
  const distance = distanceBetween(e.body, player);
  if (distance > range || e.attackIn > 0) {
    if (!salt || distance > range) e.moveToward(player, dt);
    return true;
  }
  const marker = scene.add.graphics().setDepth(1.6).addToDisplayList(world);
  const { x, y } = player;
  if (salt) {
    marker.fillStyle(0xff514a, 0.35).fillCircle(x, y, SALT.radius).lineStyle(2, 0xffffff).strokeCircle(x, y, SALT.radius);
    e.attackIn = SALT.cooldown;
    e.pattern = { marker, remaining: SALT.warning, resolve: () => {
      if (distanceBetween(player, { x, y }) <= SALT.radius) hurt(SALT.damage);
    }};
  } else if (e.kind === 'courier') {
    e.facing = Phaser.Math.Angle.BetweenPoints(e.body, player);
    const end = DASH.length;
    marker.setPosition(e.body.x, e.body.y).setRotation(e.facing).lineStyle(4, 0xffdc42)
      .lineBetween(0, 0, end, 0).fillStyle(0xffdc42).fillTriangle(end, 0, end - 20, -12, end - 20, 12);
    e.attackIn = DASH.cooldown;
    e.pattern = { marker, remaining: DASH.warning, resolve: () => { e.dash = DASH.duration; } };
  } else {
    const director = e.boss === 5;
    const lanes = e.boss === 4 || (director && e.attacks % 2 === 1);
    const hit = lanes ? markLanes(marker, player) : markOil(marker, e, player, director || e.attacks % 2 === 1);
    e.attacks++;
    e.attackIn = director && elapsed >= FINAL_PHASE ? 4 : lanes && !director ? LANES.cooldown : FRYER.cooldown;
    e.pattern = { marker, remaining: lanes ? LANES.warning : FRYER.warning, resolve: () => {
      if (e.boss === 3) e.rest = FRYER.rest;
      if (director && elapsed >= FINAL_PHASE && e.attacks % 2 === 0) spawner.summonPair();
      if (hit()) hurt(BOSS_DAMAGE);
    }};
  }
  return true;
}
