import Phaser from 'phaser';
import { IMMORTAL_NAMES, MAX_WEAPON_LEVEL, WEAPONS, WEAPON_NAMES, WEAPON_SLOT_COUNT } from '../settings/weapons';
import { floatText } from '../ui/floatText';
import type { Player } from '../player/Player';
import type { EnemySystem } from '../enemies/EnemySystem';
import { Bazooka } from './Bazooka';
import { Companion } from './Companion';
import { Aura } from './Aura';
import { Slap } from './Slap';

export type WeaponChoice = 'bazooka' | 'djigan' | 'lux' | 'slap';

interface WeaponHooks {
  elapsed(): number;
  onChange(): void;
  onWeaponGained(): void;
}

export class Weapons {
  readonly immortalWeapons = new Set<WeaponChoice>();
  readonly bazooka: Bazooka;
  readonly companion: Companion;
  readonly aura: Aura;
  readonly slap: Slap;
  private readonly arsenal: Record<WeaponChoice, Bazooka | Companion | Aura | Slap>;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly player: Player, enemies: EnemySystem, private readonly hooks: WeaponHooks) {
    this.bazooka = new Bazooka(scene, world, player, enemies);
    this.companion = new Companion(scene, world, player, enemies);
    this.aura = new Aura(scene, world, player, enemies, hooks.elapsed);
    this.slap = new Slap(scene, world, player, enemies);
    this.arsenal = { bazooka: this.bazooka, djigan: this.companion, lux: this.aura, slap: this.slap };
  }

  grantImmortal(weapon: WeaponChoice): void {
    if (this.weaponLevel(weapon) !== MAX_WEAPON_LEVEL || this.immortalWeapons.has(weapon)) return;
    this.immortalWeapons.add(weapon); this.setWeaponLevel(weapon, MAX_WEAPON_LEVEL);
    if (weapon === 'djigan') this.companion.refreshImmortalAppearance();
    floatText(this.scene, this.world, this.player.x, this.player.y - 55, `ИММОРТАЛКА: ${this.weaponName(weapon)}!`, '#ffdf6a');
  }

  canBecomeImmortal(weapon: WeaponChoice): boolean {
    return this.weaponLevel(weapon) === MAX_WEAPON_LEVEL && !this.immortalWeapons.has(weapon);
  }

  weaponLevel(weapon: WeaponChoice): number {
    return this.arsenal[weapon].level;
  }

  weaponName(weapon: WeaponChoice): string {
    return this.immortalWeapons.has(weapon) ? IMMORTAL_NAMES[weapon] : WEAPON_NAMES[weapon];
  }

  hasWeapons(): boolean {
    return WEAPONS.some(weapon => this.weaponLevel(weapon) > 0);
  }

  canLevelUp(weapon: WeaponChoice): boolean {
    const level = this.weaponLevel(weapon);
    return level > 0 ? level < MAX_WEAPON_LEVEL : this.hasFreeSlot();
  }

  private hasFreeSlot(): boolean {
    return WEAPONS.filter(weapon => this.weaponLevel(weapon) > 0).length < WEAPON_SLOT_COUNT;
  }

  setWeaponLevel(weapon: WeaponChoice, level: number): void {
    level = Phaser.Math.Clamp(level, 0, MAX_WEAPON_LEVEL);
    if (level > 0 && this.weaponLevel(weapon) === 0 && !this.hasFreeSlot()) return;
    if (level === 0) this.immortalWeapons.delete(weapon);
    if (level > 0) this.hooks.onWeaponGained();
    this.arsenal[weapon].setLevel(level, this.immortalWeapons.has(weapon));
    this.hooks.onChange();
  }
}
