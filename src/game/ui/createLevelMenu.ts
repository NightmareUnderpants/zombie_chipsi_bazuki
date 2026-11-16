import type Phaser from 'phaser';
import {
  COLORS,
  UI_FONT_FAMILY,
  UI_HEIGHT,
  UI_MONO_FONT_FAMILY,
  UI_SCALE,
  UI_WIDTH,
  UPGRADE_CHOICE_COUNT,
} from '../settings/screen';
import {
  BASE_SALVO_ROCKETS,
  BLAST_RADIUS,
  DJIGAN_SHOT_COOLDOWN,
  LUX_TICK_INTERVAL,
  SHOT_COOLDOWN,
  SLAP_COOLDOWN,
} from '../settings/weapons';
import { bindButton } from '../input/buttons';
import type { Weapons, WeaponChoice } from '../weapons/Weapons';

export function createLevelMenu(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, weapons: Weapons,
  level: number, choices: readonly WeaponChoice[], onChoose: (index: number) => void): Phaser.GameObjects.Container {
  const centerX = UI_WIDTH / 2;
  const shade = scene.add.rectangle(centerX, UI_HEIGHT / 2, UI_WIDTH, UI_HEIGHT, 0x0e1d17, 0.92).setInteractive();
  const heading = scene.add.text(centerX, 40, `УРОВЕНЬ ${level}\nВЫБЕРИ ОРУЖИЕ`, {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.yellow, align: 'center',
  }).setOrigin(0.5, 0);
  const hint = scene.add.text(centerX, 112, 'Прокачай оружие или найми компаньона.\nОдин выбор за уровень.', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px', color: COLORS.cream, align: 'center',
  }).setOrigin(0.5, 0);
  const overlay = scene.add.container(0, 0, [shade, heading, hint]).setDepth(10).addToDisplayList(ui);
  const next = weapons.bazooka.stats(weapons.bazooka.level + 1);
  const auraNext = weapons.aura.stats(weapons.aura.level + 1);
  for (let index = 0; index < UPGRADE_CHOICE_COUNT; index += 1) {
    const y = 246 + index * 192;
    const weapon = choices[index];
    const available = weapon !== undefined;
    const hiring = weapon !== undefined && weapons.weaponLevel(weapon) === 0;
    const card = scene.add.rectangle(centerX, y, 432, 172, 0x253c30)
      .setStrokeStyle(2, available ? 0xffd36a : 0x57704e);
    if (available) {
      card.setInteractive({ useHandCursor: true });
      card.on('pointerover', () => card.setFillStyle(0x36523c));
      card.on('pointerout', () => card.setFillStyle(0x253c30));
      bindButton(card, () => onChoose(index));
    }
    const title = scene.add.text(40, y - 72, weapon ? weapons.weaponName(weapon) : '—', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '21px', fontStyle: 'bold', color: COLORS.yellow,
    });
    const category = scene.add.text(40, y - 43, weapon === 'djigan' ? 'КОМПАНЬОН' : weapon === 'lux' ? 'ОРУЖИЕ · АУРА' : 'ОРУЖИЕ', {
      resolution: UI_SCALE, fontFamily: UI_MONO_FONT_FAMILY, fontSize: '12px', color: COLORS.muted,
    });
    const description = scene.add.text(40, y - 20, weapon === 'bazooka'
      ? hiring ? `Получить базуку · уровень 1\nПерезарядка: ${SHOT_COOLDOWN.toFixed(2)} с\nРадиус: ${BLAST_RADIUS}\nРакет: ${BASE_SALVO_ROCKETS}`
        : `Уровень ${weapons.bazooka.level} → ${weapons.bazooka.level + 1}\nПерезарядка: ${weapons.bazooka.shotCooldown.toFixed(2)} → ${next.shotCooldown.toFixed(2)} с\nРадиус: ${weapons.bazooka.blastRadius} → ${next.blastRadius}\nРакет: ${weapons.bazooka.salvoRockets} → ${next.salvoRockets}`
      : weapon === 'djigan'
        ? `${hiring ? 'Нанять · уровень 1' : `Уровень ${weapons.companion.level} → ${weapons.companion.level + 1}`}\nХодит рядом, стреляет сам\nПерезарядка:\n${hiring ? `${DJIGAN_SHOT_COOLDOWN.toFixed(2)} с` : `${weapons.companion.cooldown(weapons.companion.level).toFixed(2)} → ${weapons.companion.cooldown(weapons.companion.level + 1).toFixed(2)} с`}`
        : weapon === 'lux'
          ? `${hiring ? 'Получить ауру · уровень 1' : `Уровень ${weapons.aura.level} → ${weapons.aura.level + 1}`}\nРадиус: ${hiring ? auraNext.radius : `${weapons.aura.stats(weapons.aura.level).radius} → ${auraNext.radius}`}\nУрон за импульс: ${hiring ? auraNext.damage : `${weapons.aura.stats(weapons.aura.level).damage} → ${auraNext.damage}`}\nИмпульс каждые ${LUX_TICK_INTERVAL.toFixed(2)} с`
          : weapon === 'slap'
            ? slapDescription(weapons.slap)
        : 'Нет другого оружия', {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px', color: COLORS.cream,
      lineSpacing: 4, wordWrap: { width: 392 },
    });
    const keyHint = scene.add.text(440, y - 67, available ? `[ ${index + 1} ] ${hiring ? weapon === 'djigan' ? 'НАНЯТЬ' : 'ВЗЯТЬ' : 'ПРОКАЧАТЬ'}` : 'ПУСТО', {
      resolution: UI_SCALE, fontFamily: UI_MONO_FONT_FAMILY, fontSize: '14px', color: available ? COLORS.yellow : COLORS.muted,
    }).setOrigin(1, 0);
    overlay.add([card, title, category, description, keyHint]);
  }
  return overlay;
}

function slapDescription(slap: Weapons['slap']): string {
  const next = slap.damageAt(slap.level + 1);
  const level = slap.level === 0 ? 'Получить · уровень 1' : `Уровень ${slap.level} → ${slap.level + 1}`;
  const damage = slap.level === 0 ? next : `${slap.damageAt(slap.level)} → ${next}`;
  return `${level}\nДва взмаха над игроком\nУрон за взмах: ${damage}\nПерезарядка: ${SLAP_COOLDOWN} с`;
}
