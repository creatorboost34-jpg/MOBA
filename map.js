// ============================================================================
// map.js — V13 : Carte inspirée de Land of Dawn (MLBB) + Boucliers à Plaques d'Or
// ============================================================================
const MAP_HALF = 80;

const MapData = {
  half: MAP_HALF,
  solisBase: { x: -64, z: 64 },
  abyssBase: { x: 64, z: -64 },
  lanePaths: {
    top: [ {x:-64,z:64}, {x:-66,z:-66}, {x:64,z:-64} ],
    mid: [ {x:-64,z:64}, {x:0,z:0}, {x:64,z:-64} ],
    bot: [ {x:-64,z:64}, {x:66,z:66}, {x:64,z:-64} ]
  },
  // Murs continus inspirés du layout exact de Mobile Legends (Land of Dawn)
  // Chaque bloc est un segment de falaise qui ferme vraiment les couloirs de jungle
  walls: [
    // --- MURAILLES DE BASE SOLIS (Sud-Ouest) ---
    { x: -58, z: 44, r: 5.5 }, { x: -52, z: 39, r: 5.2 }, { x: -46, z: 34, r: 4.8 },
    { x: -44, z: 58, r: 5.5 }, { x: -39, z: 52, r: 5.2 }, { x: -34, z: 46, r: 4.8 },

    // --- MURAILLES DE BASE ABÎME (Nord-Est, symétrie exacte) ---
    { x: 58, z: -44, r: 5.5 }, { x: 52, z: -39, r: 5.2 }, { x: 46, z: -34, r: 4.8 },
    { x: 44, z: -58, r: 5.5 }, { x: 39, z: -52, r: 5.2 }, { x: 34, z: -46, r: 4.8 },

    // --- QUADRANT JUNGLE SOLIS NORD-OUEST (Autour du Buff Bleu à -34, 8) ---
    // Mur longeant la voie Top (sépare Top Lane et Jungle Bleue)
    { x: -53, z: 22, r: 5.5 }, { x: -53, z: 13, r: 5.5 }, { x: -53, z: 4, r: 5.2 },
    // Alcôve en C du Buff Bleu (-34, 8)
    { x: -38, z: 18, r: 5.0 }, { x: -30, z: 19, r: 4.8 },
    { x: -24, z: 12, r: 4.8 },
    // Mur longeant le Fleuve / Mid Nord-Ouest
    { x: -22, z: -4, r: 5.2 }, { x: -16, z: -10, r: 5.0 },

    // --- QUADRANT JUNGLE SOLIS SUD-EST (Autour du Buff Rouge à 8, 34) ---
    // Mur longeant la voie Bot (sépare Bot Lane et Jungle Rouge)
    { x: -22, z: 53, r: 5.5 }, { x: -13, z: 53, r: 5.5 }, { x: -4, z: 53, r: 5.2 },
    // Alcôve en C du Buff Rouge (8, 34)
    { x: 18, z: 38, r: 5.0 }, { x: 19, z: 30, r: 4.8 },
    { x: 12, z: 24, r: 4.8 },
    // Mur longeant le Fleuve / Mid Sud-Est
    { x: -4, z: 22, r: 5.2 }, { x: 10, z: 16, r: 5.0 },

    // --- QUADRANT JUNGLE ABÎME SUD-EST (Buff Bleu ennemi à 34, -8) ---
    { x: 53, z: -22, r: 5.5 }, { x: 53, z: -13, r: 5.5 }, { x: 53, z: -4, r: 5.2 },
    { x: 38, z: -18, r: 5.0 }, { x: 30, z: -19, r: 4.8 },
    { x: 24, z: -12, r: 4.8 },
    { x: 22, z: 4, r: 5.2 },   { x: 16, z: 10, r: 5.0 },

    // --- QUADRANT JUNGLE ABÎME NORD-OUEST (Buff Rouge ennemi à -8, -34) ---
    { x: 22, z: -53, r: 5.5 }, { x: 13, z: -53, r: 5.5 }, { x: 4, z: -53, r: 5.2 },
    { x: -18, z: -38, r: 5.0 }, { x: -19, z: -30, r: 4.8 },
    { x: -12, z: -24, r: 4.8 },
    { x: 4, z: -22, r: 5.2 },  { x: -10, z: -16, r: 5.0 },

    // --- FOSSES DES BOSS (LÉVIATHAN NW & GARDIEN SOLAIRE SE) ---
    // Enceinte arrière du Léviathan (-24, -24) ouverte vers le fleuve
    { x: -33, z: -22, r: 5.2 }, { x: -31, z: -31, r: 5.4 }, { x: -22, z: -33, r: 5.2 },
    // Enceinte arrière du Gardien Solaire (24, 24) ouverte vers le fleuve
    { x: 33, z: 22, r: 5.2 },   { x: 31, z: 31, r: 5.4 },   { x: 22, z: 33, r: 5.2 },

    // --- MURS DE COINS TOP/BOT (Embuscades de voies extérieures) ---
    { x: -50, z: -38, r: 5.8 }, { x: -38, z: -50, r: 5.8 },
    { x: 50, z: 38, r: 5.8 },   { x: 38, z: 50, r: 5.8 }
  ],
  // Brumes Sauvages (Buissons exacts MLBB : Mid, Fleuve, Voies latérales, Jungle)
  brushes: [
    // Voie Mid (2 buissons latéraux classiques)
    { x: -12, z: -2, w: 6.5, d: 3.8 }, { x: 12, z: 2, w: 6.5, d: 3.8 },
    { x: -2, z: 12, w: 3.8, d: 6.5 },  { x: 2, z: -12, w: 3.8, d: 6.5 },
    // Voie Top & Bot (buissons de bordure de lane)
    { x: -59, z: -8, w: 4.2, d: 11 },  { x: -59, z: -36, w: 4.2, d: 10 },
    { x: -8, z: -59, w: 11, d: 4.2 },  { x: 20, z: -59, w: 10, d: 4.2 },
    { x: 59, z: 8, w: 4.2, d: 11 },    { x: 59, z: 36, w: 4.2, d: 10 },
    { x: 8, z: 59, w: 11, d: 4.2 },    { x: -20, z: 59, w: 10, d: 4.2 },
    // Buissons de Jungle (près des Buffs)
    { x: -42, z: 6, w: 4.5, d: 6 },    { x: 42, z: -6, w: 4.5, d: 6 },
    { x: 6, z: 42, w: 6, d: 4.5 },     { x: -6, z: -42, w: 6, d: 4.5 }
  ],
  structures: [],
  // Monstres de Jungle placés exactement comme sur Land of Dawn (MLBB)
  jungleSpawns: [
    // Jungle Solis (Buff Bleu, Buff Rouge + 2 petits camps)
    { id: 'j_blue_s', name: 'Buff Bleu (Éther)', x: -34, z: 8, hp: 640, r: 1.7, color: 0x38bdf8, gold: 115, xp: 80, buff: 'blue' },
    { id: 'j_red_s',  name: 'Buff Rouge (Ancre)', x: 8, z: 34, hp: 640, r: 1.7, color: 0xf97316, gold: 115, xp: 80, buff: 'red' },
    { id: 'j_small_s1', name: 'Golem de Pierre', x: -43, z: -6, hp: 420, r: 1.3, color: 0x94a3b8, gold: 70, xp: 50, buff: 'small' },
    { id: 'j_small_s2', name: 'Meute des Brumes', x: 26, z: 43, hp: 420, r: 1.3, color: 0x34d399, gold: 70, xp: 50, buff: 'small' },

    // Jungle Abîme (Symétrie exacte)
    { id: 'j_blue_a', name: 'Buff Bleu (Éther)', x: 34, z: -8, hp: 640, r: 1.7, color: 0x38bdf8, gold: 115, xp: 80, buff: 'blue' },
    { id: 'j_red_a',  name: 'Buff Rouge (Ancre)', x: -8, z: -34, hp: 640, r: 1.7, color: 0xf97316, gold: 115, xp: 80, buff: 'red' },
    { id: 'j_small_a1', name: 'Golem de Pierre', x: 43, z: 6, hp: 420, r: 1.3, color: 0x94a3b8, gold: 70, xp: 50, buff: 'small' },
    { id: 'j_small_a2', name: 'Meute des Brumes', x: -26, z: -43, hp: 420, r: 1.3, color: 0x34d399, gold: 70, xp: 50, buff: 'small' },

    // Boss Primordiaux (Fosses du Fleuve)
    { id: 'j_solaire',   name: 'Gardien Solaire', x: 23, z: 23, hp: 1800, r: 2.7, color: 0xf59e0b, gold: 280, xp: 190, buff: 'solar' },
    { id: 'j_leviathan', name: 'Léviathan',       x: -23, z: -23, hp: 2200, r: 2.9, color: 0xa855f7, gold: 360, xp: 240, buff: 'rift' }
  ]
};

function initStructuresData() {
  const s = [];
  s.push({
    id: 'nexus_solis', name: 'Noyau Solis', type: 'nexus', faction: 'solis',
    x: -64, z: 64, r: 4.0, range: 0, hp: 6000, maxHp: 6000,
    physDef: 50, magicDef: 50, alive: true, fireCd: 0,
    shieldHp: 0, maxShieldHp: 0, platesBroken: 0, consecutiveHits: 0, lastTarget: null
  });
  s.push({
    id: 'nexus_abyss', name: 'Noyau Abîme', type: 'nexus', faction: 'abyss',
    x: 64, z: -64, r: 4.0, range: 0, hp: 6000, maxHp: 6000,
    physDef: 50, magicDef: 50, alive: true, fireCd: 0,
    shieldHp: 0, maxShieldHp: 0, platesBroken: 0, consecutiveHits: 0, lastTarget: null
  });

  const solisTurrets = [
    // Top
    { x: -66, z: 34, lane: 'top', tier: 3, outer: false },
    { x: -66, z: 2,  lane: 'top', tier: 2, outer: false },
    { x: -66, z: -30, lane: 'top', tier: 1, outer: true },
    // Mid
    { x: -44, z: 44, lane: 'mid', tier: 3, outer: false },
    { x: -28, z: 28, lane: 'mid', tier: 2, outer: false },
    { x: -13, z: 13, lane: 'mid', tier: 1, outer: true },
    // Bot
    { x: -34, z: 66, lane: 'bot', tier: 3, outer: false },
    { x: -2,  z: 66, lane: 'bot', tier: 2, outer: false },
    { x: 30,  z: 66, lane: 'bot', tier: 1, outer: true }
  ];

  solisTurrets.forEach((t, i) => {
    const hp = t.tier === 1 ? 3200 : (t.tier === 2 ? 3600 : 4200);
    // Bouclier d'Énergie MLBB sur T1 : 1200 PV de bouclier divisés en 4 plaques d'or (300 PV par plaque)
    const sh = t.outer ? 1200 : 0;
    s.push({
      id: `t_solis_${i}`, name: `Tourelle T${t.tier}`, type: 'turret', lane: t.lane, tier: t.tier,
      faction: 'solis', x: t.x, z: t.z, r: 2.0, range: 14.0,
      hp, maxHp: hp, physDef: 45, magicDef: 45, alive: true, fireCd: 0,
      shieldHp: sh, maxShieldHp: sh, platesBroken: 0, consecutiveHits: 0, lastTarget: null
    });
    s.push({
      id: `t_abyss_${i}`, name: `Tourelle T${t.tier}`, type: 'turret', lane: t.lane, tier: t.tier,
      faction: 'abyss', x: -t.x, z: -t.z, r: 2.0, range: 14.0,
      hp, maxHp: hp, physDef: 45, magicDef: 45, alive: true, fireCd: 0,
      shieldHp: sh, maxShieldHp: sh, platesBroken: 0, consecutiveHits: 0, lastTarget: null
    });
  });
  MapData.structures = s;
}
initStructuresData();

function createDetailedGroundTexture() {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, size, size, 0);
  grad.addColorStop(0, '#1a3d34');
  grad.addColorStop(0.38, '#173624');
  grad.addColorStop(0.62, '#1c2b28');
  grad.addColorStop(1, '#2b163d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * size, y = Math.random() * size, r = 3 + Math.random() * 14;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Fleuve d'Éther
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0a2233'; ctx.lineWidth = 185;
  ctx.beginPath(); ctx.moveTo(110, 110); ctx.lineTo(size - 110, size - 110); ctx.stroke();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.38)'; ctx.lineWidth = 140;
  ctx.beginPath(); ctx.moveTo(110, 110); ctx.lineTo(size - 110, size - 110); ctx.stroke();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)'; ctx.lineWidth = 54;
  ctx.beginPath(); ctx.moveTo(110, 110); ctx.lineTo(size - 110, size - 110); ctx.stroke();
  ctx.restore();

  function drawRoad(points) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 178;
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 156;
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 136;
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.18)'; ctx.lineWidth = 6; ctx.setLineDash([28, 22]);
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    ctx.restore();
  }

  const m = 180;
  drawRoad([[m, size - m], [m, m], [size - m, m]]);
  drawRoad([[m + 30, size - m - 30], [size - m - 30, m + 30]]);
  drawRoad([[m, size - m], [size - m, size - m], [size - m, m]]);

  function drawBaseMedallion(cx, cy, c1, c2) {
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 340);
    g.addColorStop(0, c1); g.addColorStop(0.65, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 340, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c1; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, 210, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.stroke();
  }
  drawBaseMedallion(205, size - 205, 'rgba(56, 189, 248, 0.45)', 'rgba(245, 197, 66, 0.14)');
  drawBaseMedallion(size - 205, 205, 'rgba(168, 85, 247, 0.48)', 'rgba(244, 63, 94, 0.16)');

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(size / 2, size / 2, 130, 0, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function build3DArena(scene) {
  const group = new THREE.Group();
  const crystalMeshes = [];
  const swayMeshes = [];

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_HALF * 2, MAP_HALF * 2),
    new THREE.MeshStandardMaterial({ map: createDetailedGroundTexture(), roughness: 0.85, metalness: 0.08 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  group.add(ground);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.9, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b1e, roughness: 0.95 });
  const leafSolisMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8, flatShading: true });
  const leafAbyssMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.8, flatShading: true });

  for (const w of MapData.walls) {
    const isAbyssSide = (w.x - w.z) > 0;
    const cliffGroup = new THREE.Group();

    const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r, 1), rockMat);
    mainRock.position.y = w.r * 0.38; mainRock.scale.set(1.0, 0.65, 1.0);
    mainRock.castShadow = true; mainRock.receiveShadow = true;
    cliffGroup.add(mainRock);

    const cryColor = isAbyssSide ? 0xc084fc : 0x38bdf8;
    const cry = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({ color: cryColor, emissive: cryColor, emissiveIntensity: 0.65, roughness: 0.2 })
    );
    cry.position.set(-w.r * 0.25, w.r * 0.72, w.r * 0.2); cry.scale.set(0.7, 1.5, 0.7);
    cliffGroup.add(cry);

    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.7, 6), trunkMat);
    trunk.position.y = 0.85; tree.add(trunk);
    const foliageMat = isAbyssSide ? leafAbyssMat : leafSolisMat;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.3, 7), foliageMat); c1.position.y = 2.3; c1.castShadow = true; tree.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 7), foliageMat); c2.position.y = 3.5; c2.castShadow = true; tree.add(c2);
    tree.position.set(w.r * 0.25, w.r * 0.45, -w.r * 0.2);
    cliffGroup.add(tree);
    swayMeshes.push({ mesh: tree, phase: w.x });

    cliffGroup.position.set(w.x, 0, w.z);
    group.add(cliffGroup);
  }

  // Brumes Sauvages (Buissons 3D)
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, emissiveIntensity: 0.28, transparent: true, opacity: 0.84, flatShading: true });
  for (const b of MapData.brushes) {
    const bGroup = new THREE.Group();
    const count = Math.max(5, Math.floor((b.w * b.d) / 4.5));
    for (let i = 0; i < count; i++) {
      const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 + Math.random() * 0.45, 0), bushMat);
      tuft.position.set((Math.random() - 0.5) * (b.w - 1), 0.75 + Math.random() * 0.35, (Math.random() - 0.5) * (b.d - 1));
      tuft.scale.set(1, 1.15, 1); bGroup.add(tuft);
      swayMeshes.push({ mesh: tuft, phase: i + b.x });
    }
    bGroup.position.set(b.x, 0, b.z);
    group.add(bGroup);
  }

  // Structures 3D + Dôme de Bouclier Doré MLBB sur T1
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.35 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.75 });

  for (const st of MapData.structures) {
    const stGroup = new THREE.Group();
    const isSolis = st.faction === 'solis';
    const baseColor = isSolis ? 0x38bdf8 : 0xa855f7;
    const accentColor = isSolis ? 0xf5c542 : 0xf43f5e;
    const trimMat = new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.8, roughness: 0.25 });

    if (st.type === 'nexus') {
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.0, 0.8, 8), darkMetalMat); p1.position.y = 0.4; stGroup.add(p1);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 0.8, 8), trimMat); p2.position.y = 1.1; stGroup.add(p2);
      const cry = new THREE.Mesh(new THREE.OctahedronGeometry(2.5, 0), new THREE.MeshStandardMaterial({ color: baseColor, emissive: baseColor, emissiveIntensity: 0.85, roughness: 0.15 }));
      cry.position.y = 4.8; cry.scale.set(0.85, 1.35, 0.85); stGroup.add(cry); crystalMeshes.push(cry);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.18, 8, 28), trimMat); halo.position.y = 4.8; halo.rotation.x = Math.PI / 3; stGroup.add(halo); crystalMeshes.push(halo);
    } else {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 1.1, 8), darkMetalMat); base.position.y = 0.55; base.castShadow = true; stGroup.add(base);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 4.6, 6), stoneMat); shaft.position.y = 3.2; shaft.castShadow = true; stGroup.add(shaft);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.15, 0.8, 6), trimMat); crown.position.y = 5.6; stGroup.add(crown);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshStandardMaterial({ color: baseColor, emissive: baseColor, emissiveIntensity: 0.9, roughness: 0.1 }));
      orb.position.y = 7.1; stGroup.add(orb); crystalMeshes.push(orb);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(st.range - 0.2, st.range, 56),
        new THREE.MeshBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: isSolis ? 0.14 : 0.25 })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; stGroup.add(ring);
      st.rangeRing = ring;

      const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const laserMat = new THREE.LineBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, transparent: true, opacity: 0.85 });
      const laser = new THREE.Line(laserGeo, laserMat);
      laser.visible = false; scene.add(laser);
      st.laser = laser;

      // Bouclier d'Énergie MLBB (dôme doré sur les T1 pendant 5 min)
      if (st.shieldHp > 0) {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(3.6, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
          new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.28, wireframe: true })
        );
        dome.position.y = 0.2;
        stGroup.add(dome);
        st.shieldMesh = dome;
      }
    }

    stGroup.position.set(st.x, 0, st.z);
    group.add(stGroup);
    st.mesh = stGroup;
  }

  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 240;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * MAP_HALF * 2;
    positions[i * 3 + 1] = 1.0 + Math.random() * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * MAP_HALF * 2;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.45, transparent: true, opacity: 0.55 }));
  group.add(dustPoints);

  scene.add(group);
  return { group, crystalMeshes, swayMeshes, dustPoints };
}
