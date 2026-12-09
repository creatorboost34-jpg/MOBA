// ============================================================================
// controls.js — Contrôles Mobile Legends (Joystick tactile + Clavier PC)
// ============================================================================

const InputState = {
  moveX: 0, // -1 à 1 (écran gauche/droite)
  moveY: 0, // -1 à 1 (écran haut/bas)
  keys: {}
};

function initControls(callbacks) {
  const zone = document.getElementById('joystick-zone');
  const knob = document.getElementById('joystick-knob');
  const maxDist = 42;
  let activeTouchId = null;
  let isMouseDown = false;
  let centerX = 0;
  let centerY = 0;

  function updateJoystick(clientX, clientY) {
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxDist);
    const angle = Math.atan2(dy, dx);

    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    knob.style.transform = `translate(${kx}px, ${ky}px)`;

    if (dist > 4) {
      InputState.moveX = kx / maxDist;
      InputState.moveY = ky / maxDist;
    } else {
      InputState.moveX = 0;
      InputState.moveY = 0;
    }
  }

  function resetJoystick() {
    knob.style.transform = 'translate(0px, 0px)';
    InputState.moveX = 0;
    InputState.moveY = 0;
    activeTouchId = null;
    isMouseDown = false;
  }

  // Tactile (Mobile)
  zone.addEventListener('touchstart', e => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    activeTouchId = touch.identifier;
    const rect = zone.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
    updateJoystick(touch.clientX, touch.clientY);
  }, { passive: false });

  window.addEventListener('touchmove', e => {
    if (activeTouchId === null) return;
    for (const touch of e.changedTouches) {
      if (touch.identifier === activeTouchId) {
        updateJoystick(touch.clientX, touch.clientY);
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', e => {
    for (const touch of e.changedTouches) {
      if (touch.identifier === activeTouchId) resetJoystick();
    }
  });

  // Souris (Test PC sur le joystick)
  zone.addEventListener('mousedown', e => {
    isMouseDown = true;
    const rect = zone.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
    updateJoystick(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', e => {
    if (isMouseDown) updateJoystick(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (isMouseDown) resetJoystick();
  });

  // Clavier PC (ZQSD / WASD + 1/2/R/Espace)
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    InputState.keys[k] = true;
    if (k === ' ') callbacks.onAttack();
    if (k === '1') callbacks.onSkill1();
    if (k === '2') callbacks.onSkill2();
    if (k === 'r' || k === '3') callbacks.onSkill3();
    if (k === 'b') callbacks.onRecall();
    if (k === 'f') callbacks.onFlicker();
  });
  window.addEventListener('keyup', e => {
    InputState.keys[e.key.toLowerCase()] = false;
  });

  // Boutons HUD (MLBB)
  const bindBtn = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', e => { e.preventDefault(); fn(); }, { passive: false });
    el.addEventListener('mousedown', e => { e.preventDefault(); fn(); });
  };

  bindBtn('btn-attack', callbacks.onAttack);
  bindBtn('btn-s1', callbacks.onSkill1);
  bindBtn('btn-s2', callbacks.onSkill2);
  bindBtn('btn-s3', callbacks.onSkill3);
  bindBtn('btn-recall', callbacks.onRecall);
  bindBtn('btn-regen', callbacks.onRegen);
  bindBtn('btn-flicker', callbacks.onFlicker);
}

function getMoveVector() {
  let x = InputState.moveX;
  let y = InputState.moveY;

  if (InputState.keys['w'] || InputState.keys['z'] || InputState.keys['arrowup']) y -= 1;
  if (InputState.keys['s'] || InputState.keys['arrowdown']) y += 1;
  if (InputState.keys['a'] || InputState.keys['q'] || InputState.keys['arrowleft']) x -= 1;
  if (InputState.keys['d'] || InputState.keys['arrowright']) x += 1;

  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  return { x, y };
}
