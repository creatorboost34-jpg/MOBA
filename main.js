// ============================================================================
// main.js — FRACTURE V8 : Multi-Kills/Streaks, Kill Feed, Respawn, Mana, Upgrades & CC
// ============================================================================

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b14);
scene.fog = new THREE.FogExp2(0x070b14, 0.0068);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 280);
const CAM_OFFSET = new THREE.Vector3(0, 27, 21);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.92));
const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.15);
dirLight.position.set(-45, 70, 50); dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024; dirLight.shadow.mapSize.height = 1024;
scene.add(dirLight);

const solisLight = new THREE.PointLight(0x38bdf8, 2.2, 42); solisLight.position.set(-64, 9, 64); scene.add(solisLight);
const abyssLight = new THREE.PointLight(0xa855f7, 2.2, 42); abyssLight.position.set(64, 9, -64); scene.add(abyssLight);

const arena = build3DArena(scene);
initJungleMobs(scene);
init5v5Bots(scene);
for (const st of MapData.structures) st.hpUI = createHPBarElement('turret-bar', st.faction === 'solis' ? 'fill-ally' : 'fill-enemy', null);

// ============================================================================
// ANNONCEUR ÉPIQUE (Multi-Kills, Séries, Shutdown) & KILL FEED
// ============================================================================
function announceBanner(title, sub = '', isEpic = false) {
  const el = document.getElementById('banner-announce');
  document.getElementById('banner-title').textContent = title;
  document.getElementById('banner-sub').textContent = sub;
  el.classList.toggle('epic', isEpic);
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

function pushKillFeed(killerName, killerFaction, victimName, victimFaction) {
  const feed = document.getElementById('kill-feed');
  const item = document.createElement('div');
  item.className = `kf-item ${killerFaction === 'abyss' ? 'enemy-kill' : ''}`;
  const kCls = killerFaction === 'solis' ? 'kf-solis' : 'kf-abyss';
  const vCls = victimFaction === 'solis' ? 'kf-solis' : 'kf-abyss';
  item.innerHTML = `<span class="${kCls}">${killerName}</span><span>⚔️</span><span class="${vCls}">${victimName}</span>`;
  feed.prepend(item);
  while (feed.children.length > 4) feed.lastChild.remove();
  setTimeout(() => item.remove(), 5500);
}

// ============================================================================
// RÉTICULE 3D DE CIBLAGE AUTOMATIQUE
// ============================================================================
const lockReticle = new THREE.Group();
const lockOuter = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.62, 32), new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }));
lockOuter.rotation.x = -Math.PI / 2;
const lockInner = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.12, 4), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
lockInner.rotation.x = -Math.PI / 2;
lockReticle.add(lockOuter, lockInner); lockReticle.visible = false; scene.add(lockReticle);

const lockLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const lockLine = new THREE.Line(lockLineGeo, new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.45 }));
lockLine.visible = false; scene.add(lockLine);

// ============================================================================
// ÉTAT DU JOUEUR (avec Mana, Skill Points, Streaks & Respawn Timer)
// ============================================================================
let selectedChampId = 'aeryn';
let gameStarted = false, gameEnded = false;
let teamKillsSolis = 0, teamKillsAbyss = 0, firstBloodDone = false;
let camShake = 0;

let heroGroup = null, heroParts = null, rangeRing = null;

const MANA_COSTS = { s1: 40, s2: 55, s3: 90 };

const hero = {
  isPlayer: true, champId: 'aeryn', name: 'Aeryn', faction: 'solis',
  x: -56, z: 56, rotY: Math.PI * 0.75, targetRotY: Math.PI * 0.75, radius: 1.0,
  speed: 9.6, atkRange: 13.8, atkDmg: 68, atkInterval: 0.40, atkCd: 0, atkAnim: 0,
  lifesteal: 0, critChance: 0.12,
  hp: 640, maxHp: 640, mp: 400, maxMp: 400, physDef: 18, magicDef: 15,
  lvl: 1, xp: 0, xpNext: 100, gold: 0,
  skillPoints: 1, skillLvls: { s1: 0, s2: 0, s3: 0 },
  kills: 0, deaths: 0, streak: 0, multiKill: 0, multiKillTimer: 0,
  items: [], inBrush: false, recallTimer: 0, alive: true, respawnTimer: 0,
  lockedTarget: null,
  hpUI: createHPBarElement('hero-bar', 'fill-ally', 'Aeryn')
};

function canUpgradeSkill(k) {
  if (hero.skillPoints <= 0) return false;
  if (k === 's3') {
    const maxUlti = hero.lvl >= 12 ? 3 : (hero.lvl >= 8 ? 2 : (hero.lvl >= 4 ? 1 : 0));
    return hero.skillLvls.s3 < maxUlti;
  }
  const maxBasic = Math.min(3, Math.ceil(hero.lvl / 2));
  return hero.skillLvls[k] < maxBasic;
}

function updateSkillUpgradeUI() {
  for (const k of ['s1', 's2', 's3']) {
    const btn = document.getElementById(`btn-up-${k}`);
    if (btn) btn.classList.toggle('hidden', !canUpgradeSkill(k));
    const skillBtn = document.getElementById(`btn-${k}`);
    if (skillBtn) skillBtn.classList.toggle('locked', hero.skillLvls[k] <= 0);
    const pips = document.querySelectorAll(`#pips-${k} .pip`);
    pips.forEach((p, idx) => p.classList.toggle('on', idx < hero.skillLvls[k]));
  }
}

function setupPlayerChampion(champId) {
  const cfg = CHAMPIONS[champId];
  hero.champId = champId; hero.name = cfg.name;
  hero.hp = cfg.hp; hero.maxHp = cfg.hp; hero.physDef = cfg.physDef; hero.magicDef = cfg.magicDef;
  hero.mp = 400; hero.maxMp = 400;
  hero.speed = cfg.speed; hero.atkRange = cfg.atkRange;
  hero.atkDmg = cfg.atkDmg; hero.atkInterval = cfg.atkInterval;

  if (heroGroup) scene.remove(heroGroup);
  const built = buildChampionMesh(champId, 'solis');
  heroGroup = built.group; heroParts = built.parts;

  rangeRing = new THREE.Mesh(
    new THREE.RingGeometry(cfg.atkRange - 0.18, cfg.atkRange, 56),
    new THREE.MeshBasicMaterial({ color: cfg.accent, side: THREE.DoubleSide, transparent: true, opacity: 0.18 })
  );
  rangeRing.rotation.x = -Math.PI / 2; rangeRing.position.y = 0.05;
  heroGroup.add(rangeRing);
  heroGroup.position.set(hero.x, 0, hero.z);
  scene.add(heroGroup);

  document.getElementById('hero-name-hud').textContent = cfg.name.toUpperCase();
  document.getElementById('icon-atk').innerHTML = cfg.svgs.atk;
  document.getElementById('icon-s1').innerHTML = cfg.svgs.s1;
  document.getElementById('icon-s2').innerHTML = cfg.svgs.s2;
  document.getElementById('icon-s3').innerHTML = cfg.svgs.s3;
  document.getElementById('tag-s1').textContent = cfg.tags.s1;
  document.getElementById('tag-s2').textContent = cfg.tags.s2;
  document.getElementById('tag-s3').textContent = cfg.tags.s3;
  hero.hpUI.wrap.querySelector('.world-hp-name').textContent = cfg.name;
  updateSkillUpgradeUI();
  shopAPI.refreshShopUI();
}

document.querySelectorAll('.champ-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.champ-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedChampId = card.dataset.champ;
  });
});

document.getElementById('btn-play-fullscreen').addEventListener('click', () => {
  SoundFX.init();
  setupPlayerChampion(selectedChampId);
  requestGameFullscreen();
  document.getElementById('start-overlay').classList.add('hidden');
  gameStarted = true;
  announceBanner('BIENVENUE DANS FRACTURE', 'Détruisez le Noyau d\'Ancre de l\'Abîme !');
});

// Indicateurs 3D de visée
const aimRangeRing = new THREE.Mesh(new THREE.RingGeometry(13.8, 14.1, 64), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
aimRangeRing.rotation.x = -Math.PI / 2; aimRangeRing.visible = false; scene.add(aimRangeRing);

const aimLineGroup = new THREE.Group();
const aimLineBody = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 18), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
aimLineBody.rotation.x = -Math.PI / 2; aimLineBody.position.z = 9;
const aimArrowHead = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 3), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75 }));
aimArrowHead.rotation.x = Math.PI / 2; aimArrowHead.position.set(0, 0.05, 18.5);
aimLineGroup.add(aimLineBody, aimArrowHead); aimLineGroup.visible = false; scene.add(aimLineGroup);

const aimCircleGroup = new THREE.Group();
const aimCircleFill = new THREE.Mesh(new THREE.CircleGeometry(5.2, 40), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3, side: THREE.DoubleSide }));
aimCircleFill.rotation.x = -Math.PI / 2;
const aimCircleEdge = new THREE.Mesh(new THREE.RingGeometry(4.95, 5.25, 40), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
aimCircleEdge.rotation.x = -Math.PI / 2; aimCircleEdge.position.y = 0.02;
aimCircleGroup.add(aimCircleFill, aimCircleEdge); aimCircleGroup.visible = false; scene.add(aimCircleGroup);

const aimConeGroup = new THREE.Group();
const aimConeMesh = new THREE.Mesh(new THREE.CircleGeometry(16, 24, -Math.PI / 2 - 0.42, 0.84), new THREE.MeshBasicMaterial({ color: 0xf5c542, transparent: true, opacity: 0.34, side: THREE.DoubleSide }));
aimConeMesh.rotation.x = -Math.PI / 2;
aimConeGroup.add(aimConeMesh);
aimConeGroup.visible = false;
scene.add(aimConeGroup);

const shopAPI = initShop(hero, item => announceBanner('OBJET ÉQUIPÉ', `${item.icon} ${item.name} — ${item.desc}`));
setupPlayerChampion('aeryn');

const kdaModal = document.getElementById('kda-modal');
function refreshKDA() {
  const allSolis = [hero, ...Bots.filter(b => b.faction === 'solis')];
  const allAbyss = Bots.filter(b => b.faction === 'abyss');
  document.getElementById('kda-solis-list').innerHTML = allSolis.map(u => `<div class="kda-row ${u.isPlayer ? 'is-player' : ''}"><span>${u.name}</span><strong>${u.kills} / ${u.deaths}</strong></div>`).join('');
  document.getElementById('kda-abyss-list').innerHTML = allAbyss.map(u => `<div class="kda-row"><span>${u.name}</span><strong>${u.kills} / ${u.deaths}</strong></div>`).join('');
}
document.getElementById('btn-kda-open').addEventListener('click', () => { refreshKDA(); kdaModal.classList.remove('hidden'); });
document.getElementById('btn-kda-close').addEventListener('click', () => kdaModal.classList.add('hidden'));

const vfxList = [];
function spawnRingVFX(x, z, maxRadius, color, duration) {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.85, 32), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.14, z); scene.add(mesh);
  vfxList.push({ mesh, age: 0, duration, maxRadius });
}

// ============================================================================
// CIBLAGE INTELLIGENT & CONTRÔLE DE FOULE (STUN / SLOW)
// ============================================================================
// ============================================================================
// INVULNÉRABILITÉ DES TOURELLES (T1 -> T2 -> T3 -> NOYAU) & BACKDOOR
// ============================================================================
function isStructureVulnerable(st) {
  if (!st || !st.alive) return false;
  if (st.type === 'nexus') {
    // Le Noyau n'est vulnérable que si au moins UNE tourelle T3 de cette faction est détruite
    return MapData.structures.some(t => t.type === 'turret' && t.faction === st.faction && t.tier === 3 && !t.alive);
  }
  if (st.type === 'turret') {
    if (st.tier === 1) return true;
    // T2 requiert T1 détruite sur la même voie ; T3 requiert T2 détruite sur la même voie
    const prev = MapData.structures.find(t => t.type === 'turret' && t.faction === st.faction && t.lane === st.lane && t.tier === st.tier - 1);
    return !prev || !prev.alive;
  }
  return true;
}

function findSmartTarget(fromX, fromZ, faction, maxRange) {
  let bestChamp = null, bestScore = Infinity;
  if (faction === 'abyss' && hero.alive && !hero.inBrush) {
    const d = Math.hypot(hero.x - fromX, hero.z - fromZ);
    if (d <= maxRange) { bestChamp = hero; bestScore = hero.hp; }
  }
  for (const b of Bots) {
    if (b.alive && b.faction !== faction) {
      const d = Math.hypot(b.x - fromX, b.z - fromZ);
      if (d <= maxRange && b.hp < bestScore) { bestScore = b.hp; bestChamp = b; }
    }
  }
  if (bestChamp) return bestChamp;

  let best = null, bestDist = maxRange;
  for (const m of Minions) if (m.alive && m.faction !== faction) { const d = Math.hypot(m.x - fromX, m.z - fromZ); if (d < bestDist) { bestDist = d; best = m; } }
  if (best) return best;

  if (faction === 'solis') {
    for (const j of JungleMobs) if (j.alive) { const d = Math.hypot(j.x - fromX, j.z - fromZ); if (d < bestDist) { bestDist = d; best = j; } }
    if (best) return best;
  }
  for (const st of MapData.structures) if (st.alive && st.faction !== faction && isStructureVulnerable(st)) { const d = Math.hypot(st.x - fromX, st.z - fromZ); if (d < bestDist + st.r) { bestDist = d; best = st; } }
  return best;
}

function getAimDirection(range, customAim) {
  if (customAim) {
    hero.targetRotY = Math.atan2(customAim.dx, customAim.dz);
    return { dx: customAim.dx, dz: customAim.dz, mag: customAim.mag, target: null };
  }
  const target = findSmartTarget(hero.x, hero.z, 'solis', range);
  if (target) {
    const dx = target.x - hero.x, dz = target.z - hero.z, len = Math.hypot(dx, dz) || 1;
    hero.targetRotY = Math.atan2(dx, dz);
    return { dx: dx / len, dz: dz / len, mag: 0.7, target };
  }
  return { dx: Math.sin(hero.rotY), dz: Math.cos(hero.rotY), mag: 0.7, target: null };
}

function dealAoEDamage(cx, cz, radius, dmg, faction, owner, ccType = null, dmgType = 'magic') {
  if (faction === 'abyss' && hero.alive && Math.hypot(hero.x - cx, hero.z - cz) <= radius) {
    applyDamageToEntity(hero, dmg, faction, owner, false, dmgType);
  }
  for (const b of Bots) {
    if (b.alive && b.faction !== faction && Math.hypot(b.x - cx, b.z - cz) <= radius) {
      applyDamageToEntity(b, dmg, faction, owner, false, dmgType);
      if (ccType === 'stun') { b.stunTimer = 1.25; spawnFloatingText(b.x, 3.4, b.z, '💫 ÉTOURDI !', '#fde047', camera); }
      if (ccType === 'slow') { b.slowTimer = 1.4; }
    }
  }
  for (const m of Minions) if (m.alive && m.faction !== faction && Math.hypot(m.x - cx, m.z - cz) <= radius) applyDamageToEntity(m, dmg, faction, owner, false, dmgType);
  if (faction === 'solis') for (const j of JungleMobs) if (j.alive && Math.hypot(j.x - cx, j.z - cz) <= radius) applyDamageToEntity(j, dmg, faction, owner, false, dmgType);
}

const cooldowns = { s1: 0, s2: 0, s3: 0, recall: 0, regen: 0, flicker: 0 };
const maxCooldowns = { s1: 4.5, s2: 7.5, s3: 14, recall: 3, regen: 15, flicker: 20 };

function triggerCooldown(key, duration, btnId) {
  const lvlBonus = hero.skillLvls[key] ? (hero.skillLvls[key] - 1) * 0.12 : 0;
  const finalCd = duration * (1 - lvlBonus);
  cooldowns[key] = finalCd; maxCooldowns[key] = finalCd;
  const ov = document.querySelector(`#${btnId} .cd-overlay`);
  if (ov) { ov.classList.add('active'); ov.textContent = Math.ceil(finalCd); }
}

function updateCooldowns(dt) {
  const mapBtn = { s1: 'btn-s1', s2: 'btn-s2', s3: 'btn-s3', recall: 'btn-recall', regen: 'btn-regen', flicker: 'btn-flicker' };
  for (const k in cooldowns) {
    if (cooldowns[k] > 0) {
      cooldowns[k] = Math.max(0, cooldowns[k] - dt);
      const ov = document.querySelector(`#${mapBtn[k]} .cd-overlay`);
      if (ov) {
        if (cooldowns[k] <= 0) { ov.classList.remove('active'); ov.style.background = ''; }
        else {
          const deg = (cooldowns[k] / maxCooldowns[k]) * 360;
          ov.style.background = `conic-gradient(rgba(0,0,0,0.78) ${deg}deg, rgba(0,0,0,0.18) ${deg}deg)`;
          ov.textContent = cooldowns[k] < 1 ? cooldowns[k].toFixed(1) : Math.ceil(cooldowns[k]);
        }
      }
    }
  }
  // Grise les sorts si pas assez de mana
  for (const k of ['s1', 's2', 's3']) {
    const btn = document.getElementById(`btn-${k}`);
    if (btn) btn.classList.toggle('no-mana', hero.mp < MANA_COSTS[k]);
  }
}

function performBasicAttack() {
  if (!gameStarted || !hero.alive || hero.atkCd > 0) return;
  hero.recallTimer = 0; hero.atkCd = hero.atkInterval; hero.atkAnim = 0.28;
  const aim = getAimDirection(hero.atkRange, null);
  const isCrit = Math.random() < hero.critChance;
  const dmg = isCrit ? hero.atkDmg * 1.65 : hero.atkDmg;
  if (isCrit) camShake = 0.16;
  SoundFX.arrow();
  if (hero.champId === 'aeryn') {
    spawnProjectile(scene, { x: hero.x + aim.dx, z: hero.z + aim.dz, vx: aim.dx * 40, vz: aim.dz * 40, faction: 'solis', owner: hero, dmg, isCrit, isArrow: true, color: isCrit ? 0xf5c542 : 0x38bdf8, life: 0.52 });
  } else {
    spawnRingVFX(hero.x + aim.dx * 2.2, hero.z + aim.dz * 2.2, 3.0, hero.champId === 'vaelen' ? 0xf5c542 : 0xe879f9, 0.22);
    if (aim.target) applyDamageToEntity(aim.target, dmg, 'solis', hero, isCrit);
  }
}

initControls({
  onAttack: performBasicAttack,
  onUpgrade: key => {
    if (canUpgradeSkill(key)) {
      hero.skillPoints--;
      hero.skillLvls[key]++;
      SoundFX.upgrade();
      spawnFloatingText(hero.x, 3.4, hero.z, `SORT ${key.toUpperCase()} NIV. ${hero.skillLvls[key]} !`, '#fde047', camera);
      updateSkillUpgradeUI();
    }
  },
  onPing: type => {
    SoundFX.ping();
    spawnRingVFX(hero.x, hero.z, 7.5, type === 'atk' ? 0xf43f5e : 0x38bdf8, 0.7);
    announceBanner(type === 'atk' ? '⚔️ ATTAQUEZ !' : '🛡️ REPLI STRATÉGIQUE !', `${hero.name} signale sa position`);
  },
  onSkill1: customAim => {
    if (!gameStarted || !hero.alive || hero.skillLvls.s1 <= 0 || cooldowns.s1 > 0 || hero.mp < MANA_COSTS.s1) return;
    hero.mp -= MANA_COSTS.s1; hero.recallTimer = 0; hero.atkAnim = 0.35;
    const cfg = CHAMPIONS[hero.champId], aim = getAimDirection(cfg.skillRanges.s1, customAim);
    const mult = 1 + (hero.skillLvls.s1 - 1) * 0.28;
    SoundFX.skill1();
    if (hero.champId === 'aeryn') {
      spawnProjectile(scene, { x: hero.x + aim.dx, z: hero.z + aim.dz, vx: aim.dx * 52, vz: aim.dz * 52, faction: 'solis', owner: hero, dmg: hero.atkDmg * 2.25 * mult, dmgType: 'physical', isArrow: true, pierce: true, color: 0x22d3ee, radius: 1.35, life: 0.72 });
      spawnBurstParticles(scene, hero.x, 1.5, hero.z, 0x22d3ee, 8, 6);
    } else if (hero.champId === 'vaelen') {
      hero.x += aim.dx * 8.2; hero.z += aim.dz * 8.2;
      spawnRingVFX(hero.x, hero.z, 5.2, 0x38bdf8, 0.35);
      spawnBurstParticles(scene, hero.x, 1.0, hero.z, 0xf5c542, 12, 8);
      dealAoEDamage(hero.x, hero.z, 5.2, hero.atkDmg * 1.85 * mult, 'solis', hero, 'stun', 'physical');
    } else {
      hero.x += aim.dx * 10.0; hero.z += aim.dz * 10.0;
      spawnRingVFX(hero.x, hero.z, 4.5, 0xe879f9, 0.3);
      spawnBurstParticles(scene, hero.x, 1.2, hero.z, 0xe879f9, 12, 9);
      dealAoEDamage(hero.x, hero.z, 4.8, hero.atkDmg * 2.15 * mult, 'solis', hero, null, 'magic');
    }
    triggerCooldown('s1', cfg.cds.s1, 'btn-s1');
  },
  onSkill2: customAim => {
    if (!gameStarted || !hero.alive || hero.skillLvls.s2 <= 0 || cooldowns.s2 > 0 || hero.mp < MANA_COSTS.s2) return;
    hero.mp -= MANA_COSTS.s2; hero.recallTimer = 0; hero.atkAnim = 0.35;
    const cfg = CHAMPIONS[hero.champId], mult = 1 + (hero.skillLvls.s2 - 1) * 0.28;
    SoundFX.skill2();
    if (hero.champId === 'aeryn') {
      const aim = getAimDirection(cfg.skillRanges.s2, customAim);
      const dist = customAim ? aim.mag * cfg.skillRanges.s2 : 9;
      const tx = aim.target ? aim.target.x : hero.x + aim.dx * dist;
      const tz = aim.target ? aim.target.z : hero.z + aim.dz * dist;
      spawnArrowRain(scene, tx, tz, 'solis', Math.round(hero.atkDmg * 0.78 * mult), hero);
      for (let i = 0; i < 6; i++) spawnFallingArrow(scene, tx + (Math.random() - 0.5) * 7, tz + (Math.random() - 0.5) * 7, 0x38bdf8);
    } else if (hero.champId === 'vaelen') {
      spawnRingVFX(hero.x, hero.z, 6.8, 0xf5c542, 0.45);
      spawnBurstParticles(scene, hero.x, 1.2, hero.z, 0xf5c542, 16, 9);
      dealAoEDamage(hero.x, hero.z, 6.8, hero.atkDmg * 1.95 * mult, 'solis', hero, 'slow');
    } else {
      spawnRingVFX(hero.x, hero.z, 6.0, 0xa855f7, 0.38);
      spawnBurstParticles(scene, hero.x, 1.2, hero.z, 0xa855f7, 16, 9);
      dealAoEDamage(hero.x, hero.z, 6.0, hero.atkDmg * 2.35 * mult, 'solis', hero, null, 'physical');
    }
    triggerCooldown('s2', cfg.cds.s2, 'btn-s2');
  },
  onSkill3: customAim => {
    if (!gameStarted || !hero.alive || hero.skillLvls.s3 <= 0 || cooldowns.s3 > 0 || hero.mp < MANA_COSTS.s3) return;
    hero.mp -= MANA_COSTS.s3; hero.recallTimer = 0; hero.atkAnim = 0.45; camShake = 0.32;
    const cfg = CHAMPIONS[hero.champId], aim = getAimDirection(cfg.skillRanges.s3, customAim);
    const mult = 1 + (hero.skillLvls.s3 - 1) * 0.32;
    SoundFX.ulti();
    if (hero.champId === 'aeryn') {
      const baseAngle = Math.atan2(aim.dx, aim.dz);
      for (let i = -2; i <= 2; i++) {
        const a = baseAngle + i * 0.16;
        spawnProjectile(scene, { x: hero.x, z: hero.z, vx: Math.sin(a) * 46, vz: Math.cos(a) * 46, faction: 'solis', owner: hero, dmg: hero.atkDmg * 1.75 * mult, dmgType: 'true', isArrow: true, pierce: true, color: 0xf5c542, radius: 1.15, life: 0.72 });
      }
      hero.x -= aim.dx * 3.8; hero.z -= aim.dz * 3.8;
      spawnBurstParticles(scene, hero.x, 1.5, hero.z, 0xf5c542, 18, 10);
    } else if (hero.champId === 'vaelen') {
      hero.hp = Math.min(hero.maxHp, hero.hp + 380 * mult);
      spawnRingVFX(hero.x, hero.z, 9.8, 0xf59e0b, 0.65);
      spawnBurstParticles(scene, hero.x, 1.5, hero.z, 0xf59e0b, 22, 12);
      dealAoEDamage(hero.x, hero.z, 9.8, hero.atkDmg * 2.9 * mult, 'solis', hero, 'stun');
    } else {
      hero.x += aim.dx * 11.5; hero.z += aim.dz * 11.5;
      spawnRingVFX(hero.x, hero.z, 7.8, 0xf43f5e, 0.5);
      spawnBurstParticles(scene, hero.x, 1.5, hero.z, 0xf43f5e, 22, 12);
      dealAoEDamage(hero.x, hero.z, 7.8, hero.atkDmg * 2.8 * mult, 'solis', hero, null, 'true');
    }
    triggerCooldown('s3', cfg.cds.s3, 'btn-s3');
  },
  onRecall: () => { if (gameStarted && hero.alive && cooldowns.recall <= 0) { hero.recallTimer = 3.0; spawnRingVFX(hero.x, hero.z, 3.0, 0x22d3ee, 0.7); } },
  onRegen: () => { if (gameStarted && hero.alive && cooldowns.regen <= 0) { hero.hp = Math.min(hero.maxHp, hero.hp + 260); hero.mp = Math.min(hero.maxMp, hero.mp + 120); spawnRingVFX(hero.x, hero.z, 2.8, 0x4ade80, 0.45); spawnBurstParticles(scene, hero.x, 1.2, hero.z, 0x4ade80, 10, 6); triggerCooldown('regen', 15, 'btn-regen'); } },
  onFlicker: () => { if (gameStarted && hero.alive && cooldowns.flicker <= 0) { hero.recallTimer = 0; spawnBurstParticles(scene, hero.x, 1.2, hero.z, 0xfef08a, 10, 8); hero.x += Math.sin(hero.rotY) * 9.5; hero.z += Math.cos(hero.rotY) * 9.5; spawnRingVFX(hero.x, hero.z, 3.0, 0xfef08a, 0.3); triggerCooldown('flicker', 20, 'btn-flicker'); } }
});

// ============================================================================
// RÉCOMPENSES, MULTI-KILLS & STREAKS
// ============================================================================
function grantReward(gold, xp) {
  hero.gold += gold; hero.xp += xp;
  if (hero.xp >= hero.xpNext) {
    hero.xp -= hero.xpNext; hero.lvl++; hero.xpNext = Math.round(hero.xpNext * 1.4);
    hero.maxHp += 85; hero.hp = Math.min(hero.maxHp, hero.hp + 150);
    hero.maxMp += 35; hero.mp = Math.min(hero.maxMp, hero.mp + 80);
    hero.atkDmg += 14; hero.skillPoints++;
    document.getElementById('hero-lvl').textContent = `Niv. ${hero.lvl}`;
    updateSkillUpgradeUI();
    SoundFX.levelUp();
    spawnRingVFX(hero.x, hero.z, 4.8, 0xf5c542, 0.65);
    spawnBurstParticles(scene, hero.x, 1.5, hero.z, 0xf5c542, 18, 9);
    spawnFloatingText(hero.x, 3.2, hero.z, `NIVEAU ${hero.lvl} ! (+1 SORT)`, '#fde047', camera);
  }
  shopAPI.refreshShopUI();
}

const STREAK_LABELS = {
  3: '🔥 SÉRIE MEURTRIÈRE !',
  4: '⚡ MÉGA ÉLIMINATION !',
  5: '💥 INARRÊTABLE !',
  6: '👹 MONSTRUEUX !',
  7: '👑 DIVIN !',
  8: '🌟 LÉGENDAIRE !'
};

function applyDamageToEntity(target, rawDmg, attackerFaction, owner = null, isCrit = false, dmgType = 'physical') {
  if (!target.alive) return;

  // Formule MOBA (Mobile Legends) : 120 / (120 + DEF)
  let finalDmg = rawDmg;
  if (dmgType === 'physical') {
    const def = target.physDef !== undefined ? target.physDef : (target.champId ? CHAMPIONS[target.champId].physDef : 15);
    finalDmg = rawDmg * (120 / (120 + def));
  } else if (dmgType === 'magic') {
    const def = target.magicDef !== undefined ? target.magicDef : (target.champId ? CHAMPIONS[target.champId].magicDef : 15);
    finalDmg = rawDmg * (120 / (120 + def));
  }
  // Ordre strict des tourelles : invulnérable si la tour devant est encore debout !
  if (target.type === 'turret' || target.type === 'nexus') {
    if (!isStructureVulnerable(target)) {
      if (owner && owner.isPlayer) spawnFloatingText(target.x, 4.5, target.z, '🛡️ INVULNÉRABLE', '#94a3b8', camera);
      return;
    }
    // Protection Backdoor (style MLBB) : -70% de dégâts si aucun sbire attaquant n'est dans la portée !
    const hasMinions = Minions.some(m => m.alive && m.faction === attackerFaction && Math.hypot(m.x - target.x, m.z - target.z) <= (target.range || 13) + 2);
    if (!hasMinions) {
      finalDmg *= 0.30;
    }
    // Bouclier d'Énergie MLBB sur les tourelles T1 (1200 PV = 4 plaques d'or de 300 PV, -50% dégâts pendant 5 min)
    if (target.type === 'turret' && target.shieldHp > 0) {
      finalDmg *= 0.50;
      target.shieldHp = Math.max(0, target.shieldHp - finalDmg);
      const newPlatesBroken = Math.floor((target.maxShieldHp - target.shieldHp) / 300);
      if (newPlatesBroken > target.platesBroken) {
        const diffPlates = newPlatesBroken - target.platesBroken;
        target.platesBroken = newPlatesBroken;
        if (owner && owner.isPlayer) {
          grantReward(50 * diffPlates, 0);
          spawnFloatingText(target.x, 5.2, target.z, `+${50 * diffPlates} 🪙 PLAQUE !`, '#fde047', camera);
        }
      }
      if (target.shieldHp <= 0 && target.shieldMesh) {
        target.shieldMesh.visible = false;
        if (owner && owner.isPlayer) announceBanner('🪙 BOUCLIER DE TOURELLE BRISÉ !', 'Bonus d\'or récupéré !');
      }
    }
  }

  target.hp -= finalDmg;
  if (target.isBot) { target.hitFlash = 0.12; if (target.recallTimer > 0) target.recallTimer = 0; }
  const pCol = dmgType === 'true' ? 0xffffff : (dmgType === 'magic' ? 0xc084fc : (isCrit ? 0xf59e0b : 0x38bdf8));
  spawnBurstParticles(scene, target.x, 1.4, target.z, pCol, isCrit ? 7 : 3, 5);

  if (owner && owner.isPlayer) {
    SoundFX.hit();
    if (hero.lifesteal > 0) hero.hp = Math.min(hero.maxHp, hero.hp + finalDmg * hero.lifesteal);
    const txtColor = dmgType === 'true' ? '#ffffff' : (dmgType === 'magic' ? '#d8b4fe' : (isCrit ? '#f59e0b' : '#fdba74'));
    const prefix = dmgType === 'true' ? '⚡-' : (isCrit ? '💥-' : '-');
    spawnFloatingText(target.x, 2.5, target.z, `${prefix}${Math.round(finalDmg)}`, txtColor, camera);
  }

  if (target.hp <= 0) {
    // MORT DU JOUEUR -> Écran de Respawn + Compte à rebours
    if (target.isPlayer) {
      hero.alive = false; hero.deaths++; hero.streak = 0; hero.multiKill = 0;
      hero.respawnTimer = Math.min(14, 5 + hero.lvl);
      teamKillsAbyss++;
      document.getElementById('score-abyss').textContent = teamKillsAbyss;
      heroGroup.visible = false;
      container.classList.add('dead-cam');
      document.getElementById('respawn-overlay').classList.remove('hidden');
      SoundFX.death();
      pushKillFeed(owner ? owner.name : 'Tourelle', 'abyss', hero.name, 'solis');
      announceBanner('💀 VOUS AVEZ ÉTÉ ÉLIMINÉ', owner ? `Par ${owner.name}` : 'Par une tourelle ennemie', true);
      return;
    }

    target.alive = false;
    if (target.mesh) target.mesh.visible = false;
    if (target.laser) target.laser.visible = false;
    spawnBurstParticles(scene, target.x, 1.5, target.z, target.faction === 'abyss' ? 0xf43f5e : 0x38bdf8, 16, 10);

    if (target.isBot) {
      target.deaths++; target.respawnTimer = 10;
      if (owner && owner.kills !== undefined) owner.kills++;
      if (target.faction === 'abyss') { teamKillsSolis++; document.getElementById('score-solis').textContent = teamKillsSolis; }
      else { teamKillsAbyss++; document.getElementById('score-abyss').textContent = teamKillsAbyss; }

      pushKillFeed(owner ? owner.name : 'Écho', attackerFaction, target.name, target.faction);

      if (owner && owner.isPlayer) {
        grantReward(220, 120); camShake = 0.25;
        hero.streak++; hero.multiKill++; hero.multiKillTimer = 9;

        if (!firstBloodDone) {
          firstBloodDone = true; SoundFX.multiKill();
          announceBanner('🩸 PREMIER SANG !', `${hero.name} a éliminé ${target.name} (+220 Or)`, true);
        } else if (hero.multiKill === 2) {
          SoundFX.multiKill();
          announceBanner('🔥 DOUBLE ÉLIMINATION !', `${hero.name} enchaîne !`, true);
        } else if (hero.multiKill === 3) {
          SoundFX.multiKill();
          announceBanner('⚡ TRIPLE ÉLIMINATION !', `${hero.name} domine l'arène !`, true);
        } else if (hero.multiKill === 4) {
          SoundFX.multiKill();
          announceBanner('💥 MANIAC (QUADRA KILL) !', 'Plus qu\'un pour le SAVAGE !', true);
        } else if (hero.multiKill >= 5) {
          SoundFX.multiKill();
          announceBanner('👑 SAVAGE (PENTA KILL) !', `${hero.name} a annihilé l'équipe ennemie !`, true);
        } else if (hero.streak >= 3) {
          SoundFX.multiKill();
          const label = STREAK_LABELS[Math.min(8, hero.streak)];
          announceBanner(label, `${hero.name} (${hero.streak} éliminations d'affilée)`);
        } else {
          SoundFX.kill();
          announceBanner('⚔️ ENNEMI ÉLIMINÉ', `${hero.name} a vaincu ${target.name} (+220 Or)`);
        }
      }
    } else if (target.type === 'nexus') {
      gameEnded = true;
      document.getElementById('end-title').textContent = target.faction === 'abyss' ? 'VICTOIRE !' : 'DÉFAITE';
      document.getElementById('end-overlay').classList.remove('hidden');
    } else if (target.type === 'turret') {
      if (attackerFaction === 'solis') { grantReward(180, 90); announceBanner('🏰 TOURELLE DÉTRUITE !', 'Votre équipe a rasé une tourelle ennemie (+180 Or)'); }
      else { announceBanner('⚠️ TOURELLE ALLIÉE DÉTRUITE', 'Défendez vos voies !', true); }
      spawnRingVFX(target.x, target.z, 8.5, 0xf59e0b, 0.75);
    } else if (target.buff) {
      target.respawnTimer = 35;
      if (owner && owner.isPlayer) {
        grantReward(target.gold, target.xp); hero.atkDmg += 10; hero.mp = hero.maxMp; SoundFX.kill();
        announceBanner(`🔥 ${target.name.toUpperCase()} VAINCU !`, `+${target.gold} Or, +10 AD & Mana restauré`);
      }
    } else {
      if (owner && owner.isPlayer) grantReward(32, 24);
      if (target.mesh) scene.remove(target.mesh);
      if (target.hpUI) target.hpUI.wrap.remove();
    }
  }
}

let matchSeconds = 0, waveTimer = 2, camOverride = null, time = 0, shieldsDropped = false;
function updateCombat(dt) {
  waveTimer -= dt;
  if (waveTimer <= 0) { spawnMinionWave(scene); waveTimer = 24; }
  if (hero.multiKillTimer > 0) { hero.multiKillTimer -= dt; if (hero.multiKillTimer <= 0) hero.multiKill = 0; }

  for (const j of JungleMobs) {
    if (!j.alive) { j.respawnTimer -= dt; if (j.respawnTimer <= 0) { j.alive = true; j.hp = j.maxHp; j.mesh.visible = true; } }
    else { j.core.rotation.y += dt * 1.2; j.ring.rotation.z -= dt * 1.8; j.core.position.y = j.r * 0.95 + Math.sin(time * 2.5 + j.x) * 0.25; }
    updateHPBarPosition(j.hpUI, j.x, j.r * 2 + 1.4, j.z, j.hp, j.maxHp, j.alive, camera);
  }

  for (let i = Minions.length - 1; i >= 0; i--) {
    const m = Minions[i];
    if (!m.alive) { Minions.splice(i, 1); continue; }
    m.atkCd = Math.max(0, m.atkCd - dt);
    m.body.rotation.y += dt * 2.5;
    m.body.position.y = 0.95 + Math.sin(time * 5 + i) * 0.14;
    const target = findSmartTarget(m.x, m.z, m.faction, 7.2);
    if (target) {
      if (m.atkCd <= 0) {
        m.atkCd = 1.2;
        const dx = target.x - m.x, dz = target.z - m.z, d = Math.hypot(dx, dz) || 1;
        spawnProjectile(scene, { x: m.x, y: 1.1, z: m.z, vx: (dx / d) * 18, vz: (dz / d) * 18, faction: m.faction, dmg: 18, color: m.faction === 'solis' ? 0x7dd3fc : 0xfda4af, radius: 0.22, life: 0.45 });
      }
    } else {
      const wp = m.path[m.wpIndex];
      if (wp) {
        const dx = wp.x - m.x, dz = wp.z - m.z, d = Math.hypot(dx, dz);
        if (d < 2.5 && m.wpIndex < m.path.length - 1) m.wpIndex++;
        else if (d > 0.1) { m.x += (dx / d) * m.speed * dt; m.z += (dz / d) * m.speed * dt; }
      }
    }
    m.mesh.position.set(m.x, 0, m.z);
    updateHPBarPosition(m.hpUI, m.x, 2.0, m.z, m.hp, m.maxHp, m.alive, camera);
  }

  // IA TACTIQUE V10 POUR LES 9 BOTS 5v5
  for (const b of Bots) {
    if (!b.alive) {
      b.respawnTimer -= dt;
      if (b.respawnTimer <= 0) {
        b.alive = true; b.hp = b.maxHp; b.x = b.spawnX; b.z = b.spawnZ;
        b.wpIndex = 1; b.recallTimer = 0; b.mesh.visible = true;
      }
      updateHPBarPosition(b.hpUI, b.x, 3.2, b.z, b.hp, b.maxHp, false, camera);
      continue;
    }

    // Progression automatique de niveau des bots (toutes les 28s) pour rester dangereux
    b.xpTimer += dt;
    if (b.xpTimer >= 28 && b.lvl < 15) {
      b.xpTimer = 0; b.lvl++;
      b.maxHp += 75; b.hp = Math.min(b.maxHp, b.hp + 90);
      b.atkDmg += 10; b.physDef += 3; b.magicDef += 2;
    }

    b.atkCd = Math.max(0, b.atkCd - dt);
    b.atkAnim = Math.max(0, b.atkAnim - dt);
    b.s1Cd = Math.max(0, b.s1Cd - dt);
    b.s2Cd = Math.max(0, b.s2Cd - dt);
    b.s3Cd = Math.max(0, b.s3Cd - dt);
    b.stunTimer = Math.max(0, b.stunTimer - dt);
    b.slowTimer = Math.max(0, b.slowTimer - dt);
    b.strafeTimer -= dt;
    if (b.strafeTimer <= 0) { b.strafeDir *= -1; b.strafeTimer = 1.1 + Math.random() * 1.4; }

    if (b.hitFlash > 0) {
      b.hitFlash -= dt;
      b.parts.armorMat.emissive.setHex(b.hitFlash > 0 ? 0xffffff : 0x000000);
      b.parts.armorMat.emissiveIntensity = b.hitFlash > 0 ? 0.85 : 0;
    }

    // Régénération rapide à la base
    const basePos = b.faction === 'solis' ? MapData.solisBase : MapData.abyssBase;
    if (Math.hypot(b.x - basePos.x, b.z - basePos.z) < 11) {
      b.hp = Math.min(b.maxHp, b.hp + 180 * dt);
    }

    b.isMoving = false;
    const curSpeed = b.slowTimer > 0 ? b.speed * 0.55 : b.speed;

    if (b.stunTimer <= 0) {
      // 1. Vérifie si le bot est en danger sous une tourelle ennemie sans sbire allié
      let dangerTurret = null;
      for (const st of MapData.structures) {
        if (st.alive && st.type === 'turret' && st.faction !== b.faction) {
          if (Math.hypot(b.x - st.x, b.z - st.z) <= st.range + 1.5) {
            const hasAlliedMinion = Minions.some(m => m.alive && m.faction === b.faction && Math.hypot(m.x - st.x, m.z - st.z) <= st.range);
            if (!hasAlliedMinion) { dangerTurret = st; break; }
          }
        }
      }

      // 2. Vérifie si le bot est dans une zone AoE ennemie (Pluie de Flèches)
      let dangerAoE = null;
      for (const z of AoEZones) {
        if (z.faction !== b.faction && Math.hypot(b.x - z.x, b.z - z.z) <= z.r + 1.0) {
          dangerAoE = z; break;
        }
      }

      // 3. Vérifie si un champion ennemi est très proche
      const nearestEnemyChamp = (b.faction === 'abyss' && hero.alive && !hero.inBrush && Math.hypot(hero.x - b.x, hero.z - b.z) < 18)
        ? hero
        : Bots.find(o => o.alive && o.faction !== b.faction && Math.hypot(o.x - b.x, o.z - b.z) < 18);

      // === ÉTAT A : RAPPEL (RECALL) EN COURS ===
      if (b.recallTimer > 0) {
        b.recallTimer -= dt;
        if (Math.random() < 0.35) spawnBurstParticles(scene, b.x, 0.5, b.z, 0x22d3ee, 1, 3);
        if (b.recallTimer <= 0) {
          b.x = b.spawnX; b.z = b.spawnZ; b.hp = b.maxHp; b.wpIndex = 1;
          spawnRingVFX(b.x, b.z, 4, 0x38bdf8, 0.5);
        }
      }
      // === ÉTAT B : FUITE TOURELLE OU ZONE AoE (avec hystérésis fleeTimer pour ne JAMAIS trembler !) ===
      else if (dangerTurret || dangerAoE || b.fleeTimer > 0) {
        if (dangerTurret || dangerAoE) b.fleeTimer = Math.max(b.fleeTimer, 0.9);
        b.fleeTimer = Math.max(0, b.fleeTimer - dt);
        const dx = basePos.x - b.x, dz = basePos.z - b.z, d = Math.hypot(dx, dz) || 1;
        b.x += (dx / d) * curSpeed * dt; b.z += (dz / d) * curSpeed * dt;
        b.mesh.rotation.y = Math.atan2(dx, dz); b.isMoving = true;
      }
      // === ÉTAT C : PV BAS (< 30%) -> RECULE DANS SON PROPRE CAMP AVANT DE FAIRE RAPPEL ===
      else if (b.hp < b.maxHp * 0.30) {
        const distToEnemy = nearestEnemyChamp ? Math.hypot(nearestEnemyChamp.x - b.x, nearestEnemyChamp.z - b.z) : 999;
        const distToBase = Math.hypot(b.x - basePos.x, b.z - basePos.z);
        const inOwnTerritory = b.faction === 'solis' ? (b.x - b.z < -25) : (b.x - b.z > 25);
        if (distToBase < 12) {
          // Déjà à la base, attend de régénérer
        } else if (inOwnTerritory && distToEnemy > 22) {
          // En sécurité dans son propre camp -> lance un vrai Rappel (3 secondes) !
          b.recallTimer = 3.0;
          spawnRingVFX(b.x, b.z, 3.0, 0x22d3ee, 0.7);
          spawnFloatingText(b.x, 3.4, b.z, '🌀 RAPPEL', '#67e8f9', camera);
        } else {
          // Recule vers sa base avant de rappeler
          const dx = basePos.x - b.x, dz = basePos.z - b.z, d = Math.hypot(dx, dz) || 1;
          b.x += (dx / d) * curSpeed * dt; b.z += (dz / d) * curSpeed * dt;
          b.mesh.rotation.y = Math.atan2(dx, dz); b.isMoving = true;
        }
      }
      // === ÉTAT D : COMBAT TACTIQUE (SORTS + KITING + STRAFE) ===
      else {
        const target = findSmartTarget(b.x, b.z, b.faction, 18);
        if (target) {
          const dx = target.x - b.x, dz = target.z - b.z, d = Math.hypot(dx, dz) || 1;
          const nx = dx / d, nz = dz / d;
          b.mesh.rotation.y = Math.atan2(nx, nz);

          // Utilisation intelligente des 3 COMPÉTENCES selon le champion !
          const isChampTarget = target.isPlayer || target.isBot;
          if (b.champId === 'aeryn') {
            // Ultime Salve si ennemi proche ou faible
            if (b.s3Cd <= 0 && isChampTarget && d < 14) {
              b.s3Cd = 15; b.atkAnim = 0.4;
              const baseAng = Math.atan2(nx, nz);
              for (let k = -2; k <= 2; k++) {
                const a = baseAng + k * 0.16;
                spawnProjectile(scene, { x: b.x, z: b.z, vx: Math.sin(a) * 42, vz: Math.cos(a) * 42, faction: b.faction, owner: b, dmg: b.atkDmg * 1.4, dmgType: 'true', isArrow: true, pierce: true, color: 0xf5c542, radius: 1.1, life: 0.7 });
              }
              b.x -= nx * 3.5; b.z -= nz * 3.5;
            } else if (b.s1Cd <= 0 && d < 17) {
              b.s1Cd = 5.5; b.atkAnim = 0.3;
              spawnProjectile(scene, { x: b.x + nx, z: b.z + nz, vx: nx * 46, vz: nz * 46, faction: b.faction, owner: b, dmg: b.atkDmg * 1.8, dmgType: 'physical', isArrow: true, pierce: true, color: 0x22d3ee, radius: 1.2, life: 0.7 });
            } else if (b.s2Cd <= 0 && isChampTarget && d < 14) {
              b.s2Cd = 8.5; b.atkAnim = 0.3;
              spawnArrowRain(scene, target.x, target.z, b.faction, Math.round(b.atkDmg * 0.55), b);
            }
          } else if (b.champId === 'vaelen') {
            if (b.s3Cd <= 0 && b.hp < b.maxHp * 0.55 && d < 9) {
              b.s3Cd = 16; b.atkAnim = 0.4; b.hp = Math.min(b.maxHp, b.hp + 260);
              spawnRingVFX(b.x, b.z, 8.5, 0xf59e0b, 0.55);
              dealAoEDamage(b.x, b.z, 8.5, b.atkDmg * 2.1, b.faction, b, 'stun', 'magic');
            } else if (b.s1Cd <= 0 && d < 10 && d > 3.5) {
              b.s1Cd = 6.0; b.atkAnim = 0.35;
              b.x += nx * Math.min(7.5, d - 1.5); b.z += nz * Math.min(7.5, d - 1.5);
              spawnRingVFX(b.x, b.z, 4.8, 0x38bdf8, 0.35);
              dealAoEDamage(b.x, b.z, 4.8, b.atkDmg * 1.5, b.faction, b, 'stun', 'physical');
            } else if (b.s2Cd <= 0 && d < 6.5) {
              b.s2Cd = 7.0; b.atkAnim = 0.3;
              spawnRingVFX(b.x, b.z, 6.2, 0xf5c542, 0.4);
              dealAoEDamage(b.x, b.z, 6.2, b.atkDmg * 1.6, b.faction, b, 'slow', 'magic');
            }
          } else if (b.champId === 'nyx') {
            if (b.s3Cd <= 0 && isChampTarget && d < 11 && target.hp < target.maxHp * 0.6) {
              b.s3Cd = 14; b.atkAnim = 0.4;
              b.x += nx * Math.min(9.5, d - 1); b.z += nz * Math.min(9.5, d - 1);
              spawnRingVFX(b.x, b.z, 6.8, 0xf43f5e, 0.45);
              dealAoEDamage(b.x, b.z, 6.8, b.atkDmg * 2.2, b.faction, b, null, 'true');
            } else if (b.s1Cd <= 0 && d < 11 && d > 4) {
              b.s1Cd = 5.0; b.atkAnim = 0.3;
              b.x += nx * Math.min(8.5, d - 1.2); b.z += nz * Math.min(8.5, d - 1.2);
              spawnRingVFX(b.x, b.z, 4.2, 0xe879f9, 0.3);
              dealAoEDamage(b.x, b.z, 4.5, b.atkDmg * 1.7, b.faction, b, null, 'magic');
            } else if (b.s2Cd <= 0 && d < 5.8) {
              b.s2Cd = 6.0; b.atkAnim = 0.3;
              spawnRingVFX(b.x, b.z, 5.5, 0xa855f7, 0.35);
              dealAoEDamage(b.x, b.z, 5.5, b.atkDmg * 1.8, b.faction, b, null, 'physical');
            }
          }

          // Placement & Kiting : les tireurs reculent si on les colle, et strafent en combat !
          if (d > b.atkRange * 0.92) {
            // Vérifie avant d'avancer qu'il ne fonce pas sous une tourelle ennemie vide
            const nextX = b.x + nx * curSpeed * dt, nextZ = b.z + nz * curSpeed * dt;
            const wouldDive = MapData.structures.some(st => st.alive && st.type === 'turret' && st.faction !== b.faction && Math.hypot(nextX - st.x, nextZ - st.z) <= st.range + 3.0 && !Minions.some(m => m.alive && m.faction === b.faction && Math.hypot(m.x - st.x, m.z - st.z) <= st.range));
            if (!wouldDive) { b.x = nextX; b.z = nextZ; b.isMoving = true; }
          } else if (b.champId === 'aeryn' && isChampTarget && d < 7.5) {
            // Kiting : recule tout en tirant
            b.x -= nx * curSpeed * 0.85 * dt; b.z -= nz * curSpeed * 0.85 * dt; b.isMoving = true;
          } else if (isChampTarget) {
            // Strafe latéral en duel
            b.x += (-nz * b.strafeDir) * curSpeed * 0.45 * dt;
            b.z += (nx * b.strafeDir) * curSpeed * 0.45 * dt;
            b.isMoving = true;
          }

          // Attaque de base
          if (d <= b.atkRange + 1.0 && b.atkCd <= 0) {
            b.atkCd = b.champId === 'aeryn' ? 0.65 : 0.85;
            b.atkAnim = 0.28;
            if (b.champId === 'aeryn') {
              spawnProjectile(scene, { x: b.x + nx, z: b.z + nz, vx: nx * 34, vz: nz * 34, faction: b.faction, owner: b, dmg: b.atkDmg, dmgType: 'physical', isArrow: true, color: b.faction === 'solis' ? 0x38bdf8 : 0xf43f5e, life: 0.55 });
            } else {
              spawnRingVFX(b.x + nx * 1.8, b.z + nz * 1.8, 2.4, b.faction === 'solis' ? 0x38bdf8 : 0xe879f9, 0.2);
              applyDamageToEntity(target, b.atkDmg, b.faction, b, false, 'physical');
            }
          }
        } else {
          // === ÉTAT E : AVANCÉE SUR LA VOIE (LANING) ===
          const wp = b.path[b.wpIndex];
          if (wp) {
            const dx = wp.x - b.x, dz = wp.z - b.z, d = Math.hypot(dx, dz);
            if (d < 4.0 && b.wpIndex < b.path.length - 1) b.wpIndex++;
            else if (d > 0.1) {
              const nextX = b.x + (dx / d) * curSpeed * dt, nextZ = b.z + (dz / d) * curSpeed * dt;
              const wouldDive = MapData.structures.some(st => st.alive && st.type === 'turret' && st.faction !== b.faction && Math.hypot(nextX - st.x, nextZ - st.z) <= st.range + 3.0 && !Minions.some(m => m.alive && m.faction === b.faction && Math.hypot(m.x - st.x, m.z - st.z) <= st.range));
              if (!wouldDive) { b.x = nextX; b.z = nextZ; b.mesh.rotation.y = Math.atan2(dx, dz); b.isMoving = true; }
            }
          }
        }
      }

      // Collisions murs & structures pour les bots (ne traversent plus les rochers !)
      b.x = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, b.x));
      b.z = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, b.z));
      for (const w of MapData.walls) { const dx = b.x - w.x, dz = b.z - w.z, d = Math.hypot(dx, dz), minD = w.r + b.r; if (d < minD && d > 0.001) { b.x = w.x + (dx / d) * minD; b.z = w.z + (dz / d) * minD; } }
      for (const st of MapData.structures) {
        if (!st.alive) continue;
        const dx = b.x - st.x, dz = b.z - st.z, d = Math.hypot(dx, dz), minD = st.r + b.r;
        if (d < minD && d > 0.001) {
          // Décalage latéral pour contourner proprement les tourelles sans jamais rester bloqué derrière !
          b.x = st.x + (dx / d) * minD + (-dz / d) * 0.8;
          b.z = st.z + (dz / d) * minD + (dx / d) * 0.8;
        }
      }

      b.mesh.position.set(b.x, 0, b.z);
      animateChampion(b.parts, b.isMoving, false, b.atkAnim, time);
    }
    updateHPBarPosition(b.hpUI, b.x, 3.2, b.z, b.hp, b.maxHp, b.alive, camera);
  }

  for (const st of MapData.structures) {
    updateHPBarPosition(st.hpUI, st.x, st.type === 'nexus' ? 7.2 : 8.0, st.z, st.hp, st.maxHp, st.alive && st.hp < st.maxHp, camera);
    if (!st.alive || st.type !== 'turret') continue;
    let target = null;
    for (const m of Minions) if (m.alive && m.faction !== st.faction && Math.hypot(m.x - st.x, m.z - st.z) <= st.range) { target = m; break; }
    if (!target) target = findSmartTarget(st.x, st.z, st.faction, st.range);

    if (target) {
      st.laser.visible = true;
      st.laser.geometry.setFromPoints([new THREE.Vector3(st.x, 7.1, st.z), new THREE.Vector3(target.x, 1.4, target.z)]);
      if (st.rangeRing) st.rangeRing.material.opacity = target.isPlayer ? 0.65 : (st.faction === 'solis' ? 0.14 : 0.25);
      if (st.lastTarget !== target) { st.lastTarget = target; st.consecutiveHits = 0; }
      st.fireCd = Math.max(0, st.fireCd - dt);
      if (st.fireCd <= 0) {
        st.fireCd = 1.05;
        const isChamp = target.isPlayer || target.isBot;
        const turretDmg = isChamp ? Math.round(165 * (1 + Math.min(4, st.consecutiveHits) * 0.35)) : 120;
        if (isChamp) st.consecutiveHits++;
        const dx = target.x - st.x, dz = target.z - st.z, d = Math.hypot(dx, dz) || 1;
        spawnProjectile(scene, { x: st.x, y: 7.0, z: st.z, vx: (dx / d) * 32, vz: (dz / d) * 32, faction: st.faction, dmg: turretDmg, dmgType: 'physical', color: st.faction === 'solis' ? 0x38bdf8 : 0xf43f5e, radius: 0.6, life: 0.7 });
      }
    } else {
      st.lastTarget = null; st.consecutiveHits = 0;
      st.laser.visible = false;
      if (st.rangeRing) st.rangeRing.material.opacity = st.faction === 'solis' ? 0.14 : 0.25;
    }
  }

  for (let i = Projectiles.length - 1; i >= 0; i--) {
    const p = Projectiles[i];
    p.life -= dt; p.x += p.vx * dt; p.z += p.vz * dt;
    p.mesh.position.set(p.x, p.y, p.z);
    let remove = p.life <= 0;
    if (!remove) {
      const targets = [
        ...(p.faction === 'abyss' && hero.alive ? [hero] : []),
        ...Bots.filter(b => b.alive && b.faction !== p.faction),
        ...(p.faction === 'solis' ? JungleMobs.filter(j => j.alive) : []),
        ...Minions.filter(m => m.alive && m.faction !== p.faction),
        ...MapData.structures.filter(st => st.alive && st.faction !== p.faction)
      ];
      for (const t of targets) {
        if (!p.hitIds.has(t) && Math.hypot(p.x - t.x, p.z - t.z) < p.radius + (t.r || t.radius || 1)) {
          applyDamageToEntity(t, p.dmg, p.faction, p.owner, p.isCrit, p.dmgType || 'physical');
          p.hitIds.add(t);
          if (!p.pierce) { remove = true; break; }
        }
      }
    }
    if (remove) { scene.remove(p.mesh); Projectiles.splice(i, 1); }
  }

  for (let i = AoEZones.length - 1; i >= 0; i--) {
    const z = AoEZones[i];
    z.duration -= dt; z.tickTimer -= dt;
    if (Math.random() < 0.65) spawnFallingArrow(scene, z.x + (Math.random() - 0.5) * z.r * 1.6, z.z + (Math.random() - 0.5) * z.r * 1.6, 0x38bdf8);
    if (z.tickTimer <= 0) { z.tickTimer = 0.5; dealAoEDamage(z.x, z.z, z.r, z.dmgPerTick, z.faction, z.owner, 'slow'); }
    if (z.duration <= 0) { scene.remove(z.mesh); scene.remove(z.fill); AoEZones.splice(i, 1); }
  }
}

// ============================================================================
// MINIMAP & BOUCLE PRINCIPALE
// ============================================================================
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');
miniCanvas.addEventListener('mousedown', e => panFromMinimap(e));
miniCanvas.addEventListener('touchstart', e => { e.preventDefault(); panFromMinimap(e.touches[0]); }, { passive: false });
function panFromMinimap(pt) {
  const rect = miniCanvas.getBoundingClientRect();
  camOverride = { x: ((pt.clientX - rect.left) / rect.width - 0.5) * MAP_HALF * 2, z: ((pt.clientY - rect.top) / rect.height - 0.5) * MAP_HALF * 2 };
}
document.getElementById('btn-cam-reset').addEventListener('click', () => { camOverride = null; });

function drawMinimap() {
  const w = miniCanvas.width, toMini = v => ((v + MAP_HALF) / (MAP_HALF * 2)) * w;
  miniCtx.fillStyle = '#090d16'; miniCtx.fillRect(0, 0, w, w);
  miniCtx.strokeStyle = '#334155'; miniCtx.lineWidth = 7;
  miniCtx.beginPath();
  miniCtx.moveTo(toMini(-66), toMini(66)); miniCtx.lineTo(toMini(-66), toMini(-66)); miniCtx.lineTo(toMini(66), toMini(-66));
  miniCtx.moveTo(toMini(-64), toMini(64)); miniCtx.lineTo(toMini(64), toMini(-64));
  miniCtx.moveTo(toMini(-66), toMini(66)); miniCtx.lineTo(toMini(66), toMini(66)); miniCtx.lineTo(toMini(66), toMini(-66));
  miniCtx.stroke();
  for (const st of MapData.structures) if (st.alive) { miniCtx.fillStyle = st.faction === 'solis' ? '#38bdf8' : '#f43f5e'; miniCtx.beginPath(); miniCtx.arc(toMini(st.x), toMini(st.z), st.type === 'nexus' ? 4.2 : 2.3, 0, Math.PI * 2); miniCtx.fill(); }
  for (const m of Minions) if (m.alive) { miniCtx.fillStyle = m.faction === 'solis' ? '#7dd3fc' : '#fda4af'; miniCtx.fillRect(toMini(m.x) - 1, toMini(m.z) - 1, 2, 2); }
  for (const b of Bots) if (b.alive) { miniCtx.fillStyle = b.faction === 'solis' ? '#4ade80' : '#a855f7'; miniCtx.beginPath(); miniCtx.arc(toMini(b.x), toMini(b.z), 3.2, 0, Math.PI * 2); miniCtx.fill(); }
  if (hero.alive) {
    miniCtx.fillStyle = '#f5c542'; miniCtx.beginPath(); miniCtx.arc(toMini(hero.x), toMini(hero.z), 4.0, 0, Math.PI * 2); miniCtx.fill();
    miniCtx.strokeStyle = '#fff'; miniCtx.lineWidth = 1.2; miniCtx.stroke();
  }
}

window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

const hpFill = document.getElementById('hp-fill'), hpText = document.getElementById('hp-text');
const mpFill = document.getElementById('mp-fill'), mpText = document.getElementById('mp-text');
const xpFill = document.getElementById('xp-fill'), statusPill = document.getElementById('status-pill'), timerEl = document.getElementById('match-timer');
const respawnOverlay = document.getElementById('respawn-overlay'), respawnTimerEl = document.getElementById('respawn-timer');

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  if (gameEnded) return;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  time += dt;

  let playerMoving = false;
  const isAiming = !!InputState.aimingSkill && hero.alive;

  if (gameStarted) {
    matchSeconds += dt;
    timerEl.textContent = `${String(Math.floor(matchSeconds / 60)).padStart(2, '0')}:${String(Math.floor(matchSeconds % 60)).padStart(2, '0')}`;
    if (!shieldsDropped && matchSeconds >= 300) {
      shieldsDropped = true;
      for (const st of MapData.structures) {
        if (st.shieldHp > 0) { st.shieldHp = 0; if (st.shieldMesh) st.shieldMesh.visible = false; }
      }
      announceBanner('🛡️ BOUCLIERS DES TOURELLES EXPIRÉS (5:00)', 'Les tourelles T1 subissent désormais 100% des dégâts !');
    }

    // Gestion du Respawn si le joueur est mort
    if (!hero.alive) {
      hero.respawnTimer -= dt;
      respawnTimerEl.textContent = Math.max(1, Math.ceil(hero.respawnTimer));
      if (hero.respawnTimer <= 0) {
        hero.alive = true; hero.hp = hero.maxHp; hero.mp = hero.maxMp;
        hero.x = MapData.solisBase.x + 5; hero.z = MapData.solisBase.z - 5;
        heroGroup.visible = true;
        container.classList.remove('dead-cam');
        respawnOverlay.classList.add('hidden');
        spawnRingVFX(hero.x, hero.z, 5, 0x38bdf8, 0.5);
      }
    } else {
      hero.atkCd = Math.max(0, hero.atkCd - dt);
      hero.atkAnim = Math.max(0, hero.atkAnim - dt);
      hero.mp = Math.min(hero.maxMp, hero.mp + 14 * dt); // Régén Mana passive
      if (InputState.attackHeld && hero.atkCd <= 0) performBasicAttack();

      const mv = getMoveVector();
      if (Math.abs(mv.x) > 0.02 || Math.abs(mv.y) > 0.02) {
        camOverride = null; hero.recallTimer = 0; playerMoving = true;
        hero.x += mv.x * hero.speed * dt; hero.z += mv.y * hero.speed * dt;
        if (!isAiming) hero.targetRotY = Math.atan2(mv.x, mv.y);
        if (Math.random() < 0.25) spawnBurstParticles(scene, hero.x, 0.12, hero.z, 0x38bdf8, 1, 2);
      }

      let diff = hero.targetRotY - hero.rotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      hero.rotY += diff * Math.min(1, dt * 16);

      if (hero.recallTimer > 0) {
        hero.recallTimer -= dt;
        if (Math.random() < 0.35) spawnBurstParticles(scene, hero.x, 0.5, hero.z, 0x22d3ee, 1, 3);
        if (hero.recallTimer <= 0) { hero.x = MapData.solisBase.x + 5; hero.z = MapData.solisBase.z - 5; hero.hp = hero.maxHp; hero.mp = hero.maxMp; spawnRingVFX(hero.x, hero.z, 4, 0x38bdf8, 0.5); }
      }
      if (Math.hypot(hero.x - MapData.solisBase.x, hero.z - MapData.solisBase.z) < 10) {
        hero.hp = Math.min(hero.maxHp, hero.hp + 150 * dt);
        hero.mp = Math.min(hero.maxMp, hero.mp + 100 * dt);
      }

      hero.x = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, hero.x));
      hero.z = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, hero.z));
      for (const w of MapData.walls) { const dx = hero.x - w.x, dz = hero.z - w.z, d = Math.hypot(dx, dz), minD = w.r + hero.radius; if (d < minD && d > 0.001) { hero.x = w.x + (dx / d) * minD; hero.z = w.z + (dz / d) * minD; } }
      for (const st of MapData.structures) { if (!st.alive) continue; const dx = hero.x - st.x, dz = hero.z - st.z, d = Math.hypot(dx, dz), minD = st.r + hero.radius; if (d < minD && d > 0.001) { hero.x = st.x + (dx / d) * minD; hero.z = st.z + (dz / d) * minD; } }

      hero.lockedTarget = findSmartTarget(hero.x, hero.z, 'solis', hero.atkRange);
      if (hero.lockedTarget) {
        lockReticle.visible = true; lockReticle.position.set(hero.lockedTarget.x, 0.12, hero.lockedTarget.z);
        lockOuter.rotation.z = time * 2.5; lockInner.rotation.z = -time * 3.5;
        lockLine.visible = true;
        lockLine.geometry.setFromPoints([new THREE.Vector3(hero.x, 0.25, hero.z), new THREE.Vector3(hero.lockedTarget.x, 0.25, hero.lockedTarget.z)]);
      } else { lockReticle.visible = false; lockLine.visible = false; }

      const cfg = CHAMPIONS[hero.champId];
      if (isAiming && !InputState.aimCancelled && hero.skillLvls[InputState.aimingSkill] > 0) {
        const aType = cfg.aimTypes[InputState.aimingSkill];
        const sRange = cfg.skillRanges[InputState.aimingSkill] || 14;
        const dx = InputState.aimMag > 0.12 ? InputState.aimDirX : Math.sin(hero.rotY);
        const dz = InputState.aimMag > 0.12 ? InputState.aimDirZ : Math.cos(hero.rotY);
        if (InputState.aimMag > 0.12) hero.targetRotY = Math.atan2(dx, dz);

        aimRangeRing.visible = true; aimRangeRing.position.set(hero.x, 0.1, hero.z); aimRangeRing.scale.set(sRange / 14, sRange / 14, 1);
        if (aType === 'circle') {
          aimLineGroup.visible = false; aimConeGroup.visible = false; aimCircleGroup.visible = true;
          const dist = InputState.aimMag > 0.12 ? InputState.aimMag * sRange : sRange * 0.6;
          aimCircleGroup.position.set(hero.x + dx * dist, 0.14, hero.z + dz * dist);
        } else if (aType === 'cone') {
          aimLineGroup.visible = false; aimCircleGroup.visible = false; aimConeGroup.visible = true;
          aimConeGroup.position.set(hero.x, 0.14, hero.z); aimConeGroup.rotation.y = Math.atan2(dx, dz);
        } else if (aType === 'line') {
          aimCircleGroup.visible = false; aimConeGroup.visible = false; aimLineGroup.visible = true;
          aimLineGroup.position.set(hero.x, 0.14, hero.z); aimLineGroup.rotation.y = Math.atan2(dx, dz);
        } else { aimLineGroup.visible = false; aimCircleGroup.visible = false; aimConeGroup.visible = false; }
      } else {
        aimRangeRing.visible = false; aimLineGroup.visible = false; aimCircleGroup.visible = false; aimConeGroup.visible = false;
      }

      hero.inBrush = MapData.brushes.some(b => Math.abs(hero.x - b.x) <= b.w / 2 && Math.abs(hero.z - b.z) <= b.d / 2);
      if (heroParts) { heroParts.armorMat.transparent = hero.inBrush; heroParts.armorMat.opacity = hero.inBrush ? 0.45 : 1.0; }

      statusPill.className = hero.inBrush || hero.recallTimer > 0 ? 'status-pill stealth' : 'status-pill';
      statusPill.textContent = hero.recallTimer > 0 ? `🌀 Rappel (${hero.recallTimer.toFixed(1)}s)` : hero.inBrush ? '🌫️ Camouflé' : `${hero.name} • ${hero.kills}/${hero.deaths}`;
    }

    updateCombat(dt);
    updateCooldowns(dt);
  }

  heroGroup.position.set(hero.x, 0, hero.z);
  heroGroup.rotation.y = hero.rotY;
  animateChampion(heroParts, playerMoving, isAiming, hero.atkAnim, time);

  hpFill.style.width = `${Math.max(0, (hero.hp / hero.maxHp) * 100)}%`;
  hpText.textContent = `${Math.max(0, Math.round(hero.hp))} / ${hero.maxHp}`;
  mpFill.style.width = `${Math.max(0, (hero.mp / hero.maxMp) * 100)}%`;
  mpText.textContent = `${Math.round(hero.mp)} / ${hero.maxMp}`;
  xpFill.style.width = `${(hero.xp / hero.xpNext) * 100}%`;
  updateHPBarPosition(hero.hpUI, hero.x, 3.3, hero.z, hero.hp, hero.maxHp, gameStarted && hero.alive, camera);

  const tx = camOverride ? camOverride.x : hero.x, tz = camOverride ? camOverride.z : hero.z;
  let sx = 0, sz = 0;
  if (camShake > 0) { camShake = Math.max(0, camShake - dt); sx = (Math.random() - 0.5) * camShake * 2.5; sz = (Math.random() - 0.5) * camShake * 2.5; }
  camera.position.x += (tx + CAM_OFFSET.x - camera.position.x) * Math.min(1, dt * 8) + sx;
  camera.position.y = CAM_OFFSET.y;
  camera.position.z += (tz + CAM_OFFSET.z - camera.position.z) * Math.min(1, dt * 8) + sz;
  camera.lookAt(camera.position.x - CAM_OFFSET.x, 0, camera.position.z - CAM_OFFSET.z);

  for (const c of arena.crystalMeshes) c.rotation.y += dt * 1.4;
  for (const s of arena.swayMeshes) s.mesh.rotation.z = Math.sin(time * 2.1 + s.phase) * 0.045;
  arena.dustPoints.rotation.y += dt * 0.025;

  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList[i]; v.age += dt; const p = v.age / v.duration;
    if (p >= 1) { scene.remove(v.mesh); vfxList.splice(i, 1); }
    else { const s = 1 + p * v.maxRadius; v.mesh.scale.set(s, s, 1); v.mesh.material.opacity = 1 - p; }
  }

  updateParticles(scene, dt);
  drawMinimap();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
