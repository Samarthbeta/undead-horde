import * as THREE from 'three';
import { GameCamera } from './engine/Camera.js';
import { ParticleSystem } from './engine/ParticleSystem.js';
import { Input } from './engine/Input.js';
import { CombatSystem } from './systems/CombatSystem.js';
import { HordeSystem } from './systems/HordeSystem.js';
import { WorldMap } from './world/WorldMap.js';
import { Player } from './entities/Player.js';
import { Corpse } from './entities/Corpse.js';
import { LootItem } from './entities/LootItem.js';
import { Projectile } from './entities/Projectile.js';
import { Enemy } from './entities/Enemy.js';
import { HUD } from './ui/HUD.js';
import { InventoryUI } from './ui/InventoryUI.js';
import { TouchControls } from './ui/TouchControls.js';
import { soundFX } from './audio/SoundFX.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0f17);
    this.scene.fog = new THREE.FogExp2(0x0c0f17, 0.016);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    this.initLights();

    // Core Components
    this.cameraController = new GameCamera(this.renderer);
    this.particleSys = new ParticleSystem(this.scene);
    this.input = new Input(this.cameraController, this.canvas);
    this.combatSys = new CombatSystem(this.scene, this.particleSys, this.cameraController);
    this.hordeSys = new HordeSystem(this.scene);
    this.worldMap = new WorldMap(this.scene);

    // Entities Arrays
    this.enemies = [];
    this.buildings = [];
    this.corpses = [];
    this.lootItems = [];
    this.projectiles = [];
    this.boss = null;

    // Projectile Manager Helper
    this.projectileManager = {
      spawnArrow: (start, target, team, damage) => {
        const p = new Projectile(start, target, team, damage, 'arrow');
        this.scene.add(p.mesh);
        this.projectiles.push(p);
      },
      spawnDeathBolt: (start, target, damage) => {
        const p = new Projectile(start, target, 'minion', damage, 'deathBolt');
        this.scene.add(p.mesh);
        this.projectiles.push(p);
      }
    };

    // Instantiate Player
    this.player = new Player(0, 0);
    this.scene.add(this.player.mesh);

    // UI Controllers
    this.hud = new HUD();
    this.inventoryUI = new InventoryUI(this.player, this.hordeSys);
    this.touchControls = new TouchControls(this.input);

    // Reanimation Ground Reticle
    const reticleGeo = new THREE.RingGeometry(8.2, 8.5, 32);
    const reticleMat = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35
    });
    this.reanimateReticle = new THREE.Mesh(reticleGeo, reticleMat);
    this.reanimateReticle.rotation.x = -Math.PI / 2;
    this.reanimateReticle.position.y = 0.05;
    this.scene.add(this.reanimateReticle);

    // Game Progression
    this.currentZone = 0; // 0 = Crypt, 1 = Oakhaven, 2 = Silverwood, 3 = Citadel
    this.conqueredZones = { 1: false, 2: false, 3: false };
    this.zoneInfo = null;

    this.lastTime = performance.now();
    this.initAudioTrigger();

    // Start in Crypt Sanctuary
    this.loadZone(0);

    // Start main game loop
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  initLights() {
    // Soft Ambient Moonlight
    const ambient = new THREE.AmbientLight(0x404860, 1.2);
    this.scene.add(ambient);

    // Directional Sunlight with Shadows
    this.sun = new THREE.DirectionalLight(0xdde8ff, 1.8);
    this.sun.position.set(25, 45, 20);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.width = 2048;
    this.sun.shadow.mapSize.height = 2048;
    this.sun.shadow.camera.near = 10;
    this.sun.shadow.camera.far = 100;
    this.sun.shadow.camera.left = -40;
    this.sun.shadow.camera.right = 40;
    this.sun.shadow.camera.top = 40;
    this.sun.shadow.camera.bottom = -40;
    this.scene.add(this.sun);
  }

  initAudioTrigger() {
    const unlock = () => {
      soundFX.init();
      soundFX.startBGM();
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);

    const soundBtn = document.getElementById('btn-toggle-sound');
    if (soundBtn) {
      soundBtn.onclick = () => {
        const muted = soundFX.toggleMute();
        soundBtn.textContent = muted ? '🔇' : '🔊';
      };
    }
  }

  loadZone(zoneId) {
    this.currentZone = zoneId;

    // Clear active non-player entities
    this.enemies.forEach(e => this.scene.remove(e.mesh));
    this.enemies = [];
    this.buildings.forEach(b => this.scene.remove(b.mesh));
    this.buildings = [];
    this.corpses.forEach(c => this.scene.remove(c.mesh));
    this.corpses = [];
    this.lootItems.forEach(l => this.scene.remove(l.mesh));
    this.lootItems = [];
    this.projectiles.forEach(p => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.boss = null;

    if (zoneId === 0) {
      this.zoneInfo = this.worldMap.loadCrypt(this.enemies, this.buildings);
    } else if (zoneId === 1) {
      this.zoneInfo = this.worldMap.loadZone1(this.enemies, this.buildings);
    } else if (zoneId === 2) {
      this.zoneInfo = this.worldMap.loadZone2(this.enemies, this.buildings);
    } else if (zoneId === 3) {
      this.zoneInfo = this.worldMap.loadZone3(this.enemies, this.buildings);
      // Locate Boss
      this.boss = this.enemies.find(e => e.unitType === 'highPaladinBoss');
    }

    // Reposition player
    if (this.zoneInfo.playerStart) {
      this.player.mesh.position.copy(this.zoneInfo.playerStart);
    }

    // Rally horde to new position
    this.hordeSys.minions.forEach(m => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 2.5 + 1.5;
      m.mesh.position.set(this.player.position.x + Math.cos(angle) * dist, 0, this.player.position.z + Math.sin(angle) * dist);
    });

    this.particleSys.clear();
    this.particleSys.spawnBurst(this.player.position, 'green', 20);
  }

  handlePortalInteractions() {
    // If in Crypt (Zone 0), portal at (0, 0, -12) teleports to current conquest zone
    if (this.currentZone === 0) {
      if (this.player.position.distanceTo(new THREE.Vector3(0, 0, -12)) <= 2.8) {
        // Find next unconquered zone or Zone 1
        const nextZone = !this.conqueredZones[1] ? 1 : !this.conqueredZones[2] ? 2 : 3;
        soundFX.playReanimate();
        this.loadZone(nextZone);
        return;
      }

      // In Crypt: Touching Summoning Pit at (0, 0, 8) summons free starter skeleton if room in horde
      if (this.player.position.distanceTo(new THREE.Vector3(0, 0, 8)) <= 2.2) {
        if (this.hordeSys.getCurrentCommandCost() < this.player.commandCap) {
          const fakeCorpse = { minionType: 'skeleton', position: this.player.position.clone().add(new THREE.Vector3(0, 0, 1.5)), isConsumed: false };
          this.hordeSys.reanimateNearbyCorpses(this.player, [fakeCorpse], this.particleSys);
        }
      }
    } else {
      // In Zone 1/2/3: Return portal is near start (Z around +22)
      const cryptPortalPos = this.currentZone === 1
        ? new THREE.Vector3(0, 0, 22)
        : this.currentZone === 2
        ? new THREE.Vector3(0, 0, 24)
        : new THREE.Vector3(0, 0, 26);

      if (this.player.position.distanceTo(cryptPortalPos) <= 2.8) {
        soundFX.playReanimate();
        this.loadZone(0); // Return to Crypt
      }
    }
  }

  checkZoneCompletion() {
    if (this.currentZone === 0) return;

    // Check if all buildings in zone are destroyed
    const activeBuildings = this.buildings.filter(b => !b.isDead);

    if (this.currentZone === 1 && activeBuildings.length === 0 && !this.conqueredZones[1]) {
      this.conqueredZones[1] = true;
      this.particleSys.spawnDamageNumber(this.player.position, 'OAKHAVEN CONQUERED! Return to Crypt Portal.', '#22c55e');
      this.player.addXP(200, this.particleSys);
      this.player.addGold(80, this.particleSys);
      soundFX.playLevelUp();
    } else if (this.currentZone === 2 && activeBuildings.length === 0 && !this.conqueredZones[2]) {
      this.conqueredZones[2] = true;
      this.particleSys.spawnDamageNumber(this.player.position, 'SILVERWOOD CONQUERED! Return to Crypt Portal.', '#22c55e');
      this.player.addXP(350, this.particleSys);
      this.player.addGold(120, this.particleSys);
      soundFX.playLevelUp();
    } else if (this.currentZone === 3 && this.boss && this.boss.isDead && !this.conqueredZones[3]) {
      this.conqueredZones[3] = true;
      this.particleSys.spawnDamageNumber(this.player.position, 'VICTORY! THE KINGDOM HAS FALLEN TO YOUR HORDE!', '#fbbf24');
      this.player.addXP(1000, this.particleSys);
      this.player.addGold(500, this.particleSys);
      soundFX.playLevelUp();
    }
  }

  handlePlayerDeath() {
    this.particleSys.spawnBurst(this.player.position, 'green', 40);
    this.particleSys.spawnDamageNumber(this.player.position, 'THE NECROMANCER RISES ANEW IN THE CRYPT', '#ef4444');
    this.player.hp = this.player.maxHp;
    this.player.mana = this.player.maxMana;
    this.player.isDead = false;
    soundFX.playReanimate();
    this.loadZone(0); // Teleport back to safety of the Crypt
  }

  loop(currentTime) {
    requestAnimationFrame(this.loop);

    const delta = Math.min((currentTime - this.lastTime) * 0.001, 0.08);
    this.lastTime = currentTime;

    // 1. Process Input & Player Actions
    if (!this.player.isDead) {
      this.player.update(delta, this.input, this.cameraController);

      // Strike / Attack (LMB / Space)
      if (this.input.consumeAction('attack')) {
        this.combatSys.handlePlayerMelee(this.player, this.enemies, this.buildings);
      }

      // Reanimate (R / RMB)
      if (this.input.consumeAction('reanimate')) {
        this.hordeSys.reanimateNearbyCorpses(this.player, this.corpses, this.particleSys);
      }

      // Death Bolt (Q)
      if (this.input.consumeAction('ability1')) {
        this.combatSys.castDeathBolt(this.player, this.input.mouse.groundPos, this.projectileManager);
      }

      // Corpse Explosion (E)
      if (this.input.consumeAction('ability2')) {
        this.combatSys.castCorpseExplosion(this.player, this.input.mouse.groundPos, this.corpses, this.enemies, this.buildings);
      }

      // Command Attack (F)
      if (this.input.consumeAction('command')) {
        // Find nearest target to cursor
        let target = null;
        let minDist = 4.0;
        this.enemies.concat(this.buildings).forEach(e => {
          if (e.isDead) return;
          const d = e.position.distanceTo(this.input.mouse.groundPos);
          if (d < minDist) {
            minDist = d;
            target = e;
          }
        });
        if (target) {
          this.hordeSys.commandHordeAttack(target, this.particleSys);
        } else {
          this.hordeSys.commandHordeAttack({ position: this.input.mouse.groundPos.clone() }, this.particleSys);
        }
      }

      // Rally Horde (G)
      if (this.input.consumeAction('rally')) {
        this.hordeSys.commandHordeRally(this.player, this.particleSys);
      }

      // Toggle Inventory (I)
      if (this.input.consumeAction('inventory')) {
        this.inventoryUI.toggle();
      }

      // Teleport to Crypt (T)
      if (this.input.consumeAction('crypt')) {
        soundFX.playReanimate();
        this.loadZone(0);
      }

      // Portal triggers
      this.handlePortalInteractions();
    } else {
      this.handlePlayerDeath();
    }

    // 2. Update Horde System (Minions)
    this.hordeSys.update(delta, this.player, this.enemies, this.buildings, this.projectileManager, this.particleSys);

    // 3. Update Living Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.isDead) {
        // Spawn Corpse
        const corpse = new Corpse(e.unitType, e.position.x, e.position.z);
        this.scene.add(corpse.mesh);
        this.corpses.push(corpse);

        // Spawn Gold & Loot
        const loot = new LootItem('gold', e.position.x, e.position.z, e.goldDrop);
        this.scene.add(loot.mesh);
        this.lootItems.push(loot);

        // Occasional Chest or Potion drop
        if (Math.random() < 0.25) {
          const potionType = Math.random() > 0.5 ? 'potion' : 'manaPotion';
          const p = new LootItem(potionType, e.position.x + 0.4, e.position.z + 0.4);
          this.scene.add(p.mesh);
          this.lootItems.push(p);
        }

        this.player.addXP(e.xpDrop, this.particleSys);
        this.particleSys.spawnBurst(e.position, 'blood', 14);

        this.scene.remove(e.mesh);
        this.enemies.splice(i, 1);
        continue;
      }
      e.update(delta, this.player, this.hordeSys.minions, this.projectileManager, this.particleSys, this.enemies);
    }

    // 4. Update Buildings
    const spawnCallback = (type, x, z) => {
      const e = new Enemy(type, x, z);
      this.scene.add(e.mesh);
      this.enemies.push(e);
      this.particleSys.spawnBurst(new THREE.Vector3(x, 0.5, z), 'smoke', 8);
    };

    for (let i = this.buildings.length - 1; i >= 0; i--) {
      const b = this.buildings[i];
      if (b.isDead) {
        // Building Collapsed!
        this.particleSys.spawnBurst(b.position, 'smoke', 35);
        this.cameraController.shake(0.4, 0.3);
        this.player.addXP(b.xpReward, this.particleSys);
        this.player.addGold(b.goldReward, this.particleSys);

        // Drop Loot Chest
        const chest = new LootItem('chest', b.position.x, b.position.z, 50, 'rare');
        this.scene.add(chest.mesh);
        this.lootItems.push(chest);

        this.scene.remove(b.mesh);
        this.buildings.splice(i, 1);
        continue;
      }
      b.update(delta, this.player, this.hordeSys.minions, spawnCallback, this.projectileManager, this.particleSys, this.cameraController);
    }

    // 5. Update Corpses
    for (let i = this.corpses.length - 1; i >= 0; i--) {
      const c = this.corpses[i];
      const alive = c.update(delta);
      if (!alive) {
        this.scene.remove(c.mesh);
        this.corpses.splice(i, 1);
      }
    }

    // 6. Update Loot Items
    for (let i = this.lootItems.length - 1; i >= 0; i--) {
      const loot = this.lootItems[i];
      loot.update(delta, this.player, this.particleSys);
      if (loot.isCollected) {
        this.scene.remove(loot.mesh);
        this.lootItems.splice(i, 1);
      }
    }

    // 7. Update Projectiles
    const allTargets = this.enemies.concat(this.buildings).concat([this.player]).concat(this.hordeSys.minions);
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(delta, allTargets, this.particleSys);
      if (p.isDead) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    // 8. Update Camera & Sun following Player
    this.cameraController.follow(this.player.position, delta);
    this.sun.position.set(this.player.position.x + 25, 45, this.player.position.z + 20);
    this.sun.target = this.player.mesh;

    // Reticle follows player and pulses
    if (this.reanimateReticle) {
      this.reanimateReticle.position.x = this.player.position.x;
      this.reanimateReticle.position.z = this.player.position.z;
      const pulse = 0.3 + 0.15 * Math.sin(Date.now() * 0.005);
      this.reanimateReticle.material.opacity = pulse;
    }

    // 9. Update Particle System & Floating Numbers
    this.particleSys.update(delta, this.cameraController.camera);

    // 10. Check Zone Objectives
    this.checkZoneCompletion();

    // 11. Update HUD
    this.hud.update(this.player, this.hordeSys, this.zoneInfo, this.boss);

    // 12. Render 3D Scene
    this.renderer.render(this.scene, this.cameraController.camera);
  }
}

// Start Game on Page Load
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
