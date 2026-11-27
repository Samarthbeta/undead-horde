import * as THREE from 'three';

export class Entity {
  constructor(mesh, maxHp = 100, team = 'neutral', radius = 0.5) {
    this.mesh = mesh;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.team = team; // 'player', 'minion', 'enemy', 'neutral'
    this.radius = radius;
    this.isDead = false;
    this.velocity = new THREE.Vector3();

    // Floating Health Bar
    this.healthBar = this.createHealthBar();
    if (this.healthBar) {
      this.mesh.add(this.healthBar);
    }
  }

  createHealthBar() {
    const group = new THREE.Group();
    group.name = 'healthBar';
    group.position.y = 2.1;

    // Background
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x222222, side: THREE.DoubleSide })
    );
    // Fill
    const fillMat = new THREE.MeshBasicMaterial({
      color: this.team === 'minion' ? 0x00ff88 : this.team === 'enemy' ? 0xff3333 : 0x3388ff,
      side: THREE.DoubleSide
    });
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.08), fillMat);
    fill.position.z = 0.01;
    fill.name = 'healthFill';

    group.add(bg, fill);
    group.rotation.x = -Math.PI / 4; // tilt towards isometric camera
    group.visible = false; // only show when damaged
    return group;
  }

  updateHealthBar() {
    if (!this.healthBar) return;
    const fill = this.healthBar.getObjectByName('healthFill');
    if (fill) {
      const pct = Math.max(0, Math.min(1, this.hp / this.maxHp));
      fill.scale.x = pct;
      fill.position.x = -(0.76 * (1 - pct)) / 2;
    }
    // Only show health bar if damaged or if boss/building
    this.healthBar.visible = this.hp < this.maxHp && this.hp > 0;
  }

  takeDamage(amount, type = 'physical', attacker = null) {
    if (this.isDead) return 0;
    this.hp -= amount;
    this.updateHealthBar();

    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
      this.onDeath(attacker);
    } else {
      // Hit flash feedback
      this.flashHit();
    }
    return amount;
  }

  flashHit() {
    if (!this.mesh) return;
    this.mesh.traverse(child => {
      if (child.isMesh && child.material && !child.name.includes('health')) {
        if (!child.userData.origEmissive) {
          child.userData.origEmissive = child.material.emissive ? child.material.emissive.clone() : new THREE.Color(0x000000);
        }
        if (child.material.emissive) {
          child.material.emissive.setHex(0xff2222);
        }
      }
    });

    setTimeout(() => {
      if (!this.mesh) return;
      this.mesh.traverse(child => {
        if (child.isMesh && child.material && child.userData.origEmissive && child.material.emissive) {
          child.material.emissive.copy(child.userData.origEmissive);
        }
      });
    }, 90);
  }

  onDeath(attacker) {
    // Override in subclasses
  }

  get position() {
    return this.mesh.position;
  }
}
