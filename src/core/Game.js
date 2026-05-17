import * as THREE from 'three';
import { characters, maps, powerupCatalog } from '../data/catalog.js';

const LANES = [-3.2, 0, 3.2];
const SEGMENT_LENGTH = 28;
const SEGMENT_COUNT = 18;

export class MetroRushGame extends EventTarget {
  constructor(canvas, save, audio) {
    super();
    this.canvas = canvas;
    this.save = save;
    this.audio = audio;
    this.clock = new THREE.Clock();
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 260);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.state = 'menu';
    this.distance = 0;
    this.coins = 0;
    this.combo = 1;
    this.speed = 18;
    this.difficulty = 1;
    this.lane = 1;
    this.targetX = 0;
    this.verticalVelocity = 0;
    this.slideTime = 0;
    this.invulnerable = 0;
    this.cameraShake = 0;
    this.activePowerups = new Map();
    this.pools = { obstacles: [], coins: [], powerups: [], trains: [] };
    this.live = [];
    this.segments = [];
    this.weather = { raining: false, timer: 0 };
    this.ghost = [];
    this.createWorld();
    this.resize();
    addEventListener('resize', () => this.resize());
    this.loop();
  }

  createWorld() {
    this.scene.fog = new THREE.Fog(0x172033, 28, 180);
    this.scene.background = new THREE.Color(0x111827);
    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x172554, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-10, 18, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    this.scene.add(sun);

    this.trackGroup = new THREE.Group();
    this.scene.add(this.trackGroup);
    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);
    this.createPlayer();
    this.createGuard();
    for (let i = 0; i < SEGMENT_COUNT; i += 1) this.addSegment(i * -SEGMENT_LENGTH);
    for (let i = 0; i < 60; i += 1) this.addParticle();
  }

  createPlayer() {
    const character = characters.find((item) => item.id === this.save.selectedCharacter) || characters[0];
    this.player = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.55, 1.2, 5, 10),
      new THREE.MeshStandardMaterial({ color: character.color, roughness: 0.45, metalness: 0.08 })
    );
    body.castShadow = true;
    body.position.y = 1.25;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 18), new THREE.MeshStandardMaterial({ color: 0xffc9a9 }));
    head.position.y = 2.35;
    head.castShadow = true;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.08), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490 }));
    visor.position.set(0, 2.42, -0.36);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.52), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x422006 }));
    board.position.y = 0.22;
    board.castShadow = true;
    this.player.add(body, head, visor, board);
    this.player.position.set(0, 0, 6);
    this.scene.add(this.player);
  }

  createGuard() {
    this.guard = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.8), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    torso.position.y = 1.1;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1, 0.25, 0.9), new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0x7f1d1d }));
    cap.position.y = 2;
    this.guard.add(torso, cap);
    this.guard.position.set(0, 0, 10);
    this.scene.add(this.guard);
  }

  addSegment(z) {
    const index = this.segments.length;
    const map = maps[(Math.floor(this.distance / 650) + index) % maps.length];
    const group = new THREE.Group();
    group.position.z = z;
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(12, 0.22, SEGMENT_LENGTH),
      new THREE.MeshStandardMaterial({ color: index % 2 ? 0x1f2937 : 0x263244, roughness: 0.8 })
    );
    road.receiveShadow = true;
    road.position.y = -0.12;
    group.add(road);
    LANES.forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, SEGMENT_LENGTH), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 }));
      rail.position.set(x - 0.75, 0.04, 0);
      const rail2 = rail.clone();
      rail2.position.x = x + 0.75;
      group.add(rail, rail2);
    });
    for (let side of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0x475569 }));
      lamp.position.set(side * 6.4, 1.5, -8);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), new THREE.MeshStandardMaterial({ color: map.accent, emissive: map.accent, emissiveIntensity: 1.8 }));
      glow.position.set(side * 6.4, 3.2, -8);
      group.add(lamp, glow);
      if (index % 3 === 0) group.add(this.makeBillboard(side * 6.8, -2, map.accent));
    }
    this.trackGroup.add(group);
    this.segments.push(group);
  }

  makeBillboard(x, z, color) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.2, 0.16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4 }));
    board.position.set(x, 2.3, z);
    board.rotation.y = x > 0 ? -0.35 : 0.35;
    return board;
  }

  addParticle() {
    const drop = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.38, 0.025), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.45 }));
    drop.position.set((Math.random() - 0.5) * 24, 4 + Math.random() * 8, -Math.random() * 80);
    this.fxGroup.add(drop);
  }

  start() {
    this.state = 'running';
    this.distance = 0;
    this.coins = 0;
    this.combo = 1;
    this.speed = 18;
    this.difficulty = 1;
    this.lane = 1;
    this.targetX = 0;
    this.verticalVelocity = 0;
    this.slideTime = 0;
    this.invulnerable = 1.2;
    this.activePowerups.clear();
    this.live.forEach((item) => this.scene.remove(item));
    this.live = [];
    this.dispatch('runStart');
  }

  revive() {
    this.state = 'running';
    this.invulnerable = 4;
    this.guard.position.z = 13;
    this.dispatch('toast', 'Shield revive activated');
  }

  input(action) {
    if (this.state !== 'running') return;
    if (action === 'left') this.setLane(this.lane - 1);
    if (action === 'right') this.setLane(this.lane + 1);
    if (action === 'jump' && this.player.position.y < 0.08) {
      this.verticalVelocity = 9.5;
      this.save.stats.jumps += 1;
      this.audio.jump();
    }
    if (action === 'slide') this.slideTime = 0.72;
    if (action === 'board') this.activatePowerup('hoverboard');
    if (action === 'dash') this.activatePowerup('boost');
  }

  setLane(next) {
    this.lane = Math.max(0, Math.min(2, next));
    this.targetX = LANES[this.lane];
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.033);
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  }

  update(dt) {
    const t = performance.now() * 0.001;
    if (this.state === 'running') {
      this.distance += this.speed * dt;
      this.speed += dt * 0.42;
      this.difficulty = 1 + this.distance / 1100;
      this.spawnAhead();
      this.updateRunner(dt, t);
      this.updateObjects(dt);
      this.checkCollisions();
      this.updatePowerups(dt);
      this.updateWeather(dt);
      this.dispatch('tick', this.snapshot());
    } else {
      this.player.rotation.y = Math.sin(t) * 0.12;
      this.player.position.y = Math.max(0, Math.sin(t * 2) * 0.08);
    }
    this.updateWorld(dt);
    this.updateCamera(dt);
  }

  updateRunner(dt, t) {
    this.player.position.x += (this.targetX - this.player.position.x) * Math.min(1, dt * 14);
    this.verticalVelocity -= 24 * dt;
    this.player.position.y = Math.max(0, this.player.position.y + this.verticalVelocity * dt);
    if (this.player.position.y === 0 && this.verticalVelocity < 0) this.verticalVelocity = 0;
    this.slideTime = Math.max(0, this.slideTime - dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    const runningLean = Math.sin(t * this.speed * 0.55) * 0.08;
    this.player.rotation.z = (this.targetX - this.player.position.x) * -0.04 + runningLean;
    this.player.scale.y += ((this.slideTime > 0 ? 0.55 : 1) - this.player.scale.y) * Math.min(1, dt * 16);
    this.guard.position.x += (this.player.position.x - this.guard.position.x) * dt * 2.5;
    this.guard.position.z = THREE.MathUtils.lerp(this.guard.position.z, 10 + Math.sin(t * 5) * 0.35, dt * 3);
  }

  updateWorld(dt) {
    const move = this.state === 'running' ? this.speed * dt : 5 * dt;
    this.trackGroup.children.forEach((segment) => {
      segment.position.z += move;
      if (segment.position.z > SEGMENT_LENGTH) segment.position.z -= SEGMENT_LENGTH * SEGMENT_COUNT;
    });
    this.fxGroup.children.forEach((drop) => {
      drop.position.y -= dt * (this.weather.raining ? 15 : 2);
      drop.position.z += move * 1.8;
      if (drop.position.y < 0 || drop.position.z > 12) {
        drop.position.set((Math.random() - 0.5) * 24, 5 + Math.random() * 8, -90 - Math.random() * 70);
      }
    });
  }

  updateCamera(dt) {
    this.cameraShake = Math.max(0, this.cameraShake - dt * 5);
    const shake = this.cameraShake ? (Math.random() - 0.5) * this.cameraShake : 0;
    const target = new THREE.Vector3(this.player.position.x * 0.34 + shake, 5.2 + this.player.position.y * 0.25, 14.5);
    this.camera.position.lerp(target, Math.min(1, dt * 7));
    this.camera.lookAt(this.player.position.x * 0.25, 1.5, -10);
  }

  spawnAhead() {
    const farthest = this.live.reduce((min, item) => Math.min(min, item.position.z), -30);
    if (farthest < -150) return;
    const z = farthest - 18 - Math.random() * 12;
    const roll = Math.random();
    if (roll < 0.32 * this.difficulty) this.spawnObstacle(z);
    else if (roll < 0.55) this.spawnTrain(z);
    else if (roll < 0.82) this.spawnCoinArc(z);
    else this.spawnPowerup(z);
  }

  spawnObstacle(z) {
    const lane = Math.floor(Math.random() * 3);
    const low = Math.random() > 0.48;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(low ? 2 : 1.7, low ? 1 : 2.4, 1),
      new THREE.MeshStandardMaterial({ color: low ? 0xfb7185 : 0xf97316, emissive: low ? 0x4c0519 : 0x431407 })
    );
    mesh.position.set(LANES[lane], low ? 0.5 : 1.2, z);
    mesh.userData = { type: 'obstacle', low, lane };
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.live.push(mesh);
  }

  spawnTrain(z) {
    const lane = Math.floor(Math.random() * 3);
    const train = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.3, 7), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.25, roughness: 0.35 }));
    body.position.y = 1.2;
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 0.12), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2 }));
    face.position.set(0, 1.8, 3.56);
    train.add(body, face);
    train.position.set(LANES[lane], 0, z);
    train.userData = { type: 'train', lane };
    this.scene.add(train);
    this.live.push(train);
  }

  spawnCoinArc(z) {
    const lane = Math.floor(Math.random() * 3);
    for (let i = 0; i < 6; i += 1) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 18), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, metalness: 0.3 }));
      coin.rotation.x = Math.PI / 2;
      coin.position.set(LANES[lane], 1.1 + Math.sin(i / 5 * Math.PI) * 1.5, z - i * 1.5);
      coin.userData = { type: 'coin' };
      this.scene.add(coin);
      this.live.push(coin);
    }
  }

  spawnPowerup(z) {
    const lane = Math.floor(Math.random() * 3);
    const item = powerupCatalog[Math.floor(Math.random() * powerupCatalog.length)];
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshStandardMaterial({ color: item.color, emissive: item.color, emissiveIntensity: 0.8 }));
    mesh.position.set(LANES[lane], 1.3, z);
    mesh.userData = { type: 'powerup', id: item.id };
    this.scene.add(mesh);
    this.live.push(mesh);
  }

  updateObjects(dt) {
    const move = this.speed * dt;
    this.live = this.live.filter((item) => {
      item.position.z += move;
      item.rotation.y += dt * 2;
      if (item.userData.type === 'coin') item.rotation.z += dt * 8;
      if (item.position.z > 18) {
        this.scene.remove(item);
        return false;
      }
      return true;
    });
  }

  checkCollisions() {
    const px = this.player.position.x;
    const py = this.player.position.y + (this.slideTime > 0 ? 0.45 : 1.05);
    for (const item of [...this.live]) {
      if (Math.abs(item.position.z - this.player.position.z) > 1.25) continue;
      if (Math.abs(item.position.x - px) > 1.25) {
        if ((item.userData.type === 'obstacle' || item.userData.type === 'train') && Math.abs(item.position.x - px) < 1.75) this.nearMiss();
        continue;
      }
      if (item.userData.type === 'coin') this.collect(item, 1);
      if (item.userData.type === 'powerup') this.collectPowerup(item);
      if (item.userData.type === 'obstacle') {
        const clearsLow = item.userData.low && py > 1.35;
        const clearsHigh = !item.userData.low && this.slideTime > 0;
        if (!clearsLow && !clearsHigh) this.crash();
      }
      if (item.userData.type === 'train') this.crash();
    }
  }

  collect(item, value) {
    this.scene.remove(item);
    this.live = this.live.filter((live) => live !== item);
    const mult = this.activePowerups.has('double') ? 2 : 1;
    this.coins += value * mult;
    this.combo = Math.min(12, this.combo + 0.05);
    this.audio.coin();
  }

  collectPowerup(item) {
    const id = item.userData.id;
    this.scene.remove(item);
    this.live = this.live.filter((live) => live !== item);
    this.activatePowerup(id);
    this.dispatch('toast', `${powerupCatalog.find((p) => p.id === id)?.name} activated`);
  }

  activatePowerup(id) {
    const data = powerupCatalog.find((p) => p.id === id);
    if (!data) return;
    this.activePowerups.set(id, data.duration);
    if (id === 'shield' || id === 'hoverboard') this.invulnerable = Math.max(this.invulnerable, data.duration);
    if (id === 'hoverboard') this.save.stats.hoverboards += 1;
    if (id === 'boost') this.cameraShake = 0.45;
    this.audio.reward();
  }

  updatePowerups(dt) {
    for (const [id, time] of [...this.activePowerups]) {
      const next = time - dt;
      if (next <= 0) this.activePowerups.delete(id);
      else this.activePowerups.set(id, next);
    }
    const boost = this.activePowerups.has('boost') ? 10 : 0;
    const slow = this.activePowerups.has('slowmo') || this.activePowerups.has('freeze') ? -7 : 0;
    this.speed += (boost + slow) * dt;
    if (this.activePowerups.has('magnet')) {
      this.live.filter((item) => item.userData.type === 'coin').forEach((coin) => {
        if (coin.position.distanceTo(this.player.position) < 7) coin.position.lerp(this.player.position.clone().add(new THREE.Vector3(0, 1, 0)), dt * 5);
      });
    }
  }

  updateWeather(dt) {
    this.weather.timer -= dt;
    if (this.weather.timer <= 0) {
      this.weather.raining = Math.random() > 0.55;
      this.weather.timer = 18 + Math.random() * 22;
      this.fxGroup.visible = this.weather.raining;
    }
    const cycle = (Math.sin(this.distance / 700) + 1) / 2;
    this.scene.background = new THREE.Color().lerpColors(new THREE.Color(0x0f172a), new THREE.Color(0x60a5fa), cycle);
  }

  nearMiss() {
    this.save.stats.nearMisses += 1;
    this.combo = Math.min(12, this.combo + 0.35);
    this.dispatch('toast', 'Near miss bonus');
  }

  crash() {
    if (this.invulnerable > 0) {
      this.cameraShake = 0.6;
      this.invulnerable = Math.min(this.invulnerable, 1);
      return;
    }
    this.state = 'over';
    this.cameraShake = 1;
    this.audio.hit();
    const score = Math.floor(this.distance * this.combo);
    this.save.bestScore = Math.max(this.save.bestScore, score);
    this.save.coins += Math.floor(this.coins);
    this.save.xp += Math.floor(this.distance / 3) + Math.floor(this.coins * 2);
    this.save.level = Math.floor(this.save.xp / 1000) + 1;
    this.save.stats.lifetimeDistance += Math.floor(this.distance);
    this.save.stats.lifetimeCoins += Math.floor(this.coins);
    this.dispatch('gameOver', { score, coins: Math.floor(this.coins), best: this.save.bestScore });
  }

  snapshot() {
    return {
      coins: Math.floor(this.coins),
      distance: Math.floor(this.distance),
      combo: this.combo.toFixed(1),
      speed: Math.floor(this.speed),
      powerups: [...this.activePowerups].map(([id, time]) => ({ id, time }))
    };
  }

  resize() {
    const width = innerWidth;
    const height = innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  dispatch(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}
