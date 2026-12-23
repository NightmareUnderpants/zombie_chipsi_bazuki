import { BONUS_ACTIONS, type RunProgress } from '../run/RunProgress';
import type Phaser from 'phaser';
import { UI_FONT_FAMILY, UI_HEIGHT, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { PASSIVES, LUX_TICK_INTERVAL, SLAP_COOLDOWN } from '../settings/weapons';
import { bindButton, isPointerPressed } from '../input/buttons';
import type { Weapons, WeaponChoice } from '../weapons/Weapons';
import { backdrop, GOLD, INK, MINT, pixelButton, plate } from './pixelUi';

const info: Record<WeaponChoice, [string, string]> = {
  bazooka: ['Ракетница', 'Ракеты взрываются в толпе врагов.'],
  guy: ['Спутник', 'Просто простой парень'],
  djigan: ['Пассивка', 'Ускоряет стрельбу на 10%.'],
  borat: ['Пассивка', 'Восстанавливает 1 ХП каждые 30 секунд.'],
  lux: ['Аура', 'Обжигает врагов вокруг тебя.'],
  slap: ['Ближний бой', 'Бьёт слева и справа двумя взмахами.'],
  cutter: ['Диски', 'Режет врагов на пути туда и обратно.'],
  soda: ['По площади', 'Лужа ранит и замедляет врагов.'],
  cheese: ['Пушка', 'Бьёт врага с наибольшим запасом ХП.'],
};

interface MenuActions {
  round: RunProgress;
  canRefresh: boolean;
  refresh(): void;
  skip(): void;
  bonus(): void;
}

function addActions(scene: Phaser.Scene, overlay: Phaser.GameObjects.Container, actions: MenuActions): void {
  const { round, canRefresh } = actions;
  function button(x: number, title: string, free: boolean, enabled: boolean, click: () => void) {
    const offer = !free && !round.bonusClaimed && enabled;
    const active = enabled && (free || offer || round.bonusActions > 0);
    const y = 658;
    const { frame, hit } = pixelButton(scene, x, y, 216, 54, 0x323054, active ? 0xaca3ea : 0x595873);
    const suffix = !free && !offer ? ' ×' + round.bonusActions : '';
    const label = scene.add.text(x, offer ? y - 10 : y, title + suffix, {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold', fontSize: '17px',
      color: active ? '#fff7dc' : '#aaa7ba',
    }).setOrigin(0.5);
    if (active) bindButton(hit, offer ? actions.bonus : click);
    else { hit.disableInteractive(); frame.setAlpha(0.5); }
    overlay.add([frame, hit, label]);
    if (offer) overlay.add(scene.add.text(x, y + 11, 'РЕКЛАМА · +' + BONUS_ACTIONS, {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold', fontSize: '12px',
      backgroundColor: '#ffcf65', color: '#231830', padding: { x: 5, y: 3 },
    }).setOrigin(0.5));
  }
  button(124, 'ОБНОВИТЬ', round.refreshAvailable, canRefresh, actions.refresh);
  button(356, 'ПРОПУСТИТЬ', round.skipAvailable, true, actions.skip);
  overlay.add(scene.add.text(240, 721, !round.bonusClaimed && (!round.skipAvailable || (!round.refreshAvailable && canRefresh))
    ? 'За просмотр — 3 действия до закрытия выбора' : '', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '16px',
  }).setOrigin(0.5).setName('adStatus'));
}

export function createLevelMenu(scene: Phaser.Scene, ui: Phaser.GameObjects.Layer, weapons: Weapons,
  choices: readonly WeaponChoice[], onChoose: (index: number) => void, actions?: MenuActions): Phaser.GameObjects.Container {
  const shade = scene.add.rectangle(240, 400, UI_WIDTH, UI_HEIGHT, INK).setInteractive();
  const overlay = scene.add.container(0, 0, [shade, backdrop(scene, 0.43)]).setDepth(10).addToDisplayList(ui);
  const positions = choices.map((_, i) => UI_WIDTH / 2 + (i - (choices.length - 1) / 2) * 156);
  const glow = scene.add.graphics();
  const particles = scene.add.graphics();
  const bubble = plate(scene, 240, 512, 460, 172, 0xfff5dc, 0xfff5dc);
  const pointer = scene.add.graphics().fillStyle(0xfff5dc).fillTriangle(-20, 0, 0, -20, 20, 0).setY(428);
  const number = scene.add.text(82, 512, '', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: '900', fontSize: '76px',
  }).setOrigin(0.5);
  const details = scene.add.text(156, 512, '', {
    resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '20px', fontStyle: 'bold',
    color: '#211e35', lineSpacing: 8, wordWrap: { width: 292 },
  }).setOrigin(0, 0.5);
  const cloud = scene.add.container(0, 0, [bubble, pointer, number, details]).setVisible(false);
  overlay.add([glow, cloud]);
  const icons: Phaser.GameObjects.Image[] = [];
  let selected = -1;
  let touched = -1;
  const show = (index: number) => {
    if (selected === index) return;
    if (selected < 0) pointer.x = positions[index];
    selected = index;
    const key = choices[index];
    const level = weapons.weaponLevel(key);
    cloud.setVisible(true);
    number.setText(String(level + 1)).setColor(level ? '#a44716' : '#086354');
    details.setText(level ? describeWeapon(weapons, key).join('\n') : info[key][1]);
    details.setScale(Math.min(1, 136 / details.height));
  };
  choices.forEach((weapon, index) => {
    const x = positions[index];
    const level = weapons.weaponLevel(weapon);
    const companion = PASSIVES.includes(weapon);
    const accent = companion ? 0x62c5ff : level ? GOLD : MINT;
    const [type] = info[weapon];
    const tile = plate(scene, x, 300, 146, 196, companion ? 0x18345b : level ? 0x412b27 : 0x113c40, accent);
    const title = scene.add.text(x, 232, weapons.weaponName(weapon), {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontStyle: 'bold', fontSize: '17px', color: '#fff8e4',
    }).setOrigin(0.5);
    title.setScale(Math.min(1, 134 / title.width));
    const category = scene.add.text(x, 258, type.toUpperCase(), {
      resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '12px', fontStyle: 'bold',
      color: companion ? '#9addff' : level ? '#ffce67' : '#69ffda',
    }).setOrigin(0.5);
    const icon = scene.add.image(x, 333, weapon).setDisplaySize(96, 96);
    icons.push(icon);
    overlay.add([tile, title, category, icon]);
    if (!level) {
      overlay.add(scene.add.text(x, 179, 'НОВОЕ', {
        resolution: UI_SCALE, fontFamily: UI_FONT_FAMILY, fontSize: '24px', fontStyle: '900',
        color: companion ? '#9addff' : '#86ffe1', stroke: '#103c3b', strokeThickness: 5,
      }).setOrigin(0.5));
    }
    const hit = scene.add.rectangle(x, 300, 146, 196, INK, 0).setInteractive({ useHandCursor: true });
    let pressed: number | undefined;
    hit.on('pointerover', (p: Phaser.Input.Pointer) => { if (!p.wasTouch) show(index); });
    hit.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!isPointerPressed(p)) return;
      show(index);
      if (!p.wasTouch || touched === index) pressed = p.id;
      touched = p.wasTouch ? index : -1;
    });
    hit.on('pointerout', () => { pressed = undefined; });
    hit.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (pressed === p.id && selected === index) onChoose(index);
      pressed = undefined;
    });
    overlay.add(hit);
  });
  overlay.add(particles);
  if (actions) addActions(scene, overlay, actions);
  // При выборе уровня игровая шкала времени приостановлена.
  const animate = (_time: number, delta: number) => {
    const t = scene.time.now / 1000;
    if (selected >= 0) pointer.x += (positions[selected] - pointer.x) * (1 - Math.exp(-delta / 42));
    glow.clear();
    particles.clear();
    icons.forEach((icon, i) => {
      const active = selected === i;
      const size = active ? 108 : 96;
      icon.setDisplaySize(size, size);
      if (weapons.weaponLevel(choices[i])) return;
      const pulse = Math.sin(t * 3 + i);
      icon.y = 333 + pulse * 4;
      for (let halo = 1; halo <= 4; halo++) {
        const d = halo * 3;
        glow.fillStyle(PASSIVES.includes(choices[i]) ? 0x62c5ff : MINT, 0.09 + pulse * 0.025).fillRoundedRect(icon.x - 73 - d, 202 - d, 146 + d * 2, 196 + d * 2, 10);
      }
      for (let j = 0; j < 6; j++) {
        const phase = (t * 0.55 + j / 6) % 1;
        const x = icon.x + (j % 2 ? 1 : -1) * (45 + 17 * Math.sin(j * 3 + t));
        const y = 390 - phase * 108;
        particles.fillStyle(0xabffeb, Math.sin(phase * Math.PI))
          .fillRect(x - 4, y - 1, 9, 3).fillRect(x - 1, y - 4, 3, 9);
      }
    });
  };
  scene.events.on('update', animate);
  overlay.once('destroy', () => scene.events.off('update', animate));
  return overlay;
}

function describeWeapon(weapons: Weapons, weapon: WeaponChoice): string[] {
  const level = weapons.weaponLevel(weapon);
  const nextLevel = level + 1;
  const stat = (label: string, current: number, next: number, digits = 0, unit = '') => {
    const format = (v: number) => v.toFixed(digits).replace('.', ',');
    const before = current === next ? '' : format(current) + ' → ';
    return label + '   ' + before + format(next) + unit;
  };
  switch (weapon) {
    case 'bazooka': {
      const { bazooka } = weapons;
      const next = bazooka.stats(nextLevel);
      return [stat('Интервал', bazooka.shotCooldown, next.shotCooldown, 2, ' с'),
        stat('Радиус', bazooka.blastRadius, next.blastRadius), stat('Ракет', bazooka.salvoRockets, next.salvoRockets)];
    }
    case 'guy':
      return [info.guy[1]];
    case 'djigan':
      return [stat('Скорострельность', weapons.companion.bonus(level), weapons.companion.bonus(nextLevel), 0, '%')];
    case 'lux': {
      const current = weapons.aura.stats(level);
      const next = weapons.aura.stats(nextLevel);
      return [stat('Радиус', current.radius, next.radius), stat('Урон', current.damage, next.damage, 1),
        stat('Интервал', LUX_TICK_INTERVAL, LUX_TICK_INTERVAL, 2, ' с')];
    }
    case 'borat':
      return [stat('+1 ХП каждые', weapons.borat.interval(level), weapons.borat.interval(nextLevel), 0, ' с')];
    case 'cutter':
    case 'cheese':
    case 'soda': {
      const current = weapons.snacks.stats(weapon, level);
      const next = weapons.snacks.stats(weapon, nextLevel);
      return [stat('Урон', current.damage, next.damage),
        stat(weapon === 'cheese' ? 'Интервал' : next.label, current.value, next.value, weapon === 'cheese' ? 1 : 0, weapon === 'cheese' ? ' с' : '')];
    }
    case 'slap':
      return [stat('Урон', weapons.slap.damageAt(level), weapons.slap.damageAt(nextLevel), 1),
        stat('Интервал', SLAP_COOLDOWN, SLAP_COOLDOWN, 2, ' с')];
  }
}
