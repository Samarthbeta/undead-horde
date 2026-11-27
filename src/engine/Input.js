import * as THREE from 'three';

export class Input {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.keys = {};
    this.mouse = {
      x: 0,
      y: 0,
      isDown: false,
      rightDown: false,
      groundPos: new THREE.Vector3()
    };

    this.touch = {
      moveX: 0,
      moveY: 0,
      active: false
    };

    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.actions = {
      attack: false,
      reanimate: false,
      ability1: false, // Q - Death Bolt
      ability2: false, // E - Corpse Explosion
      command: false,  // F - Order Attack
      rally: false,    // G - Call Back
      dash: false,     // Space - Dash
      inventory: false,// I - Toggle Inventory
      crypt: false     // T - Teleport to Crypt
    };

    this.initEvents();
  }

  initEvents() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = true;

      if (k === 'q') this.actions.ability1 = true;
      if (k === 'e') this.actions.ability2 = true;
      if (k === 'r') this.actions.reanimate = true;
      if (k === 'f') this.actions.command = true;
      if (k === 'g') this.actions.rally = true;
      if (k === ' ') this.actions.dash = true;
      if (k === 'i') this.actions.inventory = true;
      if (k === 't') this.actions.crypt = true;
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = false;
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.updateGroundRay();
    });

    this.domElement.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.mouse.isDown = true;
        this.actions.attack = true;
      } else if (e.button === 2) {
        this.mouse.rightDown = true;
        this.actions.reanimate = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.mouse.isDown = false;
      } else if (e.button === 2) {
        this.mouse.rightDown = false;
      }
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  updateGroundRay() {
    this.raycaster.setFromCamera(new THREE.Vector2(this.mouse.x, this.mouse.y), this.camera.camera);
    const target = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.groundPlane, target);
    if (target) {
      this.mouse.groundPos.copy(target);
    }
  }

  getMovementVector() {
    const vec = new THREE.Vector2(0, 0);

    // Keyboard WASD
    if (this.keys['w'] || this.keys['arrowup']) vec.y -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) vec.y += 1;
    if (this.keys['a'] || this.keys['arrowleft']) vec.x -= 1;
    if (this.keys['d'] || this.keys['arrowright']) vec.x += 1;

    // Mobile Touch Virtual Joystick
    if (this.touch.active) {
      vec.x += this.touch.moveX;
      vec.y += this.touch.moveY;
    }

    if (vec.lengthSq() > 0.01) {
      vec.normalize();
    }
    return vec;
  }

  consumeAction(actionName) {
    const val = this.actions[actionName];
    this.actions[actionName] = false;
    return val;
  }
}
