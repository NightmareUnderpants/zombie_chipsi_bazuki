import './style.css';
import { createGame } from './game/createGame';

import { initAds } from './rewardedAds';

void initAds().catch(() => console.warn('Яндекс Игры недоступны'));
document.addEventListener('contextmenu', event => event.preventDefault());
document.addEventListener('dragstart', event => event.preventDefault());
createGame('game');
