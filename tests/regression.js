// Запускается только на tests/regression.html через Vite, в сборку игры не входит.
import Phaser from 'phaser';

export function gameApi(s) {
  return { s, p: s.player, e: s.enemies, w: s.weapons, m: s.map, d: s.drone,
    c: s.controls, u: s.upgradeStation, h: s.hudView,
    move: seconds => s.player.move(s.controls.direction(), seconds,
      s.map.helper?.kind === 'woman' ? 1.4 : 1) };
}

export function runRegression(a, report) {
  const {s,p,e,w,m,d,c,u,h}=a;
  const results=[];
  const check=(name,ok,value=ok)=>{ report(name,ok); if(!ok)throw Error(name);results.push([name,value]); };
  const near=(a,b)=>Math.abs(a-b)<0.0001;
  const clear=()=>{while(e.zombies.length)e.removeZombie(e.zombies.length-1);m.chips.forEach(x=>x.destroy());m.chips=[];p.invulnerable=0;};
  const weaponOff=()=>{for(const key of ['bazooka','djigan','lux'])w.setWeaponLevel(key,0);};
  const forceRoll=value=>{const random=Math.random;Math.random=()=>value;try{u.startUpgraderSpin();}finally{Math.random=random;}u.updateUpgraderSpin(10);};
  check('Начальное здоровье и базука',p.health===10&&w.bazookaLevel===1);
  check('VIP появляется сразу при старте в фазе 1',s.elapsed===0&&e.phase===1&&e.vipCount===1&&e.zombies[0].health===90);
  e.updateEvents();check('Первый кадр не дублирует VIP',e.vipCount===1&&e.zombies.length===1);
  const spawnWithRoll=value=>{const random=Math.random;Math.random=()=>value;try{e.spawnZombie();}finally{Math.random=random;}};
  s.elapsed=300;spawnWithRoll(.22);
  check('До убийства стартового VIP Мега не появляются даже после 3 минут',e.zombies.at(-1).kind==='normal');
  e.removeZombie(e.zombies.length-1);
  const otherVip=e.createZombie(1850,2100,'vip');e.zombies.push(otherVip);e.damageZombie(1,999);
  check('Убийство другого VIP не открывает фазу 2',e.phase===1);
  s.elapsed=0;e.damageZombie(0,999);
  check('Убийство стартового VIP включает фазу 2 и оставляет кристалл',e.phase===2&&m.powerCrystalPickups.length===2&&s.ui.getByName('phase-announcement')?.active);
  spawnWithRoll(.1);check('В фазе 2 Мега доступны сразу без таймера',e.zombies.at(-1).kind==='mega');
  clear();m.powerCrystalPickups.forEach(crystal=>crystal.destroy());m.powerCrystalPickups=[];
  const start=p.x;c.keys.right.isDown=true;a.move(.1);c.keys.right.isDown=false;
  check('Движение WASD',near(p.x-start,24.5));p.setPosition(1600,2100);
  c.keys.right.isDown=true;c.keys.up.isDown=true;a.move(.1);c.keys.right.isDown=false;c.keys.up.isDown=false;
  check('Диагональ не ускоряет игрока',near(Math.hypot(p.x-1600,p.y-2100),24.5));p.setPosition(1600,2100);
  check('Урон игроку',s.hurtPlayer(3,'test')&&p.health===7);
  check('Защита после попадания',!s.hurtPlayer(3,'test')&&p.health===7);
  m.healPlayer(9);check('Ограничение лечения',p.health===10);p.invulnerable=0;
  m.dropChips(p.x,p.y,1);p.health=7;m.collectChips(0);
  check('Чипсы дают опыт и счёт, не лечат',s.score===1&&s.experience===1&&p.health===7);
  m.spawnHealPickup();m.healPickups.at(-1).body.setPosition(p.x,p.y);m.collectMapPickups();
  check('Красная пачка лечит',p.health===10&&s.score===1);
  for(const [kind,hp,xp]of [['normal',2,1],['vampire',6,5],['mega',18,8],['healer',10,4],['chair',4,1]]){
    clear();const enemy=e.createZombie(1850,2100,kind);e.zombies.push(enemy);
    check('ХП '+kind,enemy.health===hp);e.damageZombie(0,999);
    check('Опыт за '+kind,m.chips[0].getData('xp')===xp);
  }clear();
  let enemy=e.createZombie(1850,2100,'normal');e.zombies.push(enemy);e.addAce(enemy);e.damageZombie(0,4);
  check('Щит поглощает урон',enemy.health===2&&enemy.ace.health===8);e.tearAce(enemy);
  check('Разрыв туза снимает щит',!enemy.ace&&enemy.health===2);clear();
  enemy=e.createZombie(p.x,p.y,'vampire');e.zombies.push(enemy);e.moveZombies(.01);
  check('Вампир замедляет и высасывает ХП',p.playerSlowed&&p.health===9);
  c.keys.right.isDown=true;for(let i=0;i<60;i++){a.move(.05);e.moveZombies(.05);}c.keys.right.isDown=false;
  check('От вампира можно оторваться',!p.playerSlowed);clear();p.health=10;p.setPosition(1600,2100);
  enemy=e.createZombie(p.x,p.y,'mega');e.zombies.push(enemy);e.moveZombies(.01);
  check('Предупреждение удара Мега',!!enemy.attack&&p.health===10);e.moveZombies(.91);
  check('Мега наносит 3 ХП',p.health===7&&!enemy.attack);clear();p.health=10;
  const healer=e.createZombie(1800,2100,'healer');const ally=e.createZombie(1860,2100,'mega');ally.health=15;e.zombies.push(healer,ally);
  const oldX=healer.body.x;e.updateHealer(healer,.1);check('Сталин отступает',healer.body.x>oldX);
  healer.healIn=0;e.updateHealer(healer,0);check('Сталин лечит союзника',ally.health===16);clear();
  s.elapsed=30;check('Ранний шанс вампира',near(e.vampireSpawnChance(),.06));s.elapsed=180;check('Поздний шанс вампира',near(e.vampireSpawnChance(),.18));
  const limits=[],intervals=[];for(let minute=0;minute<6;minute++){s.elapsed=minute*60;limits.push(e.enemyLimit());intervals.push(e.spawnInterval());}
  check('Минутный рост количества',limits.join(',')==='24,36,48,60,72,84');check('Минутный рост частоты',intervals.every((v,i)=>!i||v<intervals[i-1]));
  s.elapsed=119.9;e.spawnIn=999;m.nextCoffinAt=999;m.nextHealAt=999;m.nextLevelZoneAt=999;m.nextUpgraderAt=999;e.nextChairAt=999;d.nextDronePickupAt=999;
  s.update(0,50);check('До 2:00 повторный VIP не появляется',e.vipCount===1);s.update(0,50);s.update(0,50);
  check('Второй VIP на 2:00 втрое сильнее',e.vipCount===2&&e.nextVipAt===240&&e.zombies[0].health===270&&e.zombies[0].power===3);e.spawnVip();
  check('Третий VIP снова втрое сильнее',e.zombies[1].health===810&&e.zombies[1].power===9);clear();e.vipCount=1;
  s.elapsed=59.9;m.nextCoffinAt=60;m.updateMapEvents(0);check('До 1:00 гробов нет',m.coffins.length===0);
  s.elapsed=60;m.updateMapEvents(0);s.elapsed=120;m.updateMapEvents(0);check('Гробы с минуты, максимум два',m.coffins.length===2);
  const oldCoffin=m.coffins[0];oldCoffin.life=.01;m.updateMapEvents(.02);check('Замена просроченного гроба',m.coffins.length===2&&!m.coffins.includes(oldCoffin));
  m.coffins[0].body.setPosition(p.x,p.y);m.openCoffin();check('Гроб призывает помощника',m.coffins.length===1&&m.helper.remaining===15);m.helper.body.destroy();m.helper=undefined;
  m.spawnHelper('lenin');enemy=e.createZombie(1800,2100,'mega');e.zombies.push(enemy);e.damageZombie(0,2);check('Ленин усиливает урон',enemy.health===15);clear();
  m.spawnHelper('mafanya');p.health=5;m.updateHelper(1);check('Мафаня лечит',p.health===6);
  m.spawnHelper('woman');c.keys.right.isDown=true;const x=p.x;a.move(.1);c.keys.right.isDown=false;check('Женщина ускоряет',near(p.x-x,34.3));
  m.helper.remaining=.01;m.updateHelper(.02);check('Помощник временный',!m.helper);p.setPosition(1600,2100);p.health=10;
  s.experience=0;s.nextLevelXp=5;s.level=1;s.gainExperience(20);check('Большая награда сохраняет опыт',s.state==='upgrading'&&s.level===2&&s.experience===15);s.chooseUpgrade(0);s.gainExperience(0);
  check('Второй выбор за оставшийся опыт',s.state==='upgrading'&&s.level===3&&s.experience===7);s.chooseUpgrade(0);s.experience=0;
  w.setWeaponLevel('bazooka',99);check('Предел оружия 10',w.bazookaLevel===10);s.showUpgradeChoices();check('Максимум исключён из выбора',!s.upgradeChoices.includes('bazooka'));s.chooseUpgrade(0);
  m.dropPowerCrystal(p.x,p.y);const crystal=m.powerCrystalPickups[0];m.collectMapPickups();check('Кристалл открывает меню и лежит на карте',s.state==='crystal'&&m.powerCrystalPickups.includes(crystal));
  s.closeCrystalMenu();m.collectMapPickups();check('Выход не вызывает цикл меню',s.state==='playing'&&crystal.active);
  s.openCrystalMenu(crystal);s.chooseImmortal(0);check('Картошкамёт расходует кристалл',!crystal.active&&w.immortalWeapons.has('bazooka')&&w.shotCooldown===.9);
  w.fireRocket(0);check('Сила картофеля сохранена',w.rockets.at(-1).damage===4&&w.rockets.at(-1).radius===225);w.setWeaponLevel('bazooka',0);
  w.setWeaponLevel('djigan',10);w.grantImmortal('djigan');enemy=e.createZombie(1800,2100,'vip');e.zombies.push(enemy);w.updateCompanion(.1);
  check('Тимати стреляет из калаша',w.bullets[0].damage===3&&w.companionReload<.65);w.setWeaponLevel('djigan',0);clear();
  w.setWeaponLevel('lux',10);w.grantImmortal('lux');check('Золотая аура TRUE ADAM',w.aura.fillColor===0xffd36a);
  const front=e.createZombie(1860,2100,'vip'),back=e.createZombie(1340,2100,'vip');e.zombies.push(front,back);p.facing.set(1,0);w.auraIn=999;w.beamIn=3;for(let i=0;i<61;i++)w.updateAura(.05);
  check('Полоса бьёт только вперёд',front.health===82&&back.health===90);clear();weaponOff();
  m.spawnLevelZone();m.levelZone.body.setPosition(p.x,p.y);m.updateLevelZone(4);p.x+=100;m.updateLevelZone(.1);check('Выход сбрасывает зону',m.levelZone.held===0);p.x-=100;
  const level=s.level;m.updateLevelZone(8);check('Зона даёт ровно уровень',s.level===level+1&&!m.levelZone&&s.state==='upgrading');s.chooseUpgrade(0);weaponOff();
  d.droneCharge=true;d.beginDroneAim();const pointer=s.input.manager.pointers[1];pointer.wasTouch=true;pointer.isDown=true;pointer.position.set(450,650);c.handlePointerDown(pointer);pointer.isDown=false;s.input.emit(Phaser.Input.Events.POINTER_UP,pointer);
  check('FPV запускается отдельным жестом',d.drones.length===1&&!d.droneCharge&&!d.droneAiming);const flight=d.drones[0];enemy=e.createZombie(flight.targetX,flight.targetY,'vip');e.zombies.push(enemy);d.moveDrones(10);
  check('FPV наносит 8 по области',enemy.health===82&&d.drones.length===0);clear();
  p.setPosition(1600,2100);s.cameras.main.stopFollow();s.cameras.main.centerOn(p.x,p.y);s.cameras.main.preRender();m.coffins.forEach(coffin=>coffin.body.setPosition(3000,2100));m.spawnUpgrader();m.upgrader.setPosition(1600,700);m.dropPowerCrystal(1600,3500);h.updateObjectiveIndicators();
  const arrows=h.objectiveIndicators.filter(i=>i.body.visible);check('Стрелки гроба, автомата и кристалла',arrows.some(i=>i.label.text==='Г')&&arrows.some(i=>i.label.text==='А')&&arrows.some(i=>i.label.text==='К'));
  m.upgrader.setPosition(p.x,p.y);w.setWeaponLevel('bazooka',8);u.openUpgrader();u.selectUpgraderWeapon('bazooka');u.setUpgraderSlider(416);check('Апгрейдер ограничен уровнем 10',u.upgraderTargetLevel===10);
  const elapsed=s.elapsed;const life=m.coffins[0].life;s.update(0,1000);check('Меню останавливает мир',s.elapsed===elapsed&&m.coffins[0].life===life);
  forceRoll(.25);check('Успех Апгрейдера',w.bazookaLevel===10);u.closeUpgrader();w.setWeaponLevel('bazooka',1);u.openUpgrader();u.selectUpgraderWeapon('bazooka');forceRoll(.75);
  check('Проигрыш удаляет последнее оружие',!w.hasWeapons()&&u.lastChanceAvailable);u.selectUpgraderWeapon('lastChance');forceRoll(.25);
  check('Последний шанс даёт два разных оружия',u.lastChanceRewards.length===2&&new Set(u.lastChanceRewards).size===2&&w.hasWeapons());u.closeUpgrader();
  weaponOff();w.setWeaponLevel('bazooka',1);u.openUpgrader();u.selectUpgraderWeapon('bazooka');forceRoll(.75);u.selectUpgraderWeapon('lastChance');forceRoll(.75);
  check('Последний шанс блокирует на минуту',u.isLastChanceLocked()&&u.lastChanceLockSeconds()===60);u.closeUpgrader();check('Нельзя выйти во время перерыва',s.state==='upgrader');
  const realNow=Date.now;const deadline=u.lastChanceLockedUntil;try{Date.now=()=>deadline+1;s.update(0,1);}finally{Date.now=realNow;}
  check('Перерыв заканчивается по реальным часам',!u.isLastChanceLocked());u.closeUpgrader();check('После перерыва можно продолжить',s.state==='playing');
  s.togglePause();const t=s.elapsed;s.update(0,1000);check('Пауза останавливает время',s.elapsed===t&&s.state==='paused');s.togglePause();
  return results;
}
