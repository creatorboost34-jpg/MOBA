// ============================================================================
// map.js — V7 : Carte 160x160 structurée (Proportions MLBB, Obstacles, Jungle & Props)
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
  // Obstacles stratégiques formant de vrais couloirs de jungle & murailles de base
  walls: [
    // Murailles de base Solis (ferment la base sauf les 3 voies Top, Mid, Bot)
    { x: -55, z: 41, r: 6.0 }, { x: -49, z: 34, r: 5.5 },
    { x: -41, z: 55, r: 6.0 }, { x: -34, z: 49, r: 5.5 },
    // Murailles de base Abîme (symétrie)
    { x: 55, z: -41, r: 6.0 }, { x: 49, z: -34, r: 5.5 },
    { x: 41, z: -55, r: 6.0 }, { x: 34, z: -49, r: 5.5 },

    // Chaîne de falaises Nord-Ouest (sépare Top, Jungle et Mid avec des goulots d'étranglement)
    { x: -51, z: 14, r: 7.0 }, { x: -42, z: 18, r: 6.0 }, { x: -32, z: 14, r: 5.2 },
    { x: -51, z: -16, r: 7.2 }, { x: -44, z: -26, r: 6.5 }, { x: -35, z: -35, r: 6.8 },
    { x: -24, z: -46, r: 6.8 }, { x: -12, z: -51, r: 6.8 }, { x: 12, z: -48, r: 6.8 },
    // Séparation Mid / Fleuve Nord-Ouest
    { x: -10, z: -22, r: 5.2 }, { x: -22, z: -10, r: 5.2 },
    // Enceinte en U du Léviathan
    { x: -30, z: -22, r: 4.6 }, { x: -22, z: -30, r: 4.6 },

    // Chaîne de falaises Sud-Est (symétrie exacte)
    { x: 51, z: -14, r: 7.0 }, { x: 42, z: -18, r: 6.0 }, { x: 32, z: -14, r: 5.2 },
    { x: 51, z: 16, r: 7.2 },  { x: 44, z: 26, r: 6.5 },  { x: 35, z: 35, r: 6.8 },
    { x: 24, z: 46, r: 6.8 },  { x: 12, z: 51, r: 6.8 },  { x: -12, z: 48, r: 6.8 },
    // Séparation Mid / Fleuve Sud-Est
    { x: 10, z: 22, r: 5.2 },  { x: 22, z: 10, r: 5.2 },
    // Enceinte en U du Gardien Solaire
    { x: 30, z: 22, r: 4.6 },  { x: 22, z: 30, r: 4.6 }
  ],
  // Brumes Sauvages (Buissons tactiques façon MLBB)
  brushes: [
    // Bordures Top & Bot
    { x: -57, z: -12, w: 4.5, d: 12 }, { x: -57, z: -38, w: 4.5, d: 10 },
    { x: -12, z: -57, w: 12, d: 4.5 }, { x: 18, z: -57, w: 10, d: 4.5 },
    { x: 57, z: 12, w: 4.5, d: 12 },   { x: 57, z: 38, w: 4.5, d: 10 },
    { x: 12, z: 57, w: 12, d: 4.5 },   { x: -18, z: 57, w: 10, d: 4.5 },
    // Buissons Mid & Fleuve
    { x: -14, z: -4, w: 7, d: 4 },     { x: 14, z: 4, w: 7, d: 4 },
    { x: -4, z: 14, w: 4, d: 7 },      { x: 4, z: -14, w: 4, d: 7 },
    // Buissons Jungle
    { x: -34, z: 2, w: 6, d: 4 },      { x: 34, z: -2, w: 6, d: 4 },
    { x: -2, z: 34, w: 4, d: 6 },      { x: 2, z: -34, w: 4, d: 6 }
  ],
  structures: [],
  jungleSpawns: [
    // Jungle Solis
    { id: 'j_blue_s', name: 'Cœur d\'Éther', x: -32, z: -10, hp: 560, r: 1.7, color: 0x38bdf8, gold: 105, xp: 70, buff: 'blue' },
    { id: 'j_red_s', name: 'Braise d\'Ancre', x: 10, z: 32, hp: 560, r: 1.7, color: 0xf97316, gold: 105, xp: 70, buff: 'red' },
    // Jungle Abîme
    { id: 'j_blue_a', name: 'Cœur d\'Éther', x: 32, z: 10, hp: 560, r: 1.7, color: 0x38bdf8, gold: 105, xp: 70, buff: 'blue' },
    { id: 'j_red_a', name: 'Braise d\'Ancre', x: -10, z: -32, hp: 560, r: 1.7, color: 0xf97316, gold: 105, xp: 70, buff: 'red' },
    // Boss Primordiaux (Fleuve)
    { id: 'j_solaire', name: 'Gardien Solaire', x: 22, z: 22, hp: 1600, r: 2.8, color: 0xf59e0b, gold: 260, xp: 180, buff: 'solar' },
    { id: 'j_leviathan', name: 'Léviathan', x: -22, z: -22, hp: 2000, r: 3.0, color: 0xa855f7, gold: 340, xp: 220, buff: 'rift' }
  ]
};

function initStructuresData() {
  const s = [];
  s.push({ id: 'nexus_solis', name: 'Noyau Solis', type: 'nexus', faction: 'solis', x: -64, z: 64, r: 4.0, range: 0, hp: 5500, maxHp: 5500, physDef: 45, magicDef: 45, alive: true, fireCd: 0, hasShield: false });
  s.push({ id: 'nexus_abyss', name: 'Noyau Abîme', type: 'nexus', faction: 'abyss', x: 64, z: -64, r: 4.0, range: 0, hp: 5500, maxHp: 5500, physDef: 45, magicDef: 45, alive: true, fireCd: 0, hasShield: false });

  const solisTurrets = [
    // Top (Crête d'Acier)
    { x: -66, z: 32, lane: 'top', tier: 3, outer: false },
    { x: -66, z: 0,  lane: 'top', tier: 2, outer: false },
    { x: -66, z: -32, lane: 'top', tier: 1, outer: true },
    // Mid (Artère d'Éther)
    { x: -42, z: 42, lane: 'mid', tier: 3, outer: false },
    { x: -26, z: 26, lane: 'mid', tier: 2, outer: false },
    { x: -12, z: 12, lane: 'mid', tier: 1, outer: true },
    // Bot (Jardins Engloutis)
    { x: -32, z: 66, lane: 'bot', tier: 3, outer: false },
    { x: 0,   z: 66, lane: 'bot', tier: 2, outer: false },
    { x: 32,  z: 66, lane: 'bot', tier: 1, outer: true }
  ];
  solisTurrets.forEach((t, i) => {
    const hp = t.tier === 1 ? 3000 : (t.tier === 2 ? 3400 : 3800);
    s.push({ id: `t_solis_${i}`, name: `Tourelle T${t.tier}`, type: 'turret', lane: t.lane, tier: t.tier, faction: 'solis', x: t.x, z: t.z, r: 2.0, range: 13.5, hp, maxHp: hp, physDef: 40, magicDef: 40, alive: true, fireCd: 0, hasShield: t.outer });
    s.push({ id: `t_abyss_${i}`, name: `Tourelle T${t.tier}`, type: 'turret', lane: t.lane, tier: t.tier, faction: 'abyss', x: -t.x, z: -t.z, r: 2.0, range: 13.5, hp, maxHp: hp, physDef: 40, magicDef: 40, alive: true, fireCd: 0, hasShield: t.outer });
  });
  MapData.structures = s;
}
initStructuresData();

function createDetailedGroundTexture() {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  // Transition Solis (vert-bleu) -> Jungle -> Abîme (violet sombre)
  const grad = ctx.createLinearGradient(0, size, size, 0);
  grad.addColorStop(0, '#1a3d34');
  grad.addColorStop(0.38, '#173624');
  grad.addColorStop(0.62, '#1c2b28');
  grad.addColorStop(1, '#2b163d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Micro-reliefs d'herbe & mousse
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

  // Les 3 Voies pavées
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

  // Médaillons de bases
  function drawBaseMedallion(cx, cy, c1, c2) {
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 340);
    g.addColorStop(0, c1); g.addColorStop(0.65, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 340, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c1; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, 210, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.stroke();
  }
  drawBaseMedallion(205, size - 205, 'rgba(56, 189, 248, 0.45)', 'rgba(245, 197, 66, 0.14)');
  drawBaseMedallion(size - 205, 205, 'rgba(168, 85, 247, 0.48)', 'rgba(244, 63, 94, 0.16)');

  // Cercle central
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

  // 1. Sol HD 160x160
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_HALF * 2, MAP_HALF * 2),
    new THREE.MeshStandardMaterial({ map: createDetailedGroundTexture(), roughness: 0.85, metalness: 0.08 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  group.add(ground);

  // 2. Murs de Jungle sculptés (Falaises + Arbres + Cristaux + Colonnes)
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.9, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b1e, roughness: 0.95 });
  const leafSolisMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8, flatShading: true });
  const leafAbyssMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.8, flatShading: true });

  for (const w of MapData.walls) {
    const isAbyssSide = (w.x - w.z) > 0;
    const cliffGroup = new THREE.Group();

    const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r, 1), rockMat);
    mainRock.position.y = w.r * 0.38; mainRock.scale.set(1.0, 0.62, 1.0);
    mainRock.castShadow = true; mainRock.receiveShadow = true;
    cliffGroup.add(mainRock);

    const subRock = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r * 0.62, 0), rockMat);
    subRock.position.set(w.r * 0.38, w.r * 0.25, -w.r * 0.25); subRock.castShadow = true;
    cliffGroup.add(subRock);

    const cryColor = isAbyssSide ? 0xc084fc : 0x38bdf8;
    const cry = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({ color: cryColor, emissive: cryColor, emissiveIntensity: 0.7, roughness: 0.2 })
    );
    cry.position.set(-w.r * 0.3, w.r * 0.72, w.r * 0.25); cry.scale.set(0.7, 1.6, 0.7);
    cliffGroup.add(cry);

    for (let t = 0; t < 2; t++) {
      const ang = t * 2.8 + w.x;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.8, 6), trunkMat);
      trunk.position.y = 0.9; tree.add(trunk);
      const foliageMat = isAbyssSide ? leafAbyssMat : leafSolisMat;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.4, 7), foliageMat); c1.position.y = 2.4; c1.castShadow = true; tree.add(c1);
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.9, 7), foliageMat); c2.position.y = 3.6; c2.castShadow = true; tree.add(c2);
      tree.position.set(Math.cos(ang) * (w.r * 0.42), w.r * 0.48, Math.sin(ang) * (w.r * 0.42));
      cliffGroup.add(tree);
      swayMeshes.push({ mesh: tree, phase: w.x + t });
    }
    cliffGroup.position.set(w.x, 0, w.z);
    group.add(cliffGroup);
  }

  // 3. Lanternes d'Éther le long de la voie Mid & du Fleuve (remplit le décor)
  const lanternCoords = [
    [-20, 12], [-12, 20], [20, -12], [12, -20],
    [-36, 28], [-28, 36], [36, -28], [28, -36]
  ];
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 });
  for (const [lx, lz] of lanternCoords) {
    const isAbyss = (lx - lz) > 0;
    const lCol = isAbyss ? 0xe879f9 : 0x38bdf8;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 3.6, 6), poleMat);
    pole.position.set(lx, 1.8, lz); pole.castShadow = true; group.add(pole);
    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: lCol }));
    bulb.position.set(lx, 3.8, lz); group.add(bulb);
    crystalMeshes.push(bulb);
  }

  // 4. Brumes Sauvages (Buissons 3D)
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

  // 5. Structures 3D (Tourelles & Noyaux d'Ancre + Lasers de visée de tourelles)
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

      // Laser de verrouillage de tourelle (visible quand la tourelle vise quelqu'un !)
      const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const laserMat = new THREE.LineBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, transparent: true, opacity: 0.85 });
      const laser = new THREE.Line(laserGeo, laserMat);
      laser.visible = false;
      scene.add(laser);
      st.laser = laser;

      // Bouclier d'Éther (dôme doré/cyan sur les tourelles T1 pendant 3 min)
      if (st.hasShield) {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(3.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
          new THREE.MeshBasicMaterial({ color: 0xf5c542, transparent: true, opacity: 0.24, wireframe: true })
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

  // 6. Poussières d'Éther ambiantes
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
