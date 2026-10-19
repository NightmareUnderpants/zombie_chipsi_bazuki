import Phaser from 'phaser';
import * as C from './gameConfig';
import { bindButton } from './utils';
import type { ObjectiveIndicator, State } from './types';

import type { Player } from './Player';
import type { Weapons } from './Weapons';
import type { Drone } from './Drone';
import type { MapObjects } from './MapObjects';

export interface HudStats {
  state: State;
  phase: 1 | 2;
  score: number;
  kills: number;
  elapsed: number;
  bestScore: number;
  level: number;
  experience: number;
  nextLevelXp: number;
}
interface HudHooks {
  stats(): HudStats;
  togglePause(): void;
  restart(): void;
  interact(): void;
  crystal(): void;
}

export class GameHud {
  private hud!: Phaser.GameObjects.Text;
  healthBar!: Phaser.GameObjects.Graphics;
  private reloadBar!: Phaser.GameObjects.Graphics;
  private levelText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private aceAnnouncement!: Phaser.GameObjects.Container;
  upgraderInteract!: Phaser.GameObjects.Container;
  private interactLabel!: Phaser.GameObjects.Text;
  crystalInteract!: Phaser.GameObjects.Container;
  private objectiveIndicators: ObjectiveIndicator[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly ui: Phaser.GameObjects.Layer, readonly player: Player, readonly weapons: Weapons,
    readonly drone: Drone, readonly map: MapObjects, private readonly hooks: HudHooks) { this.drawArena(); this.createHud(); }
  private get state(): State { return this.hooks.stats().state; }
  private drawArena(): void {
    this.scene.add.text(C.UI_WIDTH / 2, 16, 'ЗОМБИ, ЧИПСЫ, БАЗУКИ', {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '24px', fontStyle: 'bold', color: C.COLORS.cream,
    }).setOrigin(0.5, 0).addToDisplayList(this.ui);
    const g = this.scene.add.graphics().addToDisplayList(this.world);
    const width = C.WORLD.right - C.WORLD.left;
    const height = C.WORLD.bottom - C.WORLD.top;
    g.fillStyle(0x21352d).fillRect(C.WORLD.left, C.WORLD.top, width, height);
    g.lineStyle(1, 0x2b4237);
    for (let x = C.WORLD.left + 24; x < C.WORLD.right; x += 40) g.lineBetween(x, C.WORLD.top, x, C.WORLD.bottom);
    for (let y = C.WORLD.top + 24; y < C.WORLD.bottom; y += 40) g.lineBetween(C.WORLD.left, y, C.WORLD.right, y);
    g.lineStyle(4, 0x4b6652).strokeRect(C.WORLD.left, C.WORLD.top, width, height);
    // Декорации обозначают место действия, но не мешают перемещению.
    g.fillStyle(0x254a62).fillRect(180, C.WORLD.top, 190, height);
    for (const [x, y, label] of [[480, 680, 'ИРКУТСК · АНГАРА'], [1500, 1800, 'УЛ. КАРЛА МАРКСА'],
      [2360, 2780, '130-Й КВАРТАЛ'], [980, 3280, 'ИРКУТСК']] as const) {
      g.fillStyle(0x4a4133).fillRoundedRect(x, y, 210, 70, 8);
      this.scene.add.text(x + 105, y + 35, label, { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '14px',
        color: '#bdb696' }).setOrigin(0.5).setDepth(0.1).addToDisplayList(this.world);
    }
    this.scene.add.text(464, 42, 'ИРКУТСК', { resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '10px',
      color: C.COLORS.muted }).setOrigin(1, 0).addToDisplayList(this.ui);
    this.scene.add.text(16, 702, 'WASD / стрелки · стик мышью или пальцем', {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '15px', color: C.COLORS.cream,
    }).addToDisplayList(this.ui);
    this.scene.add.text(16, 726, 'Г: гроб · А: апгрейдер · К: кристалл · E рядом', {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: C.COLORS.muted,
    }).addToDisplayList(this.ui);
    const pause = this.scene.add.rectangle(126, 769, 216, 42, 0x31473b).setInteractive({ useHandCursor: true }).addToDisplayList(this.ui);
    const restart = this.scene.add.rectangle(354, 769, 216, 42, 0x31473b).setInteractive({ useHandCursor: true }).addToDisplayList(this.ui);
    this.scene.add.text(126, 769, 'ПАУЗА  /  P', { resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: C.COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    this.scene.add.text(354, 769, 'ЗАНОВО  /  R', { resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '16px', color: C.COLORS.cream }).setOrigin(0.5).addToDisplayList(this.ui);
    bindButton(pause, () => this.hooks.togglePause());
    bindButton(restart, () => this.hooks.restart());
  }

  private createHud(): void {
    this.hud = this.scene.add.text(16, 52, '', {
      resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '17px', color: C.COLORS.cream, lineSpacing: 4,
    }).addToDisplayList(this.ui);
    this.healthBar = this.scene.add.graphics().addToDisplayList(this.ui);
    this.reloadBar = this.scene.add.graphics().addToDisplayList(this.ui);
    this.levelText = this.scene.add.text(16, 100, '', {
      resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '12px', color: C.COLORS.yellow,
    }).addToDisplayList(this.ui);
    this.statusText = this.scene.add.text(C.UI_WIDTH / 2, 135, '', { resolution: C.UI_SCALE,
      fontFamily: 'system-ui', fontSize: '11px', fontStyle: 'bold', color: '#e4a1ff' })
      .setOrigin(0.5, 0).addToDisplayList(this.ui);
    this.scene.add.text(16, 116, 'ЗДОРОВЬЕ', { resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '10px', color: C.COLORS.muted }).addToDisplayList(this.ui);
    this.scene.add.text(240, 116, 'БАЗУКА', { resolution: C.UI_SCALE, fontFamily: 'monospace', fontSize: '10px', color: C.COLORS.muted }).addToDisplayList(this.ui);
    this.aceAnnouncement = this.scene.add.container(C.UI_WIDTH / 2, C.ARENA.top + 34, [
      this.scene.add.rectangle(0, 0, 432, 50, 0x1b2e25, 0.95).setStrokeStyle(2, 0x8bbcff),
      this.scene.add.text(0, 0, 'ТУЗ ПОРВАН!', { resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '30px',
        fontStyle: 'bold', color: '#b9d9ff' }).setOrigin(0.5),
    ]).setDepth(9).setVisible(false).addToDisplayList(this.ui);
    const interactButton = this.scene.add.rectangle(240, 656, 288, 40, 0xffd36a)
      .setStrokeStyle(2, 0xf3edda).setInteractive({ useHandCursor: true });
    this.interactLabel = this.scene.add.text(240, 656, 'АПГРЕЙДЕР  /  E', { resolution: C.UI_SCALE, fontFamily: 'system-ui',
      fontSize: '17px', fontStyle: 'bold', color: '#15271e' }).setOrigin(0.5);
    this.upgraderInteract = this.scene.add.container(0, 0, [interactButton, this.interactLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    bindButton(interactButton, () => this.hooks.interact());
    const crystalButton = this.scene.add.rectangle(240, 606, 320, 40, 0x864bba)
      .setStrokeStyle(2, 0xddb9ff).setInteractive({ useHandCursor: true });
    const crystalLabel = this.scene.add.text(240, 606, 'КРИСТАЛЛ ТАНОСА  /  E', { resolution: C.UI_SCALE, fontFamily: 'system-ui',
      fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
    this.crystalInteract = this.scene.add.container(0, 0, [crystalButton, crystalLabel])
      .setDepth(9).setVisible(false).addToDisplayList(this.ui);
    bindButton(crystalButton, () => this.hooks.crystal());
    this.updateHud();
  }

  showAceAnnouncement(): void {
    this.scene.tweens.killTweensOf(this.aceAnnouncement);
    this.aceAnnouncement.setVisible(true).setAlpha(1).setScale(1);
    this.scene.tweens.add({ targets: this.aceAnnouncement, alpha: 0, delay: C.ACE_ANNOUNCEMENT_DURATION,
      duration: C.ANNOUNCEMENT_FADE_DURATION, onComplete: () => this.aceAnnouncement.setVisible(false) });
  }

  showPhaseTwoAnnouncement(): void {
    const banner = this.scene.add.text(C.UI_WIDTH / 2, C.ARENA.top + 100,
      'ФАЗА 2\nМЕГА ЗОМБАКИ ВЫХОДЯТ НА ОХОТУ', {
        resolution: C.UI_SCALE, fontFamily: 'system-ui, sans-serif', fontSize: '26px',
        fontStyle: 'bold', color: C.COLORS.yellow, align: 'center',
        stroke: '#15271e', strokeThickness: 6, wordWrap: { width: 420 },
      }).setOrigin(0.5).setName('phase-announcement').setDepth(9).addToDisplayList(this.ui);
    this.scene.tweens.add({ targets: banner, alpha: 0, delay: C.PHASE_ANNOUNCEMENT_DURATION,
      duration: C.ANNOUNCEMENT_FADE_DURATION, onComplete: () => banner.destroy() });
  }

  updateInteractionPrompt(): void {
    this.upgraderInteract.setVisible(this.map.canUseCoffin() || this.map.canUseUpgrader());
    this.interactLabel.setText(this.map.canUseCoffin() ? 'ОТКРЫТЬ ГРОБ  /  E' : 'АПГРЕЙДЕР  /  E');
  }

  updateHud(): void {
    const stats = this.hooks.stats();
    const time = Math.floor(stats.elapsed);
    this.hud.setText(`ЧИПСЫ ${stats.score}    ЗОМБИ ${stats.kills}\nВРЕМЯ ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}    РЕКОРД ${stats.bestScore}`);
    this.drone.updateDroneAimPreview();
    this.crystalInteract.setVisible(this.state === 'playing' && this.map.nearbyPowerCrystal() !== undefined);
    this.updateObjectiveIndicators();
    this.statusText.setText(this.map.helper ? `${this.map.helperName(this.map.helper.kind)} · ${this.map.helperEffect(this.map.helper.kind)} · ${Math.ceil(this.map.helper.remaining)} с`
      : this.player.playerSlowed ? 'ВАМПИР: ЗАМЕДЛЕНИЕ И ВЫСАСЫВАНИЕ ХП' : `ФАЗА ${stats.phase}`);
    this.levelText.setText(`УР. ${stats.level} · XP ${stats.experience}/${stats.nextLevelXp} · Б ${this.weapons.bazookaLevel || '—'}${this.weapons.immortalWeapons.has('bazooka') ? '★' : ''} · Д ${this.weapons.companionLevel || '—'}${this.weapons.immortalWeapons.has('djigan') ? '★' : ''} · А ${this.weapons.luxLevel || '—'}${this.weapons.immortalWeapons.has('lux') ? '★' : ''}`);
    this.healthBar.clear();
    for (let i = 0; i < C.MAX_HEALTH; i += 1) {
      this.healthBar.fillStyle(i < this.player.health ? 0x95b879 : 0x31473b).fillRoundedRect(84 + i * 13, 119, 10, 8, 2);
    }
    this.reloadBar.clear().fillStyle(0x31473b).fillRect(292, 120, 172, 5);
    this.reloadBar.fillStyle(0xffd36a).fillRect(292, 120, this.weapons.bazookaLevel > 0
      ? 172 * Phaser.Math.Clamp(1 - this.weapons.reload / this.weapons.shotCooldown, 0, 1) : 0, 5);
  }

  private updateObjectiveIndicators(): void {
    this.objectiveIndicators.forEach(indicator => indicator.body.setVisible(false));
    if (this.state !== 'playing') return;
    const targets = [
      ...this.map.coffins.map(coffin => ({ body: coffin.body, code: 'Г', color: 0xffd36a })),
      ...(this.map.upgrader ? [{ body: this.map.upgrader, code: 'А', color: 0xb6ef42 }] : []),
      ...this.map.powerCrystalPickups.map(body => ({ body, code: 'К', color: 0xb987ff })),
    ];
    const centerX = (C.ARENA.left + C.ARENA.right) / 2;
    const centerY = (C.ARENA.top + C.ARENA.bottom) / 2;
    const halfWidth = (C.ARENA.right - C.ARENA.left) / 2 - C.OBJECTIVE_ARROW_PADDING;
    const halfHeight = (C.ARENA.bottom - C.ARENA.top) / 2 - C.OBJECTIVE_ARROW_PADDING;
    let used = 0;
    for (const target of targets) {
      const point = this.scene.cameras.main.matrixCombined.transformPoint(target.body.x, target.body.y);
      point.x /= C.UI_SCALE; point.y /= C.UI_SCALE;
      if (point.x >= C.ARENA.left && point.x <= C.ARENA.right && point.y >= C.ARENA.top && point.y <= C.ARENA.bottom) continue;
      const dx = point.x - centerX; const dy = point.y - centerY;
      const scale = Math.min(halfWidth / Math.abs(dx), halfHeight / Math.abs(dy));
      let x = centerX + dx * scale; let y = centerY + dy * scale;
      const verticalEdge = Math.abs(x - centerX) >= halfWidth - 1;
      const shift = (verticalEdge ? y > centerY : x > centerX) ? -C.OBJECTIVE_ARROW_SPACING : C.OBJECTIVE_ARROW_SPACING;
      // Соседние цели получают отдельные метки, даже если лежат в одном направлении.
      for (let i = 0; i < used; i += 1) {
        if (Phaser.Math.Distance.Between(x, y, this.objectiveIndicators[i].body.x, this.objectiveIndicators[i].body.y) >= C.OBJECTIVE_ARROW_SPACING) continue;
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
    const arrow = this.scene.add.triangle(0, 0, 0, 0, 0, 12, 14, 6, 0xffd36a).setStrokeStyle(1, 0x15271e);
    const label = this.scene.add.text(0, 14, '', { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '10px',
      fontStyle: 'bold', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5);
    const body = this.scene.add.container(0, 0, [arrow, label]).setDepth(7.5).setVisible(false).addToDisplayList(this.ui);
    return { body, arrow, label };
  }
}
