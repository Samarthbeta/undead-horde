import * as THREE from 'three';
import { ModelBuilder } from '../models/ModelBuilder.js';

export class Corpse {
  constructor(unitType = 'peasant', x = 0, z = 0) {
    this.unitType = unitType;
    this.mesh = ModelBuilder.createCorpse(unitType);
    this.mesh.position.set(x, 0, z);

    // Map living unit to resurrectable minion type
    this.minionType = this.resolveMinionType(unitType);
    this.lifeTime = 45.0; // Corpses last 45 seconds before decaying
    this.isConsumed = false;
  }

  resolveMinionType(unitType) {
    switch (unitType) {
      case 'peasant': return 'skeleton';
      case 'archer': return 'archer';
      case 'guard': return 'knight';
      case 'paladin': return 'knight';
      case 'bear': return 'bear';
      case 'giant': return 'giant';
      case 'highPaladinBoss': return 'giant';
      default: return 'skeleton';
    }
  }

  update(delta) {
    this.lifeTime -= delta;

    // Bobbing soul wisp animation
    const wisp = this.mesh.userData.wisp;
    if (wisp) {
      wisp.position.y = 0.6 + Math.sin(performance.now() * 0.005) * 0.15;
    }

    // Pulsating rune
    const rune = this.mesh.userData.rune;
    if (rune) {
      rune.rotation.z += delta * 0.8;
    }

    return this.lifeTime > 0 && !this.isConsumed;
  }

  get position() {
    return this.mesh.position;
  }
}
