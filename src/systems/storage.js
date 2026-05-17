const KEY = 'metro-rush-legends-save';

const defaultSave = {
  coins: 800,
  gems: 10,
  xp: 0,
  level: 1,
  bestScore: 0,
  selectedCharacter: 'ninja',
  selectedBoard: 'classic',
  unlockedCharacters: ['ninja'],
  unlockedBoards: ['classic'],
  streakDay: 1,
  lastLogin: '',
  achievements: {},
  stats: {
    lifetimeDistance: 0,
    lifetimeCoins: 0,
    jumps: 0,
    hoverboards: 0,
    nearMisses: 0
  },
  cloud: {
    provider: 'placeholder',
    enabled: false,
    lastSync: null
  }
};

export function loadSave() {
  try {
    return { ...defaultSave, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return structuredClone(defaultSave);
  }
}

export function saveGame(save) {
  localStorage.setItem(KEY, JSON.stringify(save));
}

export function award(save, { coins = 0, gems = 0, xp = 0 }) {
  save.coins += coins;
  save.gems += gems;
  save.xp += xp;
  save.level = Math.max(1, Math.floor(save.xp / 1000) + 1);
  saveGame(save);
}

export async function cloudSavePlaceholder(save) {
  save.cloud.lastSync = new Date().toISOString();
  saveGame(save);
  return { ok: true, provider: 'Firebase/Supabase adapter placeholder' };
}
