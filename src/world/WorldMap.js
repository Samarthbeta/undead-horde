import * as THREE from 'three';
import { ModelBuilder } from '../models/ModelBuilder.js';
import { Enemy } from '../entities/Enemy.js';
import { Building } from '../entities/Building.js';

export class WorldMap {
  constructor(scene) {
    this.scene = scene;
    this.environmentObjects = [];
    this.ground = null;
  }

  clear() {
    this.environmentObjects.forEach(obj => this.scene.remove(obj));
    this.environmentObjects = [];
    if (this.ground) {
      this.scene.remove(this.ground);
      this.ground = null;
    }
  }

  buildGround(color = 0x2e4228, size = 180) {
    const geo = new THREE.PlaneGeometry(size, size, 16, 16);
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.9,
      metalness: 0.1
    });
    this.ground = new THREE.Mesh(geo, mat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
  }

  addSceneryTree(x, z, scale = 1.0) {
    const group = new THREE.Group();
    // Trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25 * scale, 0.35 * scale, 1.8 * scale, 6),
      ModelBuilder.materials.wood
    );
    trunk.position.y = 0.9 * scale;
    trunk.castShadow = true;
    group.add(trunk);

    // Leaves / Foliage
    const foliage = new THREE.Mesh(
      new THREE.ConeGeometry(1.6 * scale, 3.2 * scale, 7),
      new THREE.MeshStandardMaterial({ color: 0x1d3d1f, roughness: 0.8 })
    );
    foliage.position.y = 2.8 * scale;
    foliage.castShadow = true;
    group.add(foliage);

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.environmentObjects.push(group);
  }

  addSceneryRock(x, z, scale = 1.0) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.8 * scale),
      ModelBuilder.materials.stone
    );
    rock.position.set(x, 0.4 * scale, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    this.scene.add(rock);
    this.environmentObjects.push(rock);
  }

  // --- BUILD ZONE 0: THE CRYPT (HUB SANCTUARY) ---
  loadCrypt(enemies, buildings) {
    this.clear();
    this.buildGround(0x181a1f, 80);

    // Stone Pillars
    for (let x of [-8, 8]) {
      for (let z of [-8, 0, 8]) {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.6, 0.7, 5.0, 8),
          ModelBuilder.materials.darkStone
        );
        pillar.position.set(x, 2.5, z);
        pillar.castShadow = true;
        this.scene.add(pillar);
        this.environmentObjects.push(pillar);

        // Torch Light on Pillar
        const torch = new THREE.PointLight(0x00ff88, 1.5, 6);
        torch.position.set(x * 0.9, 3.5, z);
        this.scene.add(torch);
        this.environmentObjects.push(torch);
      }
    }

    // Portal to Surface in Center-North
    const portal = ModelBuilder.createCryptEntrance();
    portal.position.set(0, 0, -12);
    this.scene.add(portal);
    this.environmentObjects.push(portal);

    // Tomb of Spawning in Center-South (Spawn starter skeletons)
    const tomb = ModelBuilder.createSummoningPit();
    tomb.position.set(0, 0, 8);
    this.scene.add(tomb);
    this.environmentObjects.push(tomb);

    return {
      playerStart: new THREE.Vector3(0, 0, 0),
      zoneName: 'The Undead Crypt',
      zoneGoal: 'Sanctuary: Use the Summoning Pit to raise free minions or step into the Portal to conquer the surface!'
    };
  }

  // --- BUILD ZONE 1: OAKHAVEN OUTSKIRTS ---
  loadZone1(enemies, buildings) {
    this.clear();
    this.buildGround(0x283820, 140);

    // Add trees and rocks around perimeter
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * Math.PI * 2;
      const dist = Math.random() * 20 + 40;
      this.addSceneryTree(Math.cos(angle) * dist, Math.sin(angle) * dist, Math.random() * 0.6 + 0.8);
      if (i % 2 === 0) {
        this.addSceneryRock(Math.cos(angle) * (dist - 5), Math.sin(angle) * (dist - 5), Math.random() * 0.7 + 0.5);
      }
    }

    // Crypt Portal back to sanctuary (near start)
    const cryptReturn = ModelBuilder.createCryptEntrance();
    cryptReturn.position.set(0, 0, 22);
    this.scene.add(cryptReturn);
    this.environmentObjects.push(cryptReturn);

    // 4 Farmhouses
    const farmPositions = [
      [-12, -8],
      [14, -10],
      [-15, -24],
      [12, -26]
    ];
    farmPositions.forEach(([x, z]) => {
      const b = new Building('farmhouse', x, z);
      this.scene.add(b.mesh);
      buildings.push(b);
    });

    // 2 Watchtowers
    const towerPositions = [
      [-4, -16],
      [6, -18]
    ];
    towerPositions.forEach(([x, z]) => {
      const b = new Building('watchtower', x, z);
      this.scene.add(b.mesh);
      buildings.push(b);
    });

    // Human Peasants and Guards
    const enemySetups = [
      { type: 'peasant', count: 12, rangeX: [-16, 16], rangeZ: [-30, -5] },
      { type: 'guard', count: 6, rangeX: [-10, 10], rangeZ: [-25, -12] }
    ];

    enemySetups.forEach(s => {
      for (let i = 0; i < s.count; i++) {
        const x = Math.random() * (s.rangeX[1] - s.rangeX[0]) + s.rangeX[0];
        const z = Math.random() * (s.rangeZ[1] - s.rangeZ[0]) + s.rangeZ[0];
        const e = new Enemy(s.type, x, z);
        this.scene.add(e.mesh);
        enemies.push(e);
      }
    });

    return {
      playerStart: new THREE.Vector3(0, 0, 16),
      zoneName: 'Zone 1: Oakhaven Outskirts',
      zoneGoal: 'Conquer the village! Slay the living, raise them into your horde, and destroy all 4 Farmhouses & Watchtowers.'
    };
  }

  // --- BUILD ZONE 2: SILVERWOOD OUTPOST ---
  loadZone2(enemies, buildings) {
    this.clear();
    this.buildGround(0x1e3324, 150);

    // Dense Forest
    for (let i = 0; i < 55; i++) {
      const angle = (i / 55) * Math.PI * 2;
      const dist = Math.random() * 25 + 35;
      this.addSceneryTree(Math.cos(angle) * dist, Math.sin(angle) * dist, Math.random() * 0.8 + 1.0);
    }

    // Crypt Portal back
    const cryptReturn = ModelBuilder.createCryptEntrance();
    cryptReturn.position.set(0, 0, 24);
    this.scene.add(cryptReturn);
    this.environmentObjects.push(cryptReturn);

    // 2 Barracks
    const barracksPos = [[-14, -14], [14, -14]];
    barracksPos.forEach(([x, z]) => {
      const b = new Building('barracks', x, z);
      this.scene.add(b.mesh);
      buildings.push(b);
    });

    // 3 Watchtowers
    const towers = [[-18, -4], [0, -22], [18, -4]];
    towers.forEach(([x, z]) => {
      const b = new Building('watchtower', x, z);
      this.scene.add(b.mesh);
      buildings.push(b);
    });

    // 2 Holy Shrines
    const shrines = [[-8, -28], [8, -28]];
    shrines.forEach(([x, z]) => {
      const b = new Building('holyShrine', x, z);
      this.scene.add(b.mesh);
      buildings.push(b);
    });

    // Enemies: Archers, Guards, War Bears, Paladins
    const enemyList = [
      { type: 'archer', count: 10, rangeX: [-18, 18], rangeZ: [-32, -6] },
      { type: 'guard', count: 8, rangeX: [-12, 12], rangeZ: [-25, -8] },
      { type: 'bear', count: 3, rangeX: [-16, 16], rangeZ: [-28, -14] },
      { type: 'paladin', count: 3, rangeX: [-10, 10], rangeZ: [-30, -20] }
    ];

    enemyList.forEach(s => {
      for (let i = 0; i < s.count; i++) {
        const x = Math.random() * (s.rangeX[1] - s.rangeX[0]) + s.rangeX[0];
        const z = Math.random() * (s.rangeZ[1] - s.rangeZ[0]) + s.rangeZ[0];
        const e = new Enemy(s.type, x, z);
        this.scene.add(e.mesh);
        enemies.push(e);
      }
    });

    return {
      playerStart: new THREE.Vector3(0, 0, 18),
      zoneName: 'Zone 2: Silverwood Outpost',
      zoneGoal: 'Desecrate the Holy Shrines and raze the Barracks! Slay their War Bears and raise them into beast minions!'
    };
  }

  // --- BUILD ZONE 3: CITADEL OF THE HIGH PALADIN (BOSS ARENA) ---
  loadZone3(enemies, buildings) {
    this.clear();
    this.buildGround(0x2d2b38, 160);

    // Crypt Portal back
    const cryptReturn = ModelBuilder.createCryptEntrance();
    cryptReturn.position.set(0, 0, 26);
    this.scene.add(cryptReturn);
    this.environmentObjects.push(cryptReturn);

    // Grand Fortress Gate
    const gate = new Building('fortressGate', 0, -10);
    this.scene.add(gate.mesh);
    buildings.push(gate);

    // 4 High Citadel Watchtowers
    [[-8, -12], [8, -12], [-14, -28], [14, -28]].forEach(([x, z]) => {
      const b = new Building('watchtower', x, z);
      this.scene.add(b.mesh);
      buildings.push(b);
    });

    // Elite Guards & Paladins
    for (let i = 0; i < 8; i++) {
      const e = new Enemy('paladin', (Math.random() - 0.5) * 20, -18 - Math.random() * 12);
      this.scene.add(e.mesh);
      enemies.push(e);
    }
    for (let i = 0; i < 10; i++) {
      const e = new Enemy('guard', (Math.random() - 0.5) * 22, -14 - Math.random() * 14);
      this.scene.add(e.mesh);
      enemies.push(e);
    }

    // THE HIGH PALADIN BOSS
    const boss = new Enemy('highPaladinBoss', 0, -32);
    this.scene.add(boss.mesh);
    enemies.push(boss);

    return {
      playerStart: new THREE.Vector3(0, 0, 20),
      zoneName: 'Zone 3: Citadel of the High Paladin',
      zoneGoal: 'FINAL CONQUEST: Tear down the Fortress Gate and destroy the High Paladin to conquer the realm!'
    };
  }
}
