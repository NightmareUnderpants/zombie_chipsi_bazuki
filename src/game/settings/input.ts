import type { Keys } from '../input/keys';

export const JOYSTICK_RADIUS = 54;
export const JOYSTICK_KNOB_RADIUS = 20;
export const JOYSTICK_DEAD_ZONE = 6;
export const KEY_BINDINGS: Record<keyof Keys, string> = {
  up: 'W', down: 'S', left: 'A', right: 'D', start: 'ENTER',
  pause: 'P', escape: 'ESC', interact: 'E',
  upgrade1: 'ONE', upgrade2: 'TWO', upgrade3: 'THREE', upgrade4: 'FOUR', upgrade5: 'FIVE', upgrade6: 'SIX',
};
export const CAPTURED_KEYS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
