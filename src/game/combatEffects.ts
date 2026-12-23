import type Phaser from 'phaser';

const frames = { ice: 0, slap: 3, blast: 6 };
const cues = {
  adamShot: [0.16, 3],
  angel: [0.35, 1],
  bazBlast: [0.16, 3], potatoPop: [0.13, 3],
  boom: [0.26, 3], pickup: [0.36, 0],
  laser: [0.19, 3],
  rocket: [0.13, 3],
  cheese: [0.13, 2],
  crystal: [0.24, 2],
  heal: [0.18, 1],
  boss: [0.28, 1],
  lose: [0.3, 1],
  win: [0.32, 1],
  magnet: [0.19, 1],
  drone: [0.22, 1],
  ice: [0.1, 2],
  hurt: [0.38, 2],
  slap: [0.30, 2],
  kill: [0.13, 2],
  soda: [0.23, 2],
  chip: [0.12, 2],
  click: [0.17, 3],
  upgrade: [0.27, 2],
  pause: [0.2, 1],
  resume: [0.2, 1],
  error: [0.22, 1],
  disc: [0.1, 2],
} as const;
type Cue = keyof typeof cues;
function variants(key: Cue): string[] {
  const keys = Array.from({ length: cues[key][1] }, (_, i) => key + i);
  if (key === 'boom' || key === 'slap' || key === 'pickup') keys.push(key);
  return keys;
}
const groups = new Map((Object.keys(cues) as Cue[]).map(key => [key, variants(key)]));
export const audioKeys = Array.from(groups.values()).flat();
const previous = new Map<Cue, { at: number; index: number }>();

export function playCue(scene: Phaser.Scene, key: Cue, volume: number = cues[key][0]): void {
  if (scene.sound.mute) return;
  const last = previous.get(key);
  const now = scene.time.now;
  const delay = key === 'bazBlast' || key === 'potatoPop' ? 230
    : key === 'chip' || key === 'kill' ? 170 : key === 'click' ? 45 : 95;
  if (last && now >= last.at && now - last.at < delay) return;
  const files = groups.get(key)!;
  const index = last && files.length > 1
    ? (last.index + 1 + Math.floor(Math.random() * (files.length - 1))) % files.length
    : Math.floor(Math.random() * files.length);
  const file = files[index];
  if (!scene.cache.audio.exists(file)) return;
  previous.set(key, { at: now, index });
  const sound = scene.sound.get(file) ?? scene.sound.add(file);
  sound.play({ volume });
}

export function impact(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, kind: keyof typeof frames,
  x: number, y: number, size: number, flip = false): void {
  if (!scene.cameras.main.worldView.contains(x, y)) return;
  const first = frames[kind];
  const sprite = scene.add.image(x, y, 'combat', first).setDisplaySize(size, size)
    .setFlipX(flip).setDepth(6).addToDisplayList(world);
  scene.tweens.add({
    targets: sprite, alpha: 0.4, duration: kind === 'blast' ? 270 : 180,
    onUpdate: tween => sprite.setFrame(first + Math.min(2, Math.floor(tween.progress * 3))),
    onComplete: () => sprite.destroy(),
  });
}
