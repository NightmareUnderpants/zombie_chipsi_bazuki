import type Phaser from 'phaser';
import { PASSIVES, WEAPONS, WEAPON_SLOT_COUNT } from '../settings/weapons';
import type { Weapons } from '../weapons/Weapons';

const SLOT_STEP = 28;

export class WeaponSlots {
  private readonly frames: Phaser.GameObjects.Rectangle[] = [];
  private readonly icons: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer) {
    this.icons = Array.from({ length: WEAPON_SLOT_COUNT + PASSIVES.length }, (_, index) => {
      const companion = index >= WEAPON_SLOT_COUNT;
      const column = companion ? index - WEAPON_SLOT_COUNT : index;
      const x = 22 + column * SLOT_STEP;
      const y = companion ? 32 + SLOT_STEP + 4 : 32;
      this.frames.push(scene.add.rectangle(x, y, 26, 28, 0x16192e, 0.88)
        .setVisible(false).addToDisplayList(ui));
      return scene.add.image(x, y, 'bazooka').setDisplaySize(28, 28).setVisible(false).addToDisplayList(ui);
    });
  }

  update(weapons: Weapons): void {
    let weaponIndex = 0;
    let companionIndex = WEAPON_SLOT_COUNT;
    for (const weapon of WEAPONS) {
      if (weapons.weaponLevel(weapon) === 0) continue;
      const companion = PASSIVES.includes(weapon);
      const index = companion ? companionIndex++ : weaponIndex++;
      const icon = this.icons[index];
      const arcana = weapons.immortalWeapons.has(weapon);
      const texture = arcana ? 'arc-' + weapon : weapon;
      const frame = this.frames[index];
      if (icon.texture.key !== texture || !frame.visible) {
        frame.setVisible(true).setStrokeStyle(2, arcana ? 0xc28aff : companion ? 0x62c5ff : 0xffc653);
        icon.setTexture(texture).setDisplaySize(26, 26);
        icon.setName(weapon);
      }
      icon.setVisible(true);
    }
    for (let i = weaponIndex; i < this.icons.length; i++) {
      if (i >= WEAPON_SLOT_COUNT && i < companionIndex) continue;
      this.icons[i].setVisible(false);
      this.frames[i].setVisible(false);
    }
  }
}
