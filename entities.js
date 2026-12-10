// ============================================================================
// entities.js — V7 : Lisibilité Combat (Tirs Sbires, Ondes Mêlée, Traînées, 5v5)
// ============================================================================
const Minions = [];
const JungleMobs = [];
const Bots = [];
const Projectiles = [];
const AoEZones = [];
const Particles = [];
const FallingArrows = [];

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

const sharedPartGeo = new THREE.OctahedronGeometry(0.24, 0);
function spawnBurstParticles(scene, x, y, z, color, count = 8, speed = 7) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(sharedPartGeo, mat.clone());
    mesh.position.set(x, y, z);
    const ang = Math.random() * Math.PI * 2;
    const spd = (0.4 + Math.random() * 0.8) * speed;
    scene.add(mesh);
    Particles.push({
      mesh, vx: Math.cos(ang) * spd, vy: 2.5 + Math.random() * 5.5, vz: Math.sin(ang) * spd,
      gravity: 16, life: 0.4 + Math.random() * 0.3, maxLife: 0.7
    });
  }
}

const rainArrowGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.5, 5);
function spawnFallingArrow(scene, x, z, color) {
  const mesh = new THREE.Mesh(rainArrowGeo, new THREE.MeshBasicMaterial({ color }));
  mesh.position.set(x, 13 + Math.random() * 4, z);
  mesh.rotation.z = (Math.random() - 0.5) * 0.12;
  scene.add(mesh);
  FallingArrows.push({ mesh, vy: -34 });
}

function updateParticles(scene, dt) {
  for (let i = Particles.length - 1; i >= 0; i--) {
    const p = Particles[i];
    p.life -= dt;
    if (p.life <= 0) { scene.remove(p.mesh); Particles.splice(i, 1); continue; }
    p.vy -= p.gravity * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y = Math.max(0.1, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    p.mesh.rotation.x += dt * 6; p.mesh.rotation.y += dt * 6;
    p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
  }
  for (let i = FallingArrows.length - 1; i >= 0; i--) {
    const a = FallingArrows[i];
    a.mesh.position.y += a.vy * dt;
    if (a.mesh.position.y <= 0.3) {
      spawnBurstParticles(scene, a.mesh.position.x, 0.3, a.mesh.position.z, 0x38bdf8, 2, 3);
      scene.remove(a.mesh);
      FallingArrows.splice(i, 1);
    }
  }
}

const hbLayer = document.getElementById('healthbars-layer');
function createHPBarElement(cssClass, fillClass, label) {
  const wrap = document.createElement('div');
  wrap.className = `world-hp ${cssClass}`;
  if (label) {
    const nm = document.createElement('div');
    nm.className = 'world-hp-name'; nm.textContent = label;
    wrap.appendChild(nm);
  }
  const bar = document.createElement('div'); bar.className = 'world-hp-bar';
  const fill = document.createElement('div'); fill.className = `world-hp-fill ${fillClass}`;
  bar.appendChild(fill); wrap.appendChild(bar);
  hbLayer.appendChild(wrap);
  return { wrap, fill };
}

function updateHPBarPosition(hpUI, x, y, z, hp, maxHp, visible, camera) {
  if (!visible || hp <= 0) { hpUI.wrap.style.display = 'none'; return; }
  const v = new THREE.Vector3(x, y, z); v.project(camera);
  if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) { hpUI.wrap.style.display = 'none'; return; }
  hpUI.wrap.style.display = 'flex';
  hpUI.wrap.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
  hpUI.wrap.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  hpUI.fill.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
}

// ============================================================================
// 9 BOTS 5v5
// ============================================================================
function init5v5Bots(scene) {
  const roster = [
    { name: 'Vaelen (Top)', champId: 'vaelen', faction: 'solis', lane: 'top' },
    { name: 'Drak (Bot)', champId: 'nyx', faction: 'solis', lane: 'bot' },
    { name: 'Sylvar (Bot)', champId: 'aeryn', faction: 'solis', lane: 'bot' },
    { name: 'Kira-9 (Top)', champId: 'aeryn', faction: 'solis', lane: 'top' },
    { name: 'Nyx (Mid)', champId: 'nyx', faction: 'abyss', lane: 'mid' },
    { name: 'Malakor (Top)', champId: 'vaelen', faction: 'abyss', lane: 'top' },
    { name: 'Vex (Top)', champId: 'aeryn', faction: 'abyss', lane: 'top' },
    { name: 'Kael (Bot)', champId: 'aeryn', faction: 'abyss', lane: 'bot' },
    { name: 'Vorak (Bot)', champId: 'vaelen', faction: 'abyss', lane: 'bot' }
  ];

  roster.forEach((b, idx) => {
    const isSolis = b.faction === 'solis';
    const path = isSolis ? MapData.lanePaths[b.lane] : [...MapData.lanePaths[b.lane]].reverse();
    const spawn = isSolis ? { x: -58 + (idx % 3) * 2.5, z: 58 - (idx % 3) * 2.5 } : { x: 58 - (idx % 3) * 2.5, z: -58 + (idx % 3) * 2.5 };
    const built = buildChampionMesh(b.champId, b.faction);
    built.group.position.set(spawn.x, 0, spawn.z);
    scene.add(built.group);

    const cfg = CHAMPIONS[b.champId];
    Bots.push({
      isBot: true, name: b.name, champId: b.champId, faction: b.faction, lane: b.lane,
      path, wpIndex: 1, x: spawn.x, z: spawn.z, spawnX: spawn.x, spawnZ: spawn.z,
      r: 1.0, hp: cfg.hp, maxHp: cfg.hp, physDef: cfg.physDef, magicDef: cfg.magicDef,
      speed: cfg.speed * 0.86,
      atkRange: cfg.atkRange, atkDmg: cfg.atkDmg * 0.85,
      atkCd: 0, atkAnim: 0, hitFlash: 0, isMoving: false,
      s1Cd: 2 + Math.random() * 2, s2Cd: 4 + Math.random() * 2, s3Cd: 10 + Math.random() * 4,
      recallTimer: 0, fleeTimer: 0, stunTimer: 0, slowTimer: 0,
      strafeDir: Math.random() > 0.5 ? 1 : -1, strafeTimer: 1.5,
      lvl: 1, xpTimer: 0,
      kills: 0, deaths: 0, respawnTimer: 0, alive: true,
      mesh: built.group, parts: built.parts,
      hpUI: createHPBarElement('hero-bar', isSolis ? 'fill-ally' : 'fill-enemy', b.name)
    });
  });
}

function initJungleMobs(scene) {
  for (const sp of MapData.jungleSpawns) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(sp.r * 0.8, 0),
      new THREE.MeshStandardMaterial({ color: sp.color, emissive: sp.color, emissiveIntensity: 0.45, flatShading: true })
    );
    core.position.y = sp.r * 0.95; core.castShadow = true; g.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(sp.r * 1.15, 0.1, 6, 18), new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.65 }));
    ring.position.y = sp.r * 0.95; ring.rotation.x = Math.PI / 2.4; g.add(ring);
    g.position.set(sp.x, 0, sp.z); scene.add(g);
    JungleMobs.push({ ...sp, maxHp: sp.hp, alive: true, respawnTimer: 0, atkCd: 0, mesh: g, core, ring, hpUI: createHPBarElement('turret-bar', 'fill-neutral', sp.name) });
  }
}

function spawnMinionWave(scene) {
  for (const lane of ['top', 'mid', 'bot']) {
    for (let i = 0; i < 3; i++) {
      createMinion(scene, 'solis', lane, i * 2.4);
      createMinion(scene, 'abyss', lane, i * 2.4);
    }
  }
}

function createMinion(scene, faction, lane, offset) {
  const isSolis = faction === 'solis';
  const path = isSolis ? MapData.lanePaths[lane] : [...MapData.lanePaths[lane]].reverse();
  const start = path[0], color = isSolis ? 0x38bdf8 : 0xf43f5e;
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, flatShading: true }));
  body.position.y = 0.95; body.scale.set(0.85, 1.25, 0.85); body.castShadow = true; g.add(body);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 16), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.6 }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 0.08; g.add(halo);
  const sx = start.x + (isSolis ? offset : -offset), sz = start.z + (isSolis ? -offset : offset);
  g.position.set(sx, 0, sz); scene.add(g);
  Minions.push({ faction, lane, path, wpIndex: 1, x: sx, z: sz, r: 0.75, hp: 220, maxHp: 220, speed: 5.0, atkCd: 0, mesh: g, body, hpUI: createHPBarElement('minion-bar', isSolis ? 'fill-ally' : 'fill-enemy', null), alive: true });
}

function spawnProjectile(scene, opts) {
  const g = new THREE.Group();
  if (opts.isArrow) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.8, 6), new THREE.MeshBasicMaterial({ color: opts.color || 0x38bdf8 }));
    shaft.rotation.x = Math.PI / 2; g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.7, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    tip.rotation.x = Math.PI / 2; tip.position.z = 1.4; g.add(tip);
    // Halo lumineux autour de la flèche pour la visibilité
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.4, 6), new THREE.MeshBasicMaterial({ color: opts.color || 0x38bdf8, transparent: true, opacity: 0.32 }));
    glow.rotation.x = Math.PI / 2; g.add(glow);
  } else {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(opts.radius || 0.36, 10, 10), new THREE.MeshBasicMaterial({ color: opts.color || 0x38bdf8 }));
    g.add(orb);
  }
  g.position.set(opts.x, opts.y || 1.5, opts.z);
  g.rotation.y = Math.atan2(opts.vx, opts.vz);
  scene.add(g);
  Projectiles.push({
    x: opts.x, y: opts.y || 1.5, z: opts.z, vx: opts.vx, vz: opts.vz,
    faction: opts.faction, owner: opts.owner || null, dmg: opts.dmg, dmgType: opts.dmgType || 'physical',
    isCrit: !!opts.isCrit, pierce: !!opts.pierce, color: opts.color || 0x38bdf8,
    hitIds: new Set(), life: opts.life || 1.2, radius: opts.radius || 0.85, mesh: g
  });
}

function spawnArrowRain(scene, x, z, faction, dmgPerTick, owner) {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(4.8, 5.2, 40), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.14, z); scene.add(mesh);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(4.8, 36), new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  fill.rotation.x = -Math.PI / 2; fill.position.set(x, 0.12, z); scene.add(fill);
  AoEZones.push({ x, z, r: 5.2, faction, dmgPerTick, owner, duration: 2.5, tickTimer: 0, mesh, fill });
}
