import './style.css';
import { createGame } from './game/createGame';

import { initAds } from './rewardedAds';

void initAds().catch(() => console.warn('Яндекс Игры недоступны'));
createGame('game');
