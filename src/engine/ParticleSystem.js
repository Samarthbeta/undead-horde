import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.damageTexts = [];

    // Reusable materials
    this.greenSparkMat = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
    this.bloodSparkMat = new THREE.MeshBasicMaterial({ color: 0xaa1111 });
    this.fireSparkMat = new THREE.MeshBasicMaterial({ color: 0xff7700 });
    this.smokeMat = new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.8 });
    this.goldSparkMat = new THREE.MeshBasicMaterial({ color: 0xffea00 });

    this.boxGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    this.smokeGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
  }

  spawnBurst(pos, type = 'green', count = 12) {
    let mat = this.greenSparkMat;
    let geo = this.boxGeo;
    let speedMult = 1.0;

    if (type === 'blood') mat = this.bloodSparkMat;
    if (type === 'fire') mat = this.fireSparkMat;
    if (type === 'gold') mat = this.goldSparkMat;
    if (type === 'smoke') {
      mat = this.smokeMat;
      geo = this.smokeGeo;
      speedMult = 0.5;
    }

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      mesh.position.x += (Math.random() - 0.5) * 0.4;
      mesh.position.y += Math.random() * 0.5;
      mesh.position.z += (Math.random() - 0.5) * 0.4;

      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 3 + 1.5) * speedMult;
      const velocity = new THREE.Vector3(
        Math.cos(angle) * speed,
        (Math.random() * 4 + 2) * speedMult,
        Math.sin(angle) * speed
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity,
        life: 1.0,
        decay: Math.random() * 1.5 + 1.0,
        gravity: type === 'smoke' ? -0.8 : -9.8
      });
    }
  }

  spawnReanimateWave(pos) {
    const ringGeo = new THREE.RingGeometry(0.2, 0.4, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00ffaa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(pos);
    ring.position.y = 0.08;
    this.scene.add(ring);

    this.particles.push({
      mesh: ring,
      velocity: new THREE.Vector3(),
      life: 1.0,
      decay: 2.0,
      isWave: true,
      scaleSpeed: 8.0
    });

    this.spawnBurst(pos, 'green', 18);
  }

  spawnDamageNumber(pos, text, color = '#ffffff') {
    const container = document.getElementById('floating-combat-text-layer');
    if (!container) return;

    const el = document.createElement('div');
    el.className = 'damage-number';
    el.textContent = text;
    el.style.color = color;
    container.appendChild(el);

    this.damageTexts.push({
      el,
      pos: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 1.8, (Math.random() - 0.5) * 0.5)),
      life: 1.0
    });
  }

  update(delta, camera) {
    // Update 3D particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta * p.decay;

      if (p.isWave) {
        p.mesh.scale.addScalar(delta * p.scaleSpeed);
        p.mesh.material.opacity = Math.max(0, p.life);
      } else {
        p.velocity.y += p.gravity * delta;
        p.mesh.position.addScaledVector(p.velocity, delta);
        p.mesh.rotation.x += delta * 4;
        p.mesh.rotation.y += delta * 5;
        p.mesh.scale.setScalar(Math.max(0.01, p.life));
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }

    // Update Floating Damage Texts in Screen Space
    if (camera) {
      for (let i = this.damageTexts.length - 1; i >= 0; i--) {
        const dt = this.damageTexts[i];
        dt.life -= delta * 1.4;
        dt.pos.y += delta * 1.2;

        const screenPos = dt.pos.clone().project(camera);
        const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;

        dt.el.style.left = `${x}px`;
        dt.el.style.top = `${y}px`;
        dt.el.style.opacity = Math.max(0, dt.life);

        if (dt.life <= 0) {
          dt.el.remove();
          this.damageTexts.splice(i, 1);
        }
      }
    }
  }

  clear() {
    this.particles.forEach(p => this.scene.remove(p.mesh));
    this.particles = [];
    this.damageTexts.forEach(dt => dt.el.remove());
    this.damageTexts = [];
  }
}
