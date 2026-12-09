// ============================================================================
// champions.js — Fiches des Champions (Aeryn, Vaelen, Nyx) & Modèles 3D
// ============================================================================

const CHAMPIONS = {
  aeryn: {
    id: 'aeryn',
    name: 'Aeryn',
    icon: '🏹',
    role: 'Tireur',
    color: 0x0284c7,
    accent: 0x38bdf8,
    hp: 620,
    speed: 13.2,
    atkRange: 13.0,
    atkDmg: 68,
    atkInterval: 0.42,
    icons: { atk: '🎯', s1: '🏹', s2: '🌧️', s3: '☄️' },
    cds: { s1: 4.5, s2: 7.5, s3: 15 },
    aimTypes: { s1: 'line', s2: 'circle', s3: 'line' }
  },
  vaelen: {
    id: 'vaelen',
    name: 'Vaelen',
    icon: '🛡️',
    role: 'Tank',
    color: 0x0ea5e9,
    accent: 0xf5c542,
    hp: 960,
    speed: 12.2,
    atkRange: 4.8,
    atkDmg: 62,
    atkInterval: 0.58,
    icons: { atk: '⚔️', s1: '🛡️', s2: '☀️', s3: '👑' },
    cds: { s1: 5.0, s2: 6.5, s3: 16 },
    aimTypes: { s1: 'line', s2: 'self', s3: 'self' }
  },
  nyx: {
    id: 'nyx',
    name: 'Nyx',
    icon: '🗡️',
    role: 'Assassin',
    color: 0x7e22ce,
    accent: 0xe879f9,
    hp: 660,
    speed: 14.4,
    atkRange: 5.2,
    atkDmg: 82,
    atkInterval: 0.44,
    icons: { atk: '🗡️', s1: '⚡', s2: '🌀', s3: '💀' },
    cds: { s1: 4.0, s2: 6.0, s3: 14 },
    aimTypes: { s1: 'line', s2: 'self', s3: 'line' }
  }
};

function buildChampionMesh(champId, faction) {
  const cfg = CHAMPIONS[champId] || CHAMPIONS.aeryn;
  const group = new THREE.Group();
  const isSolis = faction === 'solis';
  const mainColor = isSolis ? cfg.color : 0x9333ea;
  const ringColor = isSolis ? 0x38bdf8 : 0xf43f5e;

  let body;
  if (champId === 'aeryn') {
    body = new THREE.Mesh(
      new THREE.ConeGeometry(0.75, 2.1, 8),
      new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.35 })
    );
    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: cfg.accent, emissive: cfg.accent, emissiveIntensity: 0.8 })
    );
    bow.rotation.z = -Math.PI / 2;
    bow.rotation.y = Math.PI / 2;
    bow.position.set(0.35, 1.35, 0.75);
    group.add(bow);
  } else if (champId === 'vaelen') {
    body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 0.95, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: mainColor, metalness: 0.5, roughness: 0.35 })
    );
    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.7, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xf5c542, emissive: 0xb45309, emissiveIntensity: 0.35, metalness: 0.7 })
    );
    shield.position.set(0.45, 1.3, 0.85);
    group.add(shield);
  } else {
    body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.78, 2.0, 6),
      new THREE.MeshStandardMaterial({ color: mainColor, emissive: 0x3b0764, emissiveIntensity: 0.45 })
    );
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xe879f9, emissiveIntensity: 0.85 })
    );
    blade.position.set(0.55, 1.2, 0.85);
    group.add(blade);
  }

  body.position.y = 1.05;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 12, 12),
    new THREE.MeshStandardMaterial({ color: isSolis ? 0xf8fafc : 0xfda4af, roughness: 0.3 })
  );
  head.position.y = 2.38;
  group.add(head);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.28, 28),
    new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  return { group, body };
}
