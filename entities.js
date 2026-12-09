// ============================================================================
// entities.js — Équipes 5v5 (9 Bots IA), Sbires, Jungle, Projectiles & HP 3D
// ============================================================================
const Minions = [];
const JungleMobs = [];
const Bots = [];
const Projectiles = [];
const AoEZones = [];

function showBanner(text) {
  const el = document.getElementById('banner-announce');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

function spawnFloatingText(worldX, worldY, worldZ, text, color, camera) {
  const v = new THREE.Vector3(worldX, worldY, worldZ);
  v.project(camera);
  if (v.z > 1) return;
  const el = document.createElement('div');
  el.className = 'float-dmg';
  el.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
  el.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  el.style.color = color;
  el.textContent = text;
  document.getElementById('floating-layer').appendChild(el);
  setTimeout(() => el.remove(), 780);
}

const hbLayer = document.getElementById('healthbars-layer');
function createHPBarElement(cssClass, fillClass, label) {
  const wrap = document.createElement('div');
  wrap.className = `world-hp ${cssClass}`;
  if (label) {
    const nm = document.createElement('div');
    nm.className = 'world-hp-name';
    nm.textContent = label;
    wrap.appendChild(nm);
  }
  const bar = document.createElement('div');
  bar.className = 'world-hp-bar';
  const fill = document.createElement('div');
  fill.className = `world-hp-fill ${fillClass}`;
  bar.appendChild(fill);
  wrap.appendChild(bar);
  hbLayer.appendChild(wrap);
  return { wrap, fill };
}

function updateHPBarPosition(hpUI, x, y, z, hp, maxHp, visible, camera) {
  if (!visible || hp <= 0) { hpUI.wrap.style.display = 'none'; return; }
  const v = new THREE.Vector3(x, y, z);
  v.project(camera);
  if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) { hpUI.wrap.style.display = 'none'; return; }
  hpUI.wrap.style.display = 'flex';
  hpUI.wrap.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
  hpUI.wrap.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  hpUI.fill.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
}

// ============================================================================
// CRÉATION DES 9 BOTS POUR UN VRAI MATCH 5v5 (4 ALLIÉS + 5 ENNEMIS)
// ============================================================================
function init5v5Bots(scene) {
  const roster = [
    // 4 Bots Alliés Solis
    { name: 'Vaelen (Top)', champId: 'vaelen', faction: 'solis', lane: 'top' },
    { name: 'Drak (Bot)', champId: 'nyx', faction: 'solis', lane: 'bot' },
    { name: 'Sylvar (Bot)', champId: 'aeryn', faction: 'solis', lane: 'bot' },
    { name: 'Kira-9 (Top)', champId: 'aeryn', faction: 'solis', lane: 'top' },
    // 5 Bots Ennemis Abîme
    { name: 'Nyx (Mid)', champId: 'nyx', faction: 'abyss', lane: 'mid' },
    { name: 'Malakor (Top)', champId: 'vaelen', faction: 'abyss', lane: 'top' },
    { name: 'Vex (Top)', champId: 'aeryn', faction: 'abyss', lane: 'top' },
    { name: 'Kael (Bot)', champId: 'aeryn', faction: 'abyss', lane: 'bot' },
    { name: 'Vorak (Bot)', champId: 'vaelen', faction: 'abyss', lane: 'bot' }
  ];

  roster.forEach((b, idx) => {
    const isSolis = b.faction === 'solis';
    const path = isSolis ? MapData.lanePaths[b.lane] : [...MapData.lanePaths[b.lane]].reverse();
    const spawn = isSolis ? { x: -42 + (idx % 3) * 2, z: 42 - (idx % 3) * 2 } : { x: 42 - (idx % 3) * 2, z: -42 + (idx % 3) * 2 };
    const built = buildChampionMesh(b.champId, b.faction);
    built.group.position.set(spawn.x, 0, spawn.z);
    scene.add(built.group);

    const cfg = CHAMPIONS[b.champId];
    Bots.push({
      isBot: true,
      name: b.name,
      champId: b.champId,
      faction: b.faction,
      lane: b.lane,
      path,
      wpIndex: 1,
      x: spawn.x, z: spawn.z,
      spawnX: spawn.x, spawnZ: spawn.z,
      r: 1.0,
      hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed * 0.72,
      atkRange: Math.max(6.5, cfg.atkRange * 0.8),
      atkDmg: cfg.atkDmg * 0.62,
      atkCd: 0,
      kills: 0, deaths: 0,
      respawnTimer: 0,
      alive: true,
      mesh: built.group,
      hpUI: createHPBarElement('hero-bar', isSolis ? 'fill-ally' : 'fill-enemy', b.name)
    });
  });
}

function initJungleMobs(scene) {
  for (const sp of MapData.jungleSpawns) {
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(sp.r * 0.85, 0),
      new THREE.MeshStandardMaterial({ color: sp.color, emissive: sp.color, emissiveIntensity: 0.35, flatShading: true })
    );
    mesh.position.set(sp.x, sp.r * 0.9, sp.z); mesh.castShadow = true;
    scene.add(mesh);
    JungleMobs.push({ ...sp, maxHp: sp.hp, alive: true, respawnTimer: 0, atkCd: 0, mesh, hpUI: createHPBarElement('turret-bar', 'fill-neutral', sp.name) });
  }
}

function spawnMinionWave(scene) {
  for (const lane of ['top', 'mid', 'bot']) {
    for (let i = 0; i < 3; i++) {
      createMinion(scene, 'solis', lane, i * 2.2);
      createMinion(scene, 'abyss', lane, i * 2.2);
    }
  }
}

function createMinion(scene, faction, lane, offset) {
  const isSolis = faction === 'solis';
  const path = isSolis ? MapData.lanePaths[lane] : [...MapData.lanePaths[lane]].reverse();
  const start = path[0];
  const color = isSolis ? 0x38bdf8 : 0xf43f5e;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.95), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 }));
  const sx = start.x + (isSolis ? offset : -offset), sz = start.z + (isSolis ? -offset : offset);
  mesh.position.set(sx, 0.7, sz);
  scene.add(mesh);
  Minions.push({
    faction, lane, path, wpIndex: 1, x: sx, z: sz, r: 0.75,
    hp: 210, maxHp: 210, speed: 6.2, atkCd: 0, mesh,
    hpUI: createHPBarElement('minion-bar', isSolis ? 'fill-ally' : 'fill-enemy', null),
    alive: true
  });
}

function spawnProjectile(scene, opts) {
  const geo = opts.isArrow ? new THREE.CylinderGeometry(0.12, 0.12, 1.9, 6) : new THREE.SphereGeometry(opts.radius || 0.35, 8, 8);
  if (opts.isArrow) geo.rotateX(Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: opts.color || 0x38bdf8 }));
  mesh.position.set(opts.x, opts.y || 1.5, opts.z);
  mesh.rotation.y = Math.atan2(opts.vx, opts.vz);
  scene.add(mesh);
  Projectiles.push({
    x: opts.x, y: opts.y || 1.5, z: opts.z, vx: opts.vx, vz: opts.vz,
    faction: opts.faction, owner: opts.owner || null, dmg: opts.dmg,
    isCrit: !!opts.isCrit, pierce: !!opts.pierce,
    hitIds: new Set(), life: opts.life || 1.2, radius: opts.radius || 0.85, mesh
  });
}

function spawnArrowRain(scene, x, z, faction, dmgPerTick, owner) {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(5.2, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.12, z);
  scene.add(mesh);
  AoEZones.push({ x, z, r: 5.2, faction, dmgPerTick, owner, duration: 2.5, tickTimer: 0, mesh });
}
