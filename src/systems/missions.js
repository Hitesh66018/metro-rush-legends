const missionPool = [
  { id: 'coins-500', label: 'Collect 500 coins', stat: 'coins', target: 500, reward: { coins: 350, xp: 150 } },
  { id: 'run-3000', label: 'Run 3000m', stat: 'distance', target: 3000, reward: { coins: 450, xp: 220 } },
  { id: 'jump-50', label: 'Jump 50 times', stat: 'jumps', target: 50, reward: { coins: 250, xp: 180 } },
  { id: 'hoverboard-1', label: 'Use a hoverboard', stat: 'hoverboards', target: 1, reward: { gems: 1, xp: 120 } },
  { id: 'near-10', label: 'Score 10 near misses', stat: 'nearMisses', target: 10, reward: { coins: 300, xp: 160 } }
];

export function getDailyMissions() {
  const day = new Date().toISOString().slice(0, 10);
  const seed = Number(day.replaceAll('-', ''));
  return [0, 1, 2].map((offset) => missionPool[(seed + offset * 2) % missionPool.length]);
}

export function missionProgress(mission, run, save) {
  if (mission.stat === 'coins') return run.coins;
  if (mission.stat === 'distance') return run.distance;
  return save.stats[mission.stat] || 0;
}
