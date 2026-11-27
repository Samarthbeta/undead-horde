import * as THREE from 'three';
import { ModelBuilder } from '../models/ModelBuilder.js';

export class LootItem {
  constructor(type = 'gold', x = 0, z = 0, value = 10, rarity = 'common') {
    this.type = type; // 'gold', 'potion', 'chest'
    this.value = value;
    this.rarity = rarity;
    this.isCollected = false;

    if (type === 'gold') {
      this.mesh = ModelBuilder.createGoldDrop();
    } else if (type === 'chest') {
      this.mesh = ModelBuilder.createLootChest(rarity);
    } else {
      // Potion
      const pGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.35, 6);
      const pMat = new THREE.MeshBasicMaterial({ color: type === 'manaPotion' ? 0x38bdf8 : 0xef4444 });
      this.mesh = new THREE.Mesh(pGeo, pMat);
      this.mesh.position.y = 0.2;
    }

    this.mesh.position.set(x, 0.15, z);
    this.initialY = 0.15;
  }

  update(delta, player, particleSys) {
    if (this.isCollected) return;

    // Bob & Rotate
    this.mesh.rotation.y += delta * 2.5;
    this.mesh.position.y = this.initialY + Math.sin(performance.now() * 0.005) * 0.08;

    // Magnetize to player
    const dist = this.mesh.position.distanceTo(player.position);
    if (dist <= 3.8) {
      const dir = new THREE.Vector3().subVectors(player.position, this.mesh.position).normalize();
      this.mesh.position.addScaledVector(dir, 12.0 * delta);

      if (dist <= 0.8) {
        this.collect(player, particleSys);
      }
    }
  }

  collect(player, particleSys) {
    this.isCollected = true;
    if (this.type === 'gold') {
      player.addGold(this.value, particleSys);
    } else if (this.type === 'potion') {
      const heal = 60;
      player.hp = Math.min(player.maxHp, player.hp + heal);
      particleSys.spawnDamageNumber(player.position, `+${heal} HP`, '#4ade80');
      particleSys.spawnBurst(player.position, 'green', 10);
    } else if (this.type === 'manaPotion') {
      const mana = 50;
      player.mana = Math.min(player.maxMana, player.mana + mana);
      particleSys.spawnDamageNumber(player.position, `+${mana} Mana`, '#38bdf8');
      particleSys.spawnBurst(player.position, 'green', 10);
    } else if (this.type === 'chest') {
      // Equipment drop
      const bonusGold = Math.floor(Math.random() * 40 + 20);
      player.addGold(bonusGold, particleSys);
      particleSys.spawnDamageNumber(player.position, `LOOT CHEST UNLOCKED!`, '#f59e0b');
      particleSys.spawnBurst(player.position, 'gold', 20);
    }
  }

  get position() {
    return this.mesh.position;
  }
}
