import type Phaser from 'phaser';
import { ARENA, CAMERA_FOLLOW, UI_HEIGHT, UI_SCALE, UI_WIDTH } from '../settings/screen';
import { WORLD } from '../settings/world';
import type { Player } from '../player/Player';

export function setupCameras(scene: Phaser.Scene, world: Phaser.GameObjects.Layer, ui: Phaser.GameObjects.Layer, player: Player): void {
  const camera = scene.cameras.main;
  camera.setViewport(ARENA.left * UI_SCALE, ARENA.top * UI_SCALE,
    (ARENA.right - ARENA.left) * UI_SCALE, (ARENA.bottom - ARENA.top) * UI_SCALE)
    .setZoom(UI_SCALE).setBounds(WORLD.left, WORLD.top, WORLD.right - WORLD.left, WORLD.bottom - WORLD.top)
    .startFollow(player, false, CAMERA_FOLLOW, CAMERA_FOLLOW);
  camera.centerOn(player.x, player.y);
  const uiCamera = scene.cameras.add(0, 0, scene.scale.width, scene.scale.height);
  uiCamera.setZoom(UI_SCALE).centerOn(UI_WIDTH / 2, UI_HEIGHT / 2);
  camera.ignore(ui); uiCamera.ignore(world);
}
