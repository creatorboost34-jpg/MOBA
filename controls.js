// ============================================================================
// controls.js — V10 : Joystick Flottant (apparaît sous le pouce) + Drag-to-Aim + Upgrades
// ============================================================================
const InputState = {
  moveX: 0, moveY: 0, keys: {},
  attackHeld: false,
  aimingSkill: null,
  aimDirX: 0, aimDirZ: 0, aimMag: 0,
  aimCancelled: false
};

function requestGameFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
  if (req) {
    try {
      const p = req.call(el, { navigationUI: 'hide' });
      if (p && p.then) {
        p.then(() => {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
        }).catch(() => {});
      }
    } catch (e) {}
  }
}

function initControls(callbacks) {
  const touchArea = document.getElementById('joystick-touch-area');
  const joyBase = document.getElementById('joystick-base');
  const knob = document.getElementById('joystick-knob');
  const cancelZone = document.getElementById('cancel-skill-zone');
  const aimPad = document.getElementById('skill-aim-pad');
  const aimKnob = document.getElementById('skill-aim-knob');

  const maxDist = 42;
  let activeTouchId = null, isMouseDown = false, centerX = 88, centerY = window.innerHeight - 88;

  function placeJoystick(x, y) {
    centerX = x; centerY = y;
    joyBase.style.left = `${x}px`;
    joyBase.style.top = `${y}px`;
    joyBase.style.bottom = 'auto';
    joyBase.style.transform = 'translate(-50%, -50%)';
    joyBase.classList.remove('idle');
  }

  function updateJoystick(clientX, clientY) {
    const dx = clientX - centerX, dy = clientY - centerY;
    const dist = Math.hypot(dx, dy), clamped = Math.min(dist, maxDist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped, ky = Math.sin(angle) * clamped;
    knob.style.transform = `translate(${kx}px, ${ky}px)`;
    if (dist > 4) { InputState.moveX = kx / maxDist; InputState.moveY = ky / maxDist; }
    else { InputState.moveX = 0; InputState.moveY = 0; }
  }

  function resetJoystick() {
    knob.style.transform = 'translate(0px, 0px)';
    joyBase.style.left = '88px';
    joyBase.style.top = 'auto';
    joyBase.style.bottom = '88px';
    joyBase.style.transform = 'translate(-50%, 50%)';
    joyBase.classList.add('idle');
    InputState.moveX = 0; InputState.moveY = 0; activeTouchId = null; isMouseDown = false;
  }

  // Joystick Flottant Tactile (apparaît là où le pouce gauche touche)
  touchArea.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.changedTouches[0];
    activeTouchId = t.identifier;
    placeJoystick(t.clientX, t.clientY);
    updateJoystick(t.clientX, t.clientY);
  }, { passive: false });

  window.addEventListener('touchmove', e => {
    if (activeTouchId !== null) for (const t of e.changedTouches) if (t.identifier === activeTouchId) updateJoystick(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchend', e => {
    for (const t of e.changedTouches) if (t.identifier === activeTouchId) resetJoystick();
  });

  // Souris PC
  touchArea.addEventListener('mousedown', e => {
    isMouseDown = true;
    placeJoystick(e.clientX, e.clientY);
    updateJoystick(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', e => { if (isMouseDown) updateJoystick(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (isMouseDown) resetJoystick(); });

  // DRAG-TO-AIM SUR LES 3 SORTS
  function bindAimableSkill(btnId, skillKey, castFn) {
    const btn = document.getElementById(btnId);
    let touchId = null, mouseAim = false, sx = 0, sy = 0;
    const aimMax = 52;

    function startAim() {
      const rect = btn.getBoundingClientRect();
      sx = rect.left + rect.width / 2; sy = rect.top + rect.height / 2;
      InputState.aimingSkill = skillKey; InputState.aimMag = 0; InputState.aimCancelled = false;
      btn.classList.add('aiming');
      cancelZone.classList.remove('hidden', 'hover-cancel');
      aimPad.classList.remove('hidden');
      aimPad.style.left = `${sx}px`; aimPad.style.top = `${sy}px`;
      aimKnob.style.transform = 'translate(0px, 0px)';
    }
    function moveAim(x, y) {
      const cRect = cancelZone.getBoundingClientRect();
      const inCancel = x >= cRect.left - 14 && x <= cRect.right + 14 && y >= cRect.top - 14 && y <= cRect.bottom + 14;
      InputState.aimCancelled = inCancel;
      cancelZone.classList.toggle('hover-cancel', inCancel);

      const dx = x - sx, dy = y - sy, dist = Math.hypot(dx, dy), clamped = Math.min(dist, aimMax);
      if (dist > 6) {
        const nx = dx / dist, ny = dy / dist;
        InputState.aimDirX = nx; InputState.aimDirZ = ny; InputState.aimMag = clamped / aimMax;
        aimKnob.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
      } else { InputState.aimMag = 0; aimKnob.style.transform = 'translate(0px, 0px)'; }
    }
    function endAim() {
      btn.classList.remove('aiming');
      cancelZone.classList.add('hidden'); cancelZone.classList.remove('hover-cancel');
      aimPad.classList.add('hidden');
      const wasCancelled = InputState.aimCancelled;
      const customAim = InputState.aimMag > 0.14 ? { dx: InputState.aimDirX, dz: InputState.aimDirZ, mag: InputState.aimMag } : null;
      InputState.aimingSkill = null; InputState.aimMag = 0; InputState.aimCancelled = false;
      touchId = null; mouseAim = false;
      if (!wasCancelled) castFn(customAim);
    }

    btn.addEventListener('touchstart', e => { e.preventDefault(); touchId = e.changedTouches[0].identifier; startAim(); }, { passive: false });
    window.addEventListener('touchmove', e => { if (touchId !== null) for (const t of e.changedTouches) if (t.identifier === touchId) moveAim(t.clientX, t.clientY); }, { passive: true });
    window.addEventListener('touchend', e => { if (touchId !== null) for (const t of e.changedTouches) if (t.identifier === touchId) endAim(); });

    btn.addEventListener('mousedown', e => { e.preventDefault(); mouseAim = true; startAim(); });
    window.addEventListener('mousemove', e => { if (mouseAim) moveAim(e.clientX, e.clientY); });
    window.addEventListener('mouseup', () => { if (mouseAim) endAim(); });
  }

  bindAimableSkill('btn-s1', 's1', callbacks.onSkill1);
  bindAimableSkill('btn-s2', 's2', callbacks.onSkill2);
  bindAimableSkill('btn-s3', 's3', callbacks.onSkill3);

  // Bouton Attaque Continue
  const atkBtn = document.getElementById('btn-attack');
  atkBtn.addEventListener('touchstart', e => { e.preventDefault(); InputState.attackHeld = true; atkBtn.classList.add('pressing'); callbacks.onAttack(); }, { passive: false });
  atkBtn.addEventListener('touchend', () => { InputState.attackHeld = false; atkBtn.classList.remove('pressing'); });
  atkBtn.addEventListener('mousedown', e => { e.preventDefault(); InputState.attackHeld = true; atkBtn.classList.add('pressing'); callbacks.onAttack(); });
  window.addEventListener('mouseup', () => { InputState.attackHeld = false; atkBtn.classList.remove('pressing'); });

  const bindBtn = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', e => { e.preventDefault(); fn(); }, { passive: false });
    el.addEventListener('mousedown', e => { e.preventDefault(); fn(); });
  };
  bindBtn('btn-recall', callbacks.onRecall);
  bindBtn('btn-regen', callbacks.onRegen);
  bindBtn('btn-flicker', callbacks.onFlicker);
  bindBtn('btn-up-s1', () => callbacks.onUpgrade('s1'));
  bindBtn('btn-up-s2', () => callbacks.onUpgrade('s2'));
  bindBtn('btn-up-s3', () => callbacks.onUpgrade('s3'));
  bindBtn('btn-ping-atk', () => callbacks.onPing('atk'));
  bindBtn('btn-ping-ret', () => callbacks.onPing('ret'));

  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    InputState.keys[k] = true;
    if (k === ' ') { InputState.attackHeld = true; callbacks.onAttack(); }
    if (k === '1') callbacks.onSkill1(null);
    if (k === '2') callbacks.onSkill2(null);
    if (k === 'r' || k === '3') callbacks.onSkill3(null);
    if (k === 'b') callbacks.onRecall();
    if (k === 'f') callbacks.onFlicker();
  });
  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    InputState.keys[k] = false;
    if (k === ' ') InputState.attackHeld = false;
  });

  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) requestGameFullscreen();
    else document.exitFullscreen().catch(() => {});
  });
  document.getElementById('btn-sound').addEventListener('click', e => {
    SoundFX.enabled = !SoundFX.enabled;
    e.currentTarget.textContent = SoundFX.enabled ? '🔊' : '🔇';
  });
}

function getMoveVector() {
  let x = InputState.moveX, y = InputState.moveY;
  if (InputState.keys['w'] || InputState.keys['z'] || InputState.keys['arrowup']) y -= 1;
  if (InputState.keys['s'] || InputState.keys['arrowdown']) y += 1;
  if (InputState.keys['a'] || InputState.keys['q'] || InputState.keys['arrowleft']) x -= 1;
  if (InputState.keys['d'] || InputState.keys['arrowright']) x += 1;
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  return { x, y };
}
