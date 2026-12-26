import { BLUE_ZOMBIE_FIRST_SECONDS, VIP_FIRST_SECONDS } from './game/settings/enemies';
import type { RunProgress } from './game/run/RunProgress';

type Params = Record<string, string | number>;
type Counter = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
const browser = window as Window & { ym?: Counter };
const id = Number(import.meta.env.VITE_METRIKA_ID || 115329897);
export const enabled = import.meta.env.MODE !== 'yandex' && import.meta.env.PROD && Number.isSafeInteger(id) && id > 0;
let initialized = false;

function initialize(): void {
  if (!browser.ym) {
    const queue: Counter = (...args) => { (queue.a ??= []).push(args); };
    queue.l = Date.now();
    browser.ym = queue;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
    script.onerror = () => { queue.a = []; browser.ym = undefined; };
    document.head.append(script);
  }
  browser.ym(id, 'init', { webvisor: false, clickmap: false, trackLinks: false });
  initialized = true;
}

export class RunAnalytics {
  private runId = '';
  private phase = 1;

  private track(event: string, params: Params = {}): void {
    const data = { ...params, game_version: '1.2.0', run_id: this.runId, phase: this.phase };
    if (import.meta.env.DEV) console.log('[analytics]', event, data);
    if (!enabled) return;
    try {
      if (!initialized) initialize();
      browser.ym?.(id, 'reachGoal', event, data);
    } catch (error) {
      console.warn('Analytics error', error);
    }
  }

  start(): void {
    this.runId = crypto.randomUUID?.() ?? Date.now() + '-' + Math.random();
    this.phase = 1;
    this.track('game_start');
  }

  advance({ elapsed, score }: RunProgress): void {
    if (this.phase === 1 && elapsed >= BLUE_ZOMBIE_FIRST_SECONDS) {
      this.phase = 2;
      this.track('phase_2_reached', { score, elapsed_sec: Math.floor(elapsed) });
    }
    if (this.phase === 2 && elapsed >= VIP_FIRST_SECONDS) {
      this.phase = 3;
      this.track('phase_3_reached', { score, elapsed_sec: Math.floor(elapsed) });
    }
  }

  upgrade(weapon: string): void {
    this.track('upgrade_selected', { upgrade_id: weapon });
  }

  finish(round: RunProgress, outcome: 'defeat' | 'abandoned' | 'victory'): void {
    this.advance(round);
    this.track('game_over', { score: round.score, duration_sec: Math.floor(round.elapsed), outcome });
  }

  restart(): void {
    this.track('restart');
  }
}
