import * as THREE from 'three';

// 3D Procedural Model Builder for Undead Horde
export class ModelBuilder {
  // Shared materials for performance & clean aesthetic
  static initMaterials() {
    if (this.materials) return;
    this.materials = {
      // Necromancer & Undead Palette
      necromancerRobe: new THREE.MeshStandardMaterial({ color: 0x1f172f, roughness: 0.8 }),
      necromancerTrim: new THREE.MeshStandardMaterial({ color: 0x4a2a6b, roughness: 0.6 }),
      bone: new THREE.MeshStandardMaterial({ color: 0xd8d3c5, roughness: 0.7 }),
      darkBone: new THREE.MeshStandardMaterial({ color: 0x7a7465, roughness: 0.8 }),
      undeadArmor: new THREE.MeshStandardMaterial({ color: 0x242b35, metalness: 0.7, roughness: 0.4 }),
      necroGlow: new THREE.MeshBasicMaterial({ color: 0x22ff88 }),
      necroSoul: new THREE.MeshBasicMaterial({ color: 0x00ffaa, transparent: true, opacity: 0.8 }),
      staffWood: new THREE.MeshStandardMaterial({ color: 0x2a1a0f, roughness: 0.9 }),
      rubyGem: new THREE.MeshStandardMaterial({ color: 0x8800ff, roughness: 0.2, metalness: 0.8, emissive: 0x440088 }),

      // Living Humans Palette
      skin: new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.7 }),
      clothBrown: new THREE.MeshStandardMaterial({ color: 0x6e4726, roughness: 0.9 }),
      clothBlue: new THREE.MeshStandardMaterial({ color: 0x254e70, roughness: 0.8 }),
      steel: new THREE.MeshStandardMaterial({ color: 0x9fa8a3, metalness: 0.8, roughness: 0.3 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.9, roughness: 0.2, emissive: 0x332200 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.8 }),
      thatch: new THREE.MeshStandardMaterial({ color: 0xb59e67, roughness: 0.9 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x576066, roughness: 0.9 }),
      darkStone: new THREE.MeshStandardMaterial({ color: 0x2b3035, roughness: 0.9 }),
      holyGlow: new THREE.MeshBasicMaterial({ color: 0xffea79 }),
      bloodRed: new THREE.MeshStandardMaterial({ color: 0xa81c1c, roughness: 0.5 })
    };
  }

  // --- 1. THE NECROMANCER (ORCEN) ---
  static createNecromancer() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'necromancer';

    // Body / Robe
    const robeGeo = new THREE.CylinderGeometry(0.3, 0.55, 1.3, 8);
    const robe = new THREE.Mesh(robeGeo, this.materials.necromancerRobe);
    robe.position.y = 0.65;
    robe.castShadow = true;
    group.add(robe);

    // Cape
    const capeGeo = new THREE.BoxGeometry(0.7, 1.2, 0.08);
    const cape = new THREE.Mesh(capeGeo, this.materials.necromancerTrim);
    cape.position.set(0, 0.65, -0.32);
    cape.rotation.x = 0.1;
    group.add(cape);

    // Head / Hood
    const headGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const head = new THREE.Mesh(headGeo, this.materials.necromancerRobe);
    head.position.y = 1.45;
    group.add(head);

    // Glowing Eyes
    const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const leftEye = new THREE.Mesh(eyeGeo, this.materials.necroGlow);
    leftEye.position.set(-0.1, 1.45, 0.22);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.1;
    group.add(leftEye, rightEye);

    // Horns on Cowl
    const hornGeo = new THREE.ConeGeometry(0.07, 0.35, 6);
    const hornL = new THREE.Mesh(hornGeo, this.materials.darkBone);
    hornL.position.set(-0.25, 1.65, 0);
    hornL.rotation.z = -0.5;
    const hornR = hornL.clone();
    hornR.position.x = 0.25;
    hornR.rotation.z = 0.5;
    group.add(hornL, hornR);

    // Staff in Right Hand
    const staffGroup = new THREE.Group();
    staffGroup.name = 'weaponStaff';
    const staffPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), this.materials.staffWood);
    staffPole.position.y = 0.85;
    staffPole.castShadow = true;
    staffGroup.add(staffPole);

    // Staff Head (Skull / Gem)
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), this.materials.rubyGem);
    gem.position.y = 1.7;
    staffGroup.add(gem);

    const staffLight = new THREE.PointLight(0x00ff88, 1.2, 4);
    staffLight.position.y = 1.7;
    staffGroup.add(staffLight);

    staffGroup.position.set(0.48, 0, 0.15);
    group.add(staffGroup);
    group.userData.staff = staffGroup;

    return group;
  }

  // --- 2. SKELETON WARRIOR ---
  static createSkeletonWarrior() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'skeletonWarrior';

    // Ribcage / Spine
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.7, 6), this.materials.bone);
    spine.position.y = 0.75;
    spine.castShadow = true;
    group.add(spine);

    // Pelvis
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.2), this.materials.bone);
    pelvis.position.y = 0.42;
    group.add(pelvis);

    // Legs
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 5), this.materials.bone);
    legL.position.set(-0.12, 0.22, 0);
    const legR = legL.clone();
    legR.position.x = 0.12;
    group.add(legL, legR);

    // Skull
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.26), this.materials.bone);
    skull.position.y = 1.22;
    group.add(skull);

    // Glowing Green Eye Sockets
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 5), this.materials.necroGlow);
    eye.position.set(-0.06, 1.23, 0.13);
    const eyeR = eye.clone();
    eyeR.position.x = 0.06;
    group.add(eye, eyeR);

    // Rusty Sword (Right Hand)
    const swordGroup = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.02), this.materials.steel);
    blade.position.y = 0.35;
    blade.castShadow = true;
    swordGroup.add(blade);
    swordGroup.position.set(0.32, 0.55, 0.2);
    swordGroup.rotation.x = 0.3;
    group.add(swordGroup);
    group.userData.weapon = swordGroup;

    // Buckler Shield (Left Hand)
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 8), this.materials.wood);
    shield.rotation.x = Math.PI / 2;
    shield.position.set(-0.3, 0.65, 0.12);
    group.add(shield);

    return group;
  }

  // --- 3. SKELETON ARCHER ---
  static createSkeletonArcher() {
    this.initMaterials();
    const group = this.createSkeletonWarrior();
    group.name = 'skeletonArcher';

    // Remove sword & shield
    if (group.userData.weapon) group.remove(group.userData.weapon);
    const toRemove = [];
    group.children.forEach(c => {
      if (c.geometry instanceof THREE.CylinderGeometry && c.position.x < -0.2) toRemove.push(c);
    });
    toRemove.forEach(c => group.remove(c));

    // Add Bow in Left Hand
    const bowGroup = new THREE.Group();
    const bowCurve = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 5, 12, Math.PI), this.materials.wood);
    bowCurve.rotation.z = Math.PI / 2;
    bowGroup.add(bowCurve);
    bowGroup.position.set(-0.35, 0.75, 0.2);
    group.add(bowGroup);

    // Quiver on Back
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 6), this.materials.clothBrown);
    quiver.position.set(0.12, 0.8, -0.18);
    quiver.rotation.z = 0.3;
    group.add(quiver);

    return group;
  }

  // --- 4. UNDEAD KNIGHT ---
  static createUndeadKnight() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'undeadKnight';
    group.scale.set(1.2, 1.2, 1.2);

    // Armored Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.35), this.materials.undeadArmor);
    torso.position.y = 0.75;
    torso.castShadow = true;
    group.add(torso);

    // Armored Skirt / Tassets
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.35, 6), this.materials.undeadArmor);
    skirt.position.y = 0.38;
    group.add(skirt);

    // Horned Great Helm
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.32, 6), this.materials.undeadArmor);
    helm.position.y = 1.25;
    group.add(helm);

    // Glowing Visor Slit
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.24), this.materials.necroGlow);
    visor.position.set(0, 1.25, 0.06);
    group.add(visor);

    // Heavy Greatsword
    const sword = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.04), this.materials.steel);
    blade.position.y = 0.55;
    blade.castShadow = true;
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 0.06), this.materials.undeadArmor);
    hilt.position.y = 0.02;
    sword.add(blade, hilt);
    sword.position.set(0.42, 0.6, 0.2);
    sword.rotation.x = 0.4;
    group.add(sword);
    group.userData.weapon = sword;

    // Tower Shield
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.06), this.materials.undeadArmor);
    shield.position.set(-0.38, 0.7, 0.15);
    group.add(shield);

    return group;
  }

  // --- 5. UNDEAD WAR BEAR ---
  static createUndeadWarBear() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'undeadWarBear';

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.75, 1.3), this.materials.darkBone);
    body.position.y = 0.65;
    body.castShadow = true;
    group.add(body);

    // Bone Spikes on Back
    for (let i = -0.4; i <= 0.4; i += 0.2) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 5), this.materials.bone);
      spike.position.set(0, 1.1, i);
      group.add(spike);
    }

    // Bear Skull
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.55), this.materials.bone);
    head.position.set(0, 0.75, 0.85);
    group.add(head);

    // Glowing Eyes
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 5, 5), this.materials.necroGlow);
    eyeL.position.set(-0.14, 0.8, 1.05);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    group.add(eyeL, eyeR);

    // 4 Quadruped Legs
    [[-0.35, 0.45], [0.35, 0.45], [-0.35, -0.45], [0.35, -0.45]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.25), this.materials.darkBone);
      leg.position.set(x, 0.25, z);
      group.add(leg);
    });

    return group;
  }

  // --- 6. BONE GIANT / GOLEM ---
  static createBoneGiant() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'boneGiant';
    group.scale.set(2.2, 2.2, 2.2);

    // Massive ribcage / core
    const ribcage = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.9, 7), this.materials.darkBone);
    ribcage.position.y = 1.0;
    ribcage.castShadow = true;
    group.add(ribcage);

    // Glowing Soul inside Chest
    const soulLight = new THREE.PointLight(0x00ff88, 2.0, 5);
    soulLight.position.set(0, 1.0, 0);
    group.add(soulLight);
    const soulCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18), this.materials.necroGlow);
    soulCore.position.set(0, 1.0, 0);
    group.add(soulCore);

    // Massive Horned Titan Skull
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), this.materials.bone);
    skull.position.y = 1.65;
    group.add(skull);

    // Glowing Eyes
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 5), this.materials.necroGlow);
    eyeL.position.set(-0.1, 1.68, 0.2);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    group.add(eyeL, eyeR);

    // Heavy Tree Trunk / Stone Club
    const club = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.4, 6), this.materials.stone);
    club.position.set(0.65, 0.8, 0.3);
    club.rotation.x = 0.4;
    club.castShadow = true;
    group.add(club);
    group.userData.weapon = club;

    // Pillar Legs
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.65, 6), this.materials.darkBone);
    legL.position.set(-0.25, 0.32, 0);
    const legR = legL.clone();
    legR.position.x = 0.25;
    group.add(legL, legR);

    return group;
  }

  // --- 7. LIVING PEASANT ---
  static createPeasant() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'peasant';

    // Body / Tunic
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.8, 6), this.materials.clothBrown);
    body.position.y = 0.65;
    body.castShadow = true;
    group.add(body);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), this.materials.skin);
    head.position.y = 1.15;
    group.add(head);

    // Straw Hat
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.18, 8), this.materials.thatch);
    hat.position.y = 1.3;
    group.add(hat);

    // Pitchfork Weapon
    const pitchfork = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), this.materials.wood);
    handle.position.y = 0.55;
    const prongs = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.02), this.materials.steel);
    prongs.position.y = 1.1;
    pitchfork.add(handle, prongs);
    pitchfork.position.set(0.3, 0.3, 0.2);
    pitchfork.rotation.x = 0.3;
    group.add(pitchfork);
    group.userData.weapon = pitchfork;

    return group;
  }

  // --- 8. LIVING TOWN GUARD / SOLDIER ---
  static createGuard() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'guard';

    // Torso with armor
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.28), this.materials.steel);
    torso.position.y = 0.72;
    torso.castShadow = true;
    group.add(torso);

    // Head with kettle helm
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), this.materials.skin);
    head.position.y = 1.15;
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.16, 7), this.materials.steel);
    helm.position.y = 1.25;
    group.add(head, helm);

    // Sword & Shield
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.02), this.materials.steel);
    sword.position.set(0.32, 0.65, 0.2);
    sword.rotation.x = 0.3;
    sword.castShadow = true;
    group.add(sword);
    group.userData.weapon = sword;

    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.05), this.materials.clothBlue);
    shield.position.set(-0.28, 0.7, 0.15);
    group.add(shield);

    return group;
  }

  // --- 9. LIVING ARCHER ---
  static createArcher() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'archer';

    // Body in leather
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.75, 6), this.materials.clothBrown);
    body.position.y = 0.65;
    body.castShadow = true;
    group.add(body);

    // Head with green cowl
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), this.materials.skin);
    head.position.y = 1.15;
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.3, 6), this.materials.clothBlue);
    hood.position.y = 1.25;
    group.add(head, hood);

    // Bow
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 5, 10, Math.PI), this.materials.wood);
    bow.rotation.z = Math.PI / 2;
    bow.position.set(-0.3, 0.7, 0.2);
    group.add(bow);

    return group;
  }

  // --- 10. LIVING PALADIN & CLERIC ---
  static createPaladin() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'paladin';
    group.scale.set(1.25, 1.25, 1.25);

    // Golden Fullplate
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.35), this.materials.gold);
    torso.position.y = 0.75;
    torso.castShadow = true;
    group.add(torso);

    // White Holy Cape
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.05), this.materials.clothBlue);
    cape.position.set(0, 0.65, -0.22);
    cape.rotation.x = 0.1;
    group.add(cape);

    // Golden Helm
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 6), this.materials.gold);
    helm.position.y = 1.22;
    group.add(helm);

    // Radiant Warhammer
    const hammer = new THREE.Group();
    const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), this.materials.steel);
    haft.position.y = 0.55;
    const headH = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.22), this.materials.gold);
    headH.position.y = 1.05;
    hammer.add(haft, headH);
    hammer.position.set(0.4, 0.6, 0.15);
    hammer.rotation.x = 0.3;
    group.add(hammer);
    group.userData.weapon = hammer;

    // Holy Shield
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.06), this.materials.gold);
    shield.position.set(-0.38, 0.75, 0.18);
    group.add(shield);

    // Subtle Holy Aura light
    const holyLight = new THREE.PointLight(0xffea79, 1.2, 3);
    holyLight.position.set(0, 1.2, 0);
    group.add(holyLight);

    return group;
  }

  // --- 11. HIGH PALADIN (FINAL BOSS) ---
  static createHighPaladinBoss() {
    this.initMaterials();
    const group = this.createPaladin();
    group.name = 'bossHighPaladin';
    group.scale.set(2.4, 2.4, 2.4);

    // Golden Angelic Wings
    const wingGeo = new THREE.BoxGeometry(0.1, 1.2, 0.8);
    const wingL = new THREE.Mesh(wingGeo, this.materials.gold);
    wingL.position.set(-0.55, 1.1, -0.35);
    wingL.rotation.y = 0.4;
    wingL.rotation.z = -0.3;
    const wingR = wingL.clone();
    wingR.position.x = 0.55;
    wingR.rotation.y = -0.4;
    wingR.rotation.z = 0.3;
    group.add(wingL, wingR);

    // Radiant Sun Halo
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 16), this.materials.holyGlow);
    halo.position.set(0, 1.5, 0);
    halo.rotation.x = Math.PI / 2;
    group.add(halo);

    return group;
  }

  // --- 12. BUILDINGS & DESTRUCTIBLES ---
  static createFarmhouse() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'farmhouse';

    // Base Stone/Wood walls
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.2, 3.0), this.materials.wood);
    base.position.y = 1.1;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Thatched Roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.8, 4), this.materials.thatch);
    roof.position.y = 3.0;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    group.add(roof);

    // Chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.5), this.materials.stone);
    chimney.position.set(1.0, 2.8, 0.6);
    group.add(chimney);

    // Door
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.1), this.materials.darkStone);
    door.position.set(0, 0.6, 1.55);
    group.add(door);

    return group;
  }

  static createWatchtower() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'watchtower';

    // Tower Pillars / Structure
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.0, 2.0), this.materials.stone);
    tower.position.y = 2.5;
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    // Top Platform with Battlements
    const platform = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.8, 2.8), this.materials.wood);
    platform.position.y = 5.2;
    platform.castShadow = true;
    group.add(platform);

    // Tower Roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.5, 4), this.materials.thatch);
    roof.position.y = 6.4;
    roof.rotation.y = Math.PI / 4;
    group.add(roof);

    // Torch on platform
    const torch = new THREE.PointLight(0xff7722, 1.5, 6);
    torch.position.set(0, 5.5, 0);
    group.add(torch);

    return group;
  }

  static createBarracks() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'barracks';

    const main = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.8, 3.5), this.materials.stone);
    main.position.y = 1.4;
    main.castShadow = true;
    main.receiveShadow = true;
    group.add(main);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.6, 4), this.materials.undeadArmor);
    roof.position.y = 3.6;
    roof.rotation.y = Math.PI / 4;
    group.add(roof);

    // Guard Banners
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 0.05), this.materials.clothBlue);
    banner.position.set(0, 2.0, 1.8);
    group.add(banner);

    return group;
  }

  static createHolyShrine() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'holyShrine';

    // Marble Steps
    const steps = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 0.4, 8), this.materials.stone);
    steps.position.y = 0.2;
    steps.receiveShadow = true;
    group.add(steps);

    // Golden Statue of the Paladin
    const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.2, 7), this.materials.gold);
    statue.position.y = 1.5;
    statue.castShadow = true;
    group.add(statue);

    // Holy Radiant Brazier
    const aura = new THREE.PointLight(0xffea79, 2.5, 8);
    aura.position.set(0, 2.8, 0);
    group.add(aura);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), this.materials.holyGlow);
    orb.position.set(0, 2.8, 0);
    group.add(orb);

    return group;
  }

  static createFortressGate() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'fortressGate';

    // Left and Right Stone Towers
    const towerL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.0, 2.2), this.materials.darkStone);
    towerL.position.set(-3.2, 3.0, 0);
    towerL.castShadow = true;
    const towerR = towerL.clone();
    towerR.position.x = 3.2;
    group.add(towerL, towerR);

    // Iron Portcullis / Gate in Center
    const gate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.5, 0.3), this.materials.undeadArmor);
    gate.position.set(0, 2.25, 0);
    gate.castShadow = true;
    group.add(gate);

    return group;
  }

  // --- 13. THE UNDEAD CRYPT (HUB SANCTUARY) ---
  static createCryptEntrance() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'cryptEntrance';

    // Stone Archway
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.5, 6, 12, Math.PI), this.materials.darkStone);
    arch.position.y = 0.5;
    group.add(arch);

    // Swirling Dark Portal
    const portal = new THREE.Mesh(new THREE.CircleGeometry(1.9, 16), this.materials.necroSoul);
    portal.position.set(0, 1.0, 0.1);
    group.add(portal);

    const portalLight = new THREE.PointLight(0x00ff88, 3.0, 8);
    portalLight.position.set(0, 1.2, 0.5);
    group.add(portalLight);

    return group;
  }

  static createSummoningPit() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'summoningPit';

    const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.8, 16), this.materials.darkStone);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    group.add(ring);

    const innerGlow = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16), this.materials.necroGlow);
    innerGlow.rotation.x = -Math.PI / 2;
    innerGlow.position.y = 0.06;
    group.add(innerGlow);

    const light = new THREE.PointLight(0x00ff88, 2.0, 5);
    light.position.set(0, 0.8, 0);
    group.add(light);

    return group;
  }

  // --- 14. CORPSES & LOOT ITEMS ---
  static createCorpse(unitType) {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'corpse_' + unitType;

    // Body lying flat on ground
    let bodyGeo;
    if (unitType === 'bear') {
      bodyGeo = new THREE.BoxGeometry(0.7, 0.35, 1.1);
    } else if (unitType === 'giant') {
      bodyGeo = new THREE.BoxGeometry(0.9, 0.5, 1.8);
    } else {
      bodyGeo = new THREE.BoxGeometry(0.4, 0.25, 0.8);
    }

    const body = new THREE.Mesh(bodyGeo, this.materials.darkBone);
    body.position.y = 0.12;
    body.castShadow = true;
    group.add(body);

    // Pulsating Necrotic Rune Circle on Ground
    const runeRadius = unitType === 'giant' ? 1.4 : unitType === 'bear' ? 1.0 : 0.65;
    const rune = new THREE.Mesh(new THREE.RingGeometry(runeRadius * 0.7, runeRadius, 16), this.materials.necroGlow);
    rune.rotation.x = -Math.PI / 2;
    rune.position.y = 0.03;
    group.add(rune);

    // Rising Soul Wisp / Particle
    const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), this.materials.necroSoul);
    wisp.position.set(0, 0.6, 0);
    group.add(wisp);
    group.userData.wisp = wisp;
    group.userData.rune = rune;

    return group;
  }

  static createLootChest(rarity = 'rare') {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'lootChest';

    let bandMat = this.materials.steel;
    let glowColor = 0x3388ff;
    if (rarity === 'epic') {
      bandMat = this.materials.rubyGem;
      glowColor = 0xaa22ff;
    } else if (rarity === 'legendary') {
      bandMat = this.materials.gold;
      glowColor = 0xffaa00;
    }

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.4), this.materials.wood);
    chest.position.y = 0.22;
    chest.castShadow = true;
    group.add(chest);

    const bands = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.47, 0.1), bandMat);
    bands.position.y = 0.22;
    group.add(bands);

    const light = new THREE.PointLight(glowColor, 1.8, 3.5);
    light.position.set(0, 0.5, 0);
    group.add(light);

    return group;
  }

  static createGoldDrop() {
    this.initMaterials();
    const group = new THREE.Group();
    group.name = 'goldDrop';

    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 8), this.materials.gold);
    coin.position.y = 0.15;
    coin.rotation.x = 0.4;
    group.add(coin);

    const light = new THREE.PointLight(0xffea00, 1.0, 2);
    light.position.set(0, 0.3, 0);
    group.add(light);

    return group;
  }
}
