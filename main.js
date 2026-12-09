// ============================================================================
// main.js — Moteur 3D FRACTURE V2 : Aeryn (Archer), IA, Sbires, Combat & Victoire
// ============================================================================

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a12);
scene.fog = new THREE.Fog(0x070a12, 55, 130);

// Angle exact Mobile Legends: Bang Bang
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 220);
const CAM_OFFSET = new THREE.Vector3(0, 26, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xdbeafe, 0.8));
const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.95);
dirLight.position.set(-30, 55, 35);
dirLight.castShadow = true;
scene.add(dirLight);

const arena = build3DArena(scene);
const enemyBot = createEnemyBot(scene);

// ============================================================================
// CHAMPION JOUEUR : AERYN, L'ARCHÈRE D'ÉTHER
// ============================================================================
const heroGroup = new THREE.Group();

// Cape / Corps d'Archère
const bodyMesh = new THREE.Mesh(
  new THREE.ConeGeometry(0.75, 2.1, 8),
  new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.35 })
);
bodyMesh.position.y = 1.05;
bodyMesh.castShadow = true;
heroGroup.add(bodyMesh);

// Tête + Capuche lumineuse
const headMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
);
headMesh.position.y = 2.35;
heroGroup.add(headMesh);

// Arc d'Éther 3D (Torus arqué devant l'archère)
const bowMesh = new THREE.Mesh(
  new THREE.TorusGeometry(0.95, 0.08, 8, 16, Math.PI),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85 })
);
bowMesh.rotation.z = -Math.PI / 2;
bowMesh.rotation.y = Math.PI / 2;
bowMesh.position.set(0.35, 1.35, 0.75);
heroGroup.add(bowMesh);

// Anneau de sélection + Portée d'attaque d'archer au sol
const ringMesh = new THREE.Mesh(
  new THREE.RingGeometry(1.05, 1.25, 32),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
);
ringMesh.rotation.x = -Math.PI / 2;
ringMesh.position.y = 0.06;
heroGroup.add(ringMesh);

const rangeRing = new THREE.Mesh(
  new THREE.RingGeometry(12.8, 13.0, 48),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.18 })
);
rangeRing.rotation.x = -Math.PI / 2;
rangeRing.position.y = 0.05;
heroGroup.add(rangeRing);

scene.add(heroGroup);

const hero = {
  x: -40,
  z: 40,
  rotY: Math.PI * 0.75,
  radius: 1.0,
  speed: 13.2,
  atkRange: 13.0,
  atkDmg: 68,
  atkCd: 0,
  hp: 620,
  maxHp: 620,
  mp: 400,
  maxMp: 400,
  lvl: 1,
  xp: 0,
  xpNext: 100,
  gold: 0,
  kills: 0,
  deaths: 0,
  inBrush: false,
  recallTimer: 0
};
heroGroup.position.set(hero.x, 0, hero.z);

// Effets visuels rapides
const vfxList = [];
function spawnRingVFX(x, z, maxRadius, color, duration) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.4, 0.85, 28),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.14, z);
  scene.add(mesh);
  vfxList.push({ mesh, age: 0, duration, maxRadius });
}

// ============================================================================
// CIBLAGE AUTOMATIQUE STYLE MLBB (Cible ennemie la plus proche à portée)
// ============================================================================
function findNearestEnemy(fromX, fromZ, maxRange) {
  let best = null;
  let bestDist = maxRange;

  if (enemyBot.alive) {
    const d = Math.hypot(enemyBot.x - fromX, enemyBot.z - fromZ);
    if (d < bestDist) { bestDist = d; best = enemyBot; }
  }
  for (const m of Minions) {
    if (m.alive && m.faction === 'abyss') {
      const d = Math.hypot(m.x - fromX, m.z - fromZ);
      if (d < bestDist) { bestDist = d; best = m; }
    }
  }
  for (const st of MapData.structures) {
    if (st.alive && st.faction === 'abyss') {
      const d = Math.hypot(st.x - fromX, st.z - fromZ);
      if (d < bestDist + st.r) { bestDist = d; best = st; }
    }
  }
  return best;
}

function getAimDirection(range) {
  const target = findNearestEnemy(hero.x, hero.z, range);
  if (target) {
    const dx = target.x - hero.x;
    const dz = target.z - hero.z;
    const len = Math.hypot(dx, dz) || 1;
    hero.rotY = Math.atan2(dx, dz);
    return { dx: dx / len, dz: dz / len, target };
  }
  return { dx: Math.sin(hero.rotY), dz: Math.cos(hero.rotY), target: null };
}

function grantReward(gold, xp) {
  hero.gold += gold;
  hero.xp += xp;
  document.getElementById('gold-pill').textContent = `🪙 ${hero.gold}`;
  if (hero.xp >= hero.xpNext) {
    hero.xp -= hero.xpNext;
    hero.lvl++;
    hero.xpNext = Math.round(hero.xpNext * 1.4);
    hero.maxHp += 85;
    hero.hp = Math.min(hero.maxHp, hero.hp + 150);
    hero.atkDmg += 14;
    document.getElementById('hero-lvl').textContent = `Niv. ${hero.lvl}`;
    spawnRingVFX(hero.x, hero.z, 4.5, 0xf5c542, 0.6);
    spawnFloatingText(hero.x, 3.2, hero.z, `NIVEAU ${hero.lvl} !`, '#fde047', camera);
  }
}

// ============================================================================
// COOLDOWNS & 3 COMPÉTENCES D'ARCHER (AERYN)
// ============================================================================
const cooldowns = { s1: 0, s2: 0, s3: 0, recall: 0, regen: 0, flicker: 0 };

function triggerCooldown(key, duration, btnId) {
  cooldowns[key] = duration;
  const overlay = document.querySelector(`#${btnId} .cd-overlay`);
  if (overlay) { overlay.classList.add('active'); overlay.textContent = Math.ceil(duration); }
}

function updateCooldowns(dt) {
  const mapBtn = { s1: 'btn-s1', s2: 'btn-s2', s3: 'btn-s3', recall: 'btn-recall', regen: 'btn-regen', flicker: 'btn-flicker' };
  for (const key in cooldowns) {
    if (cooldowns[key] > 0) {
      cooldowns[key] = Math.max(0, cooldowns[key] - dt);
      const overlay = document.querySelector(`#${mapBtn[key]} .cd-overlay`);
      if (overlay) {
        if (cooldowns[key] <= 0) overlay.classList.remove('active');
        else overlay.textContent = Math.ceil(cooldowns[key]);
      }
    }
  }
}

initControls({
  // Attaque de base : Flèche d'Éther rapide
  onAttack: () => {
    if (hero.atkCd > 0) return;
    hero.recallTimer = 0;
    hero.atkCd = 0.42;
    const aim = getAimDirection(hero.atkRange);
    spawnProjectile(scene, {
      x: hero.x + aim.dx * 1.0, z: hero.z + aim.dz * 1.0,
      vx: aim.dx * 34, vz: aim.dz * 34,
      faction: 'solis', dmg: hero.atkDmg, isArrow: true, color: 0x38bdf8, life: 0.55
    });
  },
  // Compétence 1 : Tir Perçant (longue portée, traverse tout)
  onSkill1: () => {
    if (cooldowns.s1 > 0) return;
    hero.recallTimer = 0;
    const aim = getAimDirection(20);
    spawnProjectile(scene, {
      x: hero.x + aim.dx * 1.2, z: hero.z + aim.dz * 1.2,
      vx: aim.dx * 46, vz: aim.dz * 46,
      faction: 'solis', dmg: hero.atkDmg * 2.1, isArrow: true, pierce: true,
      color: 0x22d3ee, radius: 1.2, life: 0.75
    });
    spawnRingVFX(hero.x, hero.z, 2.5, 0x22d3ee, 0.25);
    triggerCooldown('s1', 4.5, 'btn-s1');
  },
  // Compétence 2 : Pluie de Flèches (AoE devant l'archère)
  onSkill2: () => {
    if (cooldowns.s2 > 0) return;
    hero.recallTimer = 0;
    const aim = getAimDirection(14);
    const tx = aim.target ? aim.target.x : hero.x + aim.dx * 9;
    const tz = aim.target ? aim.target.z : hero.z + aim.dz * 9;
    spawnArrowRain(scene, tx, tz, 'solis', Math.round(hero.atkDmg * 0.65));
    triggerCooldown('s2', 7.5, 'btn-s2');
  },
  // Compétence 3 (Ultime) : Salve de Fracture (5 flèches en éventail + recul tactique)
  onSkill3: () => {
    if (cooldowns.s3 > 0) return;
    hero.recallTimer = 0;
    const aim = getAimDirection(18);
    const baseAngle = Math.atan2(aim.dx, aim.dz);
    for (let i = -2; i <= 2; i++) {
      const a = baseAngle + i * 0.16;
      spawnProjectile(scene, {
        x: hero.x, z: hero.z,
        vx: Math.sin(a) * 40, vz: Math.cos(a) * 40,
        faction: 'solis', dmg: hero.atkDmg * 1.75, isArrow: true, pierce: true,
        color: 0xf5c542, radius: 1.1, life: 0.7
      });
    }
    // Recul tactique
    hero.x -= aim.dx * 3.5;
    hero.z -= aim.dz * 3.5;
    spawnRingVFX(hero.x, hero.z, 5.5, 0xf5c542, 0.4);
    triggerCooldown('s3', 16, 'btn-s3');
  },
  onRecall: () => {
    if (cooldowns.recall > 0) return;
    hero.recallTimer = 3.0;
    spawnRingVFX(hero.x, hero.z, 3.0, 0x22d3ee, 0.7);
  },
  onRegen: () => {
    if (cooldowns.regen > 0) return;
    hero.hp = Math.min(hero.maxHp, hero.hp + 240);
    spawnRingVFX(hero.x, hero.z, 2.8, 0x4ade80, 0.45);
    triggerCooldown('regen', 15, 'btn-regen');
  },
  onFlicker: () => {
    if (cooldowns.flicker > 0) return;
    hero.recallTimer = 0;
    hero.x += Math.sin(hero.rotY) * 9.5;
    hero.z += Math.cos(hero.rotY) * 9.5;
    spawnRingVFX(hero.x, hero.z, 3.0, 0xfef08a, 0.3);
    triggerCooldown('flicker', 20, 'btn-flicker');
  }
});

// ============================================================================
// MINIMAP & HUD
// ============================================================================
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');
const hpFill = document.getElementById('hp-fill');
const hpText = document.getElementById('hp-text');
const xpFill = document.getElementById('xp-fill');
const statusPill = document.getElementById('status-pill');
const timerEl = document.getElementById('match-timer');

let matchSeconds = 0;
let waveTimer = 2; // Première vague d'Échos au bout de 2 secondes
let camOverride = null;
let gameEnded = false;

miniCanvas.addEventListener('mousedown', e => panFromMinimap(e));
miniCanvas.addEventListener('touchstart', e => { e.preventDefault(); panFromMinimap(e.touches[0]); }, { passive: false });
function panFromMinimap(pt) {
  const rect = miniCanvas.getBoundingClientRect();
  camOverride = {
    x: ((pt.clientX - rect.left) / rect.width - 0.5) * MAP_HALF * 2,
    z: ((pt.clientY - rect.top) / rect.height - 0.5) * MAP_HALF * 2
  };
}
document.getElementById('btn-cam-reset').addEventListener('click', () => { camOverride = null; });

function drawMinimap() {
  const w = miniCanvas.width;
  const toMini = v => ((v + MAP_HALF) / (MAP_HALF * 2)) * w;
  miniCtx.fillStyle = '#090d16';
  miniCtx.fillRect(0, 0, w, w);

  miniCtx.strokeStyle = '#334155';
  miniCtx.lineWidth = 8;
  miniCtx.beginPath();
  miniCtx.moveTo(toMini(-48), toMini(48)); miniCtx.lineTo(toMini(-48), toMini(-48)); miniCtx.lineTo(toMini(48), toMini(-48));
  miniCtx.moveTo(toMini(-46), toMini(46)); miniCtx.lineTo(toMini(46), toMini(-46));
  miniCtx.moveTo(toMini(-48), toMini(48)); miniCtx.lineTo(toMini(48), toMini(48)); miniCtx.lineTo(toMini(48), toMini(-48));
  miniCtx.stroke();

  // Structures vivantes
  for (const st of MapData.structures) {
    if (!st.alive) continue;
    miniCtx.fillStyle = st.faction === 'solis' ? '#38bdf8' : '#f43f5e';
    miniCtx.beginPath();
    miniCtx.arc(toMini(st.x), toMini(st.z), st.type === 'nexus' ? 4.5 : 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  }

  // Sbires
  for (const m of Minions) {
    if (!m.alive) continue;
    miniCtx.fillStyle = m.faction === 'solis' ? '#7dd3fc' : '#fda4af';
    miniCtx.fillRect(toMini(m.x) - 1.5, toMini(m.z) - 1.5, 3, 3);
  }

  // Bot Ennemi
  if (enemyBot.alive) {
    miniCtx.fillStyle = '#a855f7';
    miniCtx.beginPath();
    miniCtx.arc(toMini(enemyBot.x), toMini(enemyBot.z), 3.8, 0, Math.PI * 2);
    miniCtx.fill();
  }

  // Joueur (Aeryn)
  miniCtx.fillStyle = '#f5c542';
  miniCtx.beginPath();
  miniCtx.arc(toMini(hero.x), toMini(hero.z), 4.2, 0, Math.PI * 2);
  miniCtx.fill();
  miniCtx.strokeStyle = '#fff';
  miniCtx.lineWidth = 1.2;
  miniCtx.stroke();
}

// ============================================================================
// MISE À JOUR COMBAT (SBIRES, BOT, TOURELLES, PROJECTILES)
// ============================================================================
function applyDamageToEntity(target, dmg, attackerFaction) {
  if (!target.alive) return;
  target.hp -= dmg;
  if (attackerFaction === 'solis') {
    spawnFloatingText(target.x, 2.5, target.z, `-${Math.round(dmg)}`, '#fef08a', camera);
  }
  if (target.hp <= 0) {
    target.alive = false;
    if (target.mesh) target.mesh.visible = false;

    if (target === enemyBot) {
      enemyBot.respawnTimer = 10;
      hero.kills++;
      document.getElementById('score-solis').textContent = hero.kills;
      grantReward(200, 110);
      spawnFloatingText(target.x, 3.5, target.z, '+200 🪙 ÉLIMINATION !', '#4ade80', camera);
    } else if (target.type === 'nexus') {
      gameEnded = true;
      document.getElementById('end-title').textContent = target.faction === 'abyss' ? 'VICTOIRE !' : 'DÉFAITE';
      document.getElementById('end-overlay').classList.remove('hidden');
    } else if (target.type === 'turret') {
      if (attackerFaction === 'solis') grantReward(150, 80);
      spawnRingVFX(target.x, target.z, 7, 0xf59e0b, 0.7);
    } else {
      // Sbire
      if (attackerFaction === 'solis') grantReward(25, 22);
      if (target.mesh) scene.remove(target.mesh);
    }
  }
}

function updateCombat(dt) {
  // Spawn vagues d'Échos toutes les 22 secondes
  waveTimer -= dt;
  if (waveTimer <= 0) {
    spawnMinionWave(scene);
    waveTimer = 22;
  }

  // IA Sbires (Échos)
  for (let i = Minions.length - 1; i >= 0; i--) {
    const m = Minions[i];
    if (!m.alive) { Minions.splice(i, 1); continue; }
    m.atkCd = Math.max(0, m.atkCd - dt);

    // Cherche cible ennemie proche (sbire, tourelle ou champion)
    let target = null;
    let minDist = 6.5;
    for (const other of Minions) {
      if (other.alive && other.faction !== m.faction) {
        const d = Math.hypot(other.x - m.x, other.z - m.z);
        if (d < minDist) { minDist = d; target = other; }
      }
    }
    if (!target) {
      for (const st of MapData.structures) {
        if (st.alive && st.faction !== m.faction) {
          const d = Math.hypot(st.x - m.x, st.z - m.z);
          if (d < minDist + st.r) { minDist = d; target = st; }
        }
      }
    }

    if (target) {
      if (m.atkCd <= 0) {
        m.atkCd = 1.1;
        applyDamageToEntity(target, 18, m.faction);
      }
    } else {
      const wp = m.path[m.wpIndex];
      if (wp) {
        const dx = wp.x - m.x, dz = wp.z - m.z;
        const d = Math.hypot(dx, dz);
        if (d < 2.0 && m.wpIndex < m.path.length - 1) m.wpIndex++;
        else if (d > 0.1) {
          m.x += (dx / d) * m.speed * dt;
          m.z += (dz / d) * m.speed * dt;
        }
      }
    }
    m.mesh.position.set(m.x, 0.7, m.z);
  }

  // IA Bot Ennemi (Nyx en Mid)
  if (!enemyBot.alive) {
    enemyBot.respawnTimer -= dt;
    if (enemyBot.respawnTimer <= 0) {
      enemyBot.alive = true;
      enemyBot.hp = enemyBot.maxHp;
      enemyBot.x = 38; enemyBot.z = -38;
      enemyBot.mesh.visible = true;
    }
  } else {
    enemyBot.atkCd = Math.max(0, enemyBot.atkCd - dt);
    const distHero = Math.hypot(hero.x - enemyBot.x, hero.z - enemyBot.z);
    if (enemyBot.hp < 180) {
      // Replie vers la base Abîme
      const dx = 44 - enemyBot.x, dz = -44 - enemyBot.z;
      const d = Math.hypot(dx, dz) || 1;
      enemyBot.x += (dx / d) * enemyBot.speed * dt;
      enemyBot.z += (dz / d) * enemyBot.speed * dt;
      if (d < 6) enemyBot.hp = Math.min(enemyBot.maxHp, enemyBot.hp + 90 * dt);
    } else if (distHero < 16 && !hero.inBrush) {
      if (distHero > 7.5) {
        enemyBot.x += ((hero.x - enemyBot.x) / distHero) * enemyBot.speed * dt;
        enemyBot.z += ((hero.z - enemyBot.z) / distHero) * enemyBot.speed * dt;
      } else if (enemyBot.atkCd <= 0) {
        enemyBot.atkCd = 1.15;
        spawnProjectile(scene, {
          x: enemyBot.x, z: enemyBot.z,
          vx: ((hero.x - enemyBot.x) / distHero) * 24,
          vz: ((hero.z - enemyBot.z) / distHero) * 24,
          faction: 'abyss', dmg: 48, color: 0xa855f7, life: 0.7
        });
      }
    } else {
      // Patrouille vers le centre (Mid)
      const dx = 4 - enemyBot.x, dz = -4 - enemyBot.z;
      const d = Math.hypot(dx, dz);
      if (d > 2) {
        enemyBot.x += (dx / d) * (enemyBot.speed * 0.75) * dt;
        enemyBot.z += (dz / d) * (enemyBot.speed * 0.75) * dt;
      }
    }
    enemyBot.mesh.position.set(enemyBot.x, 0, enemyBot.z);
  }

  // Tourelles (Priorité aux sbires, sinon le champion !)
  for (const st of MapData.structures) {
    if (!st.alive || st.type !== 'turret') continue;
    st.fireCd = Math.max(0, st.fireCd - dt);
    if (st.fireCd > 0) continue;

    let target = null;
    // 1. Sbire ennemi en priorité
    for (const m of Minions) {
      if (m.alive && m.faction !== st.faction && Math.hypot(m.x - st.x, m.z - st.z) <= st.range) {
        target = m; break;
      }
    }
    // 2. Sinon Champion
    if (!target) {
      if (st.faction === 'abyss' && Math.hypot(hero.x - st.x, hero.z - st.z) <= st.range) target = hero;
      else if (st.faction === 'solis' && enemyBot.alive && Math.hypot(enemyBot.x - st.x, enemyBot.z - st.z) <= st.range) target = enemyBot;
    }

    if (target) {
      st.fireCd = 1.1;
      const dx = target.x - st.x, dz = target.z - st.z;
      const d = Math.hypot(dx, dz) || 1;
      spawnProjectile(scene, {
        x: st.x, y: 5.5, z: st.z,
        vx: (dx / d) * 28, vz: (dz / d) * 28,
        faction: st.faction, dmg: 95, color: st.faction === 'solis' ? 0x38bdf8 : 0xf43f5e, life: 0.7
      });
    }
  }

  // Projectiles
  for (let i = Projectiles.length - 1; i >= 0; i--) {
    const p = Projectiles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.mesh.position.set(p.x, p.y, p.z);

    let remove = p.life <= 0;
    if (!remove) {
      if (p.faction === 'solis') {
        if (enemyBot.alive && !p.hitIds.has('bot') && Math.hypot(p.x - enemyBot.x, p.z - enemyBot.z) < p.radius + enemyBot.r) {
          applyDamageToEntity(enemyBot, p.dmg, 'solis');
          p.hitIds.add('bot');
          if (!p.pierce) remove = true;
        }
        if (!remove) {
          for (const m of Minions) {
            if (m.alive && m.faction === 'abyss' && !p.hitIds.has(m) && Math.hypot(p.x - m.x, p.z - m.z) < p.radius + m.r) {
              applyDamageToEntity(m, p.dmg, 'solis');
              p.hitIds.add(m);
              if (!p.pierce) { remove = true; break; }
            }
          }
        }
        if (!remove) {
          for (const st of MapData.structures) {
            if (st.alive && st.faction === 'abyss' && !p.hitIds.has(st) && Math.hypot(p.x - st.x, p.z - st.z) < p.radius + st.r) {
              applyDamageToEntity(st, p.dmg, 'solis');
              p.hitIds.add(st);
              if (!p.pierce) { remove = true; break; }
            }
          }
        }
      } else {
        // Projectile ennemi -> touche le joueur ou sbires alliés
        if (Math.hypot(p.x - hero.x, p.z - hero.z) < p.radius + hero.radius) {
          hero.hp -= p.dmg;
          spawnFloatingText(hero.x, 2.6, hero.z, `-${Math.round(p.dmg)}`, '#f43f5e', camera);
          if (hero.hp <= 0) {
            hero.deaths++;
            document.getElementById('score-abyss').textContent = hero.deaths;
            hero.hp = hero.maxHp;
            hero.x = MapData.solisBase.x + 4;
            hero.z = MapData.solisBase.z - 4;
          }
          remove = true;
        }
      }
    }

    if (remove) {
      scene.remove(p.mesh);
      Projectiles.splice(i, 1);
    }
  }

  // Zones AoE (Pluie de flèches)
  for (let i = AoEZones.length - 1; i >= 0; i--) {
    const z = AoEZones[i];
    z.duration -= dt;
    z.tickTimer -= dt;
    if (z.tickTimer <= 0) {
      z.tickTimer = 0.5;
      if (enemyBot.alive && Math.hypot(enemyBot.x - z.x, enemyBot.z - z.z) <= z.r) {
        applyDamageToEntity(enemyBot, z.dmgPerTick, z.faction);
      }
      for (const m of Minions) {
        if (m.alive && m.faction !== z.faction && Math.hypot(m.x - z.x, m.z - z.z) <= z.r) {
          applyDamageToEntity(m, z.dmgPerTick, z.faction);
        }
      }
    }
    if (z.duration <= 0) {
      scene.remove(z.mesh);
      AoEZones.splice(i, 1);
    }
  }
}

// ============================================================================
// BOUCLE PRINCIPALE
// ============================================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  if (gameEnded) return;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  matchSeconds += dt;
  hero.atkCd = Math.max(0, hero.atkCd - dt);

  const mins = String(Math.floor(matchSeconds / 60)).padStart(2, '0');
  const secs = String(Math.floor(matchSeconds % 60)).padStart(2, '0');
  timerEl.textContent = `${mins}:${secs}`;

  // Mouvement Joueur
  const mv = getMoveVector();
  if (Math.abs(mv.x) > 0.02 || Math.abs(mv.y) > 0.02) {
    camOverride = null;
    hero.recallTimer = 0;
    hero.x += mv.x * hero.speed * dt;
    hero.z += mv.y * hero.speed * dt;
    hero.rotY = Math.atan2(mv.x, mv.y);
  }

  // Rappel
  if (hero.recallTimer > 0) {
    hero.recallTimer -= dt;
    if (hero.recallTimer <= 0) {
      hero.x = MapData.solisBase.x + 4;
      hero.z = MapData.solisBase.z - 4;
      hero.hp = hero.maxHp;
      spawnRingVFX(hero.x, hero.z, 4, 0x38bdf8, 0.5);
    }
  }

  // Régénération naturelle à la base Solis
  if (Math.hypot(hero.x - MapData.solisBase.x, hero.z - MapData.solisBase.z) < 9) {
    hero.hp = Math.min(hero.maxHp, hero.hp + 120 * dt);
  }

  // Collisions carte
  hero.x = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, hero.x));
  hero.z = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, hero.z));
  for (const w of MapData.walls) {
    const dx = hero.x - w.x, dz = hero.z - w.z, d = Math.hypot(dx, dz), minD = w.r + hero.radius;
    if (d < minD && d > 0.001) { hero.x = w.x + (dx / d) * minD; hero.z = w.z + (dz / d) * minD; }
  }
  for (const st of MapData.structures) {
    if (!st.alive) continue;
    const dx = hero.x - st.x, dz = hero.z - st.z, d = Math.hypot(dx, dz), minD = st.r + hero.radius;
    if (d < minD && d > 0.001) { hero.x = st.x + (dx / d) * minD; hero.z = st.z + (dz / d) * minD; }
  }

  // Camouflage Brumes
  hero.inBrush = MapData.brushes.some(b => Math.abs(hero.x - b.x) <= b.w / 2 && Math.abs(hero.z - b.z) <= b.d / 2);
  bodyMesh.material.transparent = hero.inBrush;
  bodyMesh.material.opacity = hero.inBrush ? 0.45 : 1.0;

  // Statut HUD
  if (hero.recallTimer > 0) {
    statusPill.className = 'status-pill stealth';
    statusPill.textContent = `🌀 Rappel (${hero.recallTimer.toFixed(1)}s)`;
  } else if (hero.inBrush) {
    statusPill.className = 'status-pill stealth';
    statusPill.textContent = '🌫️ Camouflé (Brumes)';
  } else {
    statusPill.className = 'status-pill';
    statusPill.textContent = `🏹 Aeryn • Niv. ${hero.lvl}`;
  }

  heroGroup.position.set(hero.x, 0, hero.z);
  heroGroup.rotation.y = hero.rotY;
  hpFill.style.width = `${Math.max(0, (hero.hp / hero.maxHp) * 100)}%`;
  hpText.textContent = `${Math.max(0, Math.round(hero.hp))} / ${hero.maxHp}`;
  xpFill.style.width = `${(hero.xp / hero.xpNext) * 100}%`;

  // Caméra MLBB
  const tx = camOverride ? camOverride.x : hero.x;
  const tz = camOverride ? camOverride.z : hero.z;
  camera.position.x += (tx + CAM_OFFSET.x - camera.position.x) * Math.min(1, dt * 8);
  camera.position.y = CAM_OFFSET.y;
  camera.position.z += (tz + CAM_OFFSET.z - camera.position.z) * Math.min(1, dt * 8);
  camera.lookAt(camera.position.x - CAM_OFFSET.x, 0, camera.position.z - CAM_OFFSET.z);

  for (const c of arena.crystalMeshes) c.rotation.y += dt * 1.4;

  // VFX
  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList[i];
    v.age += dt;
    const p = v.age / v.duration;
    if (p >= 1) { scene.remove(v.mesh); vfxList.splice(i, 1); }
    else { const s = 1 + p * v.maxRadius; v.mesh.scale.set(s, s, 1); v.mesh.material.opacity = 1 - p; }
  }

  updateCombat(dt);
  updateCooldowns(dt);
  drawMinimap();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
