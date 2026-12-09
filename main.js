// ============================================================================
// main.js — Boucle principale 3D, Caméra MLBB, Vaelen et Sorts
// ============================================================================

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a12);
scene.fog = new THREE.Fog(0x070a12, 55, 130);

// Caméra 3D avec l'angle exact de Mobile Legends: Bang Bang (~52° d'inclinaison)
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 220);
const CAM_OFFSET = new THREE.Vector3(0, 26, 20); // Vue plongeante MLBB

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

// Éclairage
scene.add(new THREE.AmbientLight(0xdbeafe, 0.75));
const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.95);
dirLight.position.set(-30, 55, 35);
dirLight.castShadow = true;
scene.add(dirLight);

// Construction de la carte 3D
const arena = build3DArena(scene);

// ============================================================================
// CHAMPION 3D : VAELEN, LE REMPART DE SOLIS
// ============================================================================
const heroGroup = new THREE.Group();

// Corps (Armure Solis)
const bodyMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(0.75, 0.9, 2.2, 8),
  new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.5, roughness: 0.35 })
);
bodyMesh.position.y = 1.1;
bodyMesh.castShadow = true;
heroGroup.add(bodyMesh);

// Casque / Tête
const headMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.55, 12, 12),
  new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.25 })
);
headMesh.position.y = 2.55;
heroGroup.add(headMesh);

// Bouclier d'Ancre (Devant le champion)
const shieldMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.4, 1.7, 0.25),
  new THREE.MeshStandardMaterial({ color: 0xf5c542, emissive: 0xb45309, emissiveIntensity: 0.35, metalness: 0.7 })
);
shieldMesh.position.set(0.45, 1.3, 0.85);
heroGroup.add(shieldMesh);

// Anneau de sélection au sol (comme dans MLBB)
const ringMesh = new THREE.Mesh(
  new THREE.RingGeometry(1.15, 1.38, 32),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
);
ringMesh.rotation.x = -Math.PI / 2;
ringMesh.position.y = 0.06;
heroGroup.add(ringMesh);

scene.add(heroGroup);

const hero = {
  x: -40,
  z: 40,
  rotY: Math.PI * 0.75,
  radius: 1.1,
  speed: 12.5,
  hp: 850,
  maxHp: 850,
  mp: 400,
  maxMp: 400,
  inBrush: false,
  targetedBy: null,
  recallTimer: 0
};
heroGroup.position.set(hero.x, 0, hero.z);

// Laser de tourelle ennemie
const laserMat = new THREE.LineBasicMaterial({ color: 0xf43f5e, linewidth: 3 });
const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const laserLine = new THREE.Line(laserGeo, laserMat);
laserLine.visible = false;
scene.add(laserLine);

// Effets visuels temporaires (Ondes de sorts)
const vfxList = [];
function spawnRingVFX(x, z, maxRadius, color, duration) {
  const geo = new THREE.RingGeometry(0.4, 0.9, 32);
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.15, z);
  scene.add(mesh);
  vfxList.push({ mesh, age: 0, duration, maxRadius });
}

// ============================================================================
// COOLDOWNS & COMPÉTENCES DE VAELEN
// ============================================================================
const cooldowns = { s1: 0, s2: 0, s3: 0, recall: 0, regen: 0, flicker: 0 };

function triggerCooldown(key, duration, btnId) {
  cooldowns[key] = duration;
  const overlay = document.querySelector(`#${btnId} .cd-overlay`);
  if (overlay) {
    overlay.classList.add('active');
    overlay.textContent = Math.ceil(duration);
  }
}

function updateCooldowns(dt) {
  const mapBtn = { s1: 'btn-s1', s2: 'btn-s2', s3: 'btn-s3', recall: 'btn-recall', regen: 'btn-regen', flicker: 'btn-flicker' };
  for (const key in cooldowns) {
    if (cooldowns[key] > 0) {
      cooldowns[key] = Math.max(0, cooldowns[key] - dt);
      const overlay = document.querySelector(`#${mapBtn[key]} .cd-overlay`);
      if (overlay) {
        if (cooldowns[key] <= 0) {
          overlay.classList.remove('active');
        } else {
          overlay.textContent = Math.ceil(cooldowns[key]);
        }
      }
    }
  }
}

initControls({
  onAttack: () => {
    hero.recallTimer = 0;
    spawnRingVFX(hero.x + Math.sin(hero.rotY) * 1.5, hero.z + Math.cos(hero.rotY) * 1.5, 2.2, 0xfef08a, 0.22);
  },
  onSkill1: () => {
    if (cooldowns.s1 > 0) return;
    hero.recallTimer = 0;
    // Charge de bouclier en avant
    hero.x += Math.sin(hero.rotY) * 6.5;
    hero.z += Math.cos(hero.rotY) * 6.5;
    spawnRingVFX(hero.x, hero.z, 3.8, 0x38bdf8, 0.35);
    triggerCooldown('s1', 5, 'btn-s1');
  },
  onSkill2: () => {
    if (cooldowns.s2 > 0) return;
    hero.recallTimer = 0;
    // Onde Solaire autour de Vaelen
    spawnRingVFX(hero.x, hero.z, 6.8, 0xf5c542, 0.45);
    triggerCooldown('s2', 7, 'btn-s2');
  },
  onSkill3: () => {
    if (cooldowns.s3 > 0) return;
    hero.recallTimer = 0;
    // Ultime : Bastion Absolu
    spawnRingVFX(hero.x, hero.z, 10.5, 0xf59e0b, 0.75);
    hero.hp = Math.min(hero.maxHp, hero.hp + 200);
    triggerCooldown('s3', 18, 'btn-s3');
  },
  onRecall: () => {
    if (cooldowns.recall > 0) return;
    hero.recallTimer = 3.0;
    spawnRingVFX(hero.x, hero.z, 3.2, 0x22d3ee, 0.8);
  },
  onRegen: () => {
    if (cooldowns.regen > 0) return;
    hero.hp = Math.min(hero.maxHp, hero.hp + 260);
    spawnRingVFX(hero.x, hero.z, 2.8, 0x4ade80, 0.5);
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
// MINIMAP & HUD UPDATES
// ============================================================================
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');
const hpFill = document.getElementById('hp-fill');
const hpText = document.getElementById('hp-text');
const statusPill = document.getElementById('status-pill');
const timerEl = document.getElementById('match-timer');

let matchSeconds = 0;
let camOverride = null;

miniCanvas.addEventListener('mousedown', e => panFromMinimap(e));
miniCanvas.addEventListener('touchstart', e => { e.preventDefault(); panFromMinimap(e.touches[0]); }, { passive: false });
function panFromMinimap(pt) {
  const rect = miniCanvas.getBoundingClientRect();
  const nx = (pt.clientX - rect.left) / rect.width;
  const ny = (pt.clientY - rect.top) / rect.height;
  camOverride = { x: (nx - 0.5) * MAP_HALF * 2, z: (ny - 0.5) * MAP_HALF * 2 };
}

document.getElementById('btn-cam-reset').addEventListener('click', () => { camOverride = null; });

const rotateHint = document.getElementById('rotate-hint');
rotateHint.classList.add('show');
document.getElementById('dismiss-rotate').addEventListener('click', () => rotateHint.classList.remove('show'));

function drawMinimap() {
  const w = miniCanvas.width;
  const h = miniCanvas.height;
  const toMini = v => ((v + MAP_HALF) / (MAP_HALF * 2)) * w;

  miniCtx.fillStyle = '#090d16';
  miniCtx.fillRect(0, 0, w, h);

  // Lanes
  miniCtx.strokeStyle = '#334155';
  miniCtx.lineWidth = 8;
  miniCtx.beginPath();
  miniCtx.moveTo(toMini(-48), toMini(48)); miniCtx.lineTo(toMini(-48), toMini(-48)); miniCtx.lineTo(toMini(48), toMini(-48));
  miniCtx.moveTo(toMini(-46), toMini(46)); miniCtx.lineTo(toMini(46), toMini(-46));
  miniCtx.moveTo(toMini(-48), toMini(48)); miniCtx.lineTo(toMini(48), toMini(48)); miniCtx.lineTo(toMini(48), toMini(-48));
  miniCtx.stroke();

  // Fleuve
  miniCtx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  miniCtx.lineWidth = 6;
  miniCtx.beginPath();
  miniCtx.moveTo(toMini(-50), toMini(-50)); miniCtx.lineTo(toMini(50), toMini(50));
  miniCtx.stroke();

  // Structures
  for (const st of MapData.structures) {
    miniCtx.fillStyle = st.faction === 'solis' ? '#38bdf8' : '#f43f5e';
    miniCtx.beginPath();
    miniCtx.arc(toMini(st.x), toMini(st.z), st.type === 'nexus' ? 4.5 : 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  }

  // Champion Vaelen
  miniCtx.fillStyle = '#f5c542';
  miniCtx.beginPath();
  miniCtx.arc(toMini(hero.x), toMini(hero.z), 4, 0, Math.PI * 2);
  miniCtx.fill();
  miniCtx.strokeStyle = '#fff';
  miniCtx.lineWidth = 1.2;
  miniCtx.stroke();
}

// ============================================================================
// MAIN LOOP
// ============================================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  matchSeconds += dt;

  // Chrono
  const mins = String(Math.floor(matchSeconds / 60)).padStart(2, '0');
  const secs = String(Math.floor(matchSeconds % 60)).padStart(2, '0');
  timerEl.textContent = `${mins}:${secs}`;

  // Déplacement via Joystick / Clavier
  const mv = getMoveVector();
  if (Math.abs(mv.x) > 0.02 || Math.abs(mv.y) > 0.02) {
    camOverride = null; // Revient sur le héros dès qu'on bouge (comme MLBB)
    hero.recallTimer = 0;
    hero.x += mv.x * hero.speed * dt;
    hero.z += mv.y * hero.speed * dt;
    hero.rotY = Math.atan2(mv.x, mv.y);
  }

  // Rappel en cours
  if (hero.recallTimer > 0) {
    hero.recallTimer -= dt;
    if (hero.recallTimer <= 0) {
      hero.x = MapData.solisBase.x + 4;
      hero.z = MapData.solisBase.z - 4;
      hero.hp = hero.maxHp;
      spawnRingVFX(hero.x, hero.z, 4, 0x38bdf8, 0.5);
    }
  }

  // Limites carte + Collisions murs/structures
  hero.x = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, hero.x));
  hero.z = Math.max(-MAP_HALF + 2, Math.min(MAP_HALF - 2, hero.z));

  for (const w of MapData.walls) {
    const dx = hero.x - w.x, dz = hero.z - w.z;
    const d = Math.hypot(dx, dz), minD = w.r + hero.radius;
    if (d < minD && d > 0.001) {
      hero.x = w.x + (dx / d) * minD;
      hero.z = w.z + (dz / d) * minD;
    }
  }
  for (const st of MapData.structures) {
    const dx = hero.x - st.x, dz = hero.z - st.z;
    const d = Math.hypot(dx, dz), minD = st.r + hero.radius;
    if (d < minD && d > 0.001) {
      hero.x = st.x + (dx / d) * minD;
      hero.z = st.z + (dz / d) * minD;
    }
  }

  // Vérif Brumes (camouflage)
  hero.inBrush = MapData.brushes.some(b =>
    Math.abs(hero.x - b.x) <= b.w / 2 && Math.abs(hero.z - b.z) <= b.d / 2
  );
  bodyMesh.material.transparent = hero.inBrush;
  bodyMesh.material.opacity = hero.inBrush ? 0.45 : 1.0;

  // Vérif Aggro Tourelle Ennemie
  hero.targetedBy = null;
  for (const st of MapData.structures) {
    if (st.type === 'turret' && st.faction === 'abyss') {
      if (Math.hypot(hero.x - st.x, hero.z - st.z) <= st.range) {
        hero.targetedBy = st;
        break;
      }
    }
  }

  if (hero.targetedBy) {
    hero.hp = Math.max(1, hero.hp - 120 * dt);
    laserLine.visible = true;
    laserLine.geometry.setFromPoints([
      new THREE.Vector3(hero.targetedBy.x, 6.2, hero.targetedBy.z),
      new THREE.Vector3(hero.x, 1.5, hero.z)
    ]);
    statusPill.className = 'status-pill danger';
    statusPill.textContent = '⚠️ Ciblé par tourelle !';
  } else {
    laserLine.visible = false;
    if (hero.hp < hero.maxHp) hero.hp = Math.min(hero.maxHp, hero.hp + 25 * dt);
    if (hero.recallTimer > 0) {
      statusPill.className = 'status-pill stealth';
      statusPill.textContent = `🌀 Rappel (${hero.recallTimer.toFixed(1)}s)...`;
    } else if (hero.inBrush) {
      statusPill.className = 'status-pill stealth';
      statusPill.textContent = '🌫️ Camouflé (Brumes)';
    } else {
      statusPill.className = 'status-pill';
      statusPill.textContent = '🛡️ Vaelen • En position';
    }
  }

  // Mise à jour Mesh Héros & HUD
  heroGroup.position.set(hero.x, 0, hero.z);
  heroGroup.rotation.y = hero.rotY;
  hpFill.style.width = `${(hero.hp / hero.maxHp) * 100}%`;
  hpText.textContent = `${Math.round(hero.hp)} / ${hero.maxHp}`;

  // Caméra fluide style MLBB
  const targetX = camOverride ? camOverride.x : hero.x;
  const targetZ = camOverride ? camOverride.z : hero.z;
  camera.position.x += (targetX + CAM_OFFSET.x - camera.position.x) * Math.min(1, dt * 8);
  camera.position.y = CAM_OFFSET.y;
  camera.position.z += (targetZ + CAM_OFFSET.z - camera.position.z) * Math.min(1, dt * 8);
  camera.lookAt(camera.position.x - CAM_OFFSET.x, 0, camera.position.z - CAM_OFFSET.z);

  // Rotation des cristaux & Boss
  for (const c of arena.crystalMeshes) c.rotation.y += dt * 1.4;

  // Mise à jour des VFX
  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList[i];
    v.age += dt;
    const p = v.age / v.duration;
    if (p >= 1) {
      scene.remove(v.mesh);
      vfxList.splice(i, 1);
    } else {
      const s = 1 + p * v.maxRadius;
      v.mesh.scale.set(s, s, 1);
      v.mesh.material.opacity = 1 - p;
    }
  }

  updateCooldowns(dt);
  drawMinimap();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
