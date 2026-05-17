import { achievements, battlePass, boards, characters, maps, powerupCatalog } from '../data/catalog.js';
import { award, cloudSavePlaceholder, saveGame } from './storage.js';
import { getDailyMissions, missionProgress } from './missions.js';
import { PokiBridge } from './poki.js';

const $ = (id) => document.getElementById(id);

export class UIController {
  constructor(game, save, audio) {
    this.game = game;
    this.save = save;
    this.audio = audio;
    this.missions = getDailyMissions();
    this.bind();
    this.renderProfile();
    this.renderDrawer('shop');
  }

  bind() {
    $('playBtn').addEventListener('click', () => this.play());
    $('againBtn').addEventListener('click', () => this.play());
    $('homeBtn').addEventListener('click', () => this.showMenu());
    $('shareBtn').addEventListener('click', () => this.share());
    $('reviveBtn').addEventListener('click', async () => {
      if (await PokiBridge.rewardedBreak('revive')) {
        this.hide($('gameOver'));
        this.show($('hud'));
        this.game.revive();
      }
    });
    $('closeDrawer').addEventListener('click', () => this.hide($('drawer')));
    document.querySelectorAll('[data-view]').forEach((button) => {
      button.addEventListener('click', () => {
        this.renderDrawer(button.dataset.view);
        this.show($('drawer'));
      });
    });
    this.game.addEventListener('tick', (event) => this.renderHud(event.detail));
    this.game.addEventListener('gameOver', (event) => this.gameOver(event.detail));
    this.game.addEventListener('toast', (event) => this.toast(event.detail));
  }

  play() {
    this.audio.click();
    this.hide($('menu'));
    this.hide($('drawer'));
    this.hide($('gameOver'));
    this.show($('hud'));
    PokiBridge.gameplayStart();
    this.game.start();
  }

  showMenu() {
    this.hide($('gameOver'));
    this.hide($('hud'));
    this.show($('menu'));
    this.renderProfile();
  }

  renderProfile() {
    $('playerLevel').textContent = `Level ${this.save.level}`;
    $('wallet').textContent = `${this.save.coins} coins · ${this.save.gems} gems`;
  }

  renderHud(run) {
    $('coins').textContent = run.coins;
    $('distance').textContent = `${run.distance}m`;
    $('combo').textContent = `x${run.combo}`;
    const mission = this.missions[0];
    $('missionTracker').textContent = `${mission.label}: ${Math.min(mission.target, missionProgress(mission, run, this.save))}/${mission.target}`;
    $('powerups').innerHTML = run.powerups.map((power) => {
      const data = powerupCatalog.find((item) => item.id === power.id);
      return `<span style="--c:${data?.color || '#fff'}">${data?.name || power.id} ${Math.ceil(power.time)}s</span>`;
    }).join('');
  }

  async gameOver(result) {
    saveGame(this.save);
    PokiBridge.gameplayStop();
    await PokiBridge.commercialBreak('game-over');
    $('finalScore').textContent = result.score;
    $('finalCoins').textContent = result.coins;
    $('bestScore').textContent = result.best;
    this.hide($('hud'));
    this.show($('gameOver'));
    this.renderProfile();
    this.checkAchievements();
  }

  renderDrawer(view) {
    const titles = {
      shop: 'Shop',
      missions: 'Daily Missions',
      leaderboard: 'Leaderboards',
      rewards: 'Daily Rewards',
      settings: 'Settings'
    };
    $('drawerTitle').textContent = titles[view] || 'Metro';
    const content = $('drawerContent');
    if (view === 'shop') content.innerHTML = this.shopMarkup();
    if (view === 'missions') content.innerHTML = this.missionsMarkup();
    if (view === 'leaderboard') content.innerHTML = this.leaderboardMarkup();
    if (view === 'rewards') content.innerHTML = this.rewardsMarkup();
    if (view === 'settings') content.innerHTML = this.settingsMarkup();
    content.querySelectorAll('[data-buy]').forEach((button) => button.addEventListener('click', () => this.buy(button.dataset.buy, button.dataset.type)));
    content.querySelectorAll('[data-equip]').forEach((button) => button.addEventListener('click', () => this.equip(button.dataset.equip, button.dataset.type)));
    content.querySelectorAll('[data-reward]').forEach((button) => button.addEventListener('click', () => this.claimReward()));
    content.querySelectorAll('[data-sync]').forEach((button) => button.addEventListener('click', async () => {
      await cloudSavePlaceholder(this.save);
      this.toast('Cloud save placeholder synced');
    }));
  }

  shopMarkup() {
    const characterCards = characters.map((item) => {
      const owned = this.save.unlockedCharacters.includes(item.id);
      const selected = this.save.selectedCharacter === item.id;
      return `<article class="card">
        <i style="--swatch:#${item.color.toString(16).padStart(6, '0')}"></i>
        <h3>${item.name}</h3><p>${item.stat}</p>
        <button ${owned ? `data-equip="${item.id}" data-type="character"` : `data-buy="${item.id}" data-type="character"`}>${selected ? 'Equipped' : owned ? 'Equip' : `${item.price} coins`}</button>
      </article>`;
    }).join('');
    const boardCards = boards.map((item) => {
      const owned = this.save.unlockedBoards.includes(item.id);
      return `<article class="card"><i></i><h3>${item.name}</h3><p>${item.trail} trail</p>
        <button ${owned ? `data-equip="${item.id}" data-type="board"` : `data-buy="${item.id}" data-type="board"`}>${owned ? 'Equip' : `${item.price} coins`}</button></article>`;
    }).join('');
    return `<div class="tabs"><span>Characters</span><span>Hoverboards</span><span>Trails</span><span>Pets</span><span>Emotes</span></div><div class="cards">${characterCards}${boardCards}</div>`;
  }

  missionsMarkup() {
    return `<div class="cards">${this.missions.map((mission) => `<article class="card"><h3>${mission.label}</h3><p>Reward: ${mission.reward.coins || 0} coins ${mission.reward.gems || 0} gems · ${mission.reward.xp} XP</p><progress max="${mission.target}" value="0"></progress></article>`).join('')}</div>
    <h3>Battle Pass</h3><div class="pass">${battlePass.slice(0, 10).map((tier) => `<span><b>${tier.tier}</b>${tier.free}<small>${tier.premium}</small></span>`).join('')}</div>`;
  }

  leaderboardMarkup() {
    const best = this.save.bestScore;
    const rows = ['You', 'Ava', 'Kai', 'Mika', 'Rex'].map((name, index) => `<li><b>#${index + 1} ${name}</b><span>${Math.max(0, best - index * 900 + (index ? 7000 : 0))}</span></li>`).join('');
    return `<ol class="leaderboard">${rows}</ol><button>Share Score</button><button>Invite Reward</button>`;
  }

  rewardsMarkup() {
    const days = Array.from({ length: 7 }, (_, i) => `<article class="card ${i + 1 === this.save.streakDay ? 'hot' : ''}"><h3>Day ${i + 1}</h3><p>${(i + 1) * 150} coins · mystery chance</p></article>`).join('');
    return `<div class="cards">${days}</div><button class="primary" data-reward="daily">Claim Daily Reward</button><button>Lucky Spin</button><button>Open Mystery Box</button>`;
  }

  settingsMarkup() {
    return `<div class="settings">
      <label><input type="checkbox" checked /> Music</label>
      <label><input type="checkbox" checked /> SFX</label>
      <label><input type="checkbox" checked /> Camera shake</label>
      <button data-sync="cloud">Cloud Save Sync</button>
      <p>Poki SDK, rewarded ads, commercial breaks, privacy prompts, and analytics are isolated in the PokiBridge adapter.</p>
      <p>Unlocked maps: ${maps.filter((map) => map.unlock <= this.save.level).map((map) => map.name).join(', ')}</p>
    </div>`;
  }

  buy(id, type) {
    const catalog = type === 'character' ? characters : boards;
    const item = catalog.find((entry) => entry.id === id);
    if (!item || this.save.coins < item.price) return this.toast('Not enough coins yet');
    this.save.coins -= item.price;
    if (type === 'character') this.save.unlockedCharacters.push(id);
    else this.save.unlockedBoards.push(id);
    saveGame(this.save);
    this.renderDrawer('shop');
    this.renderProfile();
    this.toast(`${item.name} unlocked`);
  }

  equip(id, type) {
    if (type === 'character') this.save.selectedCharacter = id;
    else this.save.selectedBoard = id;
    saveGame(this.save);
    this.renderDrawer('shop');
    this.toast('Equipped');
  }

  claimReward() {
    award(this.save, { coins: 250 * this.save.streakDay, gems: this.save.streakDay === 7 ? 5 : 0, xp: 120 });
    this.save.streakDay = Math.min(7, this.save.streakDay + 1);
    this.renderProfile();
    this.renderDrawer('rewards');
    this.toast('Daily reward claimed');
  }

  checkAchievements() {
    achievements.forEach((achievement) => {
      if (this.save.achievements[achievement.id]) return;
      const value = achievement.stat === 'unlockedCharacters' ? this.save.unlockedCharacters.length : this.save.stats[achievement.stat];
      if (value >= achievement.target) {
        this.save.achievements[achievement.id] = true;
        award(this.save, achievement.gems ? { gems: achievement.reward } : { coins: achievement.reward });
        this.toast(`Achievement: ${achievement.name}`);
      }
    });
  }

  async share() {
    const text = `I scored ${this.save.bestScore} in Metro Rush Legends.`;
    if (navigator.share) await navigator.share({ title: 'Metro Rush Legends', text });
    else await navigator.clipboard?.writeText(text);
    this.toast('Score ready to share');
  }

  toast(message) {
    const toast = $('toast');
    toast.textContent = message;
    this.show(toast);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.hide(toast), 1800);
  }

  show(node) {
    node.classList.remove('hidden');
    requestAnimationFrame(() => node.classList.add('active'));
  }

  hide(node) {
    node.classList.remove('active');
    node.classList.add('hidden');
  }
}
