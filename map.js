// ============================================================================
// map.js — Arène de Convergence 3D (FRACTURE 5v5)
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

function build3DArena(scene) {
  const group = new THREE.Group();
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 1024; texCanvas.height = 1024;
  const tctx = texCanvas.getContext('2d');

  const grad = tctx.createLinearGradient(0, 1024, 1024, 0);
  grad.addColorStop(0, '#162b3a'); grad.addColorStop(0.5, '#13261e'); grad.addColorStop(1, '#251538');
  tctx.fillStyle = grad; tctx.fillRect(0, 0, 1024, 1024);

  tctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  tctx.lineWidth = 72; tctx.lineCap = 'round';
  tctx.beginPath(); tctx.moveTo(80, 80); tctx.lineTo(944, 944); tctx.stroke();

  tctx.strokeStyle = '#334155'; tctx.lineWidth = 78; tctx.lineCap = 'round'; tctx.lineJoin = 'round';
  tctx.beginPath();
  tctx.moveTo(100, 924); tctx.lineTo(100, 100); tctx.lineTo(924, 100);
  tctx.moveTo(120, 904); tctx.lineTo(904, 120);
  tctx.moveTo(100, 924); tctx.lineTo(924, 924); tctx.lineTo(924, 100);
  tctx.stroke();

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_HALF * 2, MAP_HALF * 2),
    new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(texCanvas), roughness: 0.88 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  group.add(ground);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, flatShading: true });
  for (const w of MapData.walls) {
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(w.r, 1), wallMat);
    mesh.position.set(w.x, w.r * 0.42, w.z); mesh.scale.set(1, 0.65, 1); mesh.castShadow = true;
    group.add(mesh);
  }

  const brushMat = new THREE.MeshStandardMaterial({ color: 0x10b981, transparent: true, opacity: 0.55 });
  for (const b of MapData.brushes) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, 1.6, b.d), brushMat);
    mesh.position.set(b.x, 0.8, b.z);
    group.add(mesh);
  }

  const crystalMeshes = [];
  for (const st of MapData.structures) {
    const stGroup = new THREE.Group();
    const isSolis = st.faction === 'solis';
    const baseColor = isSolis ? 0x38bdf8 : 0xa855f7;
    const accentColor = isSolis ? 0xf5c542 : 0xf43f5e;

    if (st.type === 'nexus') {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.2, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6 }));
      ped.position.y = 0.6; stGroup.add(ped);
      const cry = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), new THREE.MeshStandardMaterial({ color: baseColor, emissive: baseColor, emissiveIntensity: 0.55 }));
      cry.position.y = 4.2; stGroup.add(cry); crystalMeshes.push(cry);
    } else {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.8, 5.2, 6), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
      tower.position.y = 2.6; tower.castShadow = true; stGroup.add(tower);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.7 }));
      orb.position.y = 6.2; stGroup.add(orb); crystalMeshes.push(orb);
      const ring = new THREE.Mesh(new THREE.RingGeometry(st.range - 0.16, st.range, 48), new THREE.MeshBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: isSolis ? 0.12 : 0.22 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; stGroup.add(ring);
    }
    stGroup.position.set(st.x, 0, st.z);
    group.add(stGroup);
    st.mesh = stGroup;
  }

  scene.add(group);
  return { group, crystalMeshes };
}
