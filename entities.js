// ============================================================================
// entities.js — Vagues d'Échos (Sbires), Bot Ennemi (Nyx), Projectiles & Dégâts
// ============================================================================

const Minions = [];
const Projectiles = [];
const AoEZones = [];

// Crée un texte flottant (dégâts, +Or, +XP) projeté depuis la 3D vers l'écran
function spawnFloatingText(worldX, worldY, worldZ, text, color, camera) {
  const v = new THREE.Vector3(worldX, worldY, worldZ);
  v.project(camera);
  if (v.z > 1) return;
  const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;

  const el = document.createElement('div');
  el.className = 'float-dmg';
  el.style.left = `${sx}px`;
  el.style.top = `${sy}px`;
  el.style.color = color;
  el.textContent = text;
  document.getElementById('floating-layer').appendChild(el);
  setTimeout(() => el.remove(), 750);
}

// ============================================================================
// VAGUES D'ÉCHOS (SBIRES) SUR LES 3 VOIES
// ============================================================================
function spawnMinionWave(scene) {
  const lanes = ['top', 'mid', 'bot'];
  for (const lane of lanes) {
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

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.35, 0.95),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
  );
  const sx = start.x + (isSolis ? offset : -offset);
  const sz = start.z + (isSolis ? -offset : offset);
  mesh.position.set(sx, 0.7, sz);
  mesh.castShadow = true;
  scene.add(mesh);

  Minions.push({
    faction,
    lane,
    path,
    wpIndex: 1,
    x: sx,
    z: sz,
    r: 0.75,
    hp: 210,
    maxHp: 210,
    speed: 6.2,
    atkCd: 0,
    mesh,
    alive: true
  });
}

// ============================================================================
// BOT CHAMPION ENNEMI : NYX, LA LAME DE BRÈCHE (MID LANE)
// ============================================================================
function createEnemyBot(scene) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.8, 2.0, 8),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x581c87, emissiveIntensity: 0.4 })
  );
  body.position.y = 1.0;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e })
  );
  head.position.y = 2.35;
  group.add(head);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.35, 24),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  group.position.set(36, 0, -36);
  scene.add(group);

  return {
    name: 'Nyx (Bot)',
    faction: 'abyss',
    x: 36,
    z: -36,
    r: 1.0,
    hp: 650,
    maxHp: 650,
    speed: 9.2,
    atkCd: 0,
    respawnTimer: 0,
    alive: true,
    mesh: group
  };
}

// ============================================================================
// PROJECTILES (FLÈCHES D'ÉTHER, TIRS DE TOURELLES)
// ============================================================================
function spawnProjectile(scene, opts) {
  const geo = opts.isArrow
    ? new THREE.CylinderGeometry(0.12, 0.12, 1.8, 6)
    : new THREE.SphereGeometry(opts.radius || 0.35, 8, 8);
  if (opts.isArrow) geo.rotateX(Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({ color: opts.color || 0x38bdf8 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(opts.x, opts.y || 1.5, opts.z);

  const angle = Math.atan2(opts.vx, opts.vz);
  mesh.rotation.y = angle;
  scene.add(mesh);

  Projectiles.push({
    x: opts.x,
    y: opts.y || 1.5,
    z: opts.z,
    vx: opts.vx,
    vz: opts.vz,
    faction: opts.faction,
    dmg: opts.dmg,
    pierce: !!opts.pierce,
    hitIds: new Set(),
    life: opts.life || 1.4,
    radius: opts.radius || 0.85,
    mesh
  });
}

// ============================================================================
// ZONES D'EFFET (PLUIE DE FLÈCHES)
// ============================================================================
function spawnArrowRain(scene, x, z, faction, dmgPerTick) {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(5.2, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.12, z);
  scene.add(mesh);

  AoEZones.push({
    x, z, r: 5.2, faction, dmgPerTick,
    duration: 2.5, tickTimer: 0, mesh
  });
}
