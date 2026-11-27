import * as THREE from 'three';
import { Minion } from '../entities/Minion.js';
import { soundFX } from '../audio/SoundFX.js';

export class HordeSystem {
  constructor(scene) {
    this.scene = scene;
    this.minions = [];
  }

  getCurrentCommandCost() {
    let cost = 0;
    this.minions.forEach(m => {
      if (!m.isDead) cost += m.cost;
    });
    return cost;
  }

  reanimateNearbyCorpses(player, corpses, particleSys) {
    const currentCost = this.getCurrentCommandCost();
    const availableCap = player.commandCap - currentCost;

    if (availableCap <= 0) {
      if (particleSys) {
        particleSys.spawnDamageNumber(player.position, 'Horde Cap Full!', '#ef4444');
      }
      return 0;
    }

    // Find nearby corpses within 8.5m
    const nearby = corpses.filter(c => !c.isConsumed && c.position.distanceTo(player.position) <= 8.5);

    if (nearby.length === 0) {
      if (particleSys) {
        particleSys.spawnDamageNumber(player.position, 'No corpses nearby!', '#94a3b8');
      }
      return 0;
    }

    // Prioritize high-tier units (giants, bears, knights)
    const costMap = { giant: 5, bear: 3, knight: 2, archer: 1, skeleton: 1 };
    nearby.sort((a, b) => (costMap[b.minionType] || 1) - (costMap[a.minionType] || 1));

    let raisedCount = 0;
    let runningCap = availableCap;

    for (const c of nearby) {
      const minionCost = costMap[c.minionType] || 1;
      if (runningCap >= minionCost) {
        runningCap -= minionCost;
        c.isConsumed = true;

        // Spawn Minion with player bonuses
        const minion = new Minion(c.minionType, c.position.x, c.position.z, {
          undeadMight: player.undeadMight
        });

        this.scene.add(minion.mesh);
        this.minions.push(minion);

        if (particleSys) {
          particleSys.spawnReanimateWave(c.position);
          particleSys.spawnDamageNumber(c.position, `Rise, ${c.minionType}!`, '#34d399');
        }

        raisedCount++;
      }
    }

    if (raisedCount > 0) {
      soundFX.playReanimate();
    }
    return raisedCount;
  }

  commandHordeAttack(target, particleSys) {
    if (!target) return;
    this.minions.forEach(m => {
      if (!m.isDead) {
        m.target = target;
        m.state = 'attack';
      }
    });
    if (particleSys) {
      particleSys.spawnDamageNumber(target.position, 'HORDE: ATTACK!', '#f59e0b');
    }
  }

  commandHordeRally(player, particleSys) {
    this.minions.forEach(m => {
      if (!m.isDead) {
        m.target = null;
        m.state = 'follow';
      }
    });
    if (particleSys) {
      particleSys.spawnDamageNumber(player.position, 'HORDE: RALLY!', '#38bdf8');
    }
  }

  update(delta, player, enemies, buildings, projectileManager, particleSys) {
    for (let i = this.minions.length - 1; i >= 0; i--) {
      const m = this.minions[i];
      if (m.isDead) {
        if (particleSys) {
          particleSys.spawnBurst(m.position, 'green', 12);
        }
        this.scene.remove(m.mesh);
        this.minions.splice(i, 1);
        continue;
      }
      m.update(delta, player, enemies, buildings, projectileManager, particleSys);
    }
  }

  clear() {
    this.minions.forEach(m => this.scene.remove(m.mesh));
    this.minions = [];
  }
}
