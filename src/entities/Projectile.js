import * as THREE from 'three';
import { soundFX } from '../audio/SoundFX.js';

export class Projectile {
  constructor(startPos, targetPos, team = 'minion', damage = 20, type = 'arrow') {
    this.team = team;
    this.damage = damage;
    this.type = type; // 'arrow', 'deathBolt'
    this.speed = type === 'deathBolt' ? 16.0 : 18.0;
    this.isDead = false;
    this.life = 2.5;

    const dir = new THREE.Vector3().subVectors(targetPos, startPos).setY(0).normalize();
    this.direction = dir;

    // Create projectile 3D mesh
    if (type === 'deathBolt') {
      const geo = new THREE.SphereGeometry(0.25, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
      this.mesh = new THREE.Mesh(geo, mat);

      const light = new THREE.PointLight(0x00ff88, 2.0, 4);
      this.mesh.add(light);
    } else {
      // Arrow
      const arrowGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5);
      const arrowMat = new THREE.MeshStandardMaterial({
        color: team === 'minion' ? 0x00ff88 : 0x775533
      });
      this.mesh = new THREE.Mesh(arrowGeo, arrowMat);
      this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    }

    this.mesh.position.copy(startPos);
    this.mesh.position.y = 1.0;
  }

  update(delta, targets, particleSys) {
    if (this.isDead) return;

    this.life -= delta;
    this.mesh.position.addScaledVector(this.direction, this.speed * delta);

    if (this.type === 'deathBolt' && particleSys) {
      if (Math.random() > 0.4) {
        particleSys.spawnBurst(this.mesh.position, 'green', 1);
      }
    }

    // Hit detection
    for (const t of targets) {
      if (t.isDead || t.team === this.team) continue;
      const d = this.mesh.position.distanceTo(t.position);
      if (d <= t.radius + 0.4) {
        t.takeDamage(this.damage, 'projectile');
        if (particleSys) {
          particleSys.spawnBurst(this.mesh.position, this.team === 'minion' ? 'green' : 'blood', 8);
          particleSys.spawnDamageNumber(t.position, `${this.damage}`, this.team === 'minion' ? '#34d399' : '#f87171');
        }
        soundFX.playHit();
        this.isDead = true;
        break;
      }
    }

    if (this.life <= 0) {
      this.isDead = true;
    }
  }

  get position() {
    return this.mesh.position;
  }
}
