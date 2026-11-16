import type Phaser from 'phaser';

export type Keys = Record<'up' | 'down' | 'left' | 'right' | 'start' | 'restart' | 'pause' | 'escape' | 'interact' | 'upgrade1' | 'upgrade2' | 'upgrade3', Phaser.Input.Keyboard.Key>;
