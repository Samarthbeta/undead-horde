import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ModelBuilder } from '../models/ModelBuilder.js';
import { soundFX } from '../audio/SoundFX.js';

export class Building extends Entity {
  constructor(type = 'farmhouse', x = 0, z = 0) {
    let mesh;
    let maxHp = 250;
    let radius = 1.8;
    let xpReward = 50;
    let goldReward = 20;

    if (type === 'farmhouse') {
      mesh = ModelBuilder.createFarmhouse();
      maxHp = 250;
      radius = 1.8;
      xpReward = 60;
      goldReward = 25;
    } else if (type === 'watchtower') {
      mesh = ModelBuilder.createWatchtower();
      maxHp = 350;
      radius = 1.5;
      xpReward = 80;
      goldReward = 35;
    } else if (type === 'barracks') {
      mesh = ModelBuilder.createBarracks();
      maxHp = 500;
      radius = 2.4;
      xpReward = 120;
      goldReward = 50;
    } else if (type === 'holyShrine') {
      mesh = ModelBuilder.createHolyShrine();
      maxHp = 600;
      radius = 2.0;
      xpReward = 150;
      goldReward = 75;
    } else if (type === 'fortressGate') {
      mesh = ModelBuilder.createFortressGate();
      maxHp = 1000;
      radius = 3.0;
      xpReward = 250;
      goldReward = 100;
    }

    mesh.position.set(x, 0, z);
    super(mesh, maxHp, 'enemy', radius);

    this.buildingType = type;
    this.xpReward = xpReward;
    this.goldReward = goldReward;

    this.spawnTimer = 0;
    this.attackTimer = 0;
  }

  update(delta, player, minions, enemySpawnCallback, projectileManager, particleSys, camera) {
    if (this.isDead) return;

    // Watchtower shooting arrows
    if (this.buildingType === 'watchtower') {
      this.attackTimer += delta;
      if (this.attackTimer >= 1.6 && projectileManager) {
        // Find nearest target (player or minion within 14m)
        let target = player;
        let minDist = this.position.distanceTo(player.position);

        for (const m of minions) {
          if (m.isDead) continue;
          const d = this.position.distanceTo(m.position);
          if (d < minDist) {
            minDist = d;
            target = m;
          }
        }

        if (minDist <= 14.0) {
          const spawnPos = this.position.clone().add(new THREE.Vector3(0, 5.2, 0));
          projectileManager.spawnArrow(spawnPos, target.position, 'enemy', 18);
          soundFX.playArrowShot();
          this.attackTimer = 0;
        }
      }
    }

    // Spawner buildings (Farmhouse & Barracks spawn defenders)
    if (this.buildingType === 'farmhouse' || this.buildingType === 'barracks') {
      this.spawnTimer += delta;
      const interval = this.buildingType === 'farmhouse' ? 9.0 : 8.0;
      if (this.spawnTimer >= interval && enemySpawnCallback) {
        // Only spawn if player is within 25m
        if (this.position.distanceTo(player.position) < 25.0) {
          const spawnType = this.buildingType === 'farmhouse'
            ? (Math.random() > 0.4 ? 'peasant' : 'guard')
            : (Math.random() > 0.5 ? 'guard' : 'archer');
          const spawnX = this.position.x + (Math.random() - 0.5) * 3.5;
          const spawnZ = this.position.z + 2.5;
          enemySpawnCallback(spawnType, spawnX, spawnZ);
          this.spawnTimer = 0;
        }
      }
    }
  }

  onDeath(attacker) {
    soundFX.playBuildingCollapse();
  }
}
