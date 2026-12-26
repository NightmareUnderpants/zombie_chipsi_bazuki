import { BLUE_ZOMBIE_FIRST_SECONDS } from './enemies';

export const RUN_SECONDS = 900;
export const FINAL_PHASE = 870;
export const FINAL_BONUS = 100;
export const BOSSES = [
  { at: 240, name: 'Ночной дозорный', hp: 90 },
  { at: 360, name: 'Ночной дозорный II', hp: 270 },
  { at: 480, name: 'Фритюрный барон', hp: 480 },
  { at: 660, name: 'Диспетчер доставки', hp: 760 },
  { at: 840, name: 'Директор завода', hp: 1100 },
];
export const STAFF = {
  courier: { at: 300, hp: 12, xp: 3, limit: 3, color: 0xffb52c, name: 'Курьер' },
  salt: { at: 420, hp: 16, xp: 4, limit: 2, color: 0x9feafa, name: 'Солонка' },
  lid: { at: 540, hp: 24, xp: 6, limit: 2, color: 0xaab5d9, name: 'Крышка' },
};
export type Staff = keyof typeof STAFF;
export const STAFF_INTERVAL = 12;
export const HORDE_TIMES = [BLUE_ZOMBIE_FIRST_SECONDS, 600, 780];
export const MEGA_TIMES = [450, 720];
