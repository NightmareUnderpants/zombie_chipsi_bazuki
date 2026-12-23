import { ARCANA, backdrop, INK, pixelButton, plate } from './pixelUi';
import type Phaser from 'phaser';
import { COLORS, UI_FONT_FAMILY, UI_HEIGHT, UI_MONO_FONT_FAMILY, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { IMMORTAL_NAMES, MAX_WEAPON_LEVEL, POTATO_SHOT_COOLDOWN } from '../settings/weapons';
import { bindButton } from '../input/buttons';
import type { Weapons, WeaponChoice } from '../weapons/Weapons';

export function createCrystalMenu(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, weapons: Weapons,
  choices: readonly WeaponChoice[], onChoose: (index: number) => void, onClose: () => void, unlocked: boolean, onAd: () => void): Phaser.GameObjects.Container {
  const shade = scene.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, INK).setInteractive();
  const heading = scene.add.text(240, 14, 'КРИСТАЛЛ СИЛЫ\nТАНОСА', { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY,
    fontSize: '24px', fontStyle: 'bold', color: '#ddb9ff', align: 'center' }).setOrigin(0.5, 0);
  const canUnlock = choices.some(key => !weapons.immortalWeapons.has(key) && !weapons.canBecomeImmortal(key));
  const message = unlocked ? 'Выбери аркану без ограничения уровня'
    : canUnlock ? 'Реклама снимает требование уровня для одной арканы' : 'Один кристалл — одна имморталка';
  const hint = scene.add.text(240, 94, message, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '15px', color: COLORS.cream,
  }).setOrigin(0.5).setName('adStatus');
  const overlay = scene.add.container(0, 0, [shade, backdrop(scene, 0.23), heading, hint]).setDepth(10).addToDisplayList(ui);
  const effects: Record<WeaponChoice, string> = {
    bazooka: `Мощный залп · КД ${POTATO_SHOT_COOLDOWN.toFixed(1).replace('.', ',')} с`,
    djigan: 'Скорострельность +80%', lux: 'Золотая аура и направленный луч',
    borat: '+1 ХП каждые 8 секунд', guy: 'Два лазера из глаз каждые 1,2 с',
    cutter: 'Ещё два диска назад', soda: 'Взрыв лужи наносит 12 урона',
    cheese: 'Половина урона двум соседям', slap: 'Красные взмахи · двойной радиус',
  };
  for (let index = 0; index < choices.length; index += 1) {
    const weapon = choices[index]; const y = 157 + index * 83;
    const owned = weapons.immortalWeapons.has(weapon);
    const available = !owned && (unlocked || weapons.canBecomeImmortal(weapon));
    if (!available) {
      const frame = plate(scene, 240, y, 432, 74, 0x393c43, 0x797e87);
      const icon = scene.add.image(65, y, 'arc-' + weapon).setDisplaySize(52, 52).setTint(0x999999).setAlpha(0.7);
      const reason = owned ? 'УЖЕ ИМЕЕТСЯ'
        : `НЕ ХВАТАЕТ УРОВНЯ ${weapons.weaponLevel(weapon)}/${MAX_WEAPON_LEVEL}`;
      const label = scene.add.text(263, y, reason, {
        resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '19px', fontStyle: 'bold', color: '#edf0f4',
      }).setOrigin(0.5);
      overlay.add([frame, icon, label]);
      continue;
    }
    const frame = plate(scene, 240, y, 432, 74, 0x612b9b, ARCANA);
    const card = scene.add.rectangle(240, y, 432, 74, ARCANA, 0).setInteractive({ useHandCursor: true });
    card.on('pointerover', () => card.setFillStyle(ARCANA, 0.24));
    card.on('pointerout', () => card.setFillStyle(ARCANA, 0));
    bindButton(card, () => onChoose(index));
    const icon = scene.add.image(68, y, `arc-${weapon}`).setDisplaySize(64, 64);
    const label = scene.add.text(108, y - 33, IMMORTAL_NAMES[weapon] + '\n' + effects[weapon], { resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px',
      color: '#f2dfff', lineSpacing: 5, wordWrap: { width: 332 } });
    const status = scene.add.text(108, y + 13, `[ ${index + 1} ] ПОЛУЧИТЬ ИММОРТАЛКУ`,
      { resolution: UI_SCALE, fontFamily: UI_MONO_FONT_FAMILY, fontSize: '13px', color: '#ddb9ff' });
    overlay.add([frame, card, icon, label, status]);
  }
  if (!unlocked && canUnlock) {
    const ad = pixelButton(scene, 240, 663, 432, 54, 0x57308c, ARCANA);
    const title = scene.add.text(240, 663, 'ПОСМОТРЕТЬ РЕКЛАМУ', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '20px', fontStyle: 'bold',
    }).setOrigin(0.5);
    bindButton(ad.hit, onAd);
    overlay.add([ad.frame, ad.hit, title]);
  }
  const { frame, hit: exit } = pixelButton(scene, 240, 735, 432, 52, 0xa92e40, 0xff7781);
  const exitLabel = scene.add.text(240, 735, 'ВЫЙТИ', { resolution: UI_SCALE,
    fontFamily: UI_FONT_FAMILY, fontSize: '16px', fontStyle: 'bold', color: '#fff1ff' }).setOrigin(0.5);
  bindButton(exit, onClose); overlay.add([frame, exit, exitLabel]);
  return overlay;
}
