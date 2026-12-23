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
import { LUX_TICK_INTERVAL, SLAP_COOLDOWN } from '../settings/weapons';
import { bindButton } from '../input/buttons';
import type { Weapons, WeaponChoice } from '../weapons/Weapons';

type DescriptionRow = { text: string; changed?: boolean };
const IMPROVED_STAT_COLOR = '#b6ef42';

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
    const description = describeWeapon(weapons, weapon).map((row, rowIndex) =>
      scene.add.text(40, y - 20 + rowIndex * 22, row.text, {
        resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px',
        color: row.changed ? IMPROVED_STAT_COLOR : COLORS.cream, fontStyle: row.changed ? 'bold' : 'normal',
      }));
    const keyHint = scene.add.text(440, y - 67, available ? `[ ${index + 1} ] ${hiring ? weapon === 'djigan' ? 'НАНЯТЬ' : 'ВЗЯТЬ' : 'ПРОКАЧАТЬ'}` : 'ПУСТО', {
      resolution: UI_SCALE, fontFamily: UI_MONO_FONT_FAMILY, fontSize: '14px', color: available ? COLORS.yellow : COLORS.muted,
    }).setOrigin(1, 0);
    overlay.add([card, title, category, ...description, keyHint]);
  }
  return overlay;
}

function describeWeapon(weapons: Weapons, weapon?: WeaponChoice): DescriptionRow[] {
  if (!weapon) return [{ text: 'Нет другого оружия' }];
  const level = weapons.weaponLevel(weapon);
  const nextLevel = level + 1;
  const action = weapon === 'djigan' ? 'Нанять' : 'Получить';
  const levelRow = { text: level === 0 ? `${action} · уровень 1` : `Уровень ${level} → ${nextLevel}` };
  const stat = (label: string, current: number, next: number, digits = 0, unit = ''): DescriptionRow => {
    const changed = level > 0 && current !== next;
    const previous = changed ? `${current.toFixed(digits)} → ` : '';
    return { text: `${label}: ${previous}${next.toFixed(digits)}${unit}`, changed };
  };
  switch (weapon) {
    case 'bazooka': {
      const { bazooka } = weapons;
      const next = bazooka.stats(nextLevel);
      return [levelRow, stat('Перезарядка', bazooka.shotCooldown, next.shotCooldown, 2, ' с'),
        stat('Радиус', bazooka.blastRadius, next.blastRadius), stat('Ракет', bazooka.salvoRockets, next.salvoRockets)];
    }
    case 'djigan': {
      const { companion } = weapons;
      return [levelRow, { text: 'Ходит рядом, стреляет сам' },
        stat('Перезарядка', companion.cooldown(level), companion.cooldown(nextLevel), 2, ' с')];
    }
    case 'lux': {
      const current = weapons.aura.stats(level);
      const next = weapons.aura.stats(nextLevel);
      return [levelRow, stat('Радиус', current.radius, next.radius), stat('Урон за импульс', current.damage, next.damage, 1),
        { text: `Импульс каждые ${LUX_TICK_INTERVAL.toFixed(2)} с` }];
    }
    case 'slap':
      return [levelRow, { text: 'Два взмаха над игроком' },
        stat('Урон за взмах', weapons.slap.damageAt(level), weapons.slap.damageAt(nextLevel), 1),
        stat('Перезарядка', SLAP_COOLDOWN, SLAP_COOLDOWN, 2, ' с')];
  }
}
