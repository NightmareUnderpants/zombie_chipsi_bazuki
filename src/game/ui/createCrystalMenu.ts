import type Phaser from 'phaser';
import { COLORS, UI_FONT_FAMILY, UI_HEIGHT, UI_MONO_FONT_FAMILY, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { IMMORTAL_NAMES, MAX_WEAPON_LEVEL, POTATO_SHOT_COOLDOWN } from '../settings/weapons';
import { bindButton } from '../input/buttons';
import type { Weapons, WeaponChoice } from '../weapons/Weapons';

export function createCrystalMenu(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, weapons: Weapons,
  choices: readonly WeaponChoice[], onChoose: (index: number) => void, onClose: () => void): Phaser.GameObjects.Container {
  const shade = scene.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, 0x101315, 0.97).setInteractive();
  const heading = scene.add.text(240, 40, 'КРИСТАЛ СИЛЫ\nТАНОСА', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
    fontSize: '27px', fontStyle: 'bold', color: '#ddb9ff', align: 'center' }).setOrigin(0.5, 0);
  const hint = scene.add.text(240, 119, `Выбери оружие уровня ${MAX_WEAPON_LEVEL}.\nОдин кристалл — одна имморталка.\nБез выбора кристалл останется на карте.`, { resolution: UI_SCALE,
    fontFamily: UI_FONT_FAMILY, fontSize: '16px', color: COLORS.cream, align: 'center', lineSpacing: 4 }).setOrigin(0.5, 0);
  const overlay = scene.add.container(0, 0, [shade, heading, hint]).setDepth(10).addToDisplayList(ui);
  const forms: Record<WeaponChoice, string> = { bazooka: `${IMMORTAL_NAMES.bazooka}\nМощный залп картошки · КД ${POTATO_SHOT_COOLDOWN.toFixed(1).replace('.', ',')} с`,
    djigan: `${IMMORTAL_NAMES.djigan}\nКалаш, урон и быстрый огонь`, lux: `${IMMORTAL_NAMES.lux}\nЗолотая аура и направленная полоса`,
    slap: `${IMMORTAL_NAMES.slap}\nКрасные взмахи · двойной радиус` };
  for (let index = 0; index < choices.length; index += 1) {
    const weapon = choices[index]; const y = 245 + index * 118;
    const available = weapons.canBecomeImmortal(weapon);
    const card = scene.add.rectangle(240, y, 432, 104, available ? 0x453459 : 0x25352d)
      .setStrokeStyle(2, available ? 0xddb9ff : 0x536657);
    if (available) { card.setInteractive({ useHandCursor: true }); bindButton(card, () => onChoose(index)); }
    const label = scene.add.text(40, y - 39, forms[weapon], { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '18px',
      color: available ? '#f2dfff' : '#a4b7ad', lineSpacing: 5, wordWrap: { width: 392 } });
    const status = scene.add.text(40, y + 21, weapons.immortalWeapons.has(weapon) ? 'ИММОРТАЛКА УЖЕ ЕСТЬ'
      : available ? `[ ${index + 1} ] ПОЛУЧИТЬ ИММОРТАЛКУ` : `НЕДОСТУПНО · УРОВЕНЬ ${weapons.weaponLevel(weapon)}/${MAX_WEAPON_LEVEL}`,
      { resolution: UI_SCALE, fontFamily: UI_MONO_FONT_FAMILY, fontSize: '13px', color: available ? '#ddb9ff' : COLORS.muted });
    overlay.add([card, label, status]);
  }
  const exit = scene.add.rectangle(240, 730, 400, 46, 0x864bba).setInteractive({ useHandCursor: true });
  const exitLabel = scene.add.text(240, 730, 'ОСТАВИТЬ КРИСТАЛЛ И ВЫЙТИ', { resolution: UI_SCALE,
    fontFamily: UI_FONT_FAMILY, fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
  bindButton(exit, onClose); overlay.add([exit, exitLabel]);
  return overlay;
}
