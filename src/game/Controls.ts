import Phaser from 'phaser';
import * as C from './gameConfig';
import { isPointerPressed, pointerInArena } from './utils';
import type { Keys, Ace, AceSwipe, State } from './types';

import type { EnemySystem } from './EnemySystem';
import type { Drone } from './Drone';
import type { Upgrader } from './Upgrader';

export class Controls {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  keys!: Keys;
  private joystickBase!: Phaser.GameObjects.Arc;
  private joystickKnob!: Phaser.GameObjects.Arc;
  private joystickPointerId: number | null = null;
  private joystickDirection = new Phaser.Math.Vector2();
  aceSwipe?: AceSwipe;
  private aceSwipeTrail!: Phaser.GameObjects.Graphics;
  private readonly movement = new Phaser.Math.Vector2();
  constructor(private readonly scene: Phaser.Scene, private readonly ui: Phaser.GameObjects.Layer,
    readonly enemies: EnemySystem, readonly drone: Drone, readonly upgradeStation: Upgrader, private readonly getState: () => State) { this.createControls(); }
  private get state(): State { return this.getState(); }
  direction(): Phaser.Math.Vector2 {
    let dx = Number(this.keys.right.isDown || this.cursors.right.isDown) - Number(this.keys.left.isDown || this.cursors.left.isDown);
    let dy = Number(this.keys.down.isDown || this.cursors.down.isDown) - Number(this.keys.up.isDown || this.cursors.up.isDown);
    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      dx /= length; dy /= length;
    } else {
      this.updateJoystick(this.scene.input.activePointer);
      dx = this.joystickDirection.x;
      dy = this.joystickDirection.y;
    }
    return this.movement.set(dx, dy);
  }
  private createControls(): void {
    if (!this.scene.input.keyboard) throw new Error('Keyboard input is unavailable.');
    this.cursors = this.scene.input.keyboard.createCursorKeys();
    this.keys = this.scene.input.keyboard.addKeys(C.KEY_BINDINGS) as Keys;
    this.scene.input.keyboard.addCapture(C.CAPTURED_KEYS);
    this.scene.input.mouse?.disableContextMenu();
    this.joystickBase = this.scene.add.circle(0, 0, C.JOYSTICK_RADIUS, 0x0e1d17, 0.35)
      .setStrokeStyle(2, 0xffd36a, 0.55).setDepth(8).setVisible(false).addToDisplayList(this.ui);
    this.joystickKnob = this.scene.add.circle(0, 0, C.JOYSTICK_KNOB_RADIUS, 0xffd36a, 0.55)
      .setStrokeStyle(2, 0xf3edda, 0.7).setDepth(8).setVisible(false).addToDisplayList(this.ui);
    this.aceSwipeTrail = this.scene.add.graphics().setDepth(8).addToDisplayList(this.ui);
    this.scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
    this.scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
    const releaseJoystick = (pointer: Phaser.Input.Pointer): void => {
      if (this.drone.droneAiming && pointer.id === this.drone.droneAimPointerId && !isPointerPressed(pointer)) {
        if (pointerInArena(pointer)) {
          this.drone.updateDroneTarget(pointer); this.drone.launchDrone();
        } else this.drone.cancelDroneAim();
      }
      if (pointer.id === this.upgradeStation.upgraderSliderPointer && !isPointerPressed(pointer)) this.upgradeStation.upgraderSliderPointer = null;
      if (pointer.id === this.aceSwipe?.pointerId && !isPointerPressed(pointer)) {
        this.updateAceSwipe(pointer);
        this.cancelAceSwipe();
      }
      if (pointer.id === this.joystickPointerId && !isPointerPressed(pointer)) this.stopJoystick();
    };
    this.scene.input.on(Phaser.Input.Events.POINTER_UP, releaseJoystick);
    this.scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, releaseJoystick);
    this.scene.input.on(Phaser.Input.Events.GAME_OUT, this.stopPointerControls, this);
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.state !== 'playing' || !isPointerPressed(pointer)) return;
    if (this.drone.droneAiming) {
      if (this.drone.droneAimPointerId === null && pointerInArena(pointer)) {
        this.drone.droneAimPointerId = pointer.id; this.drone.updateDroneTarget(pointer);
      }
      return;
    }
    if (this.aceSwipe) return;
    const x = pointer.x / C.UI_SCALE;
    const y = pointer.y / C.UI_SCALE;
    if (x < C.ARENA.left || x > C.ARENA.right || y < C.ARENA.top || y > C.ARENA.bottom) return;
    const zombie = this.enemies.zombies.find(candidate => candidate.ace
      && Phaser.Geom.Rectangle.Contains(this.aceScreenBounds(candidate.ace), x, y));
    if (zombie?.ace) {
      this.aceSwipe = { zombie, pointerId: pointer.id, startX: x, startY: y,
        lastX: x, lastY: y, travel: 0, bounds: this.aceScreenBounds(zombie.ace) };
      return;
    }
    this.startJoystick(pointer);
  }

  private aceScreenBounds(ace: Ace): Phaser.Geom.Rectangle {
    // Карта живёт на большой карте; жест и его след — в неподвижном интерфейсе.
    const point = this.scene.cameras.main.matrixCombined.transformPoint(ace.card.x, ace.card.y);
    return new Phaser.Geom.Rectangle(point.x / C.UI_SCALE - C.ACE_CARD_WIDTH / 2 - C.ACE_HIT_PADDING,
      point.y / C.UI_SCALE - C.ACE_CARD_HEIGHT / 2 - C.ACE_HIT_PADDING,
      C.ACE_CARD_WIDTH + C.ACE_HIT_PADDING * 2, C.ACE_CARD_HEIGHT + C.ACE_HIT_PADDING * 2);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.drone.droneAiming) {
      if (pointer.id === this.drone.droneAimPointerId && isPointerPressed(pointer)) this.drone.updateDroneTarget(pointer);
      return;
    }
    if (this.state === 'upgrader') {
      if (pointer.id === this.upgradeStation.upgraderSliderPointer && isPointerPressed(pointer)) this.upgradeStation.setUpgraderSlider(pointer.x / C.UI_SCALE);
      return;
    }
    if (!this.aceSwipe) { this.updateJoystick(pointer); return; }
    if (pointer.id !== this.aceSwipe.pointerId) { this.updateJoystick(pointer); return; }
    if (!isPointerPressed(pointer)) { this.cancelAceSwipe(); return; }
    this.updateAceSwipe(pointer);
  }

  private updateAceSwipe(pointer: Phaser.Input.Pointer): void {
    const swipe = this.aceSwipe;
    if (!swipe || pointer.id !== swipe.pointerId || this.state !== 'playing') return;
    const x = pointer.x / C.UI_SCALE;
    const y = pointer.y / C.UI_SCALE;
    swipe.travel += Math.hypot(x - swipe.lastX, y - swipe.lastY);
    swipe.lastX = x; swipe.lastY = y;
    this.aceSwipeTrail.clear().lineStyle(3, 0xb9d9ff, 0.9)
      .lineBetween(swipe.startX, swipe.startY, x, y);
    const dx = Math.abs(x - swipe.startX);
    const dy = Math.abs(y - swipe.startY);
    if (Math.min(dx, dy) < C.ACE_SWIPE_MIN_AXIS || Math.max(dx, dy) / Math.min(dx, dy) > C.ACE_SWIPE_MAX_AXIS_RATIO) return;
    // Ломаная из горизонтального и вертикального движений не считается диагональным разрезом.
    if (Math.hypot(dx, dy) / swipe.travel < C.ACE_SWIPE_MIN_STRAIGHTNESS) return;
    const cut = new Phaser.Geom.Line(swipe.startX, swipe.startY, x, y);
    if (!Phaser.Geom.Intersects.LineToRectangle(cut, swipe.bounds)) return;
    this.enemies.tearAce(swipe.zombie);
    this.cancelAceSwipe();
  }

  cancelAceSwipe(): void {
    this.aceSwipe = undefined;
    this.aceSwipeTrail.clear();
  }

  stopPointerControls(): void {
    this.drone.cancelDroneAim();
    this.upgradeStation.upgraderSliderPointer = null;
    this.stopJoystick();
    this.cancelAceSwipe();
  }

  private startJoystick(pointer: Phaser.Input.Pointer): void {
    const x = pointer.x / C.UI_SCALE;
    const y = pointer.y / C.UI_SCALE;
    if (this.state !== 'playing' || this.joystickPointerId !== null || !isPointerPressed(pointer)
      || x < C.ARENA.left || x > C.ARENA.right || y < C.ARENA.top || y > C.ARENA.bottom) return;
    // Центр остаётся в точке нажатия, независимо от положения игрока.
    this.joystickPointerId = pointer.id;
    this.joystickBase.setPosition(x, y).setVisible(true);
    this.joystickKnob.setPosition(x, y).setVisible(true);
    this.joystickDirection.set(0, 0);
  }

  private updateJoystick(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.joystickPointerId) return;
    if (!isPointerPressed(pointer)) { this.stopJoystick(); return; }
    const dx = pointer.x / C.UI_SCALE - this.joystickBase.x;
    const dy = pointer.y / C.UI_SCALE - this.joystickBase.y;
    const distance = Math.hypot(dx, dy);
    const length = distance || 1;
    const knobOffset = Math.min(distance, C.JOYSTICK_RADIUS);
    this.joystickKnob.setPosition(this.joystickBase.x + dx / length * knobOffset,
      this.joystickBase.y + dy / length * knobOffset);
    const strength = Phaser.Math.Clamp((distance - C.JOYSTICK_DEAD_ZONE) / (C.JOYSTICK_RADIUS - C.JOYSTICK_DEAD_ZONE), 0, 1);
    this.joystickDirection.set(dx / length * strength, dy / length * strength);
  }

  private stopJoystick(): void {
    this.joystickPointerId = null;
    this.joystickDirection.set(0, 0);
    this.joystickBase.setVisible(false);
    this.joystickKnob.setVisible(false);
  }
}
