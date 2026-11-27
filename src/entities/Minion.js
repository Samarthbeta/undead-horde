import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ModelBuilder } from '../models/ModelBuilder.js';
import { soundFX } from '../audio/SoundFX.js';

export class Minion extends Entity {
  constructor(type = 'skeleton', x = 0, z = 0, playerStats = {}) {
    let mesh;
    let maxHp = 85;
    let damage = 14;
    let speed = 6.2;
    let radius = 0.45;
    let cost = 1;
    let isRanged = false;
    let range = 1.5;

    if (type === 'skeleton') {
      mesh = ModelBuilder.createSkeletonWarrior();
      maxHp = 85;
      damage = 14;
      speed = 6.2;
      cost = 1;
    } else if (type === 'archer') {
      mesh = ModelBuilder.createSkeletonArcher();
      maxHp = 60;
      damage = 18;
      speed = 5.8;
      cost = 1;
      isRanged = true;
      range = 9.5;
    } else if (type === 'knight') {
      mesh = ModelBuilder.createUndeadKnight();
      maxHp = 240;
      damage = 28;
      speed = 5.2;
      radius = 0.6;
      cost = 2;
    } else if (type === 'bear') {
      mesh = ModelBuilder.createUndeadWarBear();
      maxHp = 420;
      damage = 38;
      speed = 7.4;
      radius = 0.7;
      cost = 3;
    } else if (type === 'giant') {
      mesh = ModelBuilder.createBoneGiant();
      maxHp = 900;
      damage = 65;
      speed = 3.8;
      radius = 1.2;
      cost = 5;
      range = 2.4;
    }

    // Apply player's Undead Might bonuses
    const mightBonus = playerStats.undeadMight || 0;
    maxHp = Math.floor(maxHp * (1 + mightBonus * 0.2));
    damage = Math.floor(damage * (1 + mightBonus * 0.1));

    mesh.position.set(x, 0, z);
    super(mesh, maxHp, 'minion', radius);

    this.unitType = type;
    this.damage = damage;
    this.speed = speed;
    this.cost = cost;
    this.isRanged = isRanged;
    this.range = range;

    this.state = 'follow'; // 'follow', 'attack'
    this.target = null;
    this.attackCooldown = 0;
    this.orbitAngle = Math.random() * Math.PI * 2;
    this.orbitRadius = Math.random() * 2.5 + 2.0;
  }

  update(delta, player, enemies, buildings, projectileManager, particleSys) {
    if (this.isDead) return;

    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
    }

    // Check if current target is dead or invalid
    if (this.target && (this.target.isDead || !this.target.mesh.parent)) {
      this.target = null;
    }

    // Auto-acquire nearest enemy or building if none commanded
    if (!this.target) {
      this.target = this.findNearestTarget(enemies, buildings, 12.0);
    }

    if (this.target) {
      // Move towards target and attack
      const dist = this.position.distanceTo(this.target.position);
      const attackDist = this.range + this.target.radius;

      if (dist > attackDist) {
        // Move towards target
        const dir = new THREE.Vector3().subVectors(this.target.position, this.position).setY(0).normalize();
        this.position.addScaledVector(dir, this.speed * delta);
        this.mesh.lookAt(this.target.position.x, this.position.y, this.target.position.z);
        this.animateWalk(delta);
      } else {
        // Within attack range: attack!
        this.mesh.lookAt(this.target.position.x, this.position.y, this.target.position.z);
        if (this.attackCooldown <= 0) {
          this.executeAttack(this.target, projectileManager, particleSys);
        }
      }
    } else {
      // Follow player in formation
      const targetPos = player.position.clone();
      targetPos.x += Math.cos(this.orbitAngle + performance.now() * 0.001) * this.orbitRadius;
      targetPos.z += Math.sin(this.orbitAngle + performance.now() * 0.001) * this.orbitRadius;

      const distToPlayer = this.position.distanceTo(targetPos);
      if (distToPlayer > 0.8) {
        const dir = new THREE.Vector3().subVectors(targetPos, this.position).setY(0).normalize();
        this.position.addScaledVector(dir, (this.speed + 1.2) * delta);
        this.mesh.lookAt(targetPos.x, this.position.y, targetPos.z);
        this.animateWalk(delta);
      } else {
        this.mesh.position.y = 0;
      }
    }
  }

  findNearestTarget(enemies, buildings, maxDist) {
    let nearest = null;
    let minDist = maxDist;

    // Check enemies first
    for (const e of enemies) {
      if (e.isDead) continue;
      const d = this.position.distanceTo(e.position);
      if (d < minDist) {
        minDist = d;
        nearest = e;
      }
    }

    // Check buildings if no nearby living soldier
    if (!nearest) {
      for (const b of buildings) {
        if (b.isDead) continue;
        const d = this.position.distanceTo(b.position);
        if (d < minDist) {
          minDist = d;
          nearest = b;
        }
      }
    }
    return nearest;
  }

  executeAttack(target, projectileManager, particleSys) {
    this.attackCooldown = this.unitType === 'giant' ? 1.4 : this.unitType === 'knight' ? 0.9 : 0.7;

    if (this.isRanged && projectileManager) {
      // Shoot Necrotic Bone Arrow
      projectileManager.spawnArrow(this.position, target.position, 'minion', this.damage);
      soundFX.playArrowShot();
    } else {
      // Melee attack / Slam
      target.takeDamage(this.damage, 'physical', this);
      if (particleSys) {
        particleSys.spawnBurst(target.position, 'blood', 6);
        particleSys.spawnDamageNumber(target.position, `${this.damage}`, '#a3e635');
      }
      soundFX.playHit();

      // Weapon swing animation
      if (this.mesh.userData.weapon) {
        this.mesh.userData.weapon.rotation.x += 0.8;
        setTimeout(() => {
          if (this.mesh.userData.weapon) this.mesh.userData.weapon.rotation.x -= 0.8;
        }, 180);
      }
    }
  }

  animateWalk(delta) {
    const t = performance.now() * 0.015;
    this.mesh.position.y = Math.abs(Math.sin(t)) * 0.08;
  }
}
