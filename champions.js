// ============================================================================
// champions.js — V6 : Silhouettes Héroïques Expressives, SVG HD & Animations
// ============================================================================

const SKILL_SVGS = {
  // Aeryn
  atk_bow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>`,
  s1_pierce: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M4 20L20 4M20 4h-7M20 4v7"/><path d="M7 13l4 4"/></svg>`,
  s2_rain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 3v9m0 0l-2-2m2 2l2-2M16 5v9m0 0l-2-2m2 2l2-2M12 9v10m0 0l-2-2m2 2l2-2"/></svg>`,
  s3_salvo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20V4m0 0l-3 3m3-3l3 3M12 20L4 7m0 0l3 0m-3 0l0 3M12 20l8-13m0 0l-3 0m3 0l0 3"/></svg>`,
  // Vaelen
  atk_sword: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4"/></svg>`,
  s1_shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/></svg>`,
  s2_sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>`,
  s3_bastion: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 18h18v3H3zM5 18L3 7l5 4 4-6 4 6 5-4-2 11z"/></svg>`,
  // Nyx
  s1_blink: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`,
  s2_spin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>`,
  s3_exec: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 4l16 16M20 4L4 20"/><circle cx="12" cy="12" r="4"/></svg>`
};

const CHAMPIONS = {
  aeryn: {
    id: 'aeryn', name: 'Aeryn', role: 'Tireur',
    color: 0x0ea5e9, secondary: 0x1e3a8a, accent: 0x38bdf8, gold: 0xf5c542,
    hp: 620, speed: 13.4, atkRange: 13.5, atkDmg: 68, atkInterval: 0.40,
    svgs: { atk: SKILL_SVGS.atk_bow, s1: SKILL_SVGS.s1_pierce, s2: SKILL_SVGS.s2_rain, s3: SKILL_SVGS.s3_salvo },
    tags: { s1: 'PERÇANT', s2: 'PLUIE', s3: 'SALVE' },
    cds: { s1: 4.5, s2: 7.5, s3: 14 },
    aimTypes: { s1: 'line', s2: 'circle', s3: 'cone' },
    skillRanges: { s1: 20, s2: 14, s3: 17 }
  },
  vaelen: {
    id: 'vaelen', name: 'Vaelen', role: 'Tank',
    color: 0x2563eb, secondary: 0xf8fafc, accent: 0xf5c542, gold: 0xfde047,
    hp: 980, speed: 12.2, atkRange: 4.8, atkDmg: 62, atkInterval: 0.56,
    svgs: { atk: SKILL_SVGS.atk_sword, s1: SKILL_SVGS.s1_shield, s2: SKILL_SVGS.s2_sun, s3: SKILL_SVGS.s3_bastion },
    tags: { s1: 'CHARGE', s2: 'SOLAIRE', s3: 'BASTION' },
    cds: { s1: 5.0, s2: 6.5, s3: 15 },
    aimTypes: { s1: 'line', s2: 'self', s3: 'self' },
    skillRanges: { s1: 9, s2: 6.5, s3: 9.5 }
  },
  nyx: {
    id: 'nyx', name: 'Nyx', role: 'Assassin',
    color: 0x9333ea, secondary: 0x1e1b4b, accent: 0xe879f9, gold: 0xf43f5e,
    hp: 660, speed: 14.6, atkRange: 5.2, atkDmg: 84, atkInterval: 0.42,
    svgs: { atk: SKILL_SVGS.atk_sword, s1: SKILL_SVGS.s1_blink, s2: SKILL_SVGS.s2_spin, s3: SKILL_SVGS.s3_exec },
    tags: { s1: 'BRÈCHE', s2: 'LAMES', s3: 'EXÉCUTION' },
    cds: { s1: 4.0, s2: 5.5, s3: 13 },
    aimTypes: { s1: 'line', s2: 'self', s3: 'line' },
    skillRanges: { s1: 11, s2: 6.0, s3: 13 }
  }
};

function buildChampionMesh(champId, faction) {
  const cfg = CHAMPIONS[champId] || CHAMPIONS.aeryn;
  const group = new THREE.Group();
  const isSolis = faction === 'solis';

  const primaryCol = isSolis ? cfg.color : 0x9333ea;
  const accentCol = isSolis ? cfg.accent : 0xf43f5e;
  const clothCol = isSolis ? cfg.secondary : 0x1e1b4b;

  const armorMat = new THREE.MeshStandardMaterial({ color: primaryCol, metalness: 0.42, roughness: 0.32 });
  const clothMat = new THREE.MeshStandardMaterial({ color: clothCol, roughness: 0.6 });
  const glowMat = new THREE.MeshStandardMaterial({ color: accentCol, emissive: accentCol, emissiveIntensity: 0.75, roughness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.85, roughness: 0.2 });
  const skinMat = new THREE.MeshStandardMaterial({ color: isSolis ? 0xffedd5 : 0xfecdd3, roughness: 0.5 });

  const rig = new THREE.Group();
  group.add(rig);

  // Jambes élancées + Bottes
  const leftLeg = new THREE.Group(); leftLeg.position.set(-0.24, 0.9, 0);
  const rightLeg = new THREE.Group(); rightLeg.position.set(0.24, 0.9, 0);
  const legMeshGeo = new THREE.CylinderGeometry(0.14, 0.12, 0.9, 8);
  const bootGeo = new THREE.BoxGeometry(0.24, 0.22, 0.38);

  const lLegM = new THREE.Mesh(legMeshGeo, clothMat); lLegM.position.y = -0.45; lLegM.castShadow = true;
  const lBoot = new THREE.Mesh(bootGeo, goldMat); lBoot.position.set(0, -0.82, 0.08);
  leftLeg.add(lLegM, lBoot);

  const rLegM = new THREE.Mesh(legMeshGeo, clothMat); rLegM.position.y = -0.45; rLegM.castShadow = true;
  const rBoot = new THREE.Mesh(bootGeo, goldMat); rBoot.position.set(0, -0.82, 0.08);
  rightLeg.add(rLegM, rBoot);
  rig.add(leftLeg, rightLeg);

  // Torse sculpté + Ceinture dorée
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.32, 1.05, 8), armorMat);
  torso.position.y = 1.42; torso.castShadow = true;
  rig.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.18, 8), goldMat);
  belt.position.y = 0.98;
  rig.add(belt);

  // Cœur énergétique sur le torse
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat);
  core.position.set(0, 1.55, 0.38);
  rig.add(core);

  // Épaulières stylisées
  const pauldronGeo = new THREE.ConeGeometry(0.32, 0.45, 6);
  const pL = new THREE.Mesh(pauldronGeo, goldMat); pL.position.set(-0.56, 1.85, 0); pL.rotation.z = 0.55;
  const pR = new THREE.Mesh(pauldronGeo, goldMat); pR.position.set(0.56, 1.85, 0); pR.rotation.z = -0.55;
  rig.add(pL, pR);

  // Cape / Écharpe fluide articulée (2 segments)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.85, -0.34);
  const capeMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.55),
    new THREE.MeshStandardMaterial({ color: accentCol, emissive: accentCol, emissiveIntensity: 0.25, side: THREE.DoubleSide, roughness: 0.5 })
  );
  capeMesh.position.y = -0.78;
  capePivot.add(capeMesh);
  rig.add(capePivot);

  // Tête expressive + Yeux lumineux + Coiffure/Casque
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.25;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 14), skinMat);
  headGroup.add(head);

  // Yeux brillants
  const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const eyeL = new THREE.Mesh(eyeGeo, glowMat); eyeL.position.set(-0.13, 0.04, 0.32);
  const eyeR = new THREE.Mesh(eyeGeo, glowMat); eyeR.position.set(0.13, 0.04, 0.32);
  headGroup.add(eyeL, eyeR);

  // Coiffure / Capuche / Couronne selon le héros
  let hairTail = null;
  if (champId === 'aeryn') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), armorMat);
    hood.rotation.x = -0.25; headGroup.add(hood);
    hairTail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 6), glowMat);
    hairTail.position.set(0, -0.1, -0.45); hairTail.rotation.x = 0.7;
    headGroup.add(hairTail);
  } else if (champId === 'vaelen') {
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.32, 8), goldMat);
    helm.position.y = 0.16; headGroup.add(helm);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.55), glowMat);
    crest.position.set(0, 0.42, -0.05); headGroup.add(crest);
  } else {
    const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.65, 6), clothMat);
    cowl.position.set(0, 0.2, -0.06); cowl.rotation.x = -0.2; headGroup.add(cowl);
  }
  rig.add(headGroup);

  // Bras articulés + Armes lumineuses
  const leftArm = new THREE.Group(); leftArm.position.set(-0.56, 1.72, 0);
  const rightArm = new THREE.Group(); rightArm.position.set(0.56, 1.72, 0);
  const armGeo = new THREE.CylinderGeometry(0.12, 0.10, 0.78, 8);
  const lArmM = new THREE.Mesh(armGeo, armorMat); lArmM.position.y = -0.35; leftArm.add(lArmM);
  const rArmM = new THREE.Mesh(armGeo, armorMat); rArmM.position.y = -0.35; rightArm.add(rArmM);
  rig.add(leftArm, rightArm);

  let weaponPivot = null;
  if (champId === 'aeryn') {
    weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, -0.45, 0.55);
    // Arc d'Éther courbe brillant
    const bowArc = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 8, 22, Math.PI), glowMat);
    bowArc.rotation.z = -Math.PI / 2; bowArc.rotation.y = Math.PI / 2;
    weaponPivot.add(bowArc);
    // Corde lumineuse
    const stringMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.05, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    stringMesh.position.z = -0.02;
    weaponPivot.add(stringMesh);
    // Flèche prête sur l'arc
    const readyArrow = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 5), goldMat);
    readyArrow.rotation.x = Math.PI / 2; readyArrow.position.z = 0.5;
    weaponPivot.add(readyArrow);
    leftArm.add(weaponPivot);
  } else if (champId === 'vaelen') {
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 0.18, 6), glowMat);
    shield.rotation.x = Math.PI / 2; shield.position.set(-0.1, -0.35, 0.6);
    leftArm.add(shield);
    const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 2.6, 6), goldMat);
    lance.rotation.x = Math.PI / 2; lance.position.set(0, -0.4, 1.05);
    rightArm.add(lance);
  } else {
    const bladeGeo = new THREE.ConeGeometry(0.12, 1.65, 4);
    const bL = new THREE.Mesh(bladeGeo, glowMat); bL.rotation.x = Math.PI / 2; bL.position.set(0, -0.45, 0.75);
    const bR = new THREE.Mesh(bladeGeo, glowMat); bR.rotation.x = Math.PI / 2; bR.position.set(0, -0.45, 0.75);
    leftArm.add(bL); rightArm.add(bR);
  }

  // Aura énergétique au sol (double anneau)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.32, 36),
    new THREE.MeshBasicMaterial({ color: isSolis ? 0x38bdf8 : 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
  group.add(ring);

  return {
    group,
    body: torso,
    parts: { rig, leftLeg, rightLeg, leftArm, rightArm, capePivot, hairTail, headGroup, armorMat, glowMat, core }
  };
}

// Animation riche : Idle vivant, Course dynamique, Pose de Visée, Coup/Tir
function animateChampion(parts, isMoving, isAiming, atkAnimTimer, time) {
  if (!parts) return;
  parts.core.rotation.y += 0.06;

  if (isMoving) {
    const s = Math.sin(time * 14);
    parts.leftLeg.rotation.x = s * 0.78;
    parts.rightLeg.rotation.x = -s * 0.78;
    parts.leftArm.rotation.x = -s * 0.52;
    parts.rightArm.rotation.x = s * 0.52;
    parts.rig.position.y = Math.abs(Math.cos(time * 14)) * 0.18;
    parts.rig.rotation.x = 0.18;
    parts.capePivot.rotation.x = 0.55 + Math.abs(s) * 0.3;
    if (parts.hairTail) parts.hairTail.rotation.x = 0.95 + Math.sin(time * 14) * 0.18;
  } else {
    parts.leftLeg.rotation.x *= 0.82;
    parts.rightLeg.rotation.x *= 0.82;
    parts.leftArm.rotation.x *= 0.82;
    parts.rightArm.rotation.x *= 0.82;
    parts.rig.position.y = Math.sin(time * 3.5) * 0.07;
    parts.rig.rotation.x *= 0.82;
    parts.capePivot.rotation.x = 0.2 + Math.sin(time * 2.8) * 0.08;
    if (parts.hairTail) parts.hairTail.rotation.x = 0.7 + Math.sin(time * 3) * 0.06;
  }

  // Posture de visée active (lève l'arc / l'arme quand le joueur maintient un sort)
  if (isAiming) {
    parts.leftArm.rotation.x = -1.35;
    parts.rightArm.rotation.x = -1.1;
    parts.rig.rotation.y = 0.22;
  } else {
    parts.rig.rotation.y *= 0.8;
  }

  // Animation de tir / frappe
  if (atkAnimTimer > 0) {
    const p = Math.sin(atkAnimTimer * Math.PI * 3.8);
    parts.rightArm.rotation.x = -1.45 * Math.abs(p);
    parts.leftArm.rotation.x = -1.15 * Math.abs(p);
  }
}
