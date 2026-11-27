// On-Screen Virtual Dual-Stick & Touch Action Controls for Undead Horde Mobile
export class TouchControls {
  constructor(input) {
    this.input = input;
    this.active = false;
    this.createControls();
  }

  createControls() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouch && window.innerWidth > 900) return; // Desktop doesn't need touch overlay by default

    const wrap = document.createElement('div');
    wrap.id = 'touch-controls-layer';
    wrap.innerHTML = `
      <!-- Left Virtual Movement Joystick -->
      <div id="virtual-joystick-zone" class="joystick-zone">
        <div id="joystick-base" class="joystick-base">
          <div id="joystick-stick" class="joystick-stick"></div>
        </div>
      </div>

      <!-- Right Touch Action Cluster -->
      <div class="touch-actions-cluster">
        <button id="touch-btn-strike" class="touch-btn primary">⚔️</button>
        <button id="touch-btn-reanimate" class="touch-btn green">🧟</button>
        <button id="touch-btn-bolt" class="touch-btn purple">☠️</button>
        <button id="touch-btn-explode" class="touch-btn orange">💥</button>
        <button id="touch-btn-command" class="touch-btn blue">🎯</button>
        <button id="touch-btn-dash" class="touch-btn cyan">💨</button>
      </div>
    `;

    document.body.appendChild(wrap);
    this.bindJoystick(wrap);
    this.bindActionButtons(wrap);
  }

  bindJoystick(wrap) {
    const zone = wrap.querySelector('#virtual-joystick-zone');
    const stick = wrap.querySelector('#joystick-stick');
    const base = wrap.querySelector('#joystick-base');

    let touchId = null;
    let centerX = 0;
    let centerY = 0;
    const maxRadius = 45;

    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      touchId = t.identifier;
      const rect = base.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      this.input.touch.active = true;
    }, { passive: false });

    zone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === touchId) {
          const dx = t.clientX - centerX;
          const dy = t.clientY - centerY;
          const dist = Math.hypot(dx, dy);
          const clampedDist = Math.min(maxRadius, dist);
          const angle = Math.atan2(dy, dx);

          const stickX = Math.cos(angle) * clampedDist;
          const stickY = Math.sin(angle) * clampedDist;
          stick.style.transform = `translate(${stickX}px, ${stickY}px)`;

          this.input.touch.moveX = (stickX / maxRadius);
          this.input.touch.moveY = (stickY / maxRadius);
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          touchId = null;
          stick.style.transform = `translate(0px, 0px)`;
          this.input.touch.moveX = 0;
          this.input.touch.moveY = 0;
          this.input.touch.active = false;
        }
      }
    };

    zone.addEventListener('touchend', endTouch);
    zone.addEventListener('touchcancel', endTouch);
  }

  bindActionButtons(wrap) {
    const bindBtn = (id, actionName) => {
      const btn = wrap.querySelector(id);
      if (!btn) return;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.input.actions[actionName] = true;
      }, { passive: false });
    };

    bindBtn('#touch-btn-strike', 'attack');
    bindBtn('#touch-btn-reanimate', 'reanimate');
    bindBtn('#touch-btn-bolt', 'ability1');
    bindBtn('#touch-btn-explode', 'ability2');
    bindBtn('#touch-btn-command', 'command');
    bindBtn('#touch-btn-dash', 'dash');
  }
}
