import * as THREE from 'three';
import {
  createMarbleTexture,
  createCarpetTexture,
  createWoodTexture,
  createWallTexture,
  createExteriorFacadeTexture,
  createWaterTexture,
  createSignTexture,
  createRoomPlaqueTexture,
  createPaintingTexture,
} from './textures.js';

export const FLOOR_HEIGHT = 5.0;
export const MAX_FLOOR = 5;

export class HotelWorld {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.colliders = []; // { minX, maxX, minZ, maxZ, minY, maxY, active, tag }
    this.ramps = [];     // { minX, maxX, zStart, zEnd, yStart, yEnd }
    this.doors = [];     // swinging doors
    this.rooms = [];     // 18 room descriptors across Floors 2-5
    this.animatedObjects = [];
    this.nightLights = [];
    this.waterMesh = null;
    this.chandelier = null;
    this.elevator = null;
    this.fireLight = null;
    this.stars = null;

    this._initMaterials();
    this._buildEnvironment();
    this._buildFloor1Lobby();
    this._buildOutdoorPool();
    this._buildFloor2Deluxe();
    this._buildFloor3Executive();
    this._buildFloor4RoyalVIP();
    this._buildFloor5Rooftop();
    this._buildStaircases();
    this._buildElevator();
    this._buildExteriorShell();
  }

  _initMaterials() {
    this.mat = {
      marble: new THREE.MeshStandardMaterial({
        map: createMarbleTexture(10, 8),
        roughness: 0.25,
        metalness: 0.08,
      }),
      carpetRed: new THREE.MeshStandardMaterial({
        map: createCarpetTexture(12, 10, '#6e1d2b', '#d9b15f'),
        roughness: 0.88,
      }),
      carpetBlue: new THREE.MeshStandardMaterial({
        map: createCarpetTexture(12, 10, '#193252', '#e0bc6a'),
        roughness: 0.88,
      }),
      carpetPurple: new THREE.MeshStandardMaterial({
        map: createCarpetTexture(12, 10, '#3e1c4a', '#ecc772'),
        roughness: 0.86,
      }),
      wood: new THREE.MeshStandardMaterial({
        map: createWoodTexture(5, 5, '#9d6c44', '#815330'),
        roughness: 0.55,
      }),
      woodDark: new THREE.MeshStandardMaterial({
        map: createWoodTexture(3, 3, '#533520', '#3d2515'),
        roughness: 0.45,
      }),
      deckWood: new THREE.MeshStandardMaterial({
        map: createWoodTexture(8, 8, '#b48758', '#996e43'),
        roughness: 0.72,
      }),
      wall: new THREE.MeshStandardMaterial({
        map: createWallTexture(4, 1),
        roughness: 0.75,
      }),
      wallPlain: new THREE.MeshStandardMaterial({
        color: 0xf1eadc,
        roughness: 0.8,
      }),
      ceiling: new THREE.MeshStandardMaterial({
        color: 0xf8f4ec,
        roughness: 0.9,
      }),
      exterior: new THREE.MeshStandardMaterial({
        map: createExteriorFacadeTexture(8, 5),
        roughness: 0.72,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xdcb156,
        roughness: 0.25,
        metalness: 0.82,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: 0xc29842,
        roughness: 0.35,
        metalness: 0.75,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: 0xaad8f0,
        transparent: true,
        opacity: 0.32,
        roughness: 0.08,
        metalness: 0.2,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: 0x262a34,
        roughness: 0.4,
        metalness: 0.7,
      }),
      velvetRed: new THREE.MeshStandardMaterial({ color: 0x7a1c2d, roughness: 0.85 }),
      velvetTeal: new THREE.MeshStandardMaterial({ color: 0x1d5b66, roughness: 0.82 }),
      velvetPurple: new THREE.MeshStandardMaterial({ color: 0x58246b, roughness: 0.82 }),
      velvetRoyal: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.82 }),
      velvetCream: new THREE.MeshStandardMaterial({ color: 0xeae1cf, roughness: 0.82 }),
      whiteFabric: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.9 }),
      grass: new THREE.MeshStandardMaterial({ color: 0x3b6e3f, roughness: 0.95 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x7b7c82, roughness: 0.85 }),
      asphalt: new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.92 }),
      leaf: new THREE.MeshStandardMaterial({ color: 0x2e6f38, roughness: 0.75 }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x6b4b32, roughness: 0.9 }),
      warmGlow: new THREE.MeshStandardMaterial({
        color: 0xfff0c4,
        emissive: 0xffcf70,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
      water: new THREE.MeshStandardMaterial({
        map: createWaterTexture(),
        color: 0x36d1e6,
        transparent: true,
        opacity: 0.86,
        roughness: 0.14,
        metalness: 0.18,
      }),
    };
  }

  addCollider(minX, maxX, minZ, maxZ, minY = 0, maxY = 4.5, tag = 'wall') {
    const col = { minX, maxX, minZ, maxZ, minY, maxY, active: true, tag };
    this.colliders.push(col);
    return col;
  }

  addBox(w, h, d, x, y, z, material, { castShadow = true, receiveShadow = true, collide = false, tag = 'box' } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.root.add(mesh);
    if (collide) {
      this.addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y - h / 2, y + h / 2, tag);
    }
    return mesh;
  }

  addWall(x1, z1, x2, z2, yBase, height = 4.6, thickness = 0.35, material = this.mat.wall, collide = true) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isHorizontal = Math.abs(dx) >= Math.abs(dz);
    const w = isHorizontal ? len : thickness;
    const d = isHorizontal ? thickness : len;
    return this.addBox(w, height, d, cx, yBase + height / 2, cz, material, {
      castShadow: true,
      receiveShadow: true,
      collide,
    });
  }

  _buildEnvironment() {
    this.addBox(130, 0.4, 130, 0, -0.22, 0, this.mat.grass, { castShadow: false, receiveShadow: true });
    this.addBox(22, 0.08, 12, 0, 0.02, 20, this.mat.stone, { castShadow: false, receiveShadow: true });
    this.addBox(100, 0.06, 9, 0, 0.01, 29, this.mat.asphalt, { castShadow: false, receiveShadow: true });

    // Map perimeter colliders up to height 28m
    this.addCollider(-34, -33, -24, 30, 0, 28, 'boundary');
    this.addCollider(33, 34, -24, 30, 0, 28, 'boundary');
    this.addCollider(-34, 34, -24, -23, 0, 28, 'boundary');
    this.addCollider(-34, 34, 28, 29, 0, 28, 'boundary');

    const palmSpots = [
      [-15, 19], [-9, 21], [9, 21], [15, 19],
      [-23, 8], [-23, -6], [30, -9], [30, 9], [23, 12], [23, -12],
    ];
    for (const [px, pz] of palmSpots) {
      this._createPalmTree(px, 0, pz);
    }

    for (const lx of [-11, -5.5, 5.5, 11]) {
      this._createLampPost(lx, 0, 22);
    }

    // Tall distant skyline silhouettes for 5th-floor panoramic 360° Rooftop view
    const skylineMat = new THREE.MeshStandardMaterial({ color: 0x1b2234, roughness: 0.9 });
    const winLitMat = new THREE.MeshStandardMaterial({
      color: 0xffdf9a,
      emissive: 0xffc864,
      emissiveIntensity: 0.85,
    });
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const dist = 60 + (i % 4) * 10;
      const bx = Math.cos(angle) * dist;
      const bz = Math.sin(angle) * dist;
      const bw = 6 + (i % 3) * 3;
      const bh = 20 + ((i * 9) % 34);
      this.addBox(bw, bh, bw, bx, bh / 2 - 0.2, bz, skylineMat, { castShadow: false, receiveShadow: false });
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.6, 0.5, bw * 0.6), winLitMat);
      beacon.position.set(bx, bh - 1.5, bz);
      this.root.add(beacon);
    }

    // Starfield dome
    const starGeo = new THREE.BufferGeometry();
    const starCount = 480;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 105;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 14;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xfff8e2, size: 0.9, transparent: true, opacity: 0 });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);
  }

  _createPalmTree(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 4.6, 7), this.mat.trunk);
    trunk.position.y = 2.3;
    trunk.castShadow = true;
    g.add(trunk);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 2.3), this.mat.leaf);
      frond.position.set(Math.sin(ang) * 0.95, 4.5, Math.cos(ang) * 0.95);
      frond.rotation.y = ang;
      frond.rotation.x = 0.38;
      frond.castShadow = true;
      g.add(frond);
    }
    this.root.add(g);
    this.addCollider(x - 0.45, x + 0.45, z - 0.45, z + 0.45, y, y + 4.5, 'tree');
  }

  _createLampPost(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8), this.mat.darkMetal);
    pole.position.y = 1.8;
    pole.castShadow = true;
    g.add(pole);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), this.mat.warmGlow);
    globe.position.y = 3.7;
    g.add(globe);

    const light = new THREE.PointLight(0xffd27d, 0.8, 12);
    light.position.y = 3.7;
    g.add(light);
    this.nightLights.push({ light, dayIntensity: 0.25, nightIntensity: 2.2 });
    this.root.add(g);
  }

  _createPottedPlant(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.55, 10), this.mat.gold);
    pot.position.y = 0.28;
    pot.castShadow = true;
    g.add(pot);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.1, 5), this.mat.leaf);
      leaf.position.set(Math.cos(a) * 0.16, 0.92, Math.sin(a) * 0.16);
      leaf.rotation.z = Math.cos(a) * 0.28;
      leaf.rotation.x = Math.sin(a) * 0.28;
      g.add(leaf);
    }
    this.root.add(g);
    this.addCollider(x - 0.4, x + 0.4, z - 0.4, z + 0.4, y, y + 1.5, 'plant');
  }

  _createSofa(x, y, z, rotY = 0, material = this.mat.velvetRed) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 0.95), material);
    base.position.y = 0.25;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 0.22), material);
    back.position.set(0, 0.65, -0.36);
    back.castShadow = true;
    g.add(back);

    for (const sx of [-1.1, 1.1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.95), material);
      arm.position.set(sx, 0.45, 0);
      g.add(arm);
    }
    this.root.add(g);

    const rotated = Math.abs(Math.sin(rotY)) > 0.7;
    const hw = rotated ? 0.52 : 1.25;
    const hd = rotated ? 1.25 : 0.52;
    this.addCollider(x - hw, x + hw, z - hd, z + hd, y, y + 1.2, 'sofa');
  }

  _createPainting(x, y, z, rotY, variant = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.3, 0.08), this.mat.gold);
    g.add(frame);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 1.1),
      new THREE.MeshStandardMaterial({ map: createPaintingTexture(variant), roughness: 0.6 })
    );
    art.position.z = 0.045;
    g.add(art);
    this.root.add(g);
  }

  _buildFloor1Lobby() {
    this.addBox(36, 0.16, 28, 0, -0.08, 0, this.mat.marble, { castShadow: false, receiveShadow: true });
    this.addBox(4.2, 0.03, 18.5, 0, 0.02, 4.2, this.mat.carpetRed, { castShadow: false, receiveShadow: true });

    const pillarPositions = [[-6.5, 8.5], [6.5, 8.5], [-6.5, -1.5], [6.5, -1.5]];
    for (const [px, pz] of pillarPositions) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 4.8, 16), this.mat.marble);
      cyl.position.set(px, 2.4, pz);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      this.root.add(cyl);

      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.3, 16), this.mat.gold);
      capTop.position.set(px, 4.7, pz);
      this.root.add(capTop);

      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.35, 16), this.mat.gold);
      capBot.position.set(px, 0.17, pz);
      this.root.add(capBot);

      this.addCollider(px - 0.55, px + 0.55, pz - 0.55, pz + 0.55, 0, 4.8, 'pillar');
    }

    // Reception Desk
    this.addBox(7.2, 1.15, 1.3, 0, 0.58, -6.4, this.mat.woodDark, { collide: true, tag: 'reception' });
    this.addBox(7.5, 0.12, 1.5, 0, 1.2, -6.4, this.mat.marble);
    this.addBox(7.0, 0.14, 0.06, 0, 0.9, -5.72, this.mat.gold);
    this.addBox(7.0, 0.14, 0.06, 0, 0.3, -5.72, this.mat.gold);

    for (const mx of [-2.0, 2.0]) {
      this.addBox(0.65, 0.42, 0.08, mx, 1.5, -6.5, this.mat.darkMetal);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      screen.position.set(mx, 1.5, -6.45);
      this.root.add(screen);
    }
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mat.gold);
    bell.position.set(0, 1.26, -5.95);
    this.root.add(bell);

    this.addBox(7.8, 3.8, 0.28, 0, 1.9, -9.2, this.mat.woodDark, { collide: true });
    const recSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.3),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('RECEPTION', 'CHECK-IN & CONCIERGE', '#1c150e', '#f7d887'),
        emissive: 0x3a280a,
        emissiveIntensity: 0.45,
      })
    );
    recSign.position.set(0, 3.05, -9.04);
    this.root.add(recSign);

    // 3-Story Atrium Grand Crystal Chandelier (hangs from Floor 4 slab down into Atrium!)
    this._buildChandelier(0, 12.2, 1.2);

    // Aurora Café (West Wing)
    this.addBox(9.2, 0.03, 18.0, -13.0, 0.015, 1.0, this.mat.wood, { castShadow: false, receiveShadow: true });
    this.addBox(1.2, 1.1, 7.5, -14.8, 0.55, 0.5, this.mat.woodDark, { collide: true, tag: 'cafe' });
    this.addBox(1.4, 0.1, 7.7, -14.8, 1.14, 0.5, this.mat.marble);
    this.addBox(0.65, 0.65, 0.85, -14.9, 1.52, -1.6, this.mat.darkMetal);
    this.addBox(0.75, 0.55, 1.5, -14.8, 1.46, 0.4, this.mat.glass);

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.05, 16), this.mat.gold);
    tray.position.set(-14.6, 1.22, 2.3);
    this.root.add(tray);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.mat.gold);
    dome.position.set(-14.6, 1.24, 2.3);
    this.root.add(dome);

    const cafeSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.2),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('AURORA CAFÉ', 'ROOM SERVICE PICKUP', '#1e1612', '#f7d887'),
        emissive: 0x352208,
        emissiveIntensity: 0.4,
      })
    );
    cafeSign.position.set(-17.7, 3.3, 0.5);
    cafeSign.rotation.y = Math.PI / 2;
    this.root.add(cafeSign);

    const cafeTables = [[-10.8, -3.0], [-10.8, 1.8], [-10.8, 6.4], [-14.5, 7.6]];
    for (const [tx, tz] of cafeTables) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 16), this.mat.marble);
      top.position.set(tx, 0.78, tz);
      top.castShadow = true;
      this.root.add(top);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.76, 10), this.mat.brass);
      leg.position.set(tx, 0.38, tz);
      this.root.add(leg);
      this.addCollider(tx - 0.72, tx + 0.72, tz - 0.72, tz + 0.72, 0, 1.1, 'table');
    }

    // Lobby Lounge (East Wing)
    this.addBox(7.2, 0.03, 7.4, 12.6, 0.02, 8.2, this.mat.carpetBlue, { castShadow: false, receiveShadow: true });
    this._createSofa(12.6, 0, 11.2, Math.PI, this.mat.velvetTeal);
    this._createSofa(15.4, 0, 8.2, -Math.PI / 2, this.mat.velvetCream);
    this.addBox(1.8, 0.44, 1.1, 12.6, 0.22, 8.2, this.mat.woodDark, { collide: true });
    this.addBox(1.9, 0.06, 1.2, 12.6, 0.46, 8.2, this.mat.glass);

    // Grand Piano
    this.addBox(1.7, 0.92, 2.0, 10.6, 0.46, 4.2, this.mat.darkMetal, { collide: true, tag: 'piano' });
    this.addBox(1.5, 0.08, 0.4, 10.6, 0.74, 5.15, this.mat.whiteFabric);

    this._createPottedPlant(-4.8, 0, 12.4);
    this._createPottedPlant(4.8, 0, 12.4);
    this._createPottedPlant(-5.6, 0, -6.4);
    this._createPottedPlant(5.6, 0, -6.4);
    this._createPottedPlant(16.6, 0, 3.6);
    this._createPottedPlant(16.6, 0, -2.2);

    this._createPainting(-17.7, 2.3, 8.5, Math.PI / 2, 0);
    this._createPainting(17.7, 2.3, 8.5, -Math.PI / 2, 1);

    for (const [lx, ly, lz] of [[-12, 4.2, 1], [12, 4.2, 7], [0, 4.2, -5], [0, 4.2, 10]]) {
      const pl = new THREE.PointLight(0xffe4b5, 1.2, 18);
      pl.position.set(lx, ly, lz);
      this.root.add(pl);
      this.nightLights.push({ light: pl, dayIntensity: 0.9, nightIntensity: 2.1 });
    }
  }

  _buildChandelier(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    // Tall brass chain up to Floor 4 ceiling slab (Y = 14.8)
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), this.mat.gold);
    chain.position.y = 1.6;
    g.add(chain);

    const ringTop = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.09, 10, 28), this.mat.gold);
    ringTop.rotation.x = Math.PI / 2;
    g.add(ringTop);

    const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.07, 10, 24), this.mat.gold);
    ringMid.rotation.x = Math.PI / 2;
    ringMid.position.y = -1.6;
    g.add(ringMid);

    const ringLow = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 10, 20), this.mat.gold);
    ringLow.rotation.x = Math.PI / 2;
    ringLow.position.y = -3.1;
    g.add(ringLow);

    const crystalGeo = new THREE.OctahedronGeometry(0.17, 0);
    const rings = [
      { r: 2.3, y: -0.2, n: 12 },
      { r: 1.55, y: -1.8, n: 10 },
      { r: 0.95, y: -3.28, n: 6 },
    ];
    for (const rg of rings) {
      for (let i = 0; i < rg.n; i++) {
        const a = (i / rg.n) * Math.PI * 2;
        const bulb = new THREE.Mesh(crystalGeo, this.mat.warmGlow);
        bulb.position.set(Math.cos(a) * rg.r, rg.y, Math.sin(a) * rg.r);
        g.add(bulb);
      }
    }

    const light1 = new THREE.PointLight(0xffe7b8, 2.2, 26);
    light1.position.y = -1.2;
    g.add(light1);
    this.nightLights.push({ light: light1, dayIntensity: 1.6, nightIntensity: 3.4 });

    this.root.add(g);
    this.chandelier = g;
  }

  _buildOutdoorPool() {
    this.addBox(14.5, 0.12, 22, 25.0, -0.02, 0, this.mat.deckWood, { castShadow: false, receiveShadow: true });
    this.addBox(7.8, 0.25, 0.5, 24.5, 0.14, -6.2, this.mat.marble, { collide: true });
    this.addBox(7.8, 0.25, 0.5, 24.5, 0.14, 6.2, this.mat.marble, { collide: true });
    this.addBox(0.5, 0.25, 12.0, 20.8, 0.14, 0, this.mat.marble, { collide: true });
    this.addBox(0.5, 0.25, 12.0, 28.2, 0.14, 0, this.mat.marble, { collide: true });

    this.addBox(7.0, 0.08, 12.0, 24.5, -0.02, 0, new THREE.MeshStandardMaterial({ color: 0x0f7d99 }), {
      castShadow: false,
      receiveShadow: true,
    });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 12.0), this.mat.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(24.5, 0.16, 0);
    this.root.add(water);
    this.waterMesh = water;

    const poolGlow = new THREE.PointLight(0x38e2ff, 1.5, 16);
    poolGlow.position.set(24.5, 1.2, 0);
    this.root.add(poolGlow);
    this.nightLights.push({ light: poolGlow, dayIntensity: 0.6, nightIntensity: 2.8 });
    this.addCollider(20.9, 28.1, -6.1, 6.1, 0, 2.0, 'pool');

    for (const [lx, lz] of [[19.5, -7.8], [22.2, -7.8], [26.8, -7.8], [29.6, -2.5], [29.6, 2.5]]) {
      this.addBox(0.9, 0.3, 1.9, lx, 0.22, lz, this.mat.whiteFabric, { collide: true });
      this.addBox(0.85, 0.4, 0.12, lx, 0.48, lz - 0.85, this.mat.velvetTeal);
    }

    for (const [ux, uz] of [[20.8, -8.2], [29.8, 0]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), this.mat.woodDark);
      pole.position.set(ux, 1.3, uz);
      this.root.add(pole);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.55, 10), this.mat.velvetRed);
      canopy.position.set(ux, 2.65, uz);
      canopy.castShadow = true;
      this.root.add(canopy);
    }

    const poolSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 0.9),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('INFINITY POOL', 'OPEN 06:00 – 22:00', '#0e2c36', '#8be9fd'),
      })
    );
    poolSign.position.set(18.2, 3.0, 0.5);
    poolSign.rotation.y = Math.PI / 2;
    this.root.add(poolSign);
  }

  // Reusable slab builder with Atrium (optional), Stairwell (East or West), and Elevator cutouts
  _buildFloorSlab(Y, carpetMat, { hasAtrium = true, stairSide = 'EAST' } = {}) {
    const slabH = 0.36;
    const slabY = Y - slabH / 2;
    const addSlab = (x1, x2, z1, z2) => {
      if (x2 <= x1 + 0.01 || z2 <= z1 + 0.01) return;
      this.addBox(x2 - x1, slabH, z2 - z1, (x1 + x2) / 2, slabY, (z1 + z2) / 2, carpetMat, {
        castShadow: true,
        receiveShadow: true,
      });
    };

    // South half (Z[4.5..14]) is always solid
    addSlab(-18, 18, 4.5, 14);

    if (stairSide === 'EAST') {
      // Stairwell cutout on East: X[12..16], Z[-12.0..-3.6] (spacious 2.0m North & 3.4m South landings!)
      // Elevator cutout: X[6.4..9.6], Z[-13.6..-10.4]
      if (hasAtrium) {
        addSlab(-18, -4.2, -14, 4.5);
        addSlab(-4.2, 6.4, -14, -2.0);
        addSlab(4.2, 12.0, -10.4, 4.5);
        addSlab(4.2, 6.4, -14, -10.4);
      } else {
        addSlab(-18, 6.4, -14, 4.5);
        addSlab(6.4, 12.0, -10.4, 4.5);
      }
      addSlab(9.6, 12.0, -14, -10.4);
      addSlab(16.0, 18.0, -14, 4.5);
      addSlab(12.0, 16.0, -14, -12.0);
      addSlab(12.0, 16.0, -3.6, 4.5);

      // Stairwell East safety railings (open North at Z=-12.0)
      this._addRailing(12.0, -12.0, 12.0, -3.6, Y);
      this._addRailing(16.0, -12.0, 16.0, -3.6, Y);
      this._addRailing(12.0, -3.6, 16.0, -3.6, Y);
    } else {
      // Stairwell cutout on West: X[-16..-12], Z[-12.0..-3.6] (spacious 2.0m North & 3.4m South landings!)
      // Elevator cutout: X[6.4..9.6], Z[-13.6..-10.4]
      addSlab(-18, -16, -14, 4.5);
      addSlab(-16, -12, -14, -12.0);
      addSlab(-16, -12, -3.6, 4.5);
      if (hasAtrium) {
        addSlab(-12, -4.2, -14, 4.5);
        addSlab(-4.2, 6.4, -14, -2.0);
        addSlab(4.2, 6.4, -2.0, 4.5);
        addSlab(6.4, 9.6, -10.4, 4.5);
        addSlab(9.6, 18.0, -14, 4.5);
      } else {
        addSlab(-12, 6.4, -14, 4.5);
        addSlab(6.4, 9.6, -10.4, 4.5);
        addSlab(9.6, 18.0, -14, 4.5);
      }

      // Stairwell West safety railings (open North at Z=-12.0)
      this._addRailing(-16.0, -12.0, -16.0, -3.6, Y);
      this._addRailing(-12.0, -12.0, -12.0, -3.6, Y);
      this._addRailing(-16.0, -3.6, -12.0, -3.6, Y);
    }

    if (hasAtrium) {
      this._addRailing(-4.2, -2.0, 4.2, -2.0, Y);
      this._addRailing(-4.2, 4.5, 4.2, 4.5, Y);
      this._addRailing(-4.2, -2.0, -4.2, 4.5, Y);
      this._addRailing(4.2, -2.0, 4.2, 4.5, Y);
    }
  }

  // ---- FLOOR 2: DELUXE WING (6 ROOMS: 201–206) ----
  _buildFloor2Deluxe() {
    const Y = FLOOR_HEIGHT; // 5.0
    this._buildFloorSlab(Y, this.mat.carpetRed, { hasAtrium: true, stairSide: 'EAST' });

    const roomSpecs = [
      { number: 201, tier: 'DELUXE', floor: 2, minX: -17.6, maxX: -9.2, minZ: 6.6, maxZ: 13.6, doorSide: 'N', doorPos: -13.4, rate: 250000, unlocked: true, bedMat: this.mat.velvetTeal },
      { number: 202, tier: 'DELUXE', floor: 2, minX: -8.8, maxX: -0.4, minZ: 7.4, maxZ: 13.6, doorSide: 'N', doorPos: -4.6, rate: 250000, unlocked: true, bedMat: this.mat.velvetTeal },
      { number: 203, tier: 'DELUXE+', floor: 2, minX: 0.4, maxX: 8.8, minZ: 7.4, maxZ: 13.6, doorSide: 'N', doorPos: 4.6, rate: 280000, unlocked: true, bedMat: this.mat.velvetRed },
      { number: 204, tier: 'POOL VIEW', floor: 2, minX: 9.2, maxX: 17.6, minZ: 6.6, maxZ: 13.6, doorSide: 'N', doorPos: 13.4, rate: 300000, unlocked: true, bedMat: this.mat.velvetRed },
      { number: 205, tier: 'COURTYARD', floor: 2, minX: -17.6, maxX: -10.2, minZ: -0.2, maxZ: 6.0, doorSide: 'E', doorPos: 2.9, rate: 270000, unlocked: true, bedMat: this.mat.velvetTeal },
      { number: 206, tier: 'TERRACE', floor: 2, minX: 10.2, maxX: 17.6, minZ: -0.2, maxZ: 6.0, doorSide: 'W', doorPos: 2.9, rate: 290000, unlocked: true, bedMat: this.mat.velvetRed },
    ];
    for (const spec of roomSpecs) this._buildGuestRoom(spec, Y);

    // Housekeeping Supply Station on North-West wall
    this.addBox(3.6, 2.2, 1.0, -7.8, Y + 1.1, -13.1, this.mat.woodDark, { collide: true });
    for (let s = 0; s < 3; s++) {
      this.addBox(0.7, 0.25, 0.6, -8.8, Y + 0.65 + s * 0.55, -13.0, this.mat.whiteFabric);
      this.addBox(0.7, 0.25, 0.6, -6.8, Y + 0.65 + s * 0.55, -13.0, this.mat.velvetTeal);
    }

    const f2Sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.85),
      new THREE.MeshStandardMaterial({ map: createSignTexture('LANTAI 2 • DELUXE', 'KAMAR 201 – 206', '#221417', '#f7d887') })
    );
    f2Sign.position.set(0, Y + 3.2, -13.7);
    this.root.add(f2Sign);

    this._createPottedPlant(-5.4, Y, 5.2);
    this._createPottedPlant(5.4, Y, 5.2);
    this._addCorridorLights(Y);
  }

  // ---- FLOOR 3: EXECUTIVE WING (6 NEW ROOMS: 301–306) ----
  _buildFloor3Executive() {
    const Y = FLOOR_HEIGHT * 2; // 10.0
    this._buildFloorSlab(Y, this.mat.carpetBlue, { hasAtrium: true, stairSide: 'WEST' });

    const roomSpecs = [
      { number: 301, tier: 'EXECUTIVE', floor: 3, minX: -17.6, maxX: -9.2, minZ: 6.6, maxZ: 13.6, doorSide: 'N', doorPos: -13.4, rate: 360000, unlocked: true, bedMat: this.mat.velvetRoyal },
      { number: 302, tier: 'EXECUTIVE', floor: 3, minX: -8.8, maxX: -0.4, minZ: 7.4, maxZ: 13.6, doorSide: 'N', doorPos: -4.6, rate: 370000, unlocked: true, bedMat: this.mat.velvetRoyal },
      { number: 303, tier: 'EXEC SUITE', floor: 3, minX: 0.4, maxX: 8.8, minZ: 7.4, maxZ: 13.6, doorSide: 'N', doorPos: 4.6, rate: 400000, unlocked: false, unlockGroup: 'floor3', bedMat: this.mat.velvetRoyal },
      { number: 304, tier: 'EXEC VIEW', floor: 3, minX: 9.2, maxX: 17.6, minZ: 6.6, maxZ: 13.6, doorSide: 'N', doorPos: 13.4, rate: 420000, unlocked: false, unlockGroup: 'floor3', bedMat: this.mat.velvetRoyal },
      { number: 305, tier: 'EXEC WEST', floor: 3, minX: -17.6, maxX: -10.2, minZ: -0.2, maxZ: 6.0, doorSide: 'E', doorPos: 2.9, rate: 430000, unlocked: false, unlockGroup: 'floor3', bedMat: this.mat.velvetTeal },
      { number: 306, tier: 'EXEC EAST', floor: 3, minX: 10.2, maxX: 17.6, minZ: -0.2, maxZ: 6.0, doorSide: 'W', doorPos: 2.9, rate: 430000, unlocked: false, unlockGroup: 'floor3', bedMat: this.mat.velvetTeal },
    ];
    for (const spec of roomSpecs) this._buildGuestRoom(spec, Y);

    const f3Sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.88),
      new THREE.MeshStandardMaterial({ map: createSignTexture('LANTAI 3 • EXECUTIVE', 'KAMAR 301 – 306', '#111d30', '#ffe08a') })
    );
    f3Sign.position.set(0, Y + 3.2, -13.7);
    this.root.add(f3Sign);

    this._createPottedPlant(-5.4, Y, 5.2);
    this._createPottedPlant(5.4, Y, 5.2);
    this._addCorridorLights(Y);
  }

  // ---- FLOOR 4: ROYAL & VIP SUITES (4 NEW SUITES: 401–404 + CENTRAL VIP LOUNGE) ----
  _buildFloor4RoyalVIP() {
    const Y = FLOOR_HEIGHT * 3; // 15.0
    this._buildFloorSlab(Y, this.mat.carpetPurple, { hasAtrium: false, stairSide: 'EAST' });

    const roomSpecs = [
      { number: 401, tier: 'ROYAL SUITE', floor: 4, minX: -17.6, maxX: -9.2, minZ: 6.6, maxZ: 13.6, doorSide: 'N', doorPos: -13.4, rate: 520000, unlocked: false, unlockGroup: 'floor4', bedMat: this.mat.velvetPurple },
      { number: 402, tier: 'GRAND ROYAL', floor: 4, minX: -8.8, maxX: -0.4, minZ: 7.4, maxZ: 13.6, doorSide: 'N', doorPos: -4.6, rate: 560000, unlocked: false, unlockGroup: 'floor4', bedMat: this.mat.velvetPurple },
      { number: 403, tier: 'AMBASSADOR', floor: 4, minX: 0.4, maxX: 8.8, minZ: 7.4, maxZ: 13.6, doorSide: 'N', doorPos: 4.6, rate: 590000, unlocked: false, unlockGroup: 'floor4', bedMat: this.mat.gold },
      { number: 404, tier: 'IMPERIAL VIP', floor: 4, minX: 9.2, maxX: 17.6, minZ: 6.6, maxZ: 13.6, doorSide: 'N', doorPos: 13.4, rate: 640000, unlocked: false, unlockGroup: 'floor4', bedMat: this.mat.gold },
    ];
    for (const spec of roomSpecs) this._buildGuestRoom(spec, Y);

    // Central Royal VIP Lounge (above Atrium)
    this.addBox(11.0, 0.04, 8.0, 0, Y + 0.02, 0.8, this.mat.marble, { castShadow: false, receiveShadow: true });
    this._createSofa(0, Y, -1.6, 0, this.mat.velvetCream);
    this._createSofa(0, Y, 3.4, Math.PI, this.mat.velvetCream);
    this._createSofa(-3.6, Y, 0.9, Math.PI / 2, this.mat.velvetPurple);
    this._createSofa(3.6, Y, 0.9, -Math.PI / 2, this.mat.velvetPurple);
    this.addBox(2.2, 0.46, 1.4, 0, Y + 0.23, 0.9, this.mat.gold, { collide: true });
    this.addBox(2.3, 0.06, 1.5, 0, Y + 0.48, 0.9, this.mat.glass);

    const f4Sign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 0.9),
      new THREE.MeshStandardMaterial({ map: createSignTexture('LANTAI 4 • ROYAL VIP', 'SUITE 401 – 404 & VIP LOUNGE', '#24122e', '#ffe08a') })
    );
    f4Sign.position.set(0, Y + 3.2, -13.7);
    this.root.add(f4Sign);

    this._createPottedPlant(-6.2, Y, 4.6);
    this._createPottedPlant(6.2, Y, 4.6);
    this._createPainting(-17.7, Y + 2.3, 1.0, Math.PI / 2, 1);
    this._createPainting(17.7, Y + 2.3, 1.0, -Math.PI / 2, 2);
    this._addCorridorLights(Y);
  }

  // ---- FLOOR 5: PENTHOUSES (501–502) & ROOFTOP SKY LOUNGE ----
  _buildFloor5Rooftop() {
    const Y = FLOOR_HEIGHT * 4; // 20.0
    this._buildFloorSlab(Y, this.mat.deckWood, { hasAtrium: false, stairSide: 'WEST' });

    // Glass Safety Balustrades around open Rooftop perimeter
    this._addRailing(-17.8, -13.8, 17.8, -13.8, Y);
    this._addRailing(17.8, -13.8, 17.8, 13.8, Y);
    this._addRailing(-1.0, 13.8, 17.8, 13.8, Y);
    this._addRailing(-17.8, -13.8, -17.8, 0.0, Y);

    // 2 Presidential Penthouses (501 South-West & 502 North-West)
    this._buildPenthouseSuite({
      number: 501,
      tier: 'PRESIDENTIAL',
      minX: -17.6, maxX: -1.0, minZ: 0.0, maxZ: 13.6,
      doorZ: 5.8, rate: 850000, bedColorMat: this.mat.gold,
    }, Y);

    this._buildPenthouseSuite({
      number: 502,
      tier: 'AURORA CROWN',
      minX: -10.8, maxX: -1.0, minZ: -13.4, maxZ: -1.8,
      doorZ: -7.6, rate: 950000, bedColorMat: this.mat.velvetPurple,
    }, Y);

    // Rooftop Sky Lounge Pergola & String Lights (East Half)
    for (const [px, pz] of [[3, -4], [14, -4], [3, 8], [14, 8]]) {
      this.addBox(0.32, 3.6, 0.32, px, Y + 1.8, pz, this.mat.woodDark, { collide: true });
    }
    for (let z = -4; z <= 8; z += 2.4) {
      this.addBox(11.4, 0.16, 0.18, 8.5, Y + 3.6, z, this.mat.woodDark);
      for (let x = 4.2; x <= 12.8; x += 2.15) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), this.mat.warmGlow);
        bulb.position.set(x, Y + 3.42, z);
        this.root.add(bulb);
      }
    }

    // Rooftop Sky Bar Counter
    this.addBox(1.2, 1.1, 5.5, 14.5, Y + 0.55, 2.0, this.mat.woodDark, { collide: true });
    this.addBox(1.4, 0.1, 5.7, 14.5, Y + 1.14, 2.0, this.mat.marble);
    const skySign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.0, 1.0),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('SKY LOUNGE', 'ROOFTOP BAR • LANTAI 5', '#151828', '#ffd984'),
        emissive: 0x2e2108,
        emissiveIntensity: 0.5,
      })
    );
    skySign.position.set(14.5, Y + 2.8, 2.0);
    skySign.rotation.y = -Math.PI / 2;
    this.root.add(skySign);

    this._createSofa(8.5, Y, -1.6, 0, this.mat.velvetCream);
    this._createSofa(8.5, Y, 5.6, Math.PI, this.mat.velvetCream);
    this._createSofa(4.5, Y, 2.0, Math.PI / 2, this.mat.velvetTeal);

    const pitBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.45, 14), this.mat.stone);
    pitBase.position.set(8.5, Y + 0.22, 2.0);
    this.root.add(pitBase);
    this.addCollider(7.5, 9.5, 1.0, 3.0, Y, Y + 1.0, 'firepit');

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.75, 8),
      new THREE.MeshStandardMaterial({ color: 0xff922b, emissive: 0xff5a00, emissiveIntensity: 2.0 })
    );
    flame.position.set(8.5, Y + 0.7, 2.0);
    this.root.add(flame);
    this.animatedObjects.push({ type: 'flame', mesh: flame, baseY: Y + 0.7 });

    this.fireLight = new THREE.PointLight(0xff8c3a, 2.2, 18);
    this.fireLight.position.set(8.5, Y + 1.3, 2.0);
    this.root.add(this.fireLight);
    this.nightLights.push({ light: this.fireLight, dayIntensity: 1.0, nightIntensity: 3.4 });

    this._createPottedPlant(2.2, Y, 11.5);
    this._createPottedPlant(15.5, Y, 11.5);
    this._createPottedPlant(15.5, Y, -11.5);
  }

  _buildPenthouseSuite(spec, Y) {
    const { number, tier, minX, maxX, minZ, maxZ, doorZ, rate, bedColorMat } = spec;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const doorX = maxX;

    // Hardwood floor
    this.addBox(maxX - minX - 0.2, 0.05, maxZ - minZ - 0.2, cx, Y + 0.03, cz, this.mat.wood, {
      castShadow: false,
      receiveShadow: true,
    });

    // Walls & Penthouse Roof
    this.addWall(minX, minZ, maxX, minZ, Y, 4.4, 0.28, this.mat.wall);
    this.addWall(minX, maxZ, maxX, maxZ, Y, 4.4, 0.28, this.mat.exterior);
    this.addWall(minX, minZ, minX, maxZ, Y, 4.4, 0.28, this.mat.exterior);
    this.addWall(maxX, minZ, maxX, doorZ - 0.85, Y, 4.4, 0.28, this.mat.wall);
    this.addWall(maxX, doorZ + 0.85, maxX, maxZ, Y, 4.4, 0.28, this.mat.wall);
    this.addBox(0.3, 1.65, 1.8, maxX, Y + 3.58, doorZ, this.mat.wallPlain);
    this.addBox(maxX - minX + 0.4, 0.35, maxZ - minZ + 0.4, cx, Y + 4.55, cz, this.mat.exterior);

    const doorObj = this._createSwingingDoor(doorX, Y, doorZ - 0.75, 1.5, 2.75, -Math.PI / 2, number, tier);

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x64748b,
      emissiveIntensity: 1.2,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), beaconMat);
    beacon.position.set(doorX + 0.24, Y + 3.1, doorZ);
    this.root.add(beacon);

    // King Bed + Rug + Sofa
    const bedX = minX + 3.2;
    const bedZ = cz;
    this.addBox(4.2, 0.03, 4.5, cx, Y + 0.04, cz, this.mat.carpetRed);
    this.addBox(2.6, 0.55, 2.6, bedX, Y + 0.3, bedZ, this.mat.woodDark, { collide: true });
    this.addBox(2.45, 0.3, 2.45, bedX, Y + 0.7, bedZ, this.mat.whiteFabric);
    const cleanSheet = this.addBox(1.8, 0.12, 2.5, bedX + 0.3, Y + 0.88, bedZ, bedColorMat);
    const pillow1 = this.addBox(0.5, 0.2, 0.8, bedX - 0.75, Y + 0.94, bedZ - 0.6, this.mat.whiteFabric);
    const pillow2 = this.addBox(0.5, 0.2, 0.8, bedX - 0.75, Y + 0.94, bedZ + 0.6, this.mat.whiteFabric);

    this._createSofa(cx + 1.8, Y, maxZ - 1.6, Math.PI, this.mat.velvetRed);

    const suiteLight = new THREE.PointLight(0xffe6b3, 1.4, 16);
    suiteLight.position.set(cx, Y + 3.8, cz);
    this.root.add(suiteLight);
    this.nightLights.push({ light: suiteLight, dayIntensity: 1.0, nightIntensity: 2.2 });

    const dirtyGroup = new THREE.Group();
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.0), new THREE.MeshStandardMaterial({ color: 0xb97a56 }));
    m1.position.set(bedX + 0.2, Y + 1.0, bedZ);
    m1.rotation.y = 0.5;
    dirtyGroup.add(m1);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.7), new THREE.MeshStandardMaterial({ color: 0xd6cfc2 }));
    m2.position.set(cx, Y + 0.06, cz - 1.0);
    dirtyGroup.add(m2);
    dirtyGroup.visible = false;
    this.root.add(dirtyGroup);

    this.rooms.push({
      number,
      tier,
      floor: 5,
      y: Y,
      minX, maxX, minZ, maxZ,
      centerX: cx,
      centerZ: cz,
      doorEntryX: doorX + 1.2,
      doorEntryZ: doorZ,
      insideX: doorX - 1.5,
      insideZ: doorZ,
      door: doorObj,
      beaconMat,
      dirtyGroup,
      cleanSheet,
      pillow1,
      pillow2,
      rate,
      unlocked: false,
      unlockGroup: 'floor5',
      status: 'LOCKED',
      guest: null,
    });
  }

  _addCorridorLights(Y) {
    for (const [lx, lz] of [[-9, 5.6], [0, 5.6], [9, 5.6], [0, -7.5]]) {
      const pl = new THREE.PointLight(0xffe4b8, 1.0, 16);
      pl.position.set(lx, Y + 4.1, lz);
      this.root.add(pl);
      this.nightLights.push({ light: pl, dayIntensity: 0.7, nightIntensity: 1.85 });
    }
  }

  // Generalized room builder supporting North ('N'), East ('E'), and West ('W') corridor doors!
  _buildGuestRoom(spec, Y) {
    const { minX, maxX, minZ, maxZ, doorSide, doorPos, number, tier, bedMat } = spec;
    const w = maxX - minX;
    const d = maxZ - minZ;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const doorHalf = 0.82;

    this.addBox(w - 0.15, 0.04, d - 0.15, cx, Y + 0.02, cz, this.mat.wood, {
      castShadow: false,
      receiveShadow: true,
    });

    let doorObj, beaconX, beaconZ, doorEntryX, doorEntryZ, insideX, insideZ;

    if (doorSide === 'N') {
      const doorX = doorPos;
      this.addWall(minX, minZ, minX, maxZ, Y, 4.6, 0.25, this.mat.wall);
      this.addWall(maxX, minZ, maxX, maxZ, Y, 4.6, 0.25, this.mat.wall);
      if (doorX - doorHalf > minX + 0.1) this.addWall(minX, minZ, doorX - doorHalf, minZ, Y, 4.6, 0.25, this.mat.wall);
      if (doorX + doorHalf < maxX - 0.1) this.addWall(doorX + doorHalf, minZ, maxX, minZ, Y, 4.6, 0.25, this.mat.wall);
      this.addBox(doorHalf * 2 + 0.2, 1.8, 0.26, doorX, Y + 3.7, minZ, this.mat.wallPlain);

      doorObj = this._createSwingingDoor(doorX - doorHalf + 0.08, Y, minZ, 1.5, 2.75, 0, number, tier);
      beaconX = doorX;
      beaconZ = minZ - 0.22;
      doorEntryX = doorX;
      doorEntryZ = minZ - 1.1;
      insideX = doorX;
      insideZ = minZ + 1.4;
    } else if (doorSide === 'E') {
      const doorZ = doorPos;
      this.addWall(minX, minZ, maxX, minZ, Y, 4.6, 0.25, this.mat.wall);
      this.addWall(minX, maxZ, maxX, maxZ, Y, 4.6, 0.25, this.mat.wall);
      if (doorZ - doorHalf > minZ + 0.1) this.addWall(maxX, minZ, maxX, doorZ - doorHalf, Y, 4.6, 0.25, this.mat.wall);
      if (doorZ + doorHalf < maxZ - 0.1) this.addWall(maxX, doorZ + doorHalf, maxX, maxZ, Y, 4.6, 0.25, this.mat.wall);
      this.addBox(0.26, 1.8, doorHalf * 2 + 0.2, maxX, Y + 3.7, doorZ, this.mat.wallPlain);

      doorObj = this._createSwingingDoor(maxX, Y, doorZ - 0.75, 1.5, 2.75, -Math.PI / 2, number, tier);
      beaconX = maxX + 0.22;
      beaconZ = doorZ;
      doorEntryX = maxX + 1.1;
      doorEntryZ = doorZ;
      insideX = maxX - 1.4;
      insideZ = doorZ;
    } else {
      // doorSide === 'W'
      const doorZ = doorPos;
      this.addWall(minX, minZ, maxX, minZ, Y, 4.6, 0.25, this.mat.wall);
      this.addWall(minX, maxZ, maxX, maxZ, Y, 4.6, 0.25, this.mat.wall);
      if (doorZ - doorHalf > minZ + 0.1) this.addWall(minX, minZ, minX, doorZ - doorHalf, Y, 4.6, 0.25, this.mat.wall);
      if (doorZ + doorHalf < maxZ - 0.1) this.addWall(minX, doorZ + doorHalf, minX, maxZ, Y, 4.6, 0.25, this.mat.wall);
      this.addBox(0.26, 1.8, doorHalf * 2 + 0.2, minX, Y + 3.7, doorZ, this.mat.wallPlain);

      doorObj = this._createSwingingDoor(minX, Y, doorZ + 0.75, 1.5, 2.75, Math.PI / 2, number, tier);
      beaconX = minX - 0.22;
      beaconZ = doorZ;
      doorEntryX = minX - 1.1;
      doorEntryZ = doorZ;
      insideX = minX + 1.4;
      insideZ = doorZ;
    }

    // Status beacon orb outside door
    const beaconMat = new THREE.MeshStandardMaterial({
      color: spec.unlocked ? 0x4ade80 : 0x94a3b8,
      emissive: spec.unlocked ? 0x22c55e : 0x475569,
      emissiveIntensity: 1.4,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), beaconMat);
    beacon.position.set(beaconX, Y + 3.15, beaconZ);
    this.root.add(beacon);

    // ---- ROOM FURNITURE (placed cleanly away from doorway) ----
    let bedX = cx;
    let bedZ = maxZ - 1.65;
    if (doorSide === 'E') {
      bedX = minX + 1.75;
      bedZ = cz;
    } else if (doorSide === 'W') {
      bedX = maxX - 1.75;
      bedZ = cz;
    }

    const bedW = doorSide === 'N' ? 2.2 : 2.3;
    const bedD = doorSide === 'N' ? 2.35 : 2.15;
    this.addBox(bedW, 0.5, bedD, bedX, Y + 0.28, bedZ, this.mat.woodDark, { collide: true });
    this.addBox(bedW - 0.12, 0.28, bedD - 0.12, bedX, Y + 0.65, bedZ, this.mat.whiteFabric);

    const sheetMat = bedMat || this.mat.velvetTeal;
    const cleanSheet = this.addBox(
      doorSide === 'N' ? bedW - 0.08 : 1.5,
      0.12,
      doorSide === 'N' ? 1.5 : bedD - 0.08,
      doorSide === 'E' ? bedX + 0.25 : doorSide === 'W' ? bedX - 0.25 : bedX,
      Y + 0.82,
      doorSide === 'N' ? bedZ - 0.28 : bedZ,
      sheetMat
    );

    // Bedside lamp & desk
    if (doorSide === 'N') {
      this.addBox(2.35, 1.35, 0.18, bedX, Y + 0.85, maxZ - 0.45, this.mat.woodDark);
      this.addBox(0.7, 0.18, 0.45, bedX - 0.5, Y + 0.88, maxZ - 0.85, this.mat.whiteFabric);
      this.addBox(0.7, 0.18, 0.45, bedX + 0.5, Y + 0.88, maxZ - 0.85, this.mat.whiteFabric);
      for (const side of [-1.5, 1.5]) {
        this.addBox(0.62, 0.6, 0.58, bedX + side, Y + 0.3, maxZ - 0.8, this.mat.woodDark, { collide: true });
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.28, 10), this.mat.warmGlow);
        shade.position.set(bedX + side, Y + 0.88, maxZ - 0.8);
        this.root.add(shade);
      }
      // TV console + Desk
      this.addBox(0.58, 0.72, 1.8, minX + 0.52, Y + 0.36, cz, this.mat.woodDark, { collide: true });
      this.addBox(0.08, 0.88, 1.45, minX + 0.42, Y + 1.32, cz, this.mat.darkMetal);
      this.addBox(0.7, 0.76, 1.6, maxX - 0.6, Y + 0.38, cz - 0.4, this.mat.woodDark, { collide: true });
      this._createPainting(maxX - 0.18, Y + 2.2, cz - 0.4, -Math.PI / 2, number % 4);
    } else {
      const headX = doorSide === 'E' ? minX + 0.45 : maxX - 0.45;
      this.addBox(0.18, 1.35, 2.2, headX, Y + 0.85, bedZ, this.mat.woodDark);
      const pilX = doorSide === 'E' ? minX + 0.88 : maxX - 0.88;
      this.addBox(0.45, 0.18, 0.7, pilX, Y + 0.88, bedZ - 0.5, this.mat.whiteFabric);
      this.addBox(0.45, 0.18, 0.7, pilX, Y + 0.88, bedZ + 0.5, this.mat.whiteFabric);
      // Desk on South interior wall
      this.addBox(1.8, 0.76, 0.65, cx, Y + 0.38, maxZ - 0.55, this.mat.woodDark, { collide: true });
      this.addBox(1.4, 0.85, 0.08, cx, Y + 1.3, minZ + 0.35, this.mat.darkMetal);
      this._createPainting(cx, Y + 2.2, maxZ - 0.18, Math.PI, number % 4);
    }

    // Messy / Dirty props group
    const dirtyGroup = new THREE.Group();
    const messyCloth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 0.85), new THREE.MeshStandardMaterial({ color: 0xb97a56 }));
    messyCloth.position.set(bedX + 0.15, Y + 0.92, bedZ - 0.15);
    messyCloth.rotation.y = 0.45;
    dirtyGroup.add(messyCloth);

    const towelFloor = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.62), new THREE.MeshStandardMaterial({ color: 0xd6cfc2 }));
    towelFloor.position.set(cx - 0.6, Y + 0.06, cz - 0.6);
    towelFloor.rotation.y = -0.35;
    dirtyGroup.add(towelFloor);

    const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.22, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    cup1.position.set(cx + 0.7, Y + 0.12, cz - 0.8);
    cup1.rotation.z = 1.2;
    dirtyGroup.add(cup1);

    dirtyGroup.visible = false;
    this.root.add(dirtyGroup);

    this.rooms.push({
      ...spec,
      y: Y,
      centerX: cx,
      centerZ: cz,
      doorEntryX,
      doorEntryZ,
      insideX,
      insideZ,
      door: doorObj,
      beaconMat,
      dirtyGroup,
      cleanSheet,
      status: spec.unlocked ? 'READY' : 'LOCKED',
      guest: null,
    });
  }

  _createSwingingDoor(hingeX, y, hingeZ, width, height, baseRotY, roomNumber, tierText) {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, y, hingeZ);
    pivot.rotation.y = baseRotY;

    const panel = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.1), this.mat.woodDark);
    panel.position.set(width / 2, height / 2, 0);
    panel.castShadow = true;
    pivot.add(panel);

    const handle1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.mat.gold);
    handle1.position.set(width - 0.18, 1.15, -0.08);
    pivot.add(handle1);
    const handle2 = handle1.clone();
    handle2.position.z = 0.08;
    pivot.add(handle2);

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.28),
      new THREE.MeshStandardMaterial({ map: createRoomPlaqueTexture(roomNumber, tierText) })
    );
    plaque.position.set(width / 2, 1.85, -0.06);
    plaque.rotation.y = Math.PI;
    pivot.add(plaque);

    this.root.add(pivot);

    // Accurate collider & center world position for N (0), E (-π/2), and W (+π/2) orientations
    let col, worldX, worldZ;
    if (Math.abs(baseRotY) < 0.1) {
      col = this.addCollider(hingeX, hingeX + width, hingeZ - 0.15, hingeZ + 0.15, y, y + height, `door-${roomNumber}`);
      worldX = hingeX + width / 2;
      worldZ = hingeZ;
    } else if (baseRotY < 0) {
      // -π/2: extends along +Z
      col = this.addCollider(hingeX - 0.15, hingeX + 0.15, hingeZ, hingeZ + width, y, y + height, `door-${roomNumber}`);
      worldX = hingeX;
      worldZ = hingeZ + width / 2;
    } else {
      // +π/2: extends along -Z
      col = this.addCollider(hingeX - 0.15, hingeX + 0.15, hingeZ - width, hingeZ, y, y + height, `door-${roomNumber}`);
      worldX = hingeX;
      worldZ = hingeZ - width / 2;
    }

    const doorObj = {
      roomNumber,
      pivot,
      baseRotY,
      openAngle: -Math.PI * 0.52,
      currentAngle: 0,
      isOpen: false,
      collider: col,
      worldX,
      worldY: y,
      worldZ,
    };
    this.doors.push(doorObj);
    return doorObj;
  }

  _addRailing(x1, z1, x2, z2, yBase) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isH = Math.abs(dx) >= Math.abs(dz);
    const w = isH ? len : 0.12;
    const d = isH ? 0.12 : len;

    this.addBox(w, 0.09, d, cx, yBase + 1.05, cz, this.mat.gold);
    this.addBox(isH ? len : 0.05, 0.9, isH ? 0.05 : len, cx, yBase + 0.52, cz, this.mat.glass, { castShadow: false });
    const posts = Math.max(2, Math.round(len / 2.2) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      this.addBox(0.1, 1.05, 0.1, x1 + dx * t, yBase + 0.52, z1 + dz * t, this.mat.gold);
    }
    this.addCollider(
      Math.min(x1, x2) - 0.12,
      Math.max(x1, x2) + 0.12,
      Math.min(z1, z2) - 0.12,
      Math.max(z1, z2) + 0.12,
      yBase,
      yBase + 1.5,
      'railing'
    );
  }

  _buildStaircases() {
    // Alternating East / West staircases with generous 3.6m South landing & 2.2m North landing!
    this._createStaircase(12.2, 15.8, -3.8, -11.8, 0.0, FLOOR_HEIGHT);                   // Lt 1 -> 2 (East)
    this._createStaircase(-15.8, -12.2, -3.8, -11.8, FLOOR_HEIGHT, FLOOR_HEIGHT * 2);    // Lt 2 -> 3 (West)
    this._createStaircase(12.2, 15.8, -3.8, -11.8, FLOOR_HEIGHT * 2, FLOOR_HEIGHT * 3);  // Lt 3 -> 4 (East)
    this._createStaircase(-15.8, -12.2, -3.8, -11.8, FLOOR_HEIGHT * 3, FLOOR_HEIGHT * 4);// Lt 4 -> 5 (West)
  }

  _createStaircase(minX, maxX, zStart, zEnd, yStart, yEnd) {
    const steps = 18;
    const width = maxX - minX;
    const cx = (minX + maxX) / 2;
    const stepH = (yEnd - yStart) / steps;
    const stepD = Math.abs(zEnd - zStart) / steps;

    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const sz = zStart + (zEnd - zStart) * t;
      const sy = yStart + (i + 0.5) * stepH;
      this.addBox(width, stepH, stepD + 0.06, cx, sy, sz, this.mat.marble, { castShadow: true, receiveShadow: true });
      this.addBox(width * 0.62, 0.03, stepD + 0.04, cx, sy + stepH / 2 + 0.015, sz, this.mat.carpetRed, { castShadow: false });
    }

    const runLen = Math.hypot(zEnd - zStart, yEnd - yStart);
    const angle = Math.atan2(yEnd - yStart, Math.abs(zEnd - zStart));
    for (const sx of [minX + 0.08, maxX - 0.08]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, runLen), this.mat.gold);
      rail.position.set(sx, (yStart + yEnd) / 2 + 1.05, (zStart + zEnd) / 2);
      rail.rotation.x = angle;
      this.root.add(rail);
      // Side colliders slightly inset along staircase only (never blocking the landings!)
      this.addCollider(sx - 0.12, sx + 0.12, Math.min(zStart, zEnd) + 0.25, Math.max(zStart, zEnd) - 0.25, yStart, yEnd + 0.9, 'stair-rail');
    }

    this.ramps.push({ minX, maxX, zStart, zEnd, yStart, yEnd });
  }

  _buildElevator() {
    const cx = 8.0;
    const cz = -12.0;
    const totalShaftH = MAX_FLOOR * FLOOR_HEIGHT - 0.4; // 24.6m tall!

    this.addWall(6.5, -13.5, 9.5, -13.5, 0, totalShaftH, 0.25, this.mat.darkMetal);
    this.addWall(6.5, -13.5, 6.5, -10.5, 0, totalShaftH, 0.25, this.mat.darkMetal);
    this.addWall(9.5, -13.5, 9.5, -10.5, 0, totalShaftH, 0.25, this.mat.darkMetal);

    const floorDoors = [];
    for (let f = 1; f <= MAX_FLOOR; f++) {
      const fy = (f - 1) * FLOOR_HEIGHT;
      this.addBox(3.2, 1.8, 0.25, cx, fy + 3.7, -10.5, this.mat.darkMetal);
      this.addBox(0.45, 2.8, 0.26, 6.72, fy + 1.4, -10.5, this.mat.brass, { collide: true });
      this.addBox(0.45, 2.8, 0.26, 9.28, fy + 1.4, -10.5, this.mat.brass, { collide: true });

      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.52),
        new THREE.MeshStandardMaterial({
          map: createSignTexture(`LIFT • LT ${f}`, 'TEKAN [E]', '#161822', '#f7d887'),
        })
      );
      sign.position.set(cx, fy + 3.25, -10.35);
      this.root.add(sign);

      const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.75, 0.08), this.mat.gold);
      leftDoor.position.set(cx - 0.54, fy + 1.38, -10.52);
      this.root.add(leftDoor);

      const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.75, 0.08), this.mat.gold);
      rightDoor.position.set(cx + 0.54, fy + 1.38, -10.52);
      this.root.add(rightDoor);

      const col = this.addCollider(6.8, 9.2, -10.65, -10.35, fy, fy + 2.8, `elev-door-${f}`);
      floorDoors.push({ floor: f, leftDoor, rightDoor, openAmount: f === 1 ? 1 : 0, collider: col });
    }

    const cabin = new THREE.Group();
    cabin.position.set(cx, 0, cz);
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.14, 2.75), this.mat.marble);
    floorMesh.position.y = 0.05;
    cabin.add(floorMesh);

    const ceilMesh = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.14, 2.75), this.mat.woodDark);
    ceilMesh.position.y = 3.0;
    cabin.add(ceilMesh);

    const mirror = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.9, roughness: 0.08 })
    );
    mirror.position.set(0, 1.5, -1.32);
    cabin.add(mirror);

    const cabLight = new THREE.PointLight(0xfff1cc, 1.4, 7);
    cabLight.position.set(0, 2.75, 0);
    cabin.add(cabLight);

    this.root.add(cabin);

    this.elevator = {
      cx,
      cz,
      currentY: 0,
      targetFloor: 1,
      currentFloor: 1,
      state: 'IDLE',
      doorsOpen: 1,
      cabin,
      floorDoors,
    };
  }

  _buildExteriorShell() {
    const shellH = FLOOR_HEIGHT * 4; // 20.0m enclosing Floors 1, 2, 3, and 4

    // North Exterior Wall (Z = -14)
    this.addWall(-18, -14, 18, -14, 0, shellH, 0.35, this.mat.exterior);
    // West Exterior Wall (X = -18)
    this.addWall(-18, -14, -18, 14, 0, shellH, 0.35, this.mat.exterior);

    // East Exterior Wall (X = 18) with Floor 1 Pool Patio Doorway
    this.addWall(18, -14, 18, -1.5, 0, 4.8, 0.35, this.mat.exterior);
    this.addWall(18, 2.5, 18, 14, 0, 4.8, 0.35, this.mat.exterior);
    this.addBox(0.36, 1.6, 4.2, 18, 4.0, 0.5, this.mat.exterior);
    this.addWall(18, -14, 18, 14, FLOOR_HEIGHT, FLOOR_HEIGHT * 3, 0.35, this.mat.exterior);

    // South Front Facade (Z = 14) with Grand Lobby Entrance Doorway
    this.addWall(-18, 14, -2.8, 14, 0, 4.8, 0.35, this.mat.exterior);
    this.addWall(2.8, 14, 18, 14, 0, 4.8, 0.35, this.mat.exterior);
    this.addBox(5.8, 1.4, 0.38, 0, 4.2, 14, this.mat.exterior);
    this.addWall(-18, 14, 18, 14, FLOOR_HEIGHT, FLOOR_HEIGHT * 3, 0.35, this.mat.exterior);

    // Exterior Windows across Floors 1, 2, 3, and 4
    for (const wx of [-13.4, -4.6, 4.6, 13.4]) {
      this.addBox(3.4, 2.6, 0.42, wx, 2.1, 14.0, this.mat.glass);
      for (let f = 1; f <= 3; f++) {
        this.addBox(2.8, 2.0, 0.42, wx, f * FLOOR_HEIGHT + 2.3, 14.0, this.mat.glass);
      }
    }

    // Gold decorative floor cornice bands around exterior facade
    for (let f = 1; f <= 4; f++) {
      this.addBox(36.4, 0.22, 0.16, 0, f * FLOOR_HEIGHT, 14.2, this.mat.gold);
      this.addBox(36.4, 0.22, 0.16, 0, f * FLOOR_HEIGHT, -14.2, this.mat.gold);
    }

    // Grand Entrance Portico
    this.addBox(9.5, 0.45, 4.8, 0, 4.4, 16.4, this.mat.woodDark);
    this.addBox(9.7, 0.14, 5.0, 0, 4.66, 16.4, this.mat.gold);
    for (const cx of [-4.2, 4.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 4.4, 14), this.mat.marble);
      col.position.set(cx, 2.2, 18.2);
      col.castShadow = true;
      this.root.add(col);
      this.addCollider(cx - 0.45, cx + 0.45, 17.75, 18.65, 0, 4.4, 'portico');
    }

    // Iconic Glowing 5-Story Roofline Marquee Sign
    const marquee = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 2.6),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('GRAND AURORA HOTEL', '★ ★ ★ ★ ★   5-FLOOR LUXURY RESORT', '#14110c', '#ffe08a'),
        emissive: 0x5c4212,
        emissiveIntensity: 0.78,
      })
    );
    marquee.position.set(0, 21.0, 14.25);
    this.root.add(marquee);
  }

  getSupportHeight(x, z, currentY) {
    // 1) Inside Elevator Cabin
    if (
      x >= this.elevator.cx - 1.35 && x <= this.elevator.cx + 1.35 &&
      z >= this.elevator.cz - 1.35 && z <= this.elevator.cz + 1.35
    ) {
      return this.elevator.currentY;
    }

    // 2) On any of the 4 Staircase Ramps
    for (const r of this.ramps) {
      if (x >= r.minX - 0.1 && x <= r.maxX + 0.1 && z <= r.zStart + 0.4 && z >= r.zEnd - 0.4) {
        if (currentY >= r.yStart - 0.85 && currentY <= r.yEnd + 0.85) {
          const t = THREE.MathUtils.clamp((r.zStart - z) / (r.zStart - r.zEnd), 0, 1);
          return r.yStart + t * (r.yEnd - r.yStart);
        }
      }
    }

    const inBuilding = x >= -18.0 && x <= 18.0 && z >= -14.0 && z <= 14.0;
    const inElevHole = x > 6.4 && x < 9.6 && z > -13.6 && z < -10.4;
    const inEastStair = x > 12.0 && x < 16.0 && z > -12.0 && z < -3.6;
    const inWestStair = x > -16.0 && x < -12.0 && z > -12.0 && z < -3.6;
    const inAtrium = x > -4.2 && x < 4.2 && z > -2.0 && z < 4.5;

    if (inBuilding && !inElevHole) {
      // Floor 5 (Y = 20)
      if (currentY >= 18.2 && !inWestStair) return FLOOR_HEIGHT * 4;
      // Floor 4 (Y = 15)
      if (currentY >= 13.2 && !inEastStair) return FLOOR_HEIGHT * 3;
      // Floor 3 (Y = 10)
      if (currentY >= 8.2 && !inWestStair && !inAtrium) return FLOOR_HEIGHT * 2;
      // Floor 2 (Y = 5)
      if (currentY >= 3.2 && !inEastStair && !inAtrium) return FLOOR_HEIGHT;
    }

    return 0;
  }

  toggleDoor(doorObj) {
    doorObj.isOpen = !doorObj.isOpen;
    doorObj.collider.active = !doorObj.isOpen;
    return doorObj.isOpen;
  }

  openDoor(doorObj) {
    if (!doorObj.isOpen) {
      doorObj.isOpen = true;
      doorObj.collider.active = false;
    }
  }

  commandElevator(targetFloor, onArrive) {
    const e = this.elevator;
    targetFloor = THREE.MathUtils.clamp(targetFloor, 1, MAX_FLOOR);
    e.targetFloor = targetFloor;
    e.onArrive = onArrive || null;

    if (e.currentFloor === targetFloor && e.state === 'IDLE') {
      e.state = 'OPENING';
      return;
    }
    if (e.state === 'IDLE' || e.state === 'OPENING') {
      e.state = 'CLOSING';
    }
  }

  updateRoomVisuals(room) {
    const colors = {
      READY: { c: 0x4ade80, e: 0x22c55e },
      OCCUPIED: { c: 0x60a5fa, e: 0x3b82f6 },
      SERVICE: { c: 0xfbbf24, e: 0xf59e0b },
      DIRTY: { c: 0xf87171, e: 0xef4444 },
      LOCKED: { c: 0x94a3b8, e: 0x475569 },
    };
    const cfg = colors[room.status] || colors.READY;
    room.beaconMat.color.setHex(cfg.c);
    room.beaconMat.emissive.setHex(cfg.e);
    room.dirtyGroup.visible = room.status === 'DIRTY';
    if (room.cleanSheet) room.cleanSheet.visible = room.status !== 'DIRTY';
  }

  update(dt, elapsed, nightFactor) {
    for (const d of this.doors) {
      const target = d.isOpen ? d.openAngle : 0;
      d.currentAngle = THREE.MathUtils.lerp(d.currentAngle, target, Math.min(1, dt * 8));
      d.pivot.rotation.y = d.baseRotY + d.currentAngle;
    }

    this._updateElevator(dt);

    if (this.waterMesh && this.waterMesh.material.map) {
      this.waterMesh.material.map.offset.x = elapsed * 0.04;
      this.waterMesh.material.map.offset.y = Math.sin(elapsed * 0.6) * 0.05;
    }

    if (this.chandelier) {
      this.chandelier.rotation.y = elapsed * 0.12;
    }

    for (const obj of this.animatedObjects) {
      if (obj.type === 'flame') {
        const s = 0.9 + Math.sin(elapsed * 14) * 0.14;
        obj.mesh.scale.set(s, 0.85 + Math.cos(elapsed * 11) * 0.2, s);
      }
    }

    for (const nl of this.nightLights) {
      nl.light.intensity = THREE.MathUtils.lerp(nl.dayIntensity, nl.nightIntensity, nightFactor);
    }

    if (this.stars) {
      this.stars.material.opacity = THREE.MathUtils.clamp((nightFactor - 0.35) * 1.5, 0, 0.95);
    }
  }

  _updateElevator(dt) {
    const e = this.elevator;
    const targetY = (e.targetFloor - 1) * FLOOR_HEIGHT;

    if (e.state === 'CLOSING') {
      e.doorsOpen = Math.max(0, e.doorsOpen - dt * 2.1);
      if (e.doorsOpen <= 0.01) {
        e.doorsOpen = 0;
        e.state = 'MOVING';
      }
    } else if (e.state === 'MOVING') {
      const diff = targetY - e.currentY;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 5.2);
      e.currentY += step;
      e.cabin.position.y = e.currentY;
      if (Math.abs(targetY - e.currentY) < 0.02) {
        e.currentY = targetY;
        e.cabin.position.y = targetY;
        e.currentFloor = e.targetFloor;
        e.state = 'OPENING';
        if (e.onArrive) {
          e.onArrive(e.currentFloor);
          e.onArrive = null;
        }
      }
    } else if (e.state === 'OPENING') {
      e.doorsOpen = Math.min(1, e.doorsOpen + dt * 2.1);
      if (e.doorsOpen >= 0.99) {
        e.doorsOpen = 1;
        e.state = 'IDLE';
      }
    }

    for (const fd of e.floorDoors) {
      const isHere = fd.floor === e.currentFloor && e.state !== 'MOVING';
      const openAmt = isHere ? e.doorsOpen : 0;
      fd.openAmount = openAmt;
      fd.leftDoor.position.x = e.cx - 0.54 - openAmt * 0.88;
      fd.rightDoor.position.x = e.cx + 0.54 + openAmt * 0.88;
      fd.collider.active = openAmt < 0.65;
    }
  }
}
