import * as THREE from 'three';
import { soundFX } from '../audio/SoundFX.js';

export class CombatSystem {
  constructor(scene, particleSys, camera) {
    this.scene = scene;
    this.particleSys = particleSys;
    this.camera = camera;
  }

  // Player Melee / Staff Strike
  handlePlayerMelee(player, enemies, buildings) {
    if (player.cooldowns.attack > 0) return;
    player.triggerSwing();

    // Damage arc in front of player
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(player.mesh.quaternion);
    const attackRange = 2.4;
    const damage = player.meleeDamage;

    // Check enemies
    enemies.forEach(e => {
      if (e.isDead) return;
      const toTarget = new THREE.Vector3().subVectors(e.position, player.position);
      const dist = toTarget.length();
      if (dist <= attackRange + e.radius) {
        toTarget.normalize();
        const dot = forward.dot(toTarget);
        if (dot > 0.3) {
          e.takeDamage(damage, 'melee', player);
          this.particleSys.spawnBurst(e.position, 'blood', 8);
          this.particleSys.spawnDamageNumber(e.position, `${damage}`, '#ffffff');
          this.camera.shake(0.18, 0.15);
        }
      }
    });

    // Check buildings
    buildings.forEach(b => {
      if (b.isDead) return;
      const toTarget = new THREE.Vector3().subVectors(b.position, player.position);
      const dist = toTarget.length();
      if (dist <= attackRange + b.radius) {
        b.takeDamage(damage, 'melee', player);
        this.particleSys.spawnBurst(b.position, 'smoke', 6);
        this.particleSys.spawnDamageNumber(b.position, `${damage}`, '#e2e8f0');
        this.camera.shake(0.2, 0.15);
      }
    });
  }

  // Death Bolt / Bone Spear (Q Key)
  castDeathBolt(player, targetPos, projectileManager) {
    if (player.cooldowns.ability1 > 0 || player.mana < 22) return false;
    player.mana -= 22;
    player.cooldowns.ability1 = 1.8;

    projectileManager.spawnDeathBolt(player.position, targetPos, player.spellDamage);
    soundFX.playDeathBolt();
    this.particleSys.spawnBurst(player.position, 'green', 8);
    return true;
  }

  // Corpse Explosion (E Key)
  castCorpseExplosion(player, targetPos, corpses, enemies, buildings) {
    if (player.cooldowns.ability2 > 0 || player.mana < 35) return false;

    // Find corpses within 10m of cursor or player
    const center = targetPos || player.position;
    const validCorpses = corpses.filter(c => !c.isConsumed && c.position.distanceTo(center) <= 9.0);

    if (validCorpses.length === 0) {
      this.particleSys.spawnDamageNumber(player.position, 'No corpses in range!', '#94a3b8');
      return false;
    }

    player.mana -= 35;
    player.cooldowns.ability2 = 2.8;
    soundFX.playCorpseExplosion();
    this.camera.shake(0.5, 0.35);

    const explosionDamage = Math.floor(player.spellDamage * 1.6);

    validCorpses.forEach(c => {
      c.isConsumed = true;
      this.particleSys.spawnBurst(c.position, 'green', 28);
      this.particleSys.spawnBurst(c.position, 'smoke', 14);

      // Damage nearby living enemies
      enemies.forEach(e => {
        if (e.isDead) return;
        const d = e.position.distanceTo(c.position);
        if (d <= 5.5) {
          const dmg = Math.floor(explosionDamage * (1 - d / 7.0));
          e.takeDamage(dmg, 'necrotic', player);
          this.particleSys.spawnDamageNumber(e.position, `${dmg}`, '#a855f7');
        }
      });

      // Damage nearby buildings
      buildings.forEach(b => {
        if (b.isDead) return;
        const d = b.position.distanceTo(c.position);
        if (d <= 6.5) {
          b.takeDamage(explosionDamage, 'necrotic', player);
          this.particleSys.spawnDamageNumber(b.position, `${explosionDamage}`, '#a855f7');
        }
      });
    });

    return true;
  }
}
