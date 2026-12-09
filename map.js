// ============================================================================
// map.js — Construction 3D de l'Arène de Convergence (FRACTURE)
// Coordonnées monde : X de -60 à +60, Z de -60 à +60 (120 x 120 unités)
// Solis (Allié) = Sud-Ouest (-45, +45) | Abîme (Ennemi) = Nord-Est (+45, -45)
// ============================================================================

const MAP_HALF = 60;

const MapData = {
  half: MAP_HALF,
  solisBase: { x: -46, z: 46 },
  abyssBase: { x: 46, z: -46 },
  walls: [
    // Jungle Nord-Ouest
    { x: -24, z: 4, r: 5.5 },
    { x: -22, z: -18, r: 5.5 },
    { x: -8,  z: -32, r: 5.5 },
    { x: 10,  z: -30, r: 5.0 },
    // Jungle Sud-Est
    { x: 24,  z: -4, r: 5.5 },
    { x: 22,  z: 18, r: 5.5 },
    { x: 8,   z: 32, r: 5.5 },
    { x: -10, z: 30, r: 5.0 },
    // Murs arrière des fosses de Boss
    { x: -20, z: -26, r: 3.8 },
    { x: 20,  z: 26, r: 3.8 }
  ],
  brushes: [
    { x: -42, z: 0, w: 4, d: 10 },
    { x: 0, z: -42, w: 10, d: 4 },
    { x: 42, z: 0, w: 4, d: 10 },
    { x: 0, z: 42, w: 10, d: 4 },
    { x: -11, z: -3, w: 6, d: 3.5 },
    { x: 11, z: 3, w: 6, d: 3.5 }
  ],
  structures: [],
  bosses: [
    { id: 'leviathan', name: 'Léviathan de Faille', x: -17, z: -17, r: 3.2, color: 0xa855f7 },
    { id: 'solaire', name: 'Gardien Solaire', x: 17, z: 17, r: 3.0, color: 0xf59e0b }
  ]
};

function initStructuresData() {
  const s = [];
  // Noyaux d'Ancre (Nexus)
  s.push({ id: 'nexus_solis', type: 'nexus', faction: 'solis', x: -46, z: 46, r: 3.5, range: 0 });
  s.push({ id: 'nexus_abyss', type: 'nexus', faction: 'abyss', x: 46, z: -46, r: 3.5, range: 0 });

  // Tourelles Solis (Top, Mid, Bot)
  const solisTurrets = [
    { x: -48, z: 22 }, { x: -48, z: 0 }, { x: -48, z: -22 }, // Top (Crête d'Acier)
    { x: -30, z: 30 }, { x: -18, z: 18 }, { x: -8, z: 8 },   // Mid (Artère d'Éther)
    { x: -22, z: 48 }, { x: 0, z: 48 }, { x: 22, z: 48 }     // Bot (Jardins Engloutis)
  ];

  solisTurrets.forEach((t, i) => {
    s.push({ id: `t_solis_${i}`, type: 'turret', faction: 'solis', x: t.x, z: t.z, r: 1.8, range: 11.5 });
    s.push({ id: `t_abyss_${i}`, type: 'turret', faction: 'abyss', x: -t.x, z: -t.z, r: 1.8, range: 11.5 });
  });

  MapData.structures = s;
}
initStructuresData();

function build3DArena(scene) {
  const group = new THREE.Group();

  // 1. Sol principal (Texture procédurale Canvas pour les 3 voies + Fleuve d'Éther)
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 1024;
  texCanvas.height = 1024;
  const tctx = texCanvas.getContext('2d');

  // Dégradé Solis (SW) -> Jungle -> Abîme (NE)
  const grad = tctx.createLinearGradient(0, 1024, 1024, 0);
  grad.addColorStop(0, '#162b3a');
  grad.addColorStop(0.5, '#13241d');
  grad.addColorStop(1, '#241436');
  tctx.fillStyle = grad;
  tctx.fillRect(0, 0, 1024, 1024);

  // Fleuve d'Éther (Diagonale NW -> SE)
  tctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
  tctx.lineWidth = 72;
  tctx.lineCap = 'round';
  tctx.beginPath();
  tctx.moveTo(80, 80);
  tctx.lineTo(944, 944);
  tctx.stroke();

  // 3 Voies (Lanes)
  tctx.strokeStyle = '#334155';
  tctx.lineWidth = 78;
  tctx.lineCap = 'round';
  tctx.lineJoin = 'round';

  // Top Lane
  tctx.beginPath();
  tctx.moveTo(100, 924); tctx.lineTo(100, 100); tctx.lineTo(924, 100);
  tctx.stroke();

  // Mid Lane
  tctx.beginPath();
  tctx.moveTo(120, 904); tctx.lineTo(904, 120);
  tctx.stroke();

  // Bot Lane
  tctx.beginPath();
  tctx.moveTo(100, 924); tctx.lineTo(924, 924); tctx.lineTo(924, 100);
  tctx.stroke();

  // Lignes centrales dorées/éthériques subtiles
  tctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  tctx.lineWidth = 4;
  tctx.beginPath();
  tctx.moveTo(120, 904); tctx.lineTo(904, 120);
  tctx.stroke();

  const groundTex = new THREE.CanvasTexture(texCanvas);
  const groundGeo = new THREE.PlaneGeometry(MAP_HALF * 2, MAP_HALF * 2);
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88, metalness: 0.1 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // 2. Murs de Jungle 3D (Rochers / Cristaux)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, flatShading: true });
  for (const w of MapData.walls) {
    const geo = new THREE.DodecahedronGeometry(w.r, 1);
    const mesh = new THREE.Mesh(geo, wallMat);
    mesh.position.set(w.x, w.r * 0.42, w.z);
    mesh.scale.set(1, 0.65, 1);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // 3. Brumes Sauvages (Buissons 3D translucides)
  const brushMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.55,
    roughness: 0.7
  });
  for (const b of MapData.brushes) {
    const geo = new THREE.BoxGeometry(b.w, 1.6, b.d);
    const mesh = new THREE.Mesh(geo, brushMat);
    mesh.position.set(b.x, 0.8, b.z);
    group.add(mesh);
  }

  // 4. Structures 3D (Tourelles & Noyaux d'Ancre)
  const crystalMeshes = [];
  for (const st of MapData.structures) {
    const isSolis = st.faction === 'solis';
    const baseColor = isSolis ? 0x38bdf8 : 0xa855f7;
    const accentColor = isSolis ? 0xf5c542 : 0xf43f5e;

    if (st.type === 'nexus') {
      // Socle du Noyau
      const pedGeo = new THREE.CylinderGeometry(3.6, 4.2, 1.2, 8);
      const pedMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.position.set(st.x, 0.6, st.z);
      group.add(ped);

      // Cristal central rotatif
      const cryGeo = new THREE.OctahedronGeometry(2.4, 0);
      const cryMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.55,
        roughness: 0.2
      });
      const cry = new THREE.Mesh(cryGeo, cryMat);
      cry.position.set(st.x, 4.2, st.z);
      group.add(cry);
      crystalMeshes.push(cry);
    } else {
      // Tourelle 3D
      const towerGeo = new THREE.CylinderGeometry(1.1, 1.8, 5.2, 6);
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.set(st.x, 2.6, st.z);
      tower.castShadow = true;
      group.add(tower);

      // Orbe d'énergie au sommet
      const orbGeo = new THREE.OctahedronGeometry(1.0, 0);
      const orbMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.7
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.set(st.x, 6.2, st.z);
      group.add(orb);
      crystalMeshes.push(orb);

      // Cercle de portée au sol (subtil)
      const ringGeo = new THREE.RingGeometry(st.range - 0.18, st.range, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isSolis ? 0x38bdf8 : 0xf43f5e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isSolis ? 0.14 : 0.22
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(st.x, 0.08, st.z);
      group.add(ring);
    }
  }

  // 5. Boss Primordiaux (Indicateurs 3D)
  for (const b of MapData.bosses) {
    const pitGeo = new THREE.RingGeometry(4.5, 5.2, 32);
    const pitMat = new THREE.MeshBasicMaterial({ color: b.color, side: THREE.DoubleSide, transparent: true, opacity: 0.45 });
    const pit = new THREE.Mesh(pitGeo, pitMat);
    pit.rotation.x = -Math.PI / 2;
    pit.position.set(b.x, 0.07, b.z);
    group.add(pit);

    const bossGeo = new THREE.IcosahedronGeometry(b.r * 0.7, 0);
    const bossMat = new THREE.MeshStandardMaterial({
      color: b.color,
      emissive: b.color,
      emissiveIntensity: 0.4,
      flatShading: true
    });
    const bossMesh = new THREE.Mesh(bossGeo, bossMat);
    bossMesh.position.set(b.x, 2.6, b.z);
    group.add(bossMesh);
    crystalMeshes.push(bossMesh);
  }

  scene.add(group);
  return { group, crystalMeshes };
}
