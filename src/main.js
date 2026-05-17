import './styles.css';
import { MetroRushGame } from './core/Game.js';
import { AudioBus } from './systems/audio.js';
import { bindInput } from './systems/input.js';
import { loadSave } from './systems/storage.js';
import { UIController } from './systems/ui.js';
import { PokiBridge } from './systems/poki.js';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js');
}

const save = loadSave();
const audio = new AudioBus();
const game = new MetroRushGame(document.getElementById('game'), save, audio);
bindInput(game, window);
new UIController(game, save, audio);
PokiBridge.init();
