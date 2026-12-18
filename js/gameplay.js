import * as THREE from 'three';
import { FLOOR_HEIGHT } from './hotelWorld.js';
import { createFloatingIconTexture } from './textures.js';

const SAVE_KEY = 'grand_aurora_hotel_save_v2';

const GUEST_NAMES = [
  'Budi Santoso', 'Siti Rahma', 'Andi Wijaya', 'Dewi Lestari',
  'Rizky Pratama', 'Nadia Putri', 'Hendra Kusuma', 'Clara Tan',
  'Fajar Nugroho', 'Maya Sari', 'Kevin Gunawan', 'Putri Amelia',
  'Dimas Prasetyo', 'Ayu Wulandari', 'Reza Mahendra', 'Lina Hartono',
];

const STAFF_NAMES = {
  receptionist: ['Rina Resepsionis', 'Bagas Frontdesk'],
  housekeeper: ['Sari Housekeeping', 'Dedi Kebersihan', 'Wulan Linen', 'Agus Roomboy', 'Lestari Clean'],
  waiter: ['Toni Room Service', 'Mega Pelayan', 'Bima Kurir Makanan', 'Nisa Waitress'],
  allrounder: ['Raka Serba Bisa', 'Intan Super Staf', 'Yusuf Pro Staf'],
  manager: ['Pak Hendra (VIP Mgr)', 'Bu Ratna (Concierge)'],
};

const ROOM_SERVICE_MENU = [
  'Kopi Latte & Croissant',
  'Nasi Goreng Aurora Spesial',
  'Jus Mangga & Club Sandwich',
  'Teh Chamomile & Kue Keju',
  'Steak Tenderloin VIP',
  'Champagne & Buah Tropis',
];

const OUTFIT_COLORS = [0x2563eb, 0xd97706, 0x059669, 0x9333ea, 0xdb2777, 0x0891b2, 0x4f46e5, 0xca8a04];

export const STAFF_DEFS = [
  {
    role: 'housekeeper',
    name: '🧹 Staf Pembersih Kamar AI',
    desc: 'Otomatis berkeliling Lantai 2–5 untuk membersihkan kamar kotor hingga kinclong.',
    maxCount: 5,
    baseCost: 280000,
    costStep: 180000,
    shirtColor: 0x6d28d9,
    icon: '🧹',
  },
  {
    role: 'waiter',
    name: '🍽️ Staf Antar Makanan AI',
    desc: 'Otomatis mengambil makanan yang dipesan di Aurora Café (Lt 1) & mengantarnya ke kamar tamu.',
    maxCount: 4,
    baseCost: 320000,
    costStep: 200000,
    shirtColor: 0x0f766e,
    icon: '🍽️',
  },
  {
    role: 'allrounder',
    name: '⭐ Staf Serba Bisa (Bersih & Antar Makanan)',
    desc: 'Staf elit gabungan: otomatis mengantar pesanan makanan tamu DAN membersihkan kamar kotor!',
    maxCount: 3,
    baseCost: 500000,
    costStep: 300000,
    shirtColor: 0xb45309,
    icon: '⭐',
  },
  {
    role: 'receptionist',
    name: '🛎️ Resepsionis AI',
    desc: 'Bertugas di meja resepsionis Lantai 1 dan otomatis melayani Check-In tamu yang antre.',
    maxCount: 2,
    baseCost: 350000,
    costStep: 250000,
    shirtColor: 0x1d4ed8,
    icon: '🛎️',
  },
  {
    role: 'manager',
    name: '👔 Manajer VIP & Concierge',
    desc: 'Menjaga kesabaran tamu, menaikkan rating hotel, dan memberi bonus +15% pendapatan/manajer.',
    maxCount: 2,
    baseCost: 550000,
    costStep: 400000,
    shirtColor: 0x111827,
    icon: '👔',
  },
];

export const STAFF_UPGRADE_DEFS = [
  {
    id: 'staffSpeed',
    name: '⚡ Upgrade Kecepatan Jalan Staf',
    desc: 'Semua staf AI berjalan +25% lebih cepat per level saat naik-turun lantai.',
    maxLevel: 5,
    baseCost: 200000,
    costStep: 180000,
  },
  {
    id: 'staffClean',
    name: '🧹 Upgrade Skill Pembersih Kamar',
    desc: 'Staf membersihkan kamar jauh lebih cepat & memberi bonus kas +Rp 25.000/level per kamar.',
    maxLevel: 5,
    baseCost: 220000,
    costStep: 200000,
  },
  {
    id: 'staffFood',
    name: '🍽️ Upgrade Skill Antar Makanan',
    desc: 'Meningkatkan kecepatan antar & bonus bayaran/tip makanan +20% per level.',
    maxLevel: 5,
    baseCost: 250000,
    costStep: 220000,
  },
  {
    id: 'staffFront',
    name: '🛎️ Upgrade Kecepatan Resepsionis',
    desc: 'Mempercepat proses Check-In otomatis Resepsionis AI hingga 3.5x lebih cepat.',
    maxLevel: 5,
    baseCost: 220000,
    costStep: 200000,
  },
];

export const UPGRADE_DEFS = [
  {
    id: 'speed',
    name: '👟 Sepatu Concierge Pro',
    desc: 'Meningkatkan kecepatan berjalan dan berlari +18% per level.',
    maxLevel: 3,
    baseCost: 250000,
    costStep: 200000,
  },
  {
    id: 'cleaning',
    name: '🧹 Vacuum Turbo Pro',
    desc: 'Mempercepat proses membersihkan kamar hingga 2.5x lebih cepat.',
    maxLevel: 3,
    baseCost: 300000,
    costStep: 220000,
  },
  {
    id: 'luxury',
    name: '💎 Dekorasi & Fasilitas Mewah',
    desc: 'Menaikkan tarif sewa kamar & tip tamu +25% serta meningkatkan Rating Bintang.',
    maxLevel: 3,
    baseCost: 450000,
    costStep: 350000,
  },
  {
    id: 'floor3',
    name: '🏢 Buka Sayap Executive (Kamar 303–306)',
    desc: 'Membuka 4 kamar Executive tambahan di Lantai 3 dengan tarif Rp 400rb–430rb!',
    maxLevel: 1,
    baseCost: 450000,
    costStep: 0,
  },
  {
    id: 'floor4',
    name: '👑 Buka Lantai 4 Royal VIP (Kamar 401–404)',
    desc: 'Membuka 4 kamar Royal & Imperial VIP Suite di Lantai 4 (tarif Rp 520rb–640rb)!',
    maxLevel: 1,
    baseCost: 850000,
    costStep: 0,
  },
  {
    id: 'floor5',
    name: '🌟 Buka Lantai 5 Penthouse (Kamar 501–502)',
    desc: 'Membuka Presidential & Aurora Crown Penthouse di Rooftop Lantai 5 (tarif Rp 850rb–950rb)!',
    maxLevel: 1,
    baseCost: 1400000,
    costStep: 0,
  },
];

export function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

export class HotelGameplay {
  constructor(scene, world, player, audio, callbacks) {
    this.scene = scene;
    this.world = world;
    this.player = player;
    this.audio = audio;
    this.cb = callbacks;

    this.money = 600000;
    this.rating = 3.0;
    this.day = 1;
    this.timeOfDay = 8.0;
    this.stats = { served: 0, cleaned: 0, serviceDelivered: 0 };
    this.upgrades = { speed: 0, cleaning: 0, luxury: 0, floor3: 0, floor4: 0, floor5: 0 };
    this.staffCounts = { receptionist: 0, housekeeper: 0, waiter: 0, allrounder: 0, manager: 0 };
    this.staffUpgrades = { staffSpeed: 0, staffClean: 0, staffFood: 0, staffFront: 0 };

    this.guests = [];
    this.staffList = []; // Array of active AI staff entities
    this.guestSpawnTimer = 2.0;
    this.nextGuestId = 1;
    this.activeAction = null;
    this.particles = [];

    this.icons = {
      checkin: createFloatingIconTexture('🔑', '#14261c', '#4ade80'),
      service: createFloatingIconTexture('🍽️', '#2b210e', '#fbbf24'),
      happy: createFloatingIconTexture('⭐', '#192338', '#60a5fa'),
      receptionist: createFloatingIconTexture('🛎️', '#172554', '#60a5fa'),
      housekeeper: createFloatingIconTexture('🧹', '#2e1065', '#c084fc'),
      waiter: createFloatingIconTexture('🍽️', '#134e4a', '#2dd4bf'),
      allrounder: createFloatingIconTexture('⭐', '#451a03', '#fbbf24'),
      manager: createFloatingIconTexture('👔', '#1f1a10', '#facc15'),
    };

    this.currentInteractable = null;

    for (const r of this.world.rooms) {
      this.world.updateRoomVisuals(r);
    }
  }

  hasSavedGame() {
    try {
      return Boolean(localStorage.getItem(SAVE_KEY));
    } catch {
      return false;
    }
  }

  saveGame() {
    try {
      const data = {
        money: this.money,
        rating: this.rating,
        day: this.day,
        timeOfDay: this.timeOfDay,
        stats: this.stats,
        upgrades: this.upgrades,
        staffCounts: this.staffCounts,
        staffUpgrades: this.staffUpgrades,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {}
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      this.money = typeof data.money === 'number' ? data.money : 600000;
      this.rating = typeof data.rating === 'number' ? data.rating : 3.0;
      this.day = data.day || 1;
      this.timeOfDay = typeof data.timeOfDay === 'number' ? data.timeOfDay : 8.0;
      this.stats = { served: 0, cleaned: 0, serviceDelivered: 0, ...(data.stats || {}) };
      this.upgrades = { speed: 0, cleaning: 0, luxury: 0, floor3: 0, floor4: 0, floor5: 0, ...(data.upgrades || {}) };
      this.staffUpgrades = { staffSpeed: 0, staffClean: 0, staffFood: 0, staffFront: 0, ...(data.staffUpgrades || {}) };
      const savedStaff = { receptionist: 0, housekeeper: 0, waiter: 0, allrounder: 0, manager: 0, ...(data.staffCounts || {}) };
      this._applyUpgradeEffects();

      // Spawn saved staff members
      for (const def of STAFF_DEFS) {
        const count = Math.min(def.maxCount, savedStaff[def.role] || 0);
        for (let i = 0; i < count; i++) {
          this._spawnStaffMember(def.role);
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  resetSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
  }

  _applyUpgradeEffects() {
    this.player.speedBonus = 1 + this.upgrades.speed * 0.18;

    const unlockGroup = (groupKey) => {
      for (const r of this.world.rooms) {
        if (r.unlockGroup === groupKey && !r.unlocked) {
          r.unlocked = true;
          r.status = 'READY';
          this.world.updateRoomVisuals(r);
        }
      }
    };

    if (this.upgrades.floor3 >= 1) unlockGroup('floor3');
    if (this.upgrades.floor4 >= 1) unlockGroup('floor4');
    if (this.upgrades.floor5 >= 1) unlockGroup('floor5');
  }

  getRevenueMultiplier() {
    return (1 + this.upgrades.luxury * 0.25) * (1 + (this.staffCounts.manager || 0) * 0.15);
  }

  getUpgradeCost(id) {
    const def = UPGRADE_DEFS.find((u) => u.id === id);
    const lvl = this.upgrades[id] || 0;
    return def.baseCost + lvl * def.costStep;
  }

  buyUpgrade(id) {
    const def = UPGRADE_DEFS.find((u) => u.id === id);
    if (!def) return false;
    const lvl = this.upgrades[id] || 0;
    if (lvl >= def.maxLevel) return false;
    const cost = this.getUpgradeCost(id);
    if (this.money < cost) {
      this.cb.onToast('Saldo kas hotel belum cukup!', 'warn');
      return false;
    }

    this.money -= cost;
    this.upgrades[id] = lvl + 1;
    if (id === 'luxury') this.rating = Math.min(5.0, +(this.rating + 0.4).toFixed(2));
    else if (id === 'floor3' || id === 'floor4' || id === 'floor5') {
      this.rating = Math.min(5.0, +(this.rating + 0.3).toFixed(2));
    }

    this._applyUpgradeEffects();
    this.audio.playUpgrade();
    this.cb.onToast(`Berhasil: ${def.name}!`, 'success');
    this.saveGame();
    return true;
  }

  // ---- STAFF RECRUITMENT SYSTEM ----
  getStaffCost(role) {
    const def = STAFF_DEFS.find((s) => s.role === role);
    const current = this.staffCounts[role] || 0;
    return def.baseCost + current * def.costStep;
  }

  getTotalStaffCount() {
    return this.staffList.length;
  }

  getMaxStaffCount() {
    return STAFF_DEFS.reduce((sum, s) => sum + s.maxCount, 0);
  }

  recruitStaff(role) {
    const def = STAFF_DEFS.find((s) => s.role === role);
    if (!def) return false;
    const current = this.staffCounts[role] || 0;
    if (current >= def.maxCount) return false;

    const cost = this.getStaffCost(role);
    if (this.money < cost) {
      this.cb.onToast('Saldo kas hotel belum cukup untuk merekrut staf ini!', 'warn');
      return false;
    }

    this.money -= cost;
    const staff = this._spawnStaffMember(role);
    this.rating = Math.min(5.0, +(this.rating + 0.1).toFixed(2));
    this.audio.playUpgrade();
    this.cb.onToast(`${def.icon} ${staff.name} berhasil direkrut dan mulai bertugas!`, 'success');
    this.saveGame();
    return true;
  }

  getStaffUpgradeCost(id) {
    const def = STAFF_UPGRADE_DEFS.find((u) => u.id === id);
    const lvl = this.staffUpgrades[id] || 0;
    return def.baseCost + lvl * def.costStep;
  }

  buyStaffUpgrade(id) {
    const def = STAFF_UPGRADE_DEFS.find((u) => u.id === id);
    if (!def) return false;
    const lvl = this.staffUpgrades[id] || 0;
    if (lvl >= def.maxLevel) return false;
    const cost = this.getStaffUpgradeCost(id);
    if (this.money < cost) {
      this.cb.onToast('Saldo kas hotel belum cukup untuk upgrade staf!', 'warn');
      return false;
    }

    this.money -= cost;
    this.staffUpgrades[id] = lvl + 1;
    this.audio.playUpgrade();
    this.cb.onToast(`⚡ ${def.name} naik ke Level ${lvl + 1}!`, 'success');
    this.saveGame();
    return true;
  }

  getStaffWalkSpeed(baseSpeed = 3.6) {
    return baseSpeed * (1 + (this.staffUpgrades.staffSpeed || 0) * 0.25);
  }

  getStaffCleanDuration() {
    return Math.max(0.5, 2.6 / (1 + (this.staffUpgrades.staffClean || 0) * 0.65));
  }

  getStaffCleanBonus() {
    const lvl = this.staffUpgrades.staffClean || 0;
    return lvl > 0 ? lvl * 25000 : 0;
  }

  getStaffFoodMultiplier() {
    return 1 + (this.staffUpgrades.staffFood || 0) * 0.2;
  }

  getStaffFrontCooldown() {
    return Math.max(1.0, 4.2 / (1 + (this.staffUpgrades.staffFront || 0) * 0.55));
  }

  _spawnStaffMember(role) {
    const def = STAFF_DEFS.find((s) => s.role === role);
    const idx = this.staffCounts[role] || 0;
    this.staffCounts[role] = idx + 1;

    const names = STAFF_NAMES[role] || ['Staf Hotel'];
    const name = names[idx % names.length];
    const rig = this._createHumanoidNPC(def.shirtColor, true, role === 'waiter' || role === 'allrounder');
    rig.iconSprite.material.map = this.icons[role] || this.icons.housekeeper;

    // Starting position per role
    let startPos;
    if (role === 'receptionist') {
      startPos = new THREE.Vector3(idx === 0 ? -1.8 : 1.8, 0, -7.6);
      rig.group.rotation.y = 0; // face South toward guests!
    } else if (role === 'housekeeper') {
      startPos = new THREE.Vector3(-8 + (idx % 3) * 2.5, FLOOR_HEIGHT, -6.5);
    } else if (role === 'waiter') {
      startPos = new THREE.Vector3(-12.5, 0, 0.5 + (idx % 3) * 1.8);
    } else if (role === 'allrounder') {
      startPos = new THREE.Vector3(-10.5 + idx * 1.8, 0, -2.5);
    } else {
      startPos = new THREE.Vector3(idx === 0 ? 4.5 : -4.5, 0, 4.0);
    }
    rig.group.position.copy(startPos);

    const staff = {
      id: `staff-${role}-${idx + 1}`,
      role,
      roleTitle: def.name,
      name,
      rig,
      pos: startPos,
      state: 'IDLE',
      statusText: 'Siaga bertugas',
      targetRoom: null,
      waypoints: [],
      timer: 1.5,
      walkCycle: 0,
    };

    this.staffList.push(staff);
    this._spawnSparkles(startPos.x, startPos.y + 1.4, startPos.z, 0xc084fc);
    return staff;
  }

  // ---- NPC 3D MESH BUILDER ----
  _createHumanoidNPC(shirtColor, isStaff = false, hasTraySlot = false) {
    const g = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: isStaff ? 0x161b26 : 0x334155, roughness: 0.8 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xefc19a, roughness: 0.75 });
    const hairMat = new THREE.MeshStandardMaterial({ color: isStaff ? 0x1f1916 : 0x2b211b, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3b859, metalness: 0.78, roughness: 0.3 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.64, 0.28), shirtMat);
    torso.position.y = 1.06;
    torso.castShadow = true;
    g.add(torso);

    if (isStaff) {
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.03), goldMat);
      badge.position.set(0.12, 1.22, 0.15);
      g.add(badge);
    }

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skinMat);
    head.position.y = 1.58;
    head.castShadow = true;
    g.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    hair.position.y = 1.62;
    g.add(hair);

    const makeLimb = (w, h, d, mat, yOff) => {
      const p = new THREE.Group();
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.y = yOff;
      m.castShadow = true;
      p.add(m);
      return p;
    };

    const leftArm = makeLimb(0.14, 0.54, 0.14, shirtMat, -0.25);
    leftArm.position.set(-0.32, 1.32, 0);
    g.add(leftArm);

    const rightArm = makeLimb(0.14, 0.54, 0.14, shirtMat, -0.25);
    rightArm.position.set(0.32, 1.32, 0);
    g.add(rightArm);

    const leftLeg = makeLimb(0.16, 0.66, 0.16, pantsMat, -0.33);
    leftLeg.position.set(-0.13, 0.72, 0);
    g.add(leftLeg);

    const rightLeg = makeLimb(0.16, 0.66, 0.16, pantsMat, -0.33);
    rightLeg.position.set(0.13, 0.72, 0);
    g.add(rightLeg);

    if (!isStaff) {
      const suitcase = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.44, 0.34),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.6 })
      );
      suitcase.position.set(0.42, 0.36, 0.05);
      suitcase.castShadow = true;
      g.add(suitcase);
    }

    let trayProp = null;
    if (hasTraySlot) {
      trayProp = new THREE.Group();
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.04, 14), goldMat);
      trayProp.add(plate);
      const cloche = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
      );
      cloche.position.y = 0.02;
      trayProp.add(cloche);
      trayProp.position.set(0, 1.05, 0.45);
      trayProp.visible = false;
      g.add(trayProp);
    }

    const spriteMat = new THREE.SpriteMaterial({ map: this.icons.checkin, transparent: true });
    const iconSprite = new THREE.Sprite(spriteMat);
    iconSprite.position.set(0, 2.35, 0);
    iconSprite.scale.set(0.75, 0.75, 1);
    g.add(iconSprite);

    this.scene.add(g);
    return { group: g, leftArm, rightArm, leftLeg, rightLeg, iconSprite, trayProp };
  }

  _getFloorFromY(y) {
    if (y >= 18.2) return 5;
    if (y >= 13.2) return 4;
    if (y >= 8.2) return 3;
    if (y >= 3.2) return 2;
    return 1;
  }

  // Universal 5-Floor Staircase Router matching spaced landings (Z=-3.4 bottom, Z=-12.4 top)
  _buildFloorTransitionWaypoints(fromFloor, toFloor) {
    const pts = [];
    let cur = fromFloor;
    while (cur < toFloor) {
      const yFrom = (cur - 1) * FLOOR_HEIGHT;
      const yTo = cur * FLOOR_HEIGHT;
      const eastStair = cur % 2 === 1; // 1->2 East, 2->3 West, 3->4 East, 4->5 West
      const sx = eastStair ? 14.0 : -14.0;
      const approachX = eastStair ? 10.2 : -10.2;
      pts.push(new THREE.Vector3(approachX, yFrom, -3.2));
      pts.push(new THREE.Vector3(sx, yFrom, -3.2));
      pts.push(new THREE.Vector3(sx, yTo, -12.4));
      pts.push(new THREE.Vector3(approachX, yTo, -12.4));
      cur++;
    }
    while (cur > toFloor) {
      const yFrom = (cur - 1) * FLOOR_HEIGHT;
      const yTo = (cur - 2) * FLOOR_HEIGHT;
      const eastStair = cur % 2 === 0; // 2->1 East, 3->2 West, 4->3 East, 5->4 West
      const sx = eastStair ? 14.0 : -14.0;
      const approachX = eastStair ? 10.2 : -10.2;
      pts.push(new THREE.Vector3(approachX, yFrom, -12.4));
      pts.push(new THREE.Vector3(sx, yFrom, -12.4));
      pts.push(new THREE.Vector3(sx, yTo, -3.2));
      pts.push(new THREE.Vector3(approachX, yTo, -3.2));
      cur--;
    }
    return pts;
  }

  _buildWaypointsToRoom(fromFloor, room) {
    const pts = this._buildFloorTransitionWaypoints(fromFloor, room.floor);
    const y = room.y;

    // Safe hallway path around central atrium to room door
    if (room.floor === 5) {
      pts.push(new THREE.Vector3(1.5, y, -6.0));
      pts.push(new THREE.Vector3(room.doorEntryX, y, room.doorEntryZ));
    } else if (room.doorSide === 'N') {
      const sideX = room.doorEntryX < 0 ? -7.5 : 7.5;
      pts.push(new THREE.Vector3(sideX, y, 5.4));
      pts.push(new THREE.Vector3(room.doorEntryX, y, 5.4));
      pts.push(new THREE.Vector3(room.doorEntryX, y, room.doorEntryZ));
    } else {
      // East ('E') or West ('W') wing room
      pts.push(new THREE.Vector3(room.doorEntryX, y, -4.5));
      pts.push(new THREE.Vector3(room.doorEntryX, y, room.doorEntryZ));
    }
    pts.push(new THREE.Vector3(room.insideX, y, room.insideZ));
    return pts;
  }

  _buildWaypointsToExit(room) {
    const pts = [new THREE.Vector3(room.doorEntryX, room.y, room.doorEntryZ)];
    if (room.floor < 5 && room.doorSide === 'N') {
      pts.push(new THREE.Vector3(room.doorEntryX, room.y, 5.4));
    }
    pts.push(...this._buildFloorTransitionWaypoints(room.floor, 1));
    pts.push(new THREE.Vector3(0, 0, 5.0));
    pts.push(new THREE.Vector3(0, 0, 18.5));
    return pts;
  }

  _spawnGuest() {
    const waitingCount = this.guests.filter((g) => g.state === 'WALK_TO_RECEPTION' || g.state === 'WAITING_CHECKIN').length;
    if (waitingCount >= 4) return;

    const unlockedCount = this.world.rooms.filter((r) => r.unlocked).length;
    const maxGuests = Math.min(16, unlockedCount + 2);
    if (this.guests.length >= maxGuests) return;

    const readyRooms = this.world.rooms.filter((r) => r.status === 'READY');
    if (readyRooms.length === 0 && waitingCount >= 1) return;

    const id = this.nextGuestId++;
    const name = GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)];
    const color = OUTFIT_COLORS[id % OUTFIT_COLORS.length];
    const rig = this._createHumanoidNPC(color, false, false);

    const slotOffsets = [0, -1.5, 1.5, -3.0];
    const slotX = slotOffsets[waitingCount % slotOffsets.length];
    const startPos = new THREE.Vector3((Math.random() - 0.5) * 2.2, 0, 17.5);
    rig.group.position.copy(startPos);

    const guest = {
      id,
      name,
      rig,
      pos: startPos,
      state: 'WALK_TO_RECEPTION',
      waypoints: [
        new THREE.Vector3(0, 0, 13.5),
        new THREE.Vector3(slotX, 0, -4.1),
      ],
      room: null,
      stayTimer: 0,
      serviceOrder: null,
      serviceTriggered: false,
      patience: 105,
      walkCycle: 0,
    };

    this.guests.push(guest);
    this.audio.playBell();
    this.cb.onToast(`Tamu baru (${name}) tiba di Grand Lobby!`, 'info');
  }

  _moveRigAlongWaypoints(entity, dt, speed = 2.8) {
    if (!entity.waypoints || entity.waypoints.length === 0) return true;
    const target = entity.waypoints[0];
    const dx = target.x - entity.pos.x;
    const dy = target.y - entity.pos.y;
    const dz = target.z - entity.pos.z;
    const dist = Math.hypot(dx, dy, dz);

    if (dist < 0.28) {
      entity.pos.copy(target);
      entity.waypoints.shift();
      return entity.waypoints.length === 0;
    }

    const step = Math.min(dist, speed * dt);
    entity.pos.x += (dx / dist) * step;
    entity.pos.y += (dy / dist) * step;
    entity.pos.z += (dz / dist) * step;

    entity.rig.group.position.copy(entity.pos);
    if (Math.hypot(dx, dz) > 0.05) {
      entity.rig.group.rotation.y = Math.atan2(dx, dz);
    }

    entity.walkCycle += dt * 7.8;
    const swing = Math.sin(entity.walkCycle) * 0.55;
    entity.rig.leftLeg.rotation.x = swing;
    entity.rig.rightLeg.rotation.x = -swing;
    const carrying = Boolean(entity.rig.trayProp && entity.rig.trayProp.visible);
    entity.rig.leftArm.rotation.x = carrying ? -0.9 : -swing * 0.65;
    entity.rig.rightArm.rotation.x = carrying ? -0.9 : swing * 0.65;
    return false;
  }

  _resetRigLimbs(rig, dt) {
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0, dt * 8);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0, dt * 8);
    const armTarget = rig.trayProp && rig.trayProp.visible ? -0.9 : 0;
    rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, armTarget, dt * 8);
    rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, armTarget, dt * 8);
  }

  // ---- INTERACTION SCANNER ----
  findNearestInteractable() {
    const p = this.player.position;
    const floor = this.player.getCurrentFloor();
    const candidates = [];

    // 1) Reception Check-In
    const waitingGuest = this.guests.find((g) => g.state === 'WAITING_CHECKIN');
    if (floor === 1 && waitingGuest) {
      const dist = Math.hypot(p.x - 0, p.z - (-5.2));
      if (dist < 4.2) {
        const readyRoom = this.world.rooms.find((r) => r.status === 'READY');
        candidates.push({
          priority: 1,
          dist,
          label: readyRoom
            ? `Check-In ${waitingGuest.name} → Kamar ${readyRoom.number} (Lt ${readyRoom.floor})`
            : `Belum ada kamar siap! Bersihkan kamar kotor atau buka lantai baru [U]`,
          action: () => this._handleCheckIn(waitingGuest, 'Anda'),
        });
      }
    }

    // 2) Aurora Café Room Service Pickup
    const pendingServiceRoom = this.world.rooms.find((r) => r.status === 'SERVICE');
    if (floor === 1 && pendingServiceRoom && !this.player.heldItem) {
      const dist = Math.hypot(p.x - (-13.6), p.z - 1.5);
      if (dist < 3.6) {
        candidates.push({
          priority: 1,
          dist,
          label: `Ambil Pesanan (${pendingServiceRoom.guest?.serviceOrder || 'Hidangan'}) → Kamar ${pendingServiceRoom.number} (Lt ${pendingServiceRoom.floor})`,
          action: () => {
            this.player.setHeldItem({
              type: 'room_service',
              roomNumber: pendingServiceRoom.number,
              name: `${pendingServiceRoom.guest?.serviceOrder || 'Room Service'} (Km ${pendingServiceRoom.number})`,
            });
            this.audio.playPickup();
            this.cb.onToast(`Mengambil pesanan untuk Kamar ${pendingServiceRoom.number} (Lantai ${pendingServiceRoom.floor})!`, 'info');
          },
        });
      }
    }

    // 3) Deliver Room Service
    if (this.player.heldItem && this.player.heldItem.type === 'room_service') {
      const targetRoom = this.world.rooms.find((r) => r.number === this.player.heldItem.roomNumber);
      if (targetRoom && targetRoom.floor === floor && targetRoom.status === 'SERVICE') {
        const dist = Math.min(
          Math.hypot(p.x - targetRoom.doorEntryX, p.z - targetRoom.doorEntryZ),
          Math.hypot(p.x - targetRoom.centerX, p.z - targetRoom.centerZ)
        );
        if (dist < 3.8) {
          candidates.push({
            priority: 0,
            dist,
            label: `Antar Room Service ke Kamar ${targetRoom.number}`,
            action: () => this._handleDeliverRoomService(targetRoom, false),
          });
        }
      }
    }

    // 4) Clean Dirty Room
    for (const r of this.world.rooms) {
      if (r.status === 'DIRTY' && r.floor === floor) {
        const dist = Math.hypot(p.x - r.centerX, p.z - r.centerZ);
        if (dist < 4.8) {
          candidates.push({
            priority: 1,
            dist,
            label: `Bersihkan Kamar ${r.number}`,
            action: () => this._startCleaningRoom(r),
          });
        }
      }
    }

    // 5) Elevator
    const e = this.world.elevator;
    const distInsideElev = Math.hypot(p.x - e.cx, p.z - e.cz);
    const distOutsideElev = Math.hypot(p.x - e.cx, p.z - (-9.3));
    if (distInsideElev < 1.65) {
      candidates.push({
        priority: 2,
        dist: distInsideElev,
        label: `Pilih Lantai Lift (Lantai 1–5 • Saat ini Lt ${e.currentFloor})`,
        action: () => this.cb.onOpenElevator(),
      });
    } else if (distOutsideElev < 2.2) {
      const isHere = e.currentFloor === floor && e.state === 'IDLE';
      candidates.push({
        priority: 2,
        dist: distOutsideElev,
        label: isHere ? `Buka Panel Lift (Lantai ${floor})` : `Panggil Lift ke Lantai ${floor}`,
        action: () => {
          if (isHere) this.cb.onOpenElevator();
          else {
            this.world.commandElevator(floor, () => {
              this.audio.playElevatorDing();
              this.cb.onToast(`🛗 Lift tiba di Lantai ${floor}!`, 'info');
            });
            this.cb.onToast(`Memanggil lift ke Lantai ${floor}...`, 'info');
          }
        },
      });
    }

    // 6) Swinging Room Doors
    for (const d of this.world.doors) {
      if (Math.abs(p.y - d.worldY) > 1.8) continue;
      const dist = Math.hypot(p.x - d.worldX, p.z - d.worldZ);
      if (dist < 2.3) {
        const room = this.world.rooms.find((r) => r.number === d.roomNumber);
        if (room && !room.unlocked) {
          candidates.push({
            priority: 3,
            dist,
            label: `Kamar ${room.number} Terkunci — Buka via Menu Upgrade [U]`,
            action: () => this.cb.onToast(`Buka akses Kamar ${room.number} melalui Menu Upgrade [U]!`, 'warn'),
          });
        } else {
          candidates.push({
            priority: 3,
            dist,
            label: `${d.isOpen ? 'Tutup' : 'Buka'} Pintu Kamar ${d.roomNumber}`,
            action: () => {
              this.world.toggleDoor(d);
              this.audio.playDoor();
            },
          });
        }
      }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.priority - b.priority || a.dist - b.dist);
    return candidates[0];
  }

  triggerInteraction() {
    if (this.activeAction) return;
    const item = this.findNearestInteractable();
    if (item && item.action) item.action();
  }

  _handleCheckIn(guest, handledBy = 'Anda') {
    const readyRooms = this.world.rooms.filter((r) => r.status === 'READY');
    if (readyRooms.length === 0) {
      if (handledBy === 'Anda') {
        this.cb.onToast('Semua kamar terisi/kotor! Bersihkan kamar atau buka lantai baru [U].', 'warn');
      }
      return false;
    }

    // Prefer higher-floor higher-paying rooms slightly more often!
    readyRooms.sort((a, b) => b.rate - a.rate);
    const pickIdx = Math.random() < 0.55 ? 0 : Math.floor(Math.random() * readyRooms.length);
    const room = readyRooms[pickIdx];

    room.status = 'OCCUPIED';
    room.guest = guest;
    this.world.updateRoomVisuals(room);

    guest.room = room;
    guest.state = 'WALK_TO_ROOM';
    guest.stayTimer = 52 + Math.random() * 28;
    guest.waypoints = this._buildWaypointsToRoom(1, room);
    guest.rig.iconSprite.material.map = this.icons.happy;

    const deposit = Math.round(room.rate * 0.5 * this.getRevenueMultiplier());
    this.money += deposit;
    this.stats.served += 1;
    this.rating = Math.min(5.0, +(this.rating + 0.05).toFixed(2));

    this.audio.playCoin();
    this._spawnSparkles(0, 1.4, -5.8, 0xfde047);
    const byTag = handledBy === 'Anda' ? '' : ` (oleh ${handledBy})`;
    this.cb.onToast(`Check-In ${guest.name} → Km ${room.number} (Lt ${room.floor})${byTag} +${formatRupiah(deposit)}`, 'success');
    this.saveGame();
    return true;
  }

  _handleDeliverRoomService(room, byStaffName = false) {
    if (!byStaffName) {
      this.player.setHeldItem(null);
    }
    room.status = 'OCCUPIED';
    if (room.guest) {
      room.guest.serviceOrder = null;
      room.guest.rig.iconSprite.material.map = this.icons.happy;
    }
    this.world.updateRoomVisuals(room);

    const foodMult = byStaffName ? this.getStaffFoodMultiplier() : 1.0;
    const reward = Math.round((130000 + this.rating * 28000) * this.getRevenueMultiplier() * foodMult);
    this.money += reward;
    this.stats.serviceDelivered += 1;
    this.rating = Math.min(5.0, +(this.rating + 0.1).toFixed(2));

    this.audio.playCoin();
    this._spawnSparkles(room.centerX, room.y + 1.4, room.centerZ, 0x4ade80);
    const prefix = byStaffName ? `🍽️ ${byStaffName} mengantar` : '🍽️ Room Service';
    this.cb.onToast(`${prefix} pesanan Kamar ${room.number}! +${formatRupiah(reward)}`, 'success');
    this.saveGame();
  }

  _startCleaningRoom(room) {
    const duration = Math.max(0.7, 2.1 / (1 + this.upgrades.cleaning * 0.45));
    this.activeAction = {
      label: `Membersihkan Kamar ${room.number}...`,
      elapsed: 0,
      duration,
      onComplete: () => {
        room.status = 'READY';
        this.world.updateRoomVisuals(room);
        const bonus = Math.round(50000 * this.getRevenueMultiplier());
        this.money += bonus;
        this.stats.cleaned += 1;
        this.rating = Math.min(5.0, +(this.rating + 0.05).toFixed(2));
        this.audio.playClean();
        this._spawnSparkles(room.centerX, room.y + 1.2, room.centerZ, 0x38bdf8);
        this.cb.onToast(`Kamar ${room.number} bersih & siap disewakan! +${formatRupiah(bonus)}`, 'success');
        this.saveGame();
      },
    };
  }

  _spawnSparkles(x, y, z, colorHex = 0xffe066) {
    const geo = new THREE.OctahedronGeometry(0.1, 0);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x + (Math.random() - 0.5) * 1.2, y, z + (Math.random() - 0.5) * 1.2);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.5 + Math.random() * 2.2,
        vz: (Math.random() - 0.5) * 2.2,
        life: 0.9 + Math.random() * 0.4,
      });
    }
  }

  getActiveTasks() {
    const tasks = [];
    const waiting = this.guests.filter((g) => g.state === 'WAITING_CHECKIN');
    if (waiting.length > 0) {
      tasks.push({
        type: 'checkin',
        text: `🔑 ${waiting.length} tamu antre Check-In di Resepsionis (Lt 1)`,
      });
    }

    for (const r of this.world.rooms) {
      if (r.status === 'SERVICE') {
        const carrying = this.player.heldItem && this.player.heldItem.roomNumber === r.number;
        tasks.push({
          type: 'urgent',
          text: carrying
            ? `🍽️ Antar pesanan ke Km ${r.number} (Lt ${r.floor})`
            : `☕ Pesanan Km ${r.number} (Lt ${r.floor}) — Ambil di Café`,
        });
      } else if (r.status === 'DIRTY') {
        tasks.push({
          type: 'dirty',
          text: `🧹 Bersihkan Kamar ${r.number} (Lt ${r.floor})`,
        });
      }
    }
    return tasks;
  }

  update(dt) {
    this.timeOfDay += dt * 0.065;
    if (this.timeOfDay >= 24) {
      this.timeOfDay -= 24;
      this.day += 1;
      this.cb.onToast(`☀️ Selamat Pagi! Memasuki Hari ke-${this.day} di Grand Aurora Hotel.`, 'info');
      this.saveGame();
    }

    if (this.activeAction) {
      this.activeAction.elapsed += dt;
      if (this.activeAction.elapsed >= this.activeAction.duration) {
        const done = this.activeAction.onComplete;
        this.activeAction = null;
        done();
      }
    }

    // Dynamic guest spawn rate scaled by unlocked rooms & rating
    const unlockedCount = this.world.rooms.filter((r) => r.unlocked).length;
    this.guestSpawnTimer -= dt;
    if (this.guestSpawnTimer <= 0) {
      this._spawnGuest();
      const baseInterval = Math.max(6.5, 17 - unlockedCount * 0.45 - this.rating * 1.1);
      this.guestSpawnTimer = baseInterval;
    }

    // Update Guests
    const managerCount = this.staffCounts.manager || 0;
    for (let i = this.guests.length - 1; i >= 0; i--) {
      const g = this.guests[i];

      if (g.state === 'WALK_TO_RECEPTION') {
        if (this._moveRigAlongWaypoints(g, dt, 2.9)) {
          g.state = 'WAITING_CHECKIN';
          g.rig.group.rotation.y = Math.PI;
          g.rig.iconSprite.material.map = this.icons.checkin;
        }
      } else if (g.state === 'WAITING_CHECKIN') {
        this._resetRigLimbs(g.rig, dt);
        // Managers slow down guest impatience significantly!
        const decay = managerCount >= 2 ? 0.25 : managerCount === 1 ? 0.55 : 1.0;
        g.patience -= dt * decay;
        if (g.patience <= 0) {
          g.state = 'LEAVING';
          g.waypoints = [new THREE.Vector3(0, 0, 18.5)];
          this.rating = Math.max(1.0, +(this.rating - 0.12).toFixed(2));
          this.cb.onToast(`${g.name} pergi karena terlalu lama menunggu di resepsionis!`, 'warn');
        }
      } else if (g.state === 'WALK_TO_ROOM') {
        if (g.room) {
          const dDoor = Math.hypot(g.pos.x - g.room.door.worldX, g.pos.z - g.room.door.worldZ);
          if (dDoor < 2.2 && Math.abs(g.pos.y - g.room.y) < 1.2) {
            this.world.openDoor(g.room.door);
          }
        }
        if (this._moveRigAlongWaypoints(g, dt, 3.2)) {
          g.state = 'IN_ROOM';
        }
      } else if (g.state === 'IN_ROOM') {
        this._resetRigLimbs(g.rig, dt);
        g.stayTimer -= dt;

        if (!g.serviceTriggered && g.stayTimer < 36 && g.stayTimer > 16) {
          g.serviceTriggered = true;
          if (Math.random() < 0.62 && g.room && g.room.status === 'OCCUPIED') {
            g.serviceOrder = ROOM_SERVICE_MENU[Math.floor(Math.random() * ROOM_SERVICE_MENU.length)];
            g.room.status = 'SERVICE';
            g.rig.iconSprite.material.map = this.icons.service;
            this.world.updateRoomVisuals(g.room);
            this.audio.playBell();
            this.cb.onToast(`🍽️ Kamar ${g.room.number} (Lt ${g.room.floor}) memesan ${g.serviceOrder}!`, 'warn');
          }
        }

        if (g.stayTimer <= 0) {
          const r = g.room;
          if (r) {
            if (this.player.heldItem && this.player.heldItem.roomNumber === r.number) {
              this.player.setHeldItem(null);
            }
            const checkoutPay = Math.round(r.rate * 0.65 * this.getRevenueMultiplier() * (0.85 + this.rating * 0.08));
            this.money += checkoutPay;
            this.audio.playCoin();
            this.cb.onToast(`💼 ${g.name} Check-Out dari Kamar ${r.number}! +${formatRupiah(checkoutPay)}`, 'success');

            r.status = 'DIRTY';
            r.guest = null;
            this.world.updateRoomVisuals(r);
            g.waypoints = this._buildWaypointsToExit(r);
            this.world.openDoor(r.door);
          } else {
            g.waypoints = [new THREE.Vector3(0, 0, 18.5)];
          }
          g.state = 'LEAVING';
          g.rig.iconSprite.visible = false;
          this.saveGame();
        }
      } else if (g.state === 'LEAVING') {
        if (this._moveRigAlongWaypoints(g, dt, 3.4)) {
          this.scene.remove(g.rig.group);
          this.guests.splice(i, 1);
        }
      }
    }

    // Update ALL Recruited AI Staff Members
    this._updateAllStaff(dt);

    // Update Sparkle Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.vy -= 4.5 * dt;
      pt.mesh.rotation.y += dt * 6;
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life));
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }

    this.currentInteractable = this.findNearestInteractable();
  }

  _updateAllStaff(dt) {
    // Track rooms currently claimed by other staff so they don't duplicate work
    const claimedCleanRooms = new Set(
      this.staffList
        .filter((s) => (s.role === 'housekeeper' || (s.role === 'allrounder' && s.mode === 'CLEAN')) && s.targetRoom)
        .map((s) => s.targetRoom.number)
    );
    const claimedServiceRooms = new Set(
      this.staffList
        .filter((s) => (s.role === 'waiter' || (s.role === 'allrounder' && s.mode === 'FOOD')) && s.targetRoom)
        .map((s) => s.targetRoom.number)
    );

    for (const s of this.staffList) {
      if (s.role === 'receptionist') {
        this._updateReceptionistStaff(s, dt);
      } else if (s.role === 'housekeeper') {
        this._updateHousekeeperStaff(s, dt, claimedCleanRooms);
      } else if (s.role === 'waiter') {
        this._updateWaiterStaff(s, dt, claimedServiceRooms);
      } else if (s.role === 'allrounder') {
        this._updateAllRounderStaff(s, dt, claimedCleanRooms, claimedServiceRooms);
      } else if (s.role === 'manager') {
        this._updateManagerStaff(s, dt);
      }
    }
  }

  _updateReceptionistStaff(s, dt) {
    this._resetRigLimbs(s.rig, dt);
    s.timer -= dt;
    const waiting = this.guests.find((g) => g.state === 'WAITING_CHECKIN');
    const hasReady = this.world.rooms.some((r) => r.status === 'READY');

    if (waiting && hasReady) {
      s.statusText = `Melayani Check-In ${waiting.name}...`;
      if (s.timer <= 0) {
        this._handleCheckIn(waiting, s.name);
        s.timer = this.getStaffFrontCooldown();
      }
    } else if (waiting && !hasReady) {
      s.statusText = 'Menunggu kamar bersih';
    } else {
      s.statusText = 'Siaga di Resepsionis (Lt 1)';
      s.timer = Math.min(s.timer, 1.0);
    }
  }

  _updateHousekeeperStaff(s, dt, claimedCleanRooms) {
    if (s.state === 'IDLE') {
      this._resetRigLimbs(s.rig, dt);
      const dirtyRoom = this.world.rooms.find(
        (r) => r.status === 'DIRTY' && !claimedCleanRooms.has(r.number)
      );
      if (dirtyRoom) {
        claimedCleanRooms.add(dirtyRoom.number);
        s.targetRoom = dirtyRoom;
        s.state = 'WALK_TO_DIRTY';
        s.statusText = `Menuju Kamar ${dirtyRoom.number} (Lt ${dirtyRoom.floor})`;
        const curFloor = this._getFloorFromY(s.pos.y);
        s.waypoints = this._buildWaypointsToRoom(curFloor, dirtyRoom);
      } else {
        s.statusText = 'Siaga (Semua kamar bersih)';
      }
    } else if (s.state === 'WALK_TO_DIRTY') {
      if (!s.targetRoom || s.targetRoom.status !== 'DIRTY') {
        s.state = 'IDLE';
        s.targetRoom = null;
        return;
      }
      const dDoor = Math.hypot(s.pos.x - s.targetRoom.door.worldX, s.pos.z - s.targetRoom.door.worldZ);
      if (dDoor < 2.2 && Math.abs(s.pos.y - s.targetRoom.y) < 1.2) {
        this.world.openDoor(s.targetRoom.door);
      }
      if (this._moveRigAlongWaypoints(s, dt, this.getStaffWalkSpeed(3.7))) {
        s.state = 'CLEANING';
        s.timer = this.getStaffCleanDuration();
        s.statusText = `Membersihkan Kamar ${s.targetRoom.number}...`;
      }
    } else if (s.state === 'CLEANING') {
      this._resetRigLimbs(s.rig, dt);
      s.timer -= dt;
      if (s.timer <= 0) {
        if (s.targetRoom && s.targetRoom.status === 'DIRTY') {
          s.targetRoom.status = 'READY';
          this.world.updateRoomVisuals(s.targetRoom);
          this.stats.cleaned += 1;
          const cleanBonus = this.getStaffCleanBonus();
          if (cleanBonus > 0) this.money += cleanBonus;
          this._spawnSparkles(s.targetRoom.centerX, s.targetRoom.y + 1.2, s.targetRoom.centerZ, 0xc084fc);
          const bonusTxt = cleanBonus > 0 ? ` (+${formatRupiah(cleanBonus)})` : '';
          this.cb.onToast(`🧹 ${s.name} selesai membersihkan Kamar ${s.targetRoom.number}!${bonusTxt}`, 'info');
        }
        s.targetRoom = null;
        s.state = 'IDLE';
      }
    }
  }

  _updateWaiterStaff(s, dt, claimedServiceRooms) {
    if (s.state === 'IDLE') {
      this._resetRigLimbs(s.rig, dt);
      if (s.rig.trayProp) s.rig.trayProp.visible = false;

      const orderRoom = this.world.rooms.find(
        (r) => r.status === 'SERVICE' && !claimedServiceRooms.has(r.number)
      );
      if (orderRoom) {
        claimedServiceRooms.add(orderRoom.number);
        s.targetRoom = orderRoom;
        s.state = 'GO_TO_CAFE';
        s.statusText = `Ambil makanan Km ${orderRoom.number} di Café`;
        const curFloor = this._getFloorFromY(s.pos.y);
        const pts = this._buildFloorTransitionWaypoints(curFloor, 1);
        pts.push(new THREE.Vector3(-12.8, 0, 1.6));
        s.waypoints = pts;
      } else {
        s.statusText = 'Siaga di Aurora Café (Lt 1)';
      }
    } else if (s.state === 'GO_TO_CAFE') {
      if (!s.targetRoom || s.targetRoom.status !== 'SERVICE') {
        s.state = 'IDLE';
        s.targetRoom = null;
        return;
      }
      const foodSpeed = this.getStaffWalkSpeed(3.8) * (1 + (this.staffUpgrades.staffFood || 0) * 0.08);
      if (this._moveRigAlongWaypoints(s, dt, foodSpeed)) {
        if (s.rig.trayProp) s.rig.trayProp.visible = true;
        s.state = 'DELIVER_TO_ROOM';
        s.statusText = `Mengantar makanan ke Kamar ${s.targetRoom.number} (Lt ${s.targetRoom.floor})`;
        s.waypoints = this._buildWaypointsToRoom(1, s.targetRoom);
      }
    } else if (s.state === 'DELIVER_TO_ROOM') {
      if (!s.targetRoom || s.targetRoom.status !== 'SERVICE') {
        if (s.rig.trayProp) s.rig.trayProp.visible = false;
        s.state = 'IDLE';
        s.targetRoom = null;
        return;
      }
      const dDoor = Math.hypot(s.pos.x - s.targetRoom.door.worldX, s.pos.z - s.targetRoom.door.worldZ);
      if (dDoor < 2.4 && Math.abs(s.pos.y - s.targetRoom.y) < 1.2) {
        this.world.openDoor(s.targetRoom.door);
      }
      const foodSpeed = this.getStaffWalkSpeed(4.0) * (1 + (this.staffUpgrades.staffFood || 0) * 0.08);
      if (this._moveRigAlongWaypoints(s, dt, foodSpeed)) {
        if (s.rig.trayProp) s.rig.trayProp.visible = false;
        this._handleDeliverRoomService(s.targetRoom, s.name);
        s.targetRoom = null;
        s.state = 'IDLE';
      }
    }
  }

  // Hybrid All-Rounder Staff: delivers ordered food AND cleans dirty rooms automatically!
  _updateAllRounderStaff(s, dt, claimedCleanRooms, claimedServiceRooms) {
    if (s.state === 'IDLE') {
      this._resetRigLimbs(s.rig, dt);
      if (s.rig.trayProp) s.rig.trayProp.visible = false;
      s.mode = null;

      // Priority 1: Deliver ordered food
      const orderRoom = this.world.rooms.find(
        (r) => r.status === 'SERVICE' && !claimedServiceRooms.has(r.number)
      );
      if (orderRoom) {
        claimedServiceRooms.add(orderRoom.number);
        s.mode = 'FOOD';
        s.targetRoom = orderRoom;
        s.state = 'GO_TO_CAFE';
        s.statusText = `Ambil makanan Km ${orderRoom.number} di Café`;
        const curFloor = this._getFloorFromY(s.pos.y);
        const pts = this._buildFloorTransitionWaypoints(curFloor, 1);
        pts.push(new THREE.Vector3(-12.8, 0, 1.6));
        s.waypoints = pts;
        return;
      }

      // Priority 2: Clean dirty room
      const dirtyRoom = this.world.rooms.find(
        (r) => r.status === 'DIRTY' && !claimedCleanRooms.has(r.number)
      );
      if (dirtyRoom) {
        claimedCleanRooms.add(dirtyRoom.number);
        s.mode = 'CLEAN';
        s.targetRoom = dirtyRoom;
        s.state = 'WALK_TO_DIRTY';
        s.statusText = `Menuju Kamar ${dirtyRoom.number} (Lt ${dirtyRoom.floor})`;
        const curFloor = this._getFloorFromY(s.pos.y);
        s.waypoints = this._buildWaypointsToRoom(curFloor, dirtyRoom);
        return;
      }

      s.statusText = 'Siaga (Bersih & Antar Makanan)';
    } else if (s.mode === 'FOOD') {
      this._updateWaiterStaff(s, dt, claimedServiceRooms);
      if (s.state === 'IDLE') s.mode = null;
    } else if (s.mode === 'CLEAN') {
      this._updateHousekeeperStaff(s, dt, claimedCleanRooms);
      if (s.state === 'IDLE') s.mode = null;
    }
  }

  _updateManagerStaff(s, dt) {
    s.statusText = 'Patroli VIP (+15% Bonus Pendapatan)';
    if (s.waypoints.length === 0) {
      s.timer -= dt;
      this._resetRigLimbs(s.rig, dt);
      if (s.timer <= 0) {
        // Patrol iconic lobby spots & periodically boost rating slightly
        const spots = [
          new THREE.Vector3(-4.5, 0, 7.5),
          new THREE.Vector3(4.5, 0, 7.5),
          new THREE.Vector3(4.5, 0, -2.5),
          new THREE.Vector3(-4.5, 0, -2.5),
          new THREE.Vector3(10.5, 0, 5.5),
        ];
        s.waypoints = [spots[Math.floor(Math.random() * spots.length)].clone()];
        s.timer = 4.5;
        if (this.rating < 5.0) {
          this.rating = Math.min(5.0, +(this.rating + 0.01).toFixed(2));
        }
      }
    } else {
      this._moveRigAlongWaypoints(s, dt, 2.2);
    }
  }
}
