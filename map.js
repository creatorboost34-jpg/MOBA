// ============================================================================
// map.js — V5 : Décors 3D HD, Sol pavé, Arbres, Cristaux, Tourelles & Particules
// ============================================================================
const MAP_HALF = 60;

const MapData = {
  half: MAP_HALF,
  solisBase: { x: -46, z: 46 },
  abyssBase: { x: 46, z: -46 },
  lanePaths: {
    top: [ {x:-46,z:46}, {x:-48,z:-48}, {x:46,z:-46} ],
    mid: [ {x:-46,z:46}, {x:0,z:0}, {x:46,z:-46} ],
    bot: [ {x:-46,z:46}, {x:48,z:48}, {x:46,z:-46} ]
  },
  walls: [
    { x: -24, z: 4, r: 5.5 }, { x: -22, z: -18, r: 5.5 },
    { x: -8, z: -32, r: 5.5 }, { x: 10, z: -30, r: 5.0 },
    { x: 24, z: -4, r: 5.5 }, { x: 22, z: 18, r: 5.5 },
    { x: 8, z: 32, r: 5.5 }, { x: -10, z: 30, r: 5.0 },
    { x: -20, z: -26, r: 3.8 }, { x: 20, z: 26, r: 3.8 }
  ],
  brushes: [
    { x: -42, z: 0, w: 4, d: 10 }, { x: 0, z: -42, w: 10, d: 4 },
    { x: 42, z: 0, w: 4, d: 10 }, { x: 0, z: 42, w: 10, d: 4 },
    { x: -11, z: -3, w: 6, d: 3.5 }, { x: 11, z: 3, w: 6, d: 3.5 }
  ],
  structures: [],
  jungleSpawns: [
    { id: 'j_blue_s', name: 'Cœur d\'Éther', x: -23, z: -4, hp: 520, r: 1.5, color: 0x38bdf8, gold: 95, xp: 65, buff: 'blue' },
    { id: 'j_red_s', name: 'Braise d\'Ancre', x: 3, z: 23, hp: 520, r: 1.5, color: 0xf97316, gold: 95, xp: 65, buff: 'red' },
    { id: 'j_solaire', name: 'Gardien Solaire', x: 17, z: 17, hp: 1400, r: 2.6, color: 0xf59e0b, gold: 240, xp: 160, buff: 'solar' },
    { id: 'j_leviathan', name: 'Léviathan', x: -17, z: -17, hp: 1800, r: 2.8, color: 0xa855f7, gold: 320, xp: 200, buff: 'rift' }
  ]
};

function initStructuresData() {
  const s = [];
  s.push({ id: 'nexus_solis', name: 'Noyau Solis', type: 'nexus', faction: 'solis', x: -46, z: 46, r: 3.5, range: 0, hp: 3200, maxHp: 3200, alive: true, fireCd: 0 });
  s.push({ id: 'nexus_abyss', name: 'Noyau Abîme', type: 'nexus', faction: 'abyss', x: 46, z: -46, r: 3.5, range: 0, hp: 3200, maxHp: 3200, alive: true, fireCd: 0 });

  const solisTurrets = [
    { x: -48, z: 22 }, { x: -48, z: 0 }, { x: -48, z: -22 },
    { x: -30, z: 30 }, { x: -18, z: 18 }, { x: -8, z: 8 },
    { x: -22, z: 48 }, { x: 0, z: 48 }, { x: 22, z: 48 }
  ];
  solisTurrets.forEach((t, i) => {
    s.push({ id: `t_solis_${i}`, name: 'Tourelle', type: 'turret', faction: 'solis', x: t.x, z: t.z, r: 1.8, range: 11.5, hp: 1400, maxHp: 1400, alive: true, fireCd: 0 });
    s.push({ id: `t_abyss_${i}`, name: 'Tourelle', type: 'turret', faction: 'abyss', x: -t.x, z: -t.z, r: 1.8, range: 11.5, hp: 1400, maxHp: 1400, alive: true, fireCd: 0 });
  });
  MapData.structures = s;
}
initStructuresData();

function createDetailedGroundTexture() {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  // 1. Fond prairie / jungle avec transition Solis -> Forêt -> Abîme
  const grad = ctx.createLinearGradient(0, size, size, 0);
  grad.addColorStop(0, '#1c3b36');
  grad.addColorStop(0.35, '#193524');
  grad.addColorStop(0.65, '#1b2c26');
  grad.addColorStop(1, '#2a183b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Texture organique (touffes d'herbe / relief au sol)
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 3 + Math.random() * 14;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.055)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Fleuve d'Éther (Lit profond + rives lumineuses)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0c2738';
  ctx.lineWidth = 175;
  ctx.beginPath(); ctx.moveTo(120, 120); ctx.lineTo(size - 120, size - 120); ctx.stroke();

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = 138;
  ctx.beginPath(); ctx.moveTo(120, 120); ctx.lineTo(size - 120, size - 120); ctx.stroke();

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.lineWidth = 60;
  ctx.beginPath(); ctx.moveTo(120, 120); ctx.lineTo(size - 120, size - 120); ctx.stroke();
  ctx.restore();

  // 3. Les 3 Voies pavées avec bordures en pierre
  function drawRoad(points) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Bordure sombre
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 176;
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    // Bordure pierre claire
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 156;
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    // Pavés centraux
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 136;
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    // Ligne runique subtile au milieu
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.16)'; ctx.lineWidth = 6; ctx.setLineDash([28, 22]);
    ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])); ctx.stroke();
    ctx.restore();
  }

  drawRoad([[200, size - 200], [200, 200], [size - 200, 200]]);
  drawRoad([[240, size - 240], [size - 240, 240]]);
  drawRoad([[200, size - 200], [size - 200, size - 200], [size - 200, 200]]);

  // 4. Médaillons de bases (Solis Or/Bleu & Abîme Violet/Pourpre)
  function drawBaseMedallion(cx, cy, c1, c2) {
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 340);
    g.addColorStop(0, c1);
    g.addColorStop(0.65, c2);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 340, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = c1; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, 210, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 250, 0, Math.PI * 2); ctx.stroke();
  }

  drawBaseMedallion(240, size - 240, 'rgba(56, 189, 248, 0.42)', 'rgba(245, 197, 66, 0.14)');
  drawBaseMedallion(size - 240, 240, 'rgba(168, 85, 247, 0.45)', 'rgba(244, 63, 94, 0.16)');

  // 5. Arène centrale (Artère d'Éther)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(size / 2, size / 2, 130, 0, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function build3DArena(scene) {
  const group = new THREE.Group();
  const crystalMeshes = [];
  const swayMeshes = [];

  // 1. Sol HD
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_HALF * 2, MAP_HALF * 2),
    new THREE.MeshStandardMaterial({ map: createDetailedGroundTexture(), roughness: 0.85, metalness: 0.08 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // 2. Murs de Jungle sculptés (Falaises + Arbres stylisés + Cristaux d'Éther)
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.9, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b1e, roughness: 0.95 });
  const leafSolisMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8, flatShading: true });
  const leafAbyssMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.8, flatShading: true });

  for (const w of MapData.walls) {
    const isAbyssSide = (w.x - w.z) > 0;
    const cliffGroup = new THREE.Group();

    // Rocher principal
    const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r, 1), rockMat);
    mainRock.position.y = w.r * 0.38;
    mainRock.scale.set(1.0, 0.62, 1.0);
    mainRock.castShadow = true; mainRock.receiveShadow = true;
    cliffGroup.add(mainRock);

    // Rocher secondaire décalé
    const subRock = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r * 0.65, 0), rockMat);
    subRock.position.set(w.r * 0.35, w.r * 0.25, -w.r * 0.25);
    subRock.castShadow = true;
    cliffGroup.add(subRock);

    // Cristal d'Éther encastré qui brille
    const cryColor = isAbyssSide ? 0xc084fc : 0x38bdf8;
    const cry = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({ color: cryColor, emissive: cryColor, emissiveIntensity: 0.65, roughness: 0.2 })
    );
    cry.position.set(-w.r * 0.3, w.r * 0.72, w.r * 0.25);
    cry.scale.set(0.7, 1.6, 0.7);
    cliffGroup.add(cry);

    // 2 arbres stylisés posés sur la falaise
    for (let t = 0; t < 2; t++) {
      const ang = t * 2.8 + w.x;
      const tx = Math.cos(ang) * (w.r * 0.42);
      const tz = Math.sin(ang) * (w.r * 0.42);
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.8, 6), trunkMat);
      trunk.position.y = 0.9;
      tree.add(trunk);

      const foliageMat = isAbyssSide ? leafAbyssMat : leafSolisMat;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.4, 7), foliageMat);
      c1.position.y = 2.4; c1.castShadow = true; tree.add(c1);
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.9, 7), foliageMat);
      c2.position.y = 3.6; c2.castShadow = true; tree.add(c2);

      tree.position.set(tx, w.r * 0.48, tz);
      cliffGroup.add(tree);
      swayMeshes.push({ mesh: tree, phase: w.x + t });
    }

    cliffGroup.position.set(w.x, 0, w.z);
    group.add(cliffGroup);
  }

  // 3. Brumes Sauvages (Buissons 3D en touffes organiques animées)
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, emissiveIntensity: 0.25, transparent: true, opacity: 0.82, flatShading: true });
  for (const b of MapData.brushes) {
    const bGroup = new THREE.Group();
    const count = Math.max(5, Math.floor((b.w * b.d) / 4));
    for (let i = 0; i < count; i++) {
      const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + Math.random() * 0.45, 0), bushMat);
      tuft.position.set((Math.random() - 0.5) * (b.w - 1), 0.75 + Math.random() * 0.35, (Math.random() - 0.5) * (b.d - 1));
      tuft.scale.set(1, 1.15, 1);
      bGroup.add(tuft);
      swayMeshes.push({ mesh: tuft, phase: i + b.x });
    }
    bGroup.position.set(b.x, 0, b.z);
    group.add(bGroup);
  }

  // 4. Structures 3D détaillées (Tourelles & Noyaux d'Ancre avec anneaux rotatifs)
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.35 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.75 });

  for (const st of MapData.structures) {
    const stGroup = new THREE.Group();
    const isSolis = st.faction === 'solis';
    const baseColor = isSolis ? 0x38bdf8 : 0xa855f7;
    const accentColor = isSolis ? 0xf5c542 : 0xf43f5e;
    const trimMat = new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.8, roughness: 0.25 });

    if (st.type === 'nexus') {
      // Socle à étages
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 0.8, 8), darkMetalMat);
      p1.position.y = 0.4; stGroup.add(p1);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.6, 0.8, 8), trimMat);
      p2.position.y = 1.1; stGroup.add(p2);

      // Cristal principal
      const cry = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.3, 0),
        new THREE.MeshStandardMaterial({ color: baseColor, emissive: baseColor, emissiveIntensity: 0.8, roughness: 0.15 })
      );
      cry.position.y = 4.6; cry.scale.set(0.85, 1.35, 0.85);
      stGroup.add(cry);
      crystalMeshes.push(cry);

      // Anneau orbital doré/pourpre
      const halo = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.16, 8, 28), trimMat);
      halo.position.y = 4.6; halo.rotation.x = Math.PI / 3;
      stGroup.add(halo);
      crystalMeshes.push(halo);
    } else {
      // Base de tourelle octogonale
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 1.1, 8), darkMetalMat);
      base.position.y = 0.55; base.castShadow = true; stGroup.add(base);

      // Pilier central
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.55, 4.4, 6), stoneMat);
      shaft.position.y = 3.1; shaft.castShadow = true; stGroup.add(shaft);

      // Couronne supérieure
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.1, 0.8, 6), trimMat);
      crown.position.y = 5.4; stGroup.add(crown);

      // Cristal énergétique flottant
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.05, 0),
        new THREE.MeshStandardMaterial({ color: baseColor, emissive: baseColor, emissiveIntensity: 0.9, roughness: 0.1 })
      );
      orb.position.y = 6.9; stGroup.add(orb);
      crystalMeshes.push(orb);

      // Cercle de portée tactique
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(st.range - 0.18, st.range, 56),
        new THREE.MeshBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: isSolis ? 0.12 : 0.24 })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08;
      stGroup.add(ring);
    }

    stGroup.position.set(st.x, 0, st.z);
    group.add(stGroup);
    st.mesh = stGroup;
  }

  // 5. Poussières d'Éther ambiantes flottantes
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 180;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * MAP_HALF * 2;
    positions[i * 3 + 1] = 1.0 + Math.random() * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * MAP_HALF * 2;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.45, transparent: true, opacity: 0.55 })
  );
  group.add(dustPoints);

  scene.add(group);
  return { group, crystalMeshes, swayMeshes, dustPoints };
}
