// ============================================================================
// champions.js — V5 : Modèles 3D Articulés & Animations (Idle, Course, Attaque)
// ============================================================================

const CHAMPIONS = {
  aeryn: {
    id: 'aeryn', name: 'Aeryn', icon: '🏹', role: 'Tireur',
    color: 0x0284c7, accent: 0x38bdf8,
    hp: 620, speed: 13.2, atkRange: 13.0, atkDmg: 68, atkInterval: 0.42,
    icons: { atk: '🎯', s1: '🏹', s2: '🌧️', s3: '☄️' },
    cds: { s1: 4.5, s2: 7.5, s3: 15 },
    aimTypes: { s1: 'line', s2: 'circle', s3: 'line' }
  },
  vaelen: {
    id: 'vaelen', name: 'Vaelen', icon: '🛡️', role: 'Tank',
    color: 0x0ea5e9, accent: 0xf5c542,
    hp: 960, speed: 12.2, atkRange: 4.8, atkDmg: 62, atkInterval: 0.58,
    icons: { atk: '⚔️', s1: '🛡️', s2: '☀️', s3: '👑' },
    cds: { s1: 5.0, s2: 6.5, s3: 16 },
    aimTypes: { s1: 'line', s2: 'self', s3: 'self' }
  },
  nyx: {
    id: 'nyx', name: 'Nyx', icon: '🗡️', role: 'Assassin',
    color: 0x7e22ce, accent: 0xe879f9,
    hp: 660, speed: 14.4, atkRange: 5.2, atkDmg: 82, atkInterval: 0.44,
    icons: { atk: '🗡️', s1: '⚡', s2: '🌀', s3: '💀' },
    cds: { s1: 4.0, s2: 6.0, s3: 14 },
    aimTypes: { s1: 'line', s2: 'self', s3: 'line' }
  }
};

function buildChampionMesh(champId, faction) {
  const cfg = CHAMPIONS[champId] || CHAMPIONS.aeryn;
  const group = new THREE.Group();
  const isSolis = faction === 'solis';

  const armorColor = isSolis ? cfg.color : 0x6b21a8;
  const trimColor = isSolis ? cfg.accent : 0xf43f5e;
  const armorMat = new THREE.MeshStandardMaterial({ color: armorColor, metalness: 0.45, roughness: 0.35 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, emissive: trimColor, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: isSolis ? 0xf8fafc : 0xfda4af, roughness: 0.4 });

  // Pivot principal pour l'animation de respiration & inclinaison
  const rig = new THREE.Group();
  group.add(rig);

  // Jambes articulées
  const legGeo = new THREE.BoxGeometry(0.32, 0.85, 0.34);
  const leftLeg = new THREE.Mesh(legGeo, darkMat);
  leftLeg.position.set(-0.26, 0.42, 0); leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, darkMat);
  rightLeg.position.set(0.26, 0.42, 0); rightLeg.castShadow = true;
  rig.add(leftLeg, rightLeg);

  // Torse
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.05, 0.56), armorMat);
  torso.position.y = 1.32; torso.castShadow = true;
  rig.add(torso);

  // Épaulières
  const pauldronGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const pL = new THREE.Mesh(pauldronGeo, trimMat); pL.position.set(-0.56, 1.72, 0);
  const pR = new THREE.Mesh(pauldronGeo, trimMat); pR.position.set(0.56, 1.72, 0);
  rig.add(pL, pR);

  // Cape dynamique dans le dos
  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.25, 0.08),
    new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.6, side: THREE.DoubleSide })
  );
  cape.position.set(0, 1.2, -0.36);
  cape.rotation.x = 0.22;
  rig.add(cape);

  // Tête + Visière / Capuche
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), skinMat);
  headGroup.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.25), trimMat);
  visor.position.set(0, 0.04, 0.28);
  headGroup.add(visor);
  rig.add(headGroup);

  // Bras gauche & droit articulés
  const armGeo = new THREE.BoxGeometry(0.26, 0.82, 0.28);
  const leftArm = new THREE.Group(); leftArm.position.set(-0.62, 1.62, 0);
  const leftArmMesh = new THREE.Mesh(armGeo, armorMat); leftArmMesh.position.y = -0.3;
  leftArm.add(leftArmMesh);

  const rightArm = new THREE.Group(); rightArm.position.set(0.62, 1.62, 0);
  const rightArmMesh = new THREE.Mesh(armGeo, armorMat); rightArmMesh.position.y = -0.3;
  rightArm.add(rightArmMesh);

  rig.add(leftArm, rightArm);

  // Armes spécifiques par Champion
  if (champId === 'aeryn') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 8, 18, Math.PI), trimMat);
    bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 2;
    bow.position.set(0, -0.35, 0.55);
    leftArm.add(bow);
    // Carquois dans le dos
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.9, 6), darkMat);
    quiver.position.set(0.25, 1.45, -0.38); quiver.rotation.z = -0.3;
    rig.add(quiver);
  } else if (champId === 'vaelen') {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.65, 0.22), trimMat);
    shield.position.set(-0.15, -0.35, 0.55);
    leftArm.add(shield);
    const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 2.4, 6), trimMat);
    lance.rotation.x = Math.PI / 2; lance.position.set(0, -0.45, 0.95);
    rightArm.add(lance);
  } else {
    const daggerGeo = new THREE.BoxGeometry(0.12, 0.14, 1.55);
    const dL = new THREE.Mesh(daggerGeo, trimMat); dL.position.set(0, -0.45, 0.65);
    const dR = new THREE.Mesh(daggerGeo, trimMat); dR.position.set(0, -0.45, 0.65);
    leftArm.add(dL); rightArm.add(dR);
  }

  // Anneau de sélection au sol
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.28, 32),
    new THREE.MeshBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
  group.add(ring);

  return {
    group,
    body: torso,
    parts: { rig, leftLeg, rightLeg, leftArm, rightArm, cape, armorMat }
  };
}

// Animation procédurale fluide (Course, Idle, Attaque, Hit Flash)
function animateChampion(parts, isMoving, atkAnimTimer, time) {
  if (!parts) return;
  if (isMoving) {
    const s = Math.sin(time * 13);
    parts.leftLeg.rotation.x = s * 0.65;
    parts.rightLeg.rotation.x = -s * 0.65;
    parts.leftArm.rotation.x = -s * 0.45;
    parts.rightArm.rotation.x = s * 0.45;
    parts.rig.position.y = Math.abs(Math.cos(time * 13)) * 0.14;
    parts.rig.rotation.x = 0.14;
    parts.cape.rotation.x = 0.45 + Math.abs(s) * 0.25;
  } else {
    parts.leftLeg.rotation.x *= 0.8;
    parts.rightLeg.rotation.x *= 0.8;
    parts.leftArm.rotation.x *= 0.8;
    parts.rightArm.rotation.x *= 0.8;
    parts.rig.position.y = Math.sin(time * 3.2) * 0.06;
    parts.rig.rotation.x *= 0.8;
    parts.cape.rotation.x = 0.22 + Math.sin(time * 2.5) * 0.06;
  }

  // Animation d'attaque / sort (coup de bras vers l'avant)
  if (atkAnimTimer > 0) {
    const p = Math.sin(atkAnimTimer * Math.PI * 3.5);
    parts.rightArm.rotation.x = -1.25 * Math.abs(p);
    parts.leftArm.rotation.x = -0.75 * Math.abs(p);
  }
}
