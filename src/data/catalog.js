export const characters = [
  { id: 'ninja', name: 'Ninja Runner', price: 0, stat: 'Fast lane swaps', color: 0x111827 },
  { id: 'cyber-girl', name: 'Cyberpunk Girl', price: 2500, stat: '+8% magnet time', color: 0xec4899 },
  { id: 'robot', name: 'Robot Runner', price: 5000, stat: '+1 shield charge', color: 0x38bdf8 },
  { id: 'skater', name: 'Street Skater', price: 8000, stat: '+12% hoverboard score', color: 0xf97316 },
  { id: 'soldier', name: 'Future Soldier', price: 12000, stat: '+10% dash score', color: 0x84cc16 }
];

export const boards = [
  { id: 'classic', name: 'Classic Deck', price: 0, trail: 'Spark' },
  { id: 'neon', name: 'Neon Slice', price: 1800, trail: 'Neon' },
  { id: 'ice', name: 'Glacier Glide', price: 3200, trail: 'Frost' },
  { id: 'solar', name: 'Solar Flare', price: 4500, trail: 'Fire' }
];

export const powerupCatalog = [
  { id: 'magnet', name: 'Coin Magnet', color: '#22d3ee', duration: 8 },
  { id: 'jetpack', name: 'Jetpack', color: '#f97316', duration: 7 },
  { id: 'double', name: 'Double Coins', color: '#facc15', duration: 10 },
  { id: 'shield', name: 'Shield', color: '#60a5fa', duration: 12 },
  { id: 'boost', name: 'Dash Boost', color: '#fb7185', duration: 5 },
  { id: 'slowmo', name: 'Slow Motion', color: '#a78bfa', duration: 5 },
  { id: 'hoverboard', name: 'Hoverboard', color: '#34d399', duration: 9 },
  { id: 'freeze', name: 'Time Freeze', color: '#e0f2fe', duration: 4 }
];

export const maps = [
  { id: 'subway', name: 'Subway Tracks', unlock: 1, sky: 0x18223a, accent: 0xfacc15 },
  { id: 'city', name: 'City Streets', unlock: 2, sky: 0x38bdf8, accent: 0xfb7185 },
  { id: 'tunnel', name: 'Tunnel Run', unlock: 4, sky: 0x111827, accent: 0x22d3ee },
  { id: 'bridge', name: 'Harbor Bridge', unlock: 6, sky: 0x93c5fd, accent: 0xf97316 },
  { id: 'neon', name: 'Neon Cyber City', unlock: 8, sky: 0x1e1b4b, accent: 0xec4899 },
  { id: 'desert', name: 'Desert Dash', unlock: 10, sky: 0xfbbf24, accent: 0x14b8a6 },
  { id: 'snow', name: 'Snow Sprint', unlock: 12, sky: 0xe0f2fe, accent: 0x2563eb },
  { id: 'future', name: 'Future Sci-Fi', unlock: 15, sky: 0x020617, accent: 0x84cc16 }
];

export const achievements = [
  { id: 'ten-k', name: 'Run 10000m', target: 10000, stat: 'lifetimeDistance', reward: 500 },
  { id: 'coin-vault', name: 'Collect 100000 coins', target: 100000, stat: 'lifetimeCoins', reward: 1000 },
  { id: 'collector', name: 'Unlock all characters', target: characters.length, stat: 'unlockedCharacters', reward: 25, gems: true },
  { id: 'acrobat', name: 'Jump 500 times', target: 500, stat: 'jumps', reward: 600 }
];

export const battlePass = Array.from({ length: 20 }, (_, index) => ({
  tier: index + 1,
  xp: (index + 1) * 450,
  free: index % 2 === 0 ? 'Coins' : 'Mystery Box',
  premium: index % 3 === 0 ? 'Skin Shard' : 'Gems'
}));
