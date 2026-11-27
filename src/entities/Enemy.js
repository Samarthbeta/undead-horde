import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ModelBuilder } from '../models/ModelBuilder.js';
import { soundFX } from '../audio/SoundFX.js';

export class Enemy extends Entity {
  constructor(type = 'peasant', x = 0, z = 0) {
    let mesh;
    let maxHp = 45;
    let damage = 8;
    let speed = 5.2;
    let radius = 0.45;
    let isRanged = false;
    let range = 1.4;
    let goldDrop = 4;
    let xpDrop = 15;

    if (type === 'peasant') {
      mesh = ModelBuilder.createPeasant();
      maxHp = 45;
      damage = 8;
      speed = 5.2;
      goldDrop = 4;
      xpDrop = 15;
    } else if (type === 'guard') {
      mesh = ModelBuilder.createGuard();
      maxHp = 110;
      damage = 16;
      speed = 5.0;
      goldDrop = 10;
      xpDrop = 35;
    } else if (type === 'archer') {
      mesh = ModelBuilder.createArcher();
      maxHp = 65;
      damage = 15;
      speed = 5.4;
      isRanged = true;
      range = 9.0;
      goldDrop = 8;
      xpDrop = 30;
    } else if (type === 'paladin') {
      mesh = ModelBuilder.createPaladin();
      maxHp = 280;
      damage = 26;
      speed = 4.8;
      radius = 0.6;
      goldDrop = 25;
      xpDrop = 90;
    } else if (type === 'highPaladinBoss') {
      mesh = ModelBuilder.createHighPaladinBoss();
      maxHp = 1600;
      damage = 50;
      speed = 4.2;
      radius = 1.4;
      goldDrop = 150;
      xpDrop = 600;
      range = 2.5;
    }

    mesh.position.set(x, 0, z);
    super(mesh, maxHp, 'enemy', radius);

    this.unitType = type;
    this.damage = damage;
    this.speed = speed;
    this.isRanged = isRanged;
    this.range = range;
    this.goldDrop = goldDrop;
    this.xpDrop = xpDrop;

    this.attackCooldown = 0;
    this.healCooldown = 0;
    this.target = null;
  }

  update(delta, player, minions, projectileManager, particleSys, enemies) {
    if (this.isDead) return;

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.healCooldown > 0) this.healCooldown -= delta;

    // Paladin Holy Heal ability
    if ((this.unitType === 'paladin' || this.unitType === 'highPaladinBoss') && this.healCooldown <= 0 && enemies) {
      this.healNearbyAllies(enemies, particleSys);
    }

    // Acquire target: nearest minion or player
    let closestTarget = player;
    let minDist = this.position.distanceTo(player.position);

    for (const m of minions) {
      if (m.isDead) continue;
      const d = this.position.distanceTo(m.position);
      if (d < minDist) {
        minDist = d;
        closestTarget = m;
      }
    }
    this.target = closestTarget;

    if (this.target) {
      const dist = this.position.distanceTo(this.target.position);
      const attackDist = this.range + this.target.radius;

      // Archer kiting behavior
      if (this.isRanged && dist < 4.0) {
        // Back away
        const fleeDir = new THREE.Vector3().subVectors(this.position, this.target.position).setY(0).normalize();
        this.position.addScaledVector(fleeDir, this.speed * delta);
        this.mesh.lookAt(this.target.position.x, this.position.y, this.target.position.z);
      } else if (dist > attackDist) {
        // Move towards target
        const dir = new THREE.Vector3().subVectors(this.target.position, this.position).setY(0).normalize();
        this.position.addScaledVector(dir, this.speed * delta);
        this.mesh.lookAt(this.target.position.x, this.position.y, this.target.position.z);
        this.animateWalk(delta);
      } else {
        // In range to attack!
        this.mesh.lookAt(this.target.position.x, this.position.y, this.target.position.z);
        if (this.attackCooldown <= 0) {
          this.executeAttack(this.target, projectileManager, particleSys);
        }
      }
    }
  }

  healNearbyAllies(enemies, particleSys) {
    let healed = false;
    for (const e of enemies) {
      if (e !== this && !e.isDead && e.hp < e.maxHp && this.position.distanceTo(e.position) < 6.0) {
        const healAmt = 45;
        e.hp = Math.min(e.maxHp, e.hp + healAmt);
        e.updateHealthBar();
        healed = true;
        if (particleSys) {
          particleSys.spawnDamageNumber(e.position, `+${healAmt}`, '#38bdf8');
          particleSys.spawnBurst(e.position, 'gold', 8);
        }
      }
    }
    if (healed) {
      this.healCooldown = 4.5;
    }
  }

  executeAttack(target, projectileManager, particleSys) {
    this.attackCooldown = this.unitType === 'highPaladinBoss' ? 1.3 : 0.85;

    if (this.isRanged && projectileManager) {
      projectileManager.spawnArrow(this.position, target.position, 'enemy', this.damage);
      soundFX.playArrowShot();
    } else {
      target.takeDamage(this.damage, 'physical', this);
      if (particleSys) {
        particleSys.spawnBurst(target.position, 'blood', 6);
        particleSys.spawnDamageNumber(target.position, `${this.damage}`, '#ef4444');
      }
      soundFX.playHit();

      if (this.mesh.userData.weapon) {
        this.mesh.userData.weapon.rotation.x += 0.7;
        setTimeout(() => {
          if (this.mesh.userData.weapon) this.mesh.userData.weapon.rotation.x -= 0.7;
        }, 180);
      }
    }
  }

  animateWalk(delta) {
    const t = performance.now() * 0.014;
    this.mesh.position.y = Math.abs(Math.sin(t)) * 0.06;
  }
}
