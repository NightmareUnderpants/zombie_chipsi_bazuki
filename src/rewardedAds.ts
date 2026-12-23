interface GamesSdk {
  adv: {
    showRewardedVideo(options: { callbacks: {
      onRewarded(): void;
      onClose(): void;
      onError(error: unknown): void;
    } }): void;
  };
  features?: { LoadingAPI?: { ready(): void } };
}

const browser = window as Window & { YaGames?: { init(): Promise<GamesSdk> } };
export const yandexBuild = import.meta.env.MODE === 'yandex';
let sdk: GamesSdk | undefined;
let loading: Promise<void> | undefined;
let gameReady = false;

export function initAds(): Promise<void> {
  if (!yandexBuild && !browser.YaGames) return Promise.resolve();
  if (sdk) return Promise.resolve();
  if (!loading) loading = load().finally(() => { loading = undefined; });
  return loading;
}

async function load(): Promise<void> {
  if (!browser.YaGames) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/sdk.js';
      script.onload = () => resolve();
      script.onerror = () => { script.remove(); reject(new Error('SDK unavailable')); };
      document.head.append(script);
    });
  }
  sdk = await browser.YaGames?.init();
  if (gameReady) sdk?.features?.LoadingAPI?.ready();
}

export function markGameReady(): void {
  if (gameReady) return;
  gameReady = true;
  sdk?.features?.LoadingAPI?.ready();
}

export function adsAvailable(): boolean {
  return yandexBuild || !!sdk || !!browser.YaGames;
}

export async function watchRewarded(): Promise<boolean> {
  let timeout: number | undefined;
  try {
    await Promise.race([initAds(), new Promise<void>((_, reject) => {
      timeout = window.setTimeout(reject, 8000);
    })]);
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeout);
  }
  const api = sdk?.adv;
  if (!api) return false;
  return new Promise<boolean>(resolve => {
    let earned = false;
    api.showRewardedVideo({ callbacks: {
      onRewarded: () => { earned = true; },
      onClose: () => resolve(earned),
      onError: () => resolve(false),
    } });
  }).catch(() => false);
}
