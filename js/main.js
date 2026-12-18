import * as THREE from 'three';
import { HotelWorld } from './hotelWorld.js';
import { PlayerController } from './player.js';
import { HotelGameplay, UPGRADE_DEFS, STAFF_DEFS, STAFF_UPGRADE_DEFS, formatRupiah } from './gameplay.js';
import { HotelAudio } from './audio.js';
import { HotelMinimap } from './minimap.js';

class GrandAuroraHotelApp {
  constructor() {
    this.container = document.getElementById('game-container');
    this.mode = 'MENU'; // MENU | PLAYING | PAUSED
    this.activeModal = null; // null | 'elevator' | 'upgrade' | 'staff'
    this.staffTab = 'recruit'; // 'recruit' | 'upgrade'
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.hudTimer = 0;

    this._cacheDOM();
    this._initScene();
    this._initSystems();
    this._bindUI();
    this._finishLoading();
    this._loop();

    window.__HOTEL_GAME__ = this;
  }

  _cacheDOM() {
    this.el = {
      loading: document.getElementById('loading-screen'),
      loadingBar: document.getElementById('loading-bar'),
      loadingStatus: document.getElementById('loading-status'),
      mainMenu: document.getElementById('main-menu'),
      btnPlay: document.getElementById('btn-play'),
      btnContinue: document.getElementById('btn-continue'),
      btnResetSave: document.getElementById('btn-reset-save'),
      hud: document.getElementById('hud'),
      money: document.getElementById('hud-money'),
      rating: document.getElementById('hud-rating'),
      day: document.getElementById('hud-day'),
      clock: document.getElementById('hud-clock'),
      timeIcon: document.getElementById('hud-time-icon'),
      floor: document.getElementById('hud-floor'),
      btnCamMode: document.getElementById('btn-camera-mode'),
      btnStaff: document.getElementById('btn-staff'),
      btnUpgrade: document.getElementById('btn-upgrade'),
      btnAudio: document.getElementById('btn-audio'),
      btnHelp: document.getElementById('btn-help'),
      btnPause: document.getElementById('btn-pause'),
      compassDir: document.getElementById('compass-dir'),
      compassDeg: document.getElementById('compass-deg'),
      compassPitch: document.getElementById('compass-pitch'),
      taskCount: document.getElementById('task-count'),
      taskList: document.getElementById('task-list'),
      roomFloorLabel: document.getElementById('room-floor-label'),
      roomReadyCount: document.getElementById('room-ready-count'),
      roomGrid: document.getElementById('room-status-grid'),
      minimapTitle: document.getElementById('minimap-title'),
      minimapCard: document.querySelector('.minimap-card'),
      minimapCanvas: document.getElementById('minimap-canvas'),
      heldBadge: document.getElementById('held-item-badge'),
      heldName: document.getElementById('held-item-name'),
      crosshair: document.getElementById('crosshair'),
      progressWrap: document.getElementById('action-progress-wrap'),
      progressLabel: document.getElementById('action-progress-label'),
      progressFill: document.getElementById('action-progress-fill'),
      interactPrompt: document.getElementById('interact-prompt'),
      interactText: document.getElementById('interact-text'),
      controlsBar: document.getElementById('controls-bar'),
      toastContainer: document.getElementById('toast-container'),
      elevatorModal: document.getElementById('elevator-modal'),
      btnCloseElevator: document.getElementById('btn-close-elevator'),
      elevButtons: document.querySelectorAll('.elev-floor-btn'),
      staffModal: document.getElementById('staff-modal'),
      btnCloseStaff: document.getElementById('btn-close-staff'),
      staffMoney: document.getElementById('staff-money'),
      staffTotal: document.getElementById('staff-total'),
      tabStaffRecruit: document.getElementById('tab-staff-recruit'),
      tabStaffUpgrade: document.getElementById('tab-staff-upgrade'),
      staffRecruitList: document.getElementById('staff-recruit-list'),
      staffUpgradeList: document.getElementById('staff-upgrade-list'),
      staffRosterList: document.getElementById('staff-roster-list'),
      upgradeModal: document.getElementById('upgrade-modal'),
      btnCloseUpgrade: document.getElementById('btn-close-upgrade'),
      upgradeMoney: document.getElementById('upgrade-money'),
      statServed: document.getElementById('stat-served'),
      statCleaned: document.getElementById('stat-cleaned'),
      statService: document.getElementById('stat-service'),
      upgradeList: document.getElementById('upgrade-list'),
      pauseModal: document.getElementById('pause-modal'),
      btnResume: document.getElementById('btn-resume'),
      btnBackMenu: document.getElementById('btn-back-menu'),
    };
  }

  _initScene() {
    this.el.loadingBar.style.width = '30%';
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87b8e8);
    this.scene.fog = new THREE.Fog(0x87b8e8, 48, 150);

    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 240);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    this.hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b4252, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
    this.sunLight.position.set(30, 52, 26);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 130;
    const d = 40;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  _initSystems() {
    this.el.loadingBar.style.width = '65%';
    this.audio = new HotelAudio();
    this.world = new HotelWorld(this.scene);
    this.player = new PlayerController(this.scene, this.camera, this.world);
    this.gameplay = new HotelGameplay(this.scene, this.world, this.player, this.audio, {
      onToast: (msg, type) => this.showToast(msg, type),
      onOpenElevator: () => this.openModal('elevator'),
    });
    this.minimap = new HotelMinimap(this.el.minimapCanvas, this.world, this.player, this.gameplay);
    this.el.loadingBar.style.width = '100%';
  }

  _finishLoading() {
    if (this.gameplay.hasSavedGame()) {
      this.el.btnContinue.classList.remove('hidden');
      this.el.btnResetSave.classList.remove('hidden');
    }
    setTimeout(() => {
      this.el.loading.classList.add('hidden');
      this.el.mainMenu.classList.remove('hidden');
    }, 350);
  }

  _bindUI() {
    this.el.btnPlay.addEventListener('click', () => {
      this.gameplay.resetSave();
      this._startPlaying();
    });

    this.el.btnContinue.addEventListener('click', () => {
      this.gameplay.loadGame();
      this._startPlaying();
      this.showToast('Progres hotel & tim staf tersimpan berhasil dimuat!', 'success');
    });

    this.el.btnResetSave.addEventListener('click', () => {
      this.gameplay.resetSave();
      this.el.btnContinue.classList.add('hidden');
      this.el.btnResetSave.classList.add('hidden');
      this.showToast('Data tersimpan telah direset.', 'info');
    });

    this.el.btnCamMode.addEventListener('click', () => this._toggleCamera());
    this.el.btnStaff.addEventListener('click', () => this.toggleModal('staff'));
    this.el.btnUpgrade.addEventListener('click', () => this.toggleModal('upgrade'));
    this.el.btnAudio.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.el.btnAudio.textContent = muted ? '🔇' : '🔊';
    });
    this.el.btnHelp.addEventListener('click', () => {
      this.el.controlsBar.classList.toggle('hidden');
    });
    this.el.btnPause.addEventListener('click', () => this.setPaused(true));
    this.el.btnResume.addEventListener('click', () => this.setPaused(false));
    this.el.btnBackMenu.addEventListener('click', () => {
      this.gameplay.saveGame();
      this.setPaused(false);
      this.closeModals();
      this.mode = 'MENU';
      this.el.hud.classList.add('hidden');
      this.el.mainMenu.classList.remove('hidden');
      if (this.gameplay.hasSavedGame()) {
        this.el.btnContinue.classList.remove('hidden');
        this.el.btnResetSave.classList.remove('hidden');
      }
    });

    this.el.btnCloseElevator.addEventListener('click', () => this.closeModals());
    this.el.btnCloseStaff.addEventListener('click', () => this.closeModals());
    this.el.btnCloseUpgrade.addEventListener('click', () => this.closeModals());

    this.el.tabStaffRecruit.addEventListener('click', () => {
      this.staffTab = 'recruit';
      this._renderStaffModal();
    });
    this.el.tabStaffUpgrade.addEventListener('click', () => {
      this.staffTab = 'upgrade';
      this._renderStaffModal();
    });

    this.el.elevButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const floor = Number(btn.dataset.floor);
        this._commandElevatorFloor(floor);
      });
    });

    // Global Game Hotkeys
    window.addEventListener('keydown', (e) => {
      if (this.mode === 'MENU') return;

      if (e.code === 'Escape') {
        if (this.activeModal) this.closeModals();
        else this.setPaused(this.mode !== 'PAUSED');
        return;
      }

      if (this.mode !== 'PLAYING') return;

      // Quick floor keys 1..5 when elevator panel is open
      if (this.activeModal === 'elevator') {
        if (e.code === 'Digit1') this._commandElevatorFloor(1);
        if (e.code === 'Digit2') this._commandElevatorFloor(2);
        if (e.code === 'Digit3') this._commandElevatorFloor(3);
        if (e.code === 'Digit4') this._commandElevatorFloor(4);
        if (e.code === 'Digit5') this._commandElevatorFloor(5);
        return;
      }

      if (e.code === 'KeyT') {
        this.toggleModal('staff');
        return;
      }

      if (e.code === 'KeyU') {
        this.toggleModal('upgrade');
        return;
      }

      if (this.activeModal) return;

      if (e.code === 'KeyE') {
        this.gameplay.triggerInteraction();
      } else if (e.code === 'KeyV') {
        this._toggleCamera();
      } else if (e.code === 'KeyM') {
        this.el.minimapCard.classList.toggle('large');
      } else if (e.code === 'KeyH') {
        this.el.controlsBar.classList.toggle('hidden');
      }
    });
  }

  _startPlaying() {
    this.mode = 'PLAYING';
    this.el.mainMenu.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    this.audio.startAmbient();
    this.audio.playBell();
    this._refreshHUD();
    this.showToast('Selamat datang di Grand Aurora Hotel 5 Lantai (18 Kamar)! Tekan [T] untuk Rekrut Staf AI & [U] untuk Upgrade.', 'info');
  }

  _toggleCamera() {
    const mode = this.player.toggleCameraMode();
    this.el.btnCamMode.textContent = mode === 'third' ? '🎥 3rd Person' : '👁️ 1st Person';
    this.el.crosshair.classList.toggle('hidden', mode !== 'first');
  }

  _commandElevatorFloor(floor) {
    this.closeModals();
    this.world.commandElevator(floor, () => {
      this.audio.playElevatorDing();
      this.showToast(`🛗 Lift tiba di Lantai ${floor}!`, 'success');
    });
    this.showToast(`Lift menuju Lantai ${floor}...`, 'info');
  }

  openModal(name) {
    this.activeModal = name;
    this.el.elevatorModal.classList.toggle('hidden', name !== 'elevator');
    this.el.staffModal.classList.toggle('hidden', name !== 'staff');
    this.el.upgradeModal.classList.toggle('hidden', name !== 'upgrade');

    if (name === 'elevator') {
      const cur = this.world.elevator.currentFloor;
      this.el.elevButtons.forEach((b) => {
        b.classList.toggle('current', Number(b.dataset.floor) === cur);
      });
    } else if (name === 'staff') {
      this._renderStaffModal();
    } else if (name === 'upgrade') {
      this._renderUpgradeModal();
    }
  }

  toggleModal(name) {
    if (this.activeModal === name) this.closeModals();
    else this.openModal(name);
  }

  closeModals() {
    this.activeModal = null;
    this.el.elevatorModal.classList.add('hidden');
    this.el.staffModal.classList.add('hidden');
    this.el.upgradeModal.classList.add('hidden');
  }

  setPaused(paused) {
    this.mode = paused ? 'PAUSED' : 'PLAYING';
    this.el.pauseModal.classList.toggle('hidden', !paused);
  }

  _renderStaffModal() {
    this.el.staffMoney.textContent = formatRupiah(this.gameplay.money);
    this.el.staffTotal.textContent = `${this.gameplay.getTotalStaffCount()} / ${this.gameplay.getMaxStaffCount()}`;

    const isRecruit = this.staffTab === 'recruit';
    this.el.tabStaffRecruit.classList.toggle('active', isRecruit);
    this.el.tabStaffUpgrade.classList.toggle('active', !isRecruit);
    this.el.staffRecruitList.classList.toggle('hidden', !isRecruit);
    this.el.staffUpgradeList.classList.toggle('hidden', isRecruit);

    // Tab 1: Recruit Staff List
    this.el.staffRecruitList.innerHTML = '';
    for (const def of STAFF_DEFS) {
      const count = this.gameplay.staffCounts[def.role] || 0;
      const maxed = count >= def.maxCount;
      const cost = this.gameplay.getStaffCost(def.role);
      const canAfford = this.gameplay.money >= cost;

      const row = document.createElement('div');
      row.className = 'upgrade-item';
      row.innerHTML = `
        <div class="upgrade-meta">
          <h3>${def.name}</h3>
          <p>${def.desc}</p>
          <span class="upgrade-lvl">Direkrut: ${count} / ${def.maxCount} staf</span>
        </div>
        <button class="btn-buy" ${maxed || !canAfford ? 'disabled' : ''}>
          ${maxed ? 'PENUH ✓' : 'Rekrut • ' + formatRupiah(cost)}
        </button>
      `;
      const btn = row.querySelector('.btn-buy');
      if (!maxed) {
        btn.addEventListener('click', () => {
          if (this.gameplay.recruitStaff(def.role)) {
            this._renderStaffModal();
            this._refreshHUD();
          }
        });
      }
      this.el.staffRecruitList.appendChild(row);
    }

    // Tab 2: Staff Ability Upgrades List
    this.el.staffUpgradeList.innerHTML = '';
    for (const def of STAFF_UPGRADE_DEFS) {
      const lvl = this.gameplay.staffUpgrades[def.id] || 0;
      const maxed = lvl >= def.maxLevel;
      const cost = this.gameplay.getStaffUpgradeCost(def.id);
      const canAfford = this.gameplay.money >= cost;

      const row = document.createElement('div');
      row.className = 'upgrade-item';
      row.innerHTML = `
        <div class="upgrade-meta">
          <h3>${def.name}</h3>
          <p>${def.desc}</p>
          <span class="upgrade-lvl">Level Staf: ${lvl} / ${def.maxLevel}</span>
        </div>
        <button class="btn-buy" ${maxed || !canAfford ? 'disabled' : ''}>
          ${maxed ? 'MAKSIMAL ✓' : 'Upgrade • ' + formatRupiah(cost)}
        </button>
      `;
      const btn = row.querySelector('.btn-buy');
      if (!maxed) {
        btn.addEventListener('click', () => {
          if (this.gameplay.buyStaffUpgrade(def.id)) {
            this._renderStaffModal();
            this._refreshHUD();
          }
        });
      }
      this.el.staffUpgradeList.appendChild(row);
    }

    this._updateStaffRosterOnly();
  }

  _updateStaffRosterOnly() {
    this.el.staffMoney.textContent = formatRupiah(this.gameplay.money);
    this.el.staffTotal.textContent = `${this.gameplay.getTotalStaffCount()} / ${this.gameplay.getMaxStaffCount()}`;
    if (this.gameplay.staffList.length === 0) {
      this.el.staffRosterList.innerHTML = `<div class="task-empty">Belum ada staf yang direkrut. Rekrut staf di atas untuk membantu operasional hotel!</div>`;
    } else {
      this.el.staffRosterList.innerHTML = this.gameplay.staffList
        .map(
          (st) => `
          <div class="staff-roster-item">
            <div><strong>${st.name}</strong> <span style="color:#b6b0a2">(${st.roleTitle})</span></div>
            <div class="staff-roster-status">${st.statusText}</div>
          </div>`
        )
        .join('');
    }
  }

  _renderUpgradeModal() {
    this.el.upgradeMoney.textContent = formatRupiah(this.gameplay.money);
    this.el.statServed.textContent = String(this.gameplay.stats.served);
    this.el.statCleaned.textContent = String(this.gameplay.stats.cleaned);
    this.el.statService.textContent = String(this.gameplay.stats.serviceDelivered);

    this.el.upgradeList.innerHTML = '';
    for (const def of UPGRADE_DEFS) {
      const lvl = this.gameplay.upgrades[def.id] || 0;
      const maxed = lvl >= def.maxLevel;
      const cost = this.gameplay.getUpgradeCost(def.id);
      const canAfford = this.gameplay.money >= cost;

      const row = document.createElement('div');
      row.className = 'upgrade-item';
      row.innerHTML = `
        <div class="upgrade-meta">
          <h3>${def.name}</h3>
          <p>${def.desc}</p>
          <span class="upgrade-lvl">Level ${lvl} / ${def.maxLevel}</span>
        </div>
        <button class="btn-buy" ${maxed || !canAfford ? 'disabled' : ''}>
          ${maxed ? 'TERBUKA ✓' : formatRupiah(cost)}
        </button>
      `;
      const btn = row.querySelector('.btn-buy');
      if (!maxed) {
        btn.addEventListener('click', () => {
          if (this.gameplay.buyUpgrade(def.id)) {
            this._renderUpgradeModal();
            this._refreshHUD();
          }
        });
      }
      this.el.upgradeList.appendChild(row);
    }
  }

  showToast(text, type = 'info') {
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    item.textContent = text;
    this.el.toastContainer.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transition = 'opacity 0.35s';
      setTimeout(() => item.remove(), 350);
    }, 3600);
  }

  _updateSkyAndLighting() {
    const h = this.gameplay.timeOfDay;
    const sunAngle = ((h - 6) / 24) * Math.PI * 2;
    const sunElev = Math.sin(sunAngle);
    const nightFactor = THREE.MathUtils.clamp(1 - (sunElev + 0.15) / 0.65, 0, 1);

    this.sunLight.position.set(
      Math.cos(sunAngle) * 52,
      Math.max(12, sunElev * 56),
      26
    );

    const daySky = new THREE.Color(0x88c0f0);
    const sunsetSky = new THREE.Color(0xe58a54);
    const nightSky = new THREE.Color(0x0c1324);

    let skyColor;
    if (sunElev > 0.25) {
      skyColor = daySky;
    } else if (sunElev > -0.15) {
      const t = (sunElev + 0.15) / 0.4;
      skyColor = nightSky.clone().lerp(sunsetSky, Math.min(1, t * 1.4)).lerp(daySky, Math.max(0, (t - 0.4) / 0.6));
    } else {
      skyColor = nightSky;
    }

    this.scene.background.copy(skyColor);
    this.scene.fog.color.copy(skyColor);
    this.sunLight.intensity = THREE.MathUtils.lerp(1.38, 0.25, nightFactor);
    this.sunLight.color.setHex(sunElev < 0.2 && sunElev > -0.15 ? 0xffb27a : 0xfff2dc);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.75, 0.34, nightFactor);

    return nightFactor;
  }

  _getCompassDirection(deg) {
    const dirs = ['UTARA', 'TIMUR LAUT', 'TIMUR', 'TENGGARA', 'SELATAN', 'BARAT DAYA', 'BARAT', 'BARAT LAUT'];
    return dirs[Math.round(deg / 45) % 8];
  }

  _getLocationName() {
    const p = this.player.position;
    const f = this.player.getCurrentFloor();

    for (const r of this.world.rooms) {
      if (r.floor === f && p.x >= r.minX && p.x <= r.maxX && p.z >= r.minZ && p.z <= r.maxZ) {
        return `Lt ${f} • Kamar ${r.number}`;
      }
    }

    if (f === 5) return 'Lt 5 • Rooftop Sky Lounge';
    if (f === 4) return 'Lt 4 • Royal VIP Suites';
    if (f === 3) return 'Lt 3 • Executive Wing';
    if (f === 2) return 'Lt 2 • Deluxe Wing';
    if (p.x > 18) return 'Lt 1 • Kolam Renang';
    if (p.z > 14) return 'Lt 1 • Halaman Depan';
    if (p.x < -9) return 'Lt 1 • Aurora Café';
    return 'Lt 1 • Grand Lobby';
  }

  _refreshHUD() {
    this.el.money.textContent = formatRupiah(this.gameplay.money);
    this.el.rating.textContent = `${this.gameplay.rating.toFixed(1)} ★`;

    const h = Math.floor(this.gameplay.timeOfDay);
    const m = Math.floor((this.gameplay.timeOfDay - h) * 60);
    this.el.clock.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const period = h < 11 ? 'PAGI' : h < 15 ? 'SIANG' : h < 19 ? 'SORE' : 'MALAM';
    this.el.day.textContent = `HARI ${this.gameplay.day} • ${period}`;
    this.el.timeIcon.textContent = h >= 6 && h < 17 ? '☀️' : h < 19 ? '🌅' : '🌙';

    const f = this.player.getCurrentFloor();
    this.el.floor.textContent = this._getLocationName();
    this.el.minimapTitle.textContent = `PETA LANTAI ${f} / 5`;

    const staffCount = this.gameplay.getTotalStaffCount();
    this.el.btnStaff.textContent = `👥 Staf (${staffCount}) [T]`;

    const deg = this.player.getHeadingDegrees();
    this.el.compassDir.textContent = this._getCompassDirection(deg);
    this.el.compassDeg.textContent = `${deg}°`;
    this.el.compassPitch.textContent = `Pitch ${this.player.getPitchDegrees()}°`;

    if (this.player.heldItem) {
      this.el.heldBadge.classList.remove('hidden');
      this.el.heldName.textContent = this.player.heldItem.name;
    } else {
      this.el.heldBadge.classList.add('hidden');
    }

    const tasks = this.gameplay.getActiveTasks();
    this.el.taskCount.textContent = String(tasks.length);
    if (tasks.length === 0) {
      this.el.taskList.innerHTML = `<div class="task-empty">Semua beres! Jelajahi 5 lantai atau rekrut staf [T].</div>`;
    } else {
      this.el.taskList.innerHTML = tasks
        .map((t) => `<div class="task-item ${t.type}">${t.text}</div>`)
        .join('');
    }

    // Room status panel: show current floor's rooms on Floors 2-5, or all unlocked rooms on Floor 1
    const stateLabel = {
      READY: ['Siap', 'ready'],
      OCCUPIED: ['Terisi', 'occupied'],
      SERVICE: ['Pesan', 'service'],
      DIRTY: ['Kotor', 'dirty'],
      LOCKED: ['Kunci', 'locked'],
    };
    const totalUnlocked = this.world.rooms.filter((r) => r.unlocked).length;
    const totalReady = this.world.rooms.filter((r) => r.status === 'READY').length;
    this.el.roomReadyCount.textContent = `${totalReady}/${totalUnlocked} Siap`;

    let displayRooms;
    if (f >= 2) {
      this.el.roomFloorLabel.textContent = `LANTAI ${f}`;
      displayRooms = this.world.rooms.filter((r) => r.floor === f);
    } else {
      this.el.roomFloorLabel.textContent = `SEMUA (18)`;
      displayRooms = this.world.rooms;
    }

    this.el.roomGrid.innerHTML = displayRooms
      .map((r) => {
        const [txt, cls] = stateLabel[r.status] || ['Siap', 'ready'];
        return `<div class="room-chip"><span class="r-num">Km ${r.number}</span><span class="r-state ${cls}">${txt}</span></div>`;
      })
      .join('');

    // Live-update ONLY staff roster status & balance (keep recruit buttons stable for clicks)
    if (this.activeModal === 'staff') {
      this._updateStaffRosterOnly();
    }
  }

  _loop() {
    requestAnimationFrame(() => this._loop());
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    const nightFactor = this._updateSkyAndLighting();

    if (this.mode === 'MENU') {
      this.world.update(dt, this.elapsed, 0.25);
      const a = this.elapsed * 0.14;
      this.camera.position.set(Math.sin(a) * 42, 21.5 + Math.sin(this.elapsed * 0.3) * 2.5, Math.cos(a) * 42);
      this.camera.lookAt(0, 10.5, 0);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.mode === 'PLAYING') {
      const blockedByUI = Boolean(this.activeModal || this.gameplay.activeAction);
      this.world.update(dt, this.elapsed, nightFactor);
      this.player.update(dt, this.audio, blockedByUI);
      this.gameplay.update(dt);

      if (this.gameplay.activeAction) {
        const pct = Math.min(100, (this.gameplay.activeAction.elapsed / this.gameplay.activeAction.duration) * 100);
        this.el.progressWrap.classList.remove('hidden');
        this.el.progressLabel.textContent = this.gameplay.activeAction.label;
        this.el.progressFill.style.width = `${pct}%`;
      } else {
        this.el.progressWrap.classList.add('hidden');
      }

      if (!this.activeModal && !this.gameplay.activeAction && this.gameplay.currentInteractable) {
        this.el.interactPrompt.classList.remove('hidden');
        this.el.interactText.textContent = this.gameplay.currentInteractable.label;
      } else {
        this.el.interactPrompt.classList.add('hidden');
      }

      this.hudTimer += dt;
      if (this.hudTimer >= 0.14) {
        this.hudTimer = 0;
        this._refreshHUD();
      }
      this.minimap.render();
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new GrandAuroraHotelApp();
});
