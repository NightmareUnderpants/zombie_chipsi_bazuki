import type Phaser from 'phaser';
import { WEAPONS, WEAPON_SLOT_COUNT } from '../settings/weapons';
import type { WeaponChoice, Weapons } from '../weapons/Weapons';

const SLOT_SIZE = 34;
const SLOT_STEP = 40;

export class WeaponSlots {
  private readonly icons: Phaser.GameObjects.Graphics[];

  constructor(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer) {
    this.icons = Array.from({ length: WEAPON_SLOT_COUNT }, (_, index) => {
      const x = 363 + index * SLOT_STEP;
      for (const y of [68, 108]) {
        scene.add.rectangle(x, y, SLOT_SIZE, SLOT_SIZE, 0x21352d)
          .setStrokeStyle(1, 0x657e69).addToDisplayList(ui);
      }
      return scene.add.graphics().setPosition(x, 68).setVisible(false).addToDisplayList(ui);
    });
  }

  update(weapons: Weapons): void {
    let index = 0;
    for (const weapon of WEAPONS) {
      if (weapons.weaponLevel(weapon) === 0) continue;
      const icon = this.icons[index++];
      if (icon.name !== weapon) {
        this.drawIcon(icon, weapon);
        icon.setName(weapon);
      }
      icon.setVisible(true);
    }
    for (; index < this.icons.length; index += 1) this.icons[index].setVisible(false);
  }

  private drawIcon(icon: Phaser.GameObjects.Graphics, weapon: WeaponChoice): void {
    icon.clear();
    if (weapon === 'bazooka') {
      icon.fillStyle(0xa7c788).fillRoundedRect(-12, -5, 22, 10, 2);
      icon.fillStyle(0xe9e1c1).fillRect(8, -7, 4, 14);
      icon.fillStyle(0x789462).fillRect(-3, 4, 5, 7);
    } else if (weapon === 'djigan') {
      icon.fillStyle(0xd5a47c).fillCircle(-4, -5, 5);
      icon.fillStyle(0xe7e3d7).fillRoundedRect(-11, 1, 14, 10, 3);
      icon.fillStyle(0xc78953).fillRect(0, 1, 13, 4);
    } else if (weapon === 'lux') {
      icon.lineStyle(2, 0xd8baff).strokeCircle(0, 0, 11).strokeCircle(0, 0, 6);
      icon.fillStyle(0xf2dfff).fillCircle(0, 0, 2);
    } else {
      icon.lineStyle(2, 0xffffff).strokeEllipse(-6, 3, 12, 8).strokeEllipse(6, -3, 12, 8);
    }
  }
}
