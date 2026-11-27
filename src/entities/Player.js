import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ModelBuilder } from '../models/ModelBuilder.js';
import { soundFX } from '../audio/SoundFX.js';

export class Player extends Entity {
  constructor(x = 0, z = 0) {
    const mesh = ModelBuilder.createNecromancer();
    mesh.position.set(x, 0, z);
    super(mesh, 200, 'player', 0.6);

    // RPG Stats
    this.level = 1;
    this.xp = 0;
    this.maxXp = 100;
    this.gold = 50;

    this.maxMana = 100;
    this.mana = 100;
    this.manaRegen = 6.0; // per second
    this.hpRegen = 2.0;

    this.commandCap = 8;
    this.speed = 6.8;

    this.meleeDamage = 25;
    this.spellDamage = 45;

    // Stat Point Allocations
    this.statPoints = 0;
    this.commandMastery = 0;
    this.necromancy = 0;
    this.undeadMight = 0;
    this.dreadLord = 0;

    // Cooldown timers
    this.cooldowns = {
      attack: 0,
      dash: 0,
      ability1: 0, // Death Bolt
      ability2: 0, // Corpse Explosion
      reanimate: 0
    };

    this.isDashing = false;
    this.dashTimer = 0;
    this.dashDirection = new THREE.Vector3();

    // Staff swing animation state
    this.swingTimer = 0;

    // Equipped Gear
    this.equipment = {
      weapon: { id: 'w1', name: 'Apprentice Bone Staff', damage: 25, rarity: 'common' },
      tome: { id: 't1', name: 'Tome of Reanimation', spellPower: 10, rarity: 'common' },
      ring: { id: 'r1', name: 'Bone Ring', commandBonus: 2, rarity: 'common' }
    };
    this.recalculateStats();
  }

  recalculateStats() {
    this.commandCap = 8 + (this.commandMastery * 2) + (this.equipment.ring ? this.equipment.ring.commandBonus || 0 : 0);
    this.maxHp = 200 + (this.dreadLord * 30);
    this.meleeDamage = 25 + (this.dreadLord * 6) + (this.equipment.weapon ? this.equipment.weapon.damage || 0 : 0);
    this.spellDamage = 45 + (this.necromancy * 12) + (this.equipment.tome ? this.equipment.tome.spellPower || 0 : 0);
  }

  addXP(amount, particleSys) {
    this.xp += amount;
    if (particleSys) {
      particleSys.spawnDamageNumber(this.position, `+${amount} XP`, '#38bdf8');
    }
    while (this.xp >= this.maxXp) {
      this.xp -= this.maxXp;
      this.level++;
      this.maxXp = Math.floor(this.maxXp * 1.45);
      this.statPoints++;
      this.hp = this.maxHp;
      this.mana = this.maxMana;
      soundFX.playLevelUp();
      if (particleSys) {
        particleSys.spawnDamageNumber(this.position, `LEVEL UP! (Lv ${this.level})`, '#ffd700');
        particleSys.spawnBurst(this.position, 'gold', 24);
      }
    }
  }

  addGold(amount, particleSys) {
    this.gold += amount;
    soundFX.playGold();
    if (particleSys) {
      particleSys.spawnDamageNumber(this.position, `+${amount} Gold`, '#fbbf24');
    }
  }

  update(delta, input, camera) {
    // Regenerate HP & Mana
    if (this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.hpRegen * delta);
    }
    if (this.mana < this.maxMana) {
      this.mana = Math.min(this.maxMana, this.mana + this.manaRegen * delta);
    }

    // Cooldown ticks
    for (const key in this.cooldowns) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] = Math.max(0, this.cooldowns[key] - delta);
      }
    }

    // Handle Dash
    if (this.isDashing) {
      this.dashTimer -= delta;
      this.mesh.position.addScaledVector(this.dashDirection, 18.0 * delta);
      if (this.dashTimer <= 0) {
        this.isDashing = false;
      }
    } else {
      // Normal Movement
      const move = input.getMovementVector();
      if (move.lengthSq() > 0) {
        this.mesh.position.x += move.x * this.speed * delta;
        this.mesh.position.z += move.y * this.speed * delta;

        // Bobbing walking animation
        const t = performance.now() * 0.012;
        this.mesh.position.y = Math.abs(Math.sin(t)) * 0.12;
      } else {
        this.mesh.position.y = 0;
      }

      // Rotate towards aim/ground cursor
      const lookTarget = new THREE.Vector3(input.mouse.groundPos.x, this.mesh.position.y, input.mouse.groundPos.z);
      this.mesh.lookAt(lookTarget);
    }

    // Staff swing animation decay
    if (this.swingTimer > 0) {
      this.swingTimer -= delta;
      const staff = this.mesh.userData.staff;
      if (staff) {
        staff.rotation.x = Math.sin(this.swingTimer * 18) * 0.9;
      }
    } else {
      const staff = this.mesh.userData.staff;
      if (staff) staff.rotation.x = 0;
    }

    // Trigger Dash (Space)
    if (input.consumeAction('dash') && this.cooldowns.dash <= 0 && this.mana >= 15) {
      this.mana -= 15;
      this.cooldowns.dash = 1.4;
      this.isDashing = true;
      this.dashTimer = 0.22;

      const move = input.getMovementVector();
      if (move.lengthSq() > 0) {
        this.dashDirection.set(move.x, 0, move.y).normalize();
      } else {
        // Dash towards cursor
        this.dashDirection.subVectors(input.mouse.groundPos, this.mesh.position).setY(0).normalize();
      }
      soundFX.playDash();
    }
  }

  triggerSwing() {
    this.swingTimer = 0.25;
    this.cooldowns.attack = 0.32;
    soundFX.playMelee();
  }
}
