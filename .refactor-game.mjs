import fs from 'node:fs';
const root='src/game/';
const original=fs.readFileSync(root+'GameScene.ts','utf8').replace(/\r\n/g,'\n');
fs.writeFileSync('.refactor-baseline.ts',original);
const signatures=[...original.matchAll(/^  (?:private )?(\w+)\([^\n]*/gm)];
const methods={};
for(let i=0;i<signatures.length;i++){
 const match=signatures[i];let block=original.slice(match.index,signatures[i+1]?.index??original.lastIndexOf('\n}')).trimEnd();
 methods[match[1]]=block.replace(/^  private /,'  ');
}
const fieldBlock=original.slice(original.indexOf('  private world!'),original.indexOf('  constructor()'));
const fields={};for(const m of fieldBlock.matchAll(/^  private (\w+)[\s\S]*?(?=^  private |\s*$)/gm))fields[m[1]]=m[0].trimEnd().replace('private ','');
// Fields are delimited by declarations, including multi-line union/object types.
const starts=[...fieldBlock.matchAll(/^  private (\w+)/gm)];for(let i=0;i<starts.length;i++)fields[starts[i][1]]=fieldBlock.slice(starts[i].index,starts[i+1]?.index).trimEnd().replace('private ','');
const constants=original.slice(original.indexOf('// Все правила'),original.indexOf('type Keys'));
const constantNames=[...constants.matchAll(/^const (\w+)/gm)].map(m=>m[1]);constantNames.push('WEAPONS');
const constRE=new RegExp('(?<![.\\w])('+constantNames.join('|')+')\\b','g');
const config=constants.replace('// Все правила первого прототипа можно менять здесь.','// Параметры баланса, мира и интерфейса. Меняйте числа здесь, а не в игровых классах.').replace(/^const /gm,'export const ');
fs.writeFileSync(root+'gameConfig.ts',"import type { WeaponChoice } from './types';\n\n"+config+"export const WEAPONS: WeaponChoice[] = ['bazooka', 'djigan', 'lux'];\nexport const CANVAS_WIDTH = UI_WIDTH * UI_SCALE;\nexport const CANVAS_HEIGHT = UI_HEIGHT * UI_SCALE;\nexport const GAME_BACKGROUND = '#15271e';\nexport const ACTIVE_POINTERS = 2;\nexport const MAX_FRAME_SECONDS = 0.05;\nexport const INITIAL_SPAWN_DELAY = 0.6;\n");
let types=original.slice(original.indexOf('type Keys'),original.indexOf('export class GameScene'));
types=types.replace(/type Zombie = [\s\S]*?\n  attack\?:[^\n]+\n?/,'').replace(/^const WEAPONS:[^\n]+\n/m,'').replace(/^type /gm,'export type ').replace(/type Drone =/,'type FlyingDrone =');
fs.writeFileSync(root+'types.ts',"import type Phaser from 'phaser';\nimport type { Enemy as Zombie } from './Enemy';\n\n"+types);
const groups={
 enemies:['spawnZombie','spawnChair','spawnVip','trySpawnAce','addAce','updateAcePosition','tearAce','removeAce','moveZombies','enemyAttackStats','updateEnemyAttack','refreshVampireDrain','damageZombie','removeZombie','updateHealer','difficulty','spawnInterval','enemyLimit','vampireSpawnChance','nearestZombie'],
 weapons:['aimAndShoot','createCompanion','updateCompanion','moveBullets','fireRocket','moveRockets','explode','bazookaStats','companionCooldown','luxStats','updateAura','refreshImmortalSkin','updateAdamEffects','grantImmortal','canBecomeImmortal','weaponLevel','weaponName','hasWeapons','setWeaponLevel'],
 drone:['beginDroneAim','cancelDroneAim','updateDroneTarget','updateDroneAimPreview','launchDrone','createDroneBody','updateDronePickup','spawnDronePickup','moveDrones'],
 map:['dropChips','collectChips','dropPowerCrystal','collectMapPickups','nearbyPowerCrystal','nearbyPosition','updateMapEvents','spawnHealPickup','healPlayer','spawnCoffin','nearbyCoffin','canUseCoffin','helperName','helperEffect','openCoffin','spawnHelper','updateHelper','spawnLevelZone','updateLevelZone','canUseUpgrader','updateUpgraderObject','spawnUpgrader'],
 controls:['createControls','handlePointerDown','aceScreenBounds','handlePointerMove','updateAceSwipe','cancelAceSwipe','stopPointerControls','startJoystick','updateJoystick','stopJoystick'],
 upgrader:['openUpgrader','upgraderItemLevel','upgraderItemName','selectUpgraderWeapon','setUpgraderSlider','upgraderChance','drawUpgraderRing','refreshUpgrader','startUpgraderSpin','updateUpgraderSpin','closeUpgrader','readLastChanceLock','isLastChanceLocked','lastChanceLockSeconds','showLastChanceLock','updateLastChanceLock'],
 hudView:['drawArena','createHud','showAceAnnouncement','updateInteractionPrompt','updateHud','updateObjectiveIndicators','createObjectiveIndicator'],
};
const ownedFields={
 player:['health','invulnerable','playerSlowed','drainIn','facing','bazooka','playerSkin'],
 enemies:['drainLinks','vipCount','nextVipAt','nextChairAt','nextAceAt','zombies','spawnIn'],
 weapons:['immortalWeapons','immortalEffects','beamIn','rockets','bullets','bazookaLevel','shotCooldown','blastRadius','salvoRockets','reload','companion','companionGun','companionLevel','companionReload','luxLevel','aura','auraIn'],
 drone:['droneCharge','dronePickup','nextDronePickupAt','drones','droneAiming','droneAimPointerId','droneTarget','dronePreview','droneHint'],
 map:['chips','powerCrystalPickups','dismissedCrystals','healPickups','nextHealAt','coffins','nextCoffinAt','helper','levelZone','nextLevelZoneAt','upgrader','nextUpgraderAt'],
 controls:['cursors','keys','joystickBase','joystickKnob','joystickPointerId','joystickDirection','aceSwipe','aceSwipeTrail'],
 upgrader:['upgraderView','upgraderSelection','upgraderTargetLevel','upgraderResult','upgraderSliderPointer','upgraderSpin','lastChanceAvailable','lastChanceRewards','lastChanceLockedUntil','lastLockDisplayedSecond','lockMessage'],
 hudView:['hud','healthBar','reloadBar','levelText','statusText','aceAnnouncement','upgraderInteract','interactLabel','crystalInteract','objectiveIndicators'],
};
const routes={};for(const [owner,names] of Object.entries(groups))for(const name of names)routes[name]=owner;
for(const [owner,names] of Object.entries(ownedFields))for(const name of names)routes[name]=owner;
// The world upgrader object belongs to MapObjects; the menu service is called upgradeStation.
const aliases={enemies:'enemies',weapons:'weapons',drone:'drone',map:'map',controls:'controls',upgrader:'upgradeStation',hudView:'hudView',player:'player'};
function adapt(text,owner){
 text=text.replace(/this\.distance\(/g,'distance(').replace(/this\.floatText\(/g,owner==='scene'?'floatText(this, this.world, ':'floatText(this.scene, this.world, ')
  .replace(/this\.bindButton\(/g,'bindButton(').replace(/this\.isPointerPressed\(/g,'isPointerPressed(').replace(/this\.pointerInArena\(/g,'pointerInArena(')
  .replace(/this\.updateEnemyHealthBar\((\w+)\)/g,'$1.updateHealthBar()');
 text=text.replace(/this\.(\w+)/g,(whole,name)=>{
  const target=routes[name];
  if(target&&target!==owner)return `this.${aliases[target]}.${name}`;
  if(owner!=='scene'&&['add','input','cameras','tweens','game'].includes(name))return `this.scene.${name}`;
  return whole;
 });
 return text.replace(constRE,'C.$1').replace(/\bDrone\[\]/g,'FlyingDrone[]');
}
const baseImports="import Phaser from 'phaser';\nimport * as C from './gameConfig';\nimport { distance, floatText, bindButton, isPointerPressed, pointerInArena } from './utils';\nimport type { Keys, Ace, AceSwipe, Rocket, Bullet, HelperKind, Helper, LevelZone, Coffin, ObjectiveIndicator, FlyingDrone, WeaponChoice, UpgraderItem, State, UpgraderView } from './types';\nimport type { Enemy as Zombie } from './Enemy';\n";
function declarations(owner){return ownedFields[owner].map(name=>adapt(fields[name],owner)).join('\n')+'\n';}
function body(name,owner){return adapt(methods[name],owner);}
function exportFile(name,text){fs.writeFileSync(root+name+'.ts',text+'\n');}
exportFile('utils',"import Phaser from 'phaser';\nimport * as C from './gameConfig';\n\n"+['isPointerPressed','bindButton','pointerInArena','distance','floatText'].map(name=>{
 let b=methods[name].replace(/^  /gm,'').replace(new RegExp('^'+name+'\\('),'export function '+name+'(').replace(/this\.isPointerPressed\(/g,'isPointerPressed(');
 if(name==='floatText')b=b.replace('floatText(x:', 'floatText(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, x:').replace(/this\.add/g,'scene.add').replace(/this\.world/g,'world').replace(/this\.tweens/g,'scene.tweens');
 return b.replace(constRE,'C.$1');
}).join('\n\n'));
// A real entity owns the player's model, health, movement and temporary damage protection.
exportFile('Player',`import Phaser from 'phaser';\nimport * as C from './gameConfig';\n\nexport class Player extends Phaser.GameObjects.Container {
  health = C.MAX_HEALTH;
  invulnerable = 0;
  playerSlowed = false;
  drainIn = 0;
  facing = new Phaser.Math.Vector2(1, 0);
  readonly bazooka: Phaser.GameObjects.Container;
  private playerSkin?: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, world: Phaser.GameObjects.Layer) {
    super(scene, (C.WORLD.left + C.WORLD.right) / 2, (C.WORLD.top + C.WORLD.bottom) / 2, [
      scene.add.ellipse(0, 14, 38, 14, 0x101f18, 0.5),
      scene.add.circle(0, 0, C.PLAYER_RADIUS, 0xf3edda).setStrokeStyle(3, 0x15271e),
      scene.add.rectangle(0, 10, 25, 12, 0xda8b50),
      scene.add.rectangle(-5, -3, 4, 4, 0x21352d), scene.add.rectangle(5, -3, 4, 4, 0x21352d),
    ]);
    scene.add.existing(this); this.setDepth(3).addToDisplayList(world);
    this.bazooka = scene.add.container(0, 4, [
      scene.add.rectangle(19, 0, 32, 12, 0x728e66).setStrokeStyle(2, 0x15271e),
      scene.add.rectangle(34, 0, 7, 16, 0xbed0a3),
    ]); this.add(this.bazooka);
  }

  updateTimers(seconds: number): void {
    this.invulnerable = Math.max(0, this.invulnerable - seconds);
    this.drainIn = Math.max(0, this.drainIn - seconds);
  }

  move(direction: Phaser.Math.Vector2, seconds: number, speedFactor = 1): void {
    const { x: dx, y: dy } = direction;
    if (dx !== 0 || dy !== 0) this.facing.set(dx, dy).normalize();
    const step = C.PLAYER_SPEED * (this.playerSlowed ? C.VAMPIRE_SLOW_FACTOR : 1) * speedFactor * seconds;
    this.x = Phaser.Math.Clamp(this.x + dx * step, C.WORLD.left + C.PLAYER_RADIUS, C.WORLD.right - C.PLAYER_RADIUS);
    this.y = Phaser.Math.Clamp(this.y + dy * step, C.WORLD.top + C.PLAYER_RADIUS, C.WORLD.bottom - C.PLAYER_RADIUS);
  }

  takeDamage(amount: number): boolean {
    if (this.invulnerable > 0 || this.health <= 0) return false;
    this.health = Math.max(0, this.health - amount); this.invulnerable = C.HURT_COOLDOWN;
    return true;
  }

  heal(amount: number): number {
    const gain = Math.min(amount, C.MAX_HEALTH - this.health); this.health += gain; return gain;
  }

  setAdamSkin(adam: boolean): void {
    (this.getAt(1) as Phaser.GameObjects.Arc).setFillStyle(adam ? 0xffe1aa : 0xf3edda).setStrokeStyle(3, adam ? 0xffd36a : 0x15271e);
    (this.getAt(2) as Phaser.GameObjects.Rectangle).setFillStyle(adam ? 0xffd36a : 0xda8b50);
    this.playerSkin?.destroy(); this.playerSkin = undefined;
    if (!adam) return;
    this.playerSkin = this.scene.add.container(0, 0, [
      this.scene.add.ellipse(0, -21, 36, 8, 0xffd36a, 0).setStrokeStyle(2, 0xffd36a),
      this.scene.add.triangle(-11, -14, -8, 6, 0, -10, 8, 6, 0xe3b45b),
      this.scene.add.triangle(11, -14, -8, 6, 0, -10, 8, 6, 0xe3b45b),
      this.scene.add.text(0, -36, 'TRUE ADAM', { resolution: C.UI_SCALE, fontSize: '11px', fontStyle: 'bold', color: '#ffdf6a', stroke: '#15271e', strokeThickness: 3 }).setOrigin(0.5),
    ]); this.add(this.playerSkin);
  }
}`);
// The visual/state of a single enemy; AI and spawn scheduling belong to EnemySystem.
let enemyConstructor=methods.createZombie.slice(methods.createZombie.indexOf('    const vampire'),methods.createZombie.indexOf('    const zombie:'));
enemyConstructor=enemyConstructor.replace(/this\.difficulty\(\)/g,'difficulty').replace(/this\.vipCount/g,'vipNumber');
enemyConstructor=adapt(enemyConstructor,'entity');
exportFile('Enemy',`import Phaser from 'phaser';\nimport * as C from './gameConfig';\nimport type { Ace, ZombieKind } from './types';\n\nexport class Enemy {
  readonly body: Phaser.GameObjects.Container;
  readonly radius: number;
  readonly speed: number;
  health: number;
  readonly maxHealth: number;
  draining = false;
  ace?: Ace;
  healthBar?: Phaser.GameObjects.Graphics;
  attackIn = 0;
  life?: number;
  readonly power: number;
  healIn = C.STALIN_HEAL_INTERVAL;
  attack?: { marker: Phaser.GameObjects.Arc; remaining: number };

  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    x: number, y: number, public readonly kind: ZombieKind, difficulty: number, vipNumber = 1) {
${enemyConstructor}
    this.body = body; this.health = health; this.maxHealth = health; this.power = power;
    this.radius = chair ? C.CHAIR_RADIUS : mega ? C.MEGA_RADIUS : vip ? C.VIP_RADIUS : C.ZOMBIE_RADIUS;
    this.life = chair ? C.CHAIR_LIFETIME : undefined;
    this.speed = healer ? C.STALIN_SPEED : chair ? 0 : mega ? C.MEGA_SPEED : vip ? C.VIP_SPEED
      : vampire ? C.VAMPIRE_SPEED + difficulty * C.VAMPIRE_SPEED_GAIN : C.ZOMBIE_SPEED + difficulty * C.ZOMBIE_SPEED_GAIN;
    if (vip || mega) { this.healthBar = scene.add.graphics(); body.add(this.healthBar); this.updateHealthBar(); }
  }

${adapt(methods.updateEnemyHealthBar.replace('updateEnemyHealthBar(zombie: Zombie)','updateHealthBar()').replace(/zombie\./g,'this.'),'entity')}

  destroy(): void {
    this.ace?.card.destroy(); this.ace?.shield.destroy(); this.attack?.marker.destroy();
    this.scene.tweens.killTweensOf(this.body); this.body.destroy();
  }
}`);
// MapObjects has no dependency on combat or GameScene: it reports rewards through callbacks.
let mapMethods=groups.map.map(n=>body(n,'map')).join('\n\n');
mapMethods=mapMethods.replace(/this\.score \+= 1;\n\s*this\.saveBestScore\(\);/g,'this.hooks.onScore();').replace(/this\.gainExperience\(/g,'this.hooks.onExperience(').replace(/this\.grantPlayerLevel\(/g,'this.hooks.onLevel(')
 .replace(/this\.openCrystalMenu\(/g,'this.hooks.onCrystal(').replace(/this\.hudView\.updateInteractionPrompt\(\)/g,'this.hooks.onInteractions()');
mapMethods=mapMethods.replace('const gain = Math.min(amount, C.MAX_HEALTH - this.player.health);\n    this.player.health += gain;','const gain = this.player.heal(amount);');
exportFile('MapObjects',baseImports+"import type { Player } from './Player';\n\ninterface MapHooks { state(): State; elapsed(): number; onScore(): void; onExperience(xp: number): void; onLevel(): void; onCrystal(crystal: Phaser.GameObjects.Container): void; onInteractions(): void }\n\nexport class MapObjects {\n"+declarations('map')+`
  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    readonly player: Player, private readonly hooks: MapHooks) {
    this.nextHealAt = Phaser.Math.Between(C.HEAL_PICKUP_FIRST_MIN, C.HEAL_PICKUP_FIRST_MAX);
    this.nextLevelZoneAt = Phaser.Math.Between(C.LEVEL_ZONE_FIRST_MIN, C.LEVEL_ZONE_FIRST_MAX);
    this.nextUpgraderAt = Phaser.Math.Between(C.UPGRADER_FIRST_SPAWN_MIN, C.UPGRADER_FIRST_SPAWN_MAX);
  }
  private get state(): State { return this.hooks.state(); }
  private get elapsed(): number { return this.hooks.elapsed(); }
`+mapMethods+'\n}');
let enemyMethods=groups.enemies.map(n=>body(n,'enemies')).join('\n\n');
enemyMethods=enemyMethods.replace('this.hudView.showAceAnnouncement()','this.hooks.onAceTorn()')
 .replace(/if \(this\.controls\.aceSwipe\?\.zombie === zombie\) this\.controls\.cancelAceSwipe\(\);/,'this.hooks.onAceRemoved(zombie);')
 .replace(/this\.hurtPlayer\(/g,'this.hooks.hurtPlayer(').replace('this.kills += 1;','this.hooks.onKill();')
 .replace(/zombie\.attack\?\.marker\.destroy\(\);\n\s*this\.scene\.tweens\.killTweensOf\(zombie\.body\);\n\s*zombie\.body\.destroy\(\);/,'zombie.destroy();');
exportFile('EnemySystem',baseImports+"import { Enemy } from './Enemy';\nimport type { ZombieKind } from './types';\nimport type { Player } from './Player';\nimport type { MapObjects } from './MapObjects';\n\ninterface EnemyHooks { state(): State; elapsed(): number; hurtPlayer(damage: number, label: string): boolean; onKill(): void; onAceTorn(): void; onAceRemoved(enemy: Enemy): void }\n\nexport class EnemySystem {\n"+declarations('enemies')+`
  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    readonly player: Player, readonly map: MapObjects, private readonly hooks: EnemyHooks) {
    this.nextChairAt = Phaser.Math.Between(C.CHAIR_FIRST_SPAWN_MIN, C.CHAIR_FIRST_SPAWN_MAX);
    this.drainLinks = scene.add.graphics().setDepth(4).addToDisplayList(world);
  }
  private get state(): State { return this.hooks.state(); }
  private get elapsed(): number { return this.hooks.elapsed(); }
  createZombie(x: number, y: number, kind: ZombieKind): Enemy { return new Enemy(this.scene, this.world, x, y, kind, this.difficulty(), this.vipCount); }
  updateEvents(): void {
    if (this.elapsed >= this.nextVipAt) this.spawnVip();
    if (this.elapsed >= this.nextChairAt) this.spawnChair();
  }
  updateSpawn(seconds: number): void {
    this.spawnIn -= seconds;
    if (this.spawnIn <= 0) { this.spawnZombie(); this.spawnIn = this.spawnInterval(); }
  }
`+enemyMethods+'\n}');
let weaponMethods=groups.weapons.map(n=>body(n,'weapons')).join('\n\n');
weaponMethods=weaponMethods.replace(/this\.enemies\.nearestZombie\(/g,'this.enemies.nearestZombie(').replace('if (level > 0) this.upgradeStation.lastChanceAvailable = false;','if (level > 0) this.hooks.onWeaponGained();')
 .replace(/this\.hudView\.updateHud\(\)/g,'this.hooks.onChange()');
const skinStart=weaponMethods.indexOf('    (this.player.getAt(1)');
const skinEnd=weaponMethods.indexOf('    this.aura?.setFillStyle',skinStart);
weaponMethods=weaponMethods.slice(0,skinStart)+`    this.player.setAdamSkin(adam);
    if (!adam) { this.immortalEffects.clear(); this.beamIn = C.ADAM_BEAM_INTERVAL; }
`+weaponMethods.slice(skinEnd);
exportFile('Weapons',baseImports+"import type { Player } from './Player';\nimport type { EnemySystem } from './EnemySystem';\n\ninterface WeaponHooks { elapsed(): number; onChange(): void; onWeaponGained(): void }\n\nexport class Weapons {\n"+declarations('weapons')+`
  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    readonly player: Player, readonly enemies: EnemySystem, private readonly hooks: WeaponHooks) {
    this.immortalEffects = scene.add.graphics().setDepth(3.5).addToDisplayList(world);
  }
  private get elapsed(): number { return this.hooks.elapsed(); }
`+weaponMethods+'\n}');
let droneMethods=groups.drone.map(n=>body(n,'drone')).join('\n\n').replace(/this\.controls\.stopPointerControls\(\)/g,'this.hooks.stopControls()');
exportFile('Drone',baseImports+"import type { Player } from './Player';\nimport type { Weapons } from './Weapons';\n\ninterface DroneHooks { state(): State; elapsed(): number; stopControls(): void }\n\nexport class Drone {\n"+declarations('drone')+`
  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly ui: Phaser.GameObjects.Layer, readonly player: Player, readonly weapons: Weapons, private readonly hooks: DroneHooks) {
    this.nextDronePickupAt = Phaser.Math.Between(C.DRONE_FIRST_SPAWN_MIN, C.DRONE_FIRST_SPAWN_MAX);
    this.dronePreview = scene.add.graphics().setDepth(6).addToDisplayList(world);
    this.droneHint = scene.add.container(240, C.ARENA.top + 22, [
      scene.add.rectangle(0, 0, 432, 34, 0x15271e, 0.95).setStrokeStyle(1, C.DRONE_COLOR),
      scene.add.text(0, 0, 'FPV: укажи цель · Отпусти для запуска', { resolution: C.UI_SCALE, fontFamily: 'system-ui', fontSize: '13px', color: '#b9ebff' }).setOrigin(0.5),
    ]).setDepth(8.5).setVisible(false).addToDisplayList(ui);
  }
  private get state(): State { return this.hooks.state(); }
  private get elapsed(): number { return this.hooks.elapsed(); }
`+droneMethods+'\n}');
let upgraderMethods=groups.upgrader.map(n=>body(n,'upgrader')).join('\n\n')
 .replace(/this\.controls\.stopPointerControls\(\)/g,'this.hooks.stopControls()').replace(/this\.hudView\.updateHud\(\)/g,'this.hooks.onChange()')
 .replace('this.hudView.upgraderInteract.setVisible(false);','')
 .replace('this.lastChanceLockedUntil = Date.now() + C.LAST_CHANCE_LOCK_MS;','this.lastChanceLockedUntil = Date.now() + C.LAST_CHANCE_LOCK_MS;\n        this.hooks.onLock(this.lastChanceLockedUntil);')
 .replace(/this\.showOverlay\(/g,'this.hooks.showOverlay(');
exportFile('Upgrader',baseImports+"import type { Weapons } from './Weapons';\nimport type { MapObjects } from './MapObjects';\n\ninterface UpgraderHooks { state(): State; setState(state: State): void; stopControls(): void; onChange(): void; onLock(until: number): void; showOverlay(title: string, message: string, button: string): Phaser.GameObjects.Text }\n\nexport class Upgrader {\n"+declarations('upgrader')+`  overlay!: Phaser.GameObjects.Container;
  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer,
    readonly weapons: Weapons, readonly map: MapObjects, private readonly hooks: UpgraderHooks, previousLock = 0) {
    this.lastChanceLockedUntil = Math.max(previousLock, this.readLastChanceLock());
  }
  private get state(): State { return this.hooks.state(); }
  private set state(state: State) { this.hooks.setState(state); }
`+upgraderMethods+'\n}');
let controlMethods=groups.controls.map(n=>body(n,'controls')).join('\n\n');
const move=methods.movePlayer.slice(methods.movePlayer.indexOf('    let dx'),methods.movePlayer.indexOf('    if (dx !== 0 || dy !== 0) this.facing'));
exportFile('Controls',baseImports+"import type { EnemySystem } from './EnemySystem';\nimport type { Drone } from './Drone';\nimport type { Upgrader } from './Upgrader';\n\nexport class Controls {\n"+declarations('controls')+`  private readonly movement = new Phaser.Math.Vector2();
  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer,
    readonly enemies: EnemySystem, readonly drone: Drone, readonly upgradeStation: Upgrader, private readonly getState: () => State) { this.createControls(); }
  private get state(): State { return this.getState(); }
  direction(): Phaser.Math.Vector2 {
${adapt(move,'controls')}    return this.movement.set(dx, dy);
  }
`+controlMethods+'\n}');
let hudMethods=groups.hudView.map(n=>body(n,'hudView')).join('\n\n');
hudMethods=hudMethods.replace(/this\.togglePause\(\)/g,'this.hooks.togglePause()').replace(/this\.scene\.restart\(\)/g,'this.hooks.restart()')
 .replace(/this\.interactNearby\(\)/g,'this.hooks.interact()').replace(/this\.openCrystalMenu\(\)/g,'this.hooks.crystal()')
 .replace('    this.drone.droneHint = this.scene.add.container', '    this.drone.droneHint = this.scene.add.container');
const hintStart=hudMethods.indexOf('    this.drone.droneHint =');const hintEnd=hudMethods.indexOf('    this.updateHud();',hintStart);
hudMethods=hudMethods.slice(0,hintStart)+hudMethods.slice(hintEnd);
hudMethods=hudMethods.replace(/this\.(score|kills|elapsed|bestScore|level|experience|nextLevelXp)/g,'stats.$1')
 .replace('  updateHud(): void {','  updateHud(): void {\n    const stats = this.hooks.stats();');
exportFile('GameHud',baseImports+"import type { Player } from './Player';\nimport type { Weapons } from './Weapons';\nimport type { Drone } from './Drone';\nimport type { MapObjects } from './MapObjects';\n\nexport interface HudStats { state: State; score: number; kills: number; elapsed: number; bestScore: number; level: number; experience: number; nextLevelXp: number }\ninterface HudHooks { stats(): HudStats; togglePause(): void; restart(): void; interact(): void; crystal(): void }\n\nexport class GameHud {\n"+declarations('hudView')+`
  constructor(private readonly scene: Phaser.Scene, private readonly world: Phaser.GameObjects.Layer,
    private readonly ui: Phaser.GameObjects.Layer, readonly player: Player, readonly weapons: Weapons,
    readonly drone: Drone, readonly map: MapObjects, private readonly hooks: HudHooks) { this.drawArena(); this.createHud(); }
  private get state(): State { return this.hooks.stats().state; }
`+hudMethods+'\n}');
// Keep the scene as coordinator. It owns only run progress, transitions and choice menus.
const sceneNames=['startRound','hurtPlayer','gainExperience','grantPlayerLevel','openCrystalMenu','chooseImmortal','closeCrystalMenu','interactNearby','chooseUpgrade','showUpgradeChoices','togglePause','endRound','showOverlay','readBestScore','saveBestScore'];
let sceneMethods=sceneNames.map(n=>body(n,'scene')).join('\n\n');
sceneMethods=sceneMethods.replace(/if \(this\.player\.invulnerable > 0 \|\| this\.state !== 'playing'\) return false;\n    this\.player\.health = Math.max\(0, this\.player\.health - damage\);\n    this\.player\.invulnerable = C.HURT_COOLDOWN;/,'if (this.state !== \'playing\' || !this.player.takeDamage(damage)) return false;');
sceneMethods=sceneMethods.replace('this.hudView.updateHud();','this.hudView.updateHud();');
const initialIntro=original.slice(original.indexOf("    else this.showOverlay('ЗОМБИ"),original.indexOf('    const pauseOnBlur'));
let update=body('update','scene').replace(/this\.controls\.movePlayer/g,'this.movePlayer')
 .replace('this.player.invulnerable = Math.max(0, this.player.invulnerable - seconds);\n    this.player.drainIn = Math.max(0, this.player.drainIn - seconds);','this.player.updateTimers(seconds);')
 .replace('this.movePlayer(seconds);',"this.player.move(this.controls.direction(), seconds, this.map.helper?.kind === 'woman' ? C.HELPER_SPEED_FACTOR : 1);")
 .replace('    if (this.elapsed >= this.enemies.nextVipAt) this.enemies.spawnVip();\n    if (this.elapsed >= this.enemies.nextChairAt) this.enemies.spawnChair();','    this.enemies.updateEvents();')
 .replace(/    this\.enemies\.spawnIn -= seconds;[\s\S]*?\n    this\.enemies\.moveZombies/,'    this.enemies.updateSpawn(seconds);\n    this.enemies.moveZombies')
 .replace('this.upgradeStation.lastChanceLockedUntil = 0;', 'this.upgradeStation.lastChanceLockedUntil = 0; this.lockDeadline = 0;')
 .replace(/Math.min\(delta \/ 1000, 0.05\)/g,'Math.min(delta / 1000, C.MAX_FRAME_SECONDS)');
exportFile('GameScene',baseImports+`import { Player } from './Player';
import { EnemySystem } from './EnemySystem';
import { Weapons } from './Weapons';
import { Drone } from './Drone';
import { MapObjects } from './MapObjects';
import { Controls } from './Controls';
import { Upgrader } from './Upgrader';
import { GameHud, type HudStats } from './GameHud';

export class GameScene extends Phaser.Scene {
  private world!: Phaser.GameObjects.Layer;
  private ui!: Phaser.GameObjects.Layer;
  private player!: Player;
  private enemies!: EnemySystem;
  private weapons!: Weapons;
  private drone!: Drone;
  private map!: MapObjects;
  private controls!: Controls;
  private upgradeStation!: Upgrader;
  private hudView!: GameHud;
  private overlay!: Phaser.GameObjects.Container;
  private state: State = 'ready';
  private score = 0;
  private kills = 0;
  private elapsed = 0;
  private level = 1;
  private experience = 0;
  private nextLevelXp = C.FIRST_LEVEL_XP;
  private bestScore = 0;
  private lockDeadline = 0;
  private upgradeChoices: WeaponChoice[] = [];
  private crystalChoices: WeaponChoice[] = [];
  private selectedCrystal?: Phaser.GameObjects.Container;

  constructor() { super('GameScene'); }

  create(): void {
    this.state = 'ready'; this.score = 0; this.kills = 0; this.elapsed = 0;
    this.level = 1; this.experience = 0; this.nextLevelXp = C.FIRST_LEVEL_XP;
    this.upgradeChoices = []; this.crystalChoices = []; this.selectedCrystal = undefined;
    this.bestScore = Math.max(this.bestScore, this.readBestScore());
    this.world = this.add.layer(); this.ui = this.add.layer();
    this.player = new Player(this, this.world);
    this.map = new MapObjects(this, this.world, this.player, {
      state: () => this.state, elapsed: () => this.elapsed,
      onScore: () => { this.score += 1; this.saveBestScore(); },
      onExperience: xp => this.gainExperience(xp), onLevel: () => this.grantPlayerLevel(),
      onCrystal: crystal => this.openCrystalMenu(crystal), onInteractions: () => this.hudView?.updateInteractionPrompt(),
    });
    this.enemies = new EnemySystem(this, this.world, this.player, this.map, {
      state: () => this.state, elapsed: () => this.elapsed,
      hurtPlayer: (damage, label) => this.hurtPlayer(damage, label), onKill: () => { this.kills += 1; },
      onAceTorn: () => this.hudView.showAceAnnouncement(),
      onAceRemoved: enemy => { if (this.controls.aceSwipe?.zombie === enemy) this.controls.cancelAceSwipe(); },
    });
    this.weapons = new Weapons(this, this.world, this.player, this.enemies, {
      elapsed: () => this.elapsed, onChange: () => this.hudView.updateHud(),
      onWeaponGained: () => { this.upgradeStation.lastChanceAvailable = false; },
    });
    this.drone = new Drone(this, this.world, this.ui, this.player, this.weapons, {
      state: () => this.state, elapsed: () => this.elapsed, stopControls: () => this.controls.stopPointerControls(),
    });
    this.upgradeStation = new Upgrader(this, this.ui, this.weapons, this.map, {
      state: () => this.state, setState: state => { this.state = state; },
      stopControls: () => this.controls.stopPointerControls(), onChange: () => this.hudView.updateHud(),
      onLock: until => { this.lockDeadline = until; }, showOverlay: (title, message, button) => this.showOverlay(title, message, button),
    }, this.lockDeadline);
    const camera = this.cameras.main;
    camera.setViewport(C.ARENA.left * C.UI_SCALE, C.ARENA.top * C.UI_SCALE,
      (C.ARENA.right - C.ARENA.left) * C.UI_SCALE, (C.ARENA.bottom - C.ARENA.top) * C.UI_SCALE)
      .setZoom(C.UI_SCALE).setBounds(C.WORLD.left, C.WORLD.top, C.WORLD.right - C.WORLD.left, C.WORLD.bottom - C.WORLD.top)
      .startFollow(this.player, false, C.CAMERA_FOLLOW, C.CAMERA_FOLLOW);
    camera.centerOn(this.player.x, this.player.y);
    const uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    uiCamera.setZoom(C.UI_SCALE).centerOn(C.UI_WIDTH / 2, C.UI_HEIGHT / 2);
    camera.ignore(this.ui); uiCamera.ignore(this.world);
    this.hudView = new GameHud(this, this.world, this.ui, this.player, this.weapons, this.drone, this.map, {
      stats: () => this.stats(), togglePause: () => this.togglePause(), restart: () => { if (!this.upgradeStation.isLastChanceLocked()) this.scene.restart(); },
      interact: () => this.interactNearby(), crystal: () => this.openCrystalMenu(),
    });
    this.controls = new Controls(this, this.ui, this.enemies, this.drone, this.upgradeStation, () => this.state);
    if (this.upgradeStation.isLastChanceLocked()) this.upgradeStation.showLastChanceLock();
${adapt(initialIntro,'scene')}
    const pauseOnBlur = (): void => { if (this.state === 'playing') this.togglePause(); };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur));
  }

${update}

${sceneMethods}

  private stats(): HudStats { return { state: this.state, score: this.score, kills: this.kills, elapsed: this.elapsed, bestScore: this.bestScore, level: this.level, experience: this.experience, nextLevelXp: this.nextLevelXp }; }
}`);
console.log('Created modules; run typecheck to verify explicit dependencies.');
