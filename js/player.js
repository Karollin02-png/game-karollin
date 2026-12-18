import * as THREE from 'three';

export class PlayerController {
  constructor(scene, camera, world) {
    this.scene = scene;
    this.camera = camera;
    this.world = world;

    // Start in Grand Lobby facing the Reception Desk (North, -Z)
    this.position = new THREE.Vector3(0, 0, 10.5);
    this.velocityY = 0;
    this.onGround = true;
    this.radius = 0.42;

    // 360° Camera angles
    this.yaw = 0;          // 0 = looking North (-Z), full 360° unbounded
    this.pitch = -0.14;    // Slight downward tilt in third-person
    this.cameraMode = 'third'; // 'third' | 'first'
    this.orbitDistance = 4.4;
    this.currentOrbitDist = 4.4;

    // Movement tuning
    this.baseWalkSpeed = 4.6;
    this.sprintMultiplier = 1.62;
    this.speedBonus = 1.0; // increased via upgrades
    this.camYawSpeed = 2.05;   // rad/s with Left/Right arrows
    this.camPitchSpeed = 1.45; // rad/s with Up/Down arrows

    // Animation state
    this.walkCycle = 0;
    this.isMoving = false;
    this.isSprinting = false;
    this.avatarYaw = Math.PI; // facing -Z
    this.stepTimer = 0;

    // Input state
    this.keys = {};
    this.mouseDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // Held item visual (e.g. room service tray)
    this.heldItem = null;

    this._buildAvatar();
    this._bindInputs();
  }

  _buildAvatar() {
    this.avatar = new THREE.Group();

    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x7b1d2e, roughness: 0.65 }); // Luxury burgundy concierge coat
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1d2230, roughness: 0.8 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.75 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3b859, metalness: 0.78, roughness: 0.28 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.5 });

    // Torso (concierge jacket)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.3), jacketMat);
    torso.position.y = 1.08;
    torso.castShadow = true;
    this.avatar.add(torso);

    // Gold buttons & collar lapel
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.03), goldMat);
    badge.position.set(0.13, 1.24, 0.16);
    this.avatar.add(badge);

    for (let b = 0; b < 3; b++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), goldMat);
      btn.position.set(0, 1.2 - b * 0.14, 0.16);
      this.avatar.add(btn);
    }

    // Head + Bellhop/Concierge Cap
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), skinMat);
    head.position.y = 1.62;
    head.castShadow = true;
    this.avatar.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.y = 1.65;
    this.avatar.add(hair);

    // Concierge cap with gold trim
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.14, 14), jacketMat);
    cap.position.set(0, 1.84, 0);
    cap.castShadow = true;
    this.avatar.add(cap);
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.035, 14), goldMat);
    capBand.position.set(0, 1.78, 0);
    this.avatar.add(capBand);

    // Limbs with shoulder/hip pivots
    const makeLimb = (w, h, d, mat, yOffset) => {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.y = yOffset;
      mesh.castShadow = true;
      pivot.add(mesh);
      return pivot;
    };

    this.leftArm = makeLimb(0.15, 0.58, 0.15, jacketMat, -0.26);
    this.leftArm.position.set(-0.34, 1.36, 0);
    this.avatar.add(this.leftArm);

    this.rightArm = makeLimb(0.15, 0.58, 0.15, jacketMat, -0.26);
    this.rightArm.position.set(0.34, 1.36, 0);
    this.avatar.add(this.rightArm);

    this.leftLeg = makeLimb(0.18, 0.68, 0.18, pantsMat, -0.34);
    this.leftLeg.position.set(-0.14, 0.74, 0);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.28), shoeMat);
    lShoe.position.set(0, -0.68, 0.05);
    this.leftLeg.add(lShoe);
    this.avatar.add(this.leftLeg);

    this.rightLeg = makeLimb(0.18, 0.68, 0.18, pantsMat, -0.34);
    this.rightLeg.position.set(0.14, 0.74, 0);
    const rShoe = lShoe.clone();
    this.rightLeg.add(rShoe);
    this.avatar.add(this.rightLeg);

    // Held Room Service Silver/Gold Tray Prop (visible when carrying order)
    this.trayProp = new THREE.Group();
    const trayPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 16), goldMat);
    this.trayProp.add(trayPlate);
    const cloche = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 })
    );
    cloche.position.y = 0.02;
    this.trayProp.add(cloche);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    cup.position.set(0.18, 0.07, 0.06);
    this.trayProp.add(cup);
    this.trayProp.position.set(0, 1.08, 0.48);
    this.trayProp.visible = false;
    this.avatar.add(this.trayProp);

    this.avatar.position.copy(this.position);
    this.scene.add(this.avatar);
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      // Prevent page scrolling on Arrow keys & Space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      this.keys = {};
      this.mouseDragging = false;
    });

    // Optional mouse drag rotation & wheel zoom for extra comfort
    window.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'CANVAS') {
        this.mouseDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });

    window.addEventListener('mouseup', () => {
      this.mouseDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.mouseDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      this.yaw -= dx * 0.0055;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0045, -1.25, 1.25);
    });

    window.addEventListener('wheel', (e) => {
      if (this.cameraMode === 'third' && e.target.tagName === 'CANVAS') {
        this.orbitDistance = THREE.MathUtils.clamp(this.orbitDistance + e.deltaY * 0.003, 2.2, 7.0);
      }
    }, { passive: true });
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'third' ? 'first' : 'third';
    this.avatar.visible = this.cameraMode === 'third';
    if (this.cameraMode === 'first') {
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.2, 1.2);
    }
    return this.cameraMode;
  }

  setHeldItem(item) {
    this.heldItem = item;
    this.trayProp.visible = Boolean(item);
  }

  getCurrentFloor() {
    if (this.position.y >= 18.2) return 5;
    if (this.position.y >= 13.2) return 4;
    if (this.position.y >= 8.2) return 3;
    if (this.position.y >= 3.2) return 2;
    return 1;
  }

  getHeadingDegrees() {
    // 0° = North (-Z), 90° = East (+X), 180° = South (+Z), 270° = West (-X)
    let deg = ((-this.yaw * 180) / Math.PI) % 360;
    if (deg < 0) deg += 360;
    return Math.round(deg) % 360;
  }

  getPitchDegrees() {
    return Math.round((this.pitch * 180) / Math.PI);
  }

  update(dt, audio, isBlockedByUI = false) {
    if (isBlockedByUI) {
      this.isMoving = false;
      this._updateCamera(dt);
      return;
    }

    // ---- 1) 360° ARROW-KEY CAMERA ROTATION ----
    if (this.keys['ArrowLeft'])  this.yaw += this.camYawSpeed * dt;
    if (this.keys['ArrowRight']) this.yaw -= this.camYawSpeed * dt;
    if (this.keys['ArrowUp'])    this.pitch += this.camPitchSpeed * dt;
    if (this.keys['ArrowDown'])  this.pitch -= this.camPitchSpeed * dt;

    // Keep pitch within safe vertical range (~±74°), yaw is completely free 360°!
    this.pitch = THREE.MathUtils.clamp(this.pitch, -1.28, 1.28);

    // ---- 2) WASD MOVEMENT RELATIVE TO CAMERA YAW ----
    let moveForward = 0;
    let moveRight = 0;
    if (this.keys['KeyW']) moveForward += 1;
    if (this.keys['KeyS']) moveForward -= 1;
    if (this.keys['KeyD']) moveRight += 1;
    if (this.keys['KeyA']) moveRight -= 1;

    this.isMoving = moveForward !== 0 || moveRight !== 0;
    this.isSprinting = this.isMoving && Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);

    if (this.isMoving) {
      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      let vx = fwdX * moveForward + rightX * moveRight;
      let vz = fwdZ * moveForward + rightZ * moveRight;
      const len = Math.hypot(vx, vz) || 1;
      vx /= len;
      vz /= len;

      const speed = this.baseWalkSpeed * this.speedBonus * (this.isSprinting ? this.sprintMultiplier : 1.0);
      const nextX = this.position.x + vx * speed * dt;
      const nextZ = this.position.z + vz * speed * dt;

      // Slide cleanly along X then Z against colliders on player's elevation
      const resolved = this._resolveCollisions(nextX, nextZ);
      this.position.x = resolved.x;
      this.position.z = resolved.z;

      // Smoothly turn 3D avatar to face movement direction
      const targetAvatarYaw = Math.atan2(vx, vz);
      let diff = targetAvatarYaw - this.avatarYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.avatarYaw += diff * Math.min(1, dt * 12);

      // Footstep audio
      this.stepTimer += dt * (this.isSprinting ? 1.55 : 1.0);
      if (this.stepTimer >= 0.36 && this.onGround) {
        this.stepTimer = 0;
        const fl = this.getCurrentFloor();
        if (audio) audio.playFootstep(fl >= 2 && fl <= 4);
      }
    } else {
      this.stepTimer = 0.25;
    }

    // ---- 3) VERTICAL PHYSICS, STAIRS & ELEVATOR RIDE ----
    if (this.keys['Space'] && this.onGround) {
      this.velocityY = 4.9;
      this.onGround = false;
    }

    const supportY = this.world.getSupportHeight(this.position.x, this.position.z, this.position.y);

    // If standing inside a moving elevator, glue directly to cabin floor
    const e = this.world.elevator;
    const inElevator =
      this.position.x >= e.cx - 1.3 && this.position.x <= e.cx + 1.3 &&
      this.position.z >= e.cz - 1.3 && this.position.z <= e.cz + 1.3;

    if (inElevator && e.state === 'MOVING') {
      this.position.y = e.currentY;
      this.velocityY = 0;
      this.onGround = true;
    } else {
      this.velocityY -= 14.5 * dt;
      this.position.y += this.velocityY * dt;

      if (this.position.y <= supportY + 0.08 && this.velocityY <= 0) {
        // Smooth stair snapping when walking up/down steps
        if (Math.abs(supportY - this.position.y) < 0.75) {
          this.position.y = supportY;
          this.velocityY = 0;
          this.onGround = true;
        }
      }
      if (this.position.y < supportY) {
        this.position.y = supportY;
        this.velocityY = 0;
        this.onGround = true;
      }
    }

    // ---- 4) ANIMATE 3D AVATAR ----
    this.avatar.position.copy(this.position);
    this.avatar.rotation.y = this.avatarYaw;

    if (this.isMoving && this.onGround) {
      this.walkCycle += dt * (this.isSprinting ? 12.5 : 8.5);
      const swing = Math.sin(this.walkCycle) * 0.62;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      if (this.heldItem) {
        this.leftArm.rotation.x = -0.95;
        this.rightArm.rotation.x = -0.95;
      } else {
        this.leftArm.rotation.x = -swing * 0.75;
        this.rightArm.rotation.x = swing * 0.75;
      }
    } else {
      this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, 0, dt * 10);
      this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, 0, dt * 10);
      const targetArm = this.heldItem ? -0.95 : 0;
      this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, targetArm, dt * 10);
      this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, targetArm, dt * 10);
    }

    // ---- 5) UPDATE 360° CAMERA ----
    this._updateCamera(dt);
  }

  _resolveCollisions(targetX, targetZ) {
    let x = targetX;
    let z = targetZ;
    const r = this.radius;
    const pMinY = this.position.y + 0.25;
    const pMaxY = this.position.y + 1.75;

    // Two iterations handle corners smoothly
    for (let iter = 0; iter < 2; iter++) {
      for (const c of this.world.colliders) {
        if (!c.active) continue;
        if (pMaxY <= c.minY || pMinY >= c.maxY) continue;

        const closestX = THREE.MathUtils.clamp(x, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(z, c.minZ, c.maxZ);
        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = r - dist;
            x += (dx / dist) * push;
            z += (dz / dist) * push;
          } else {
            // Inside box fallback: push along shallowest axis
            const penLeft = Math.abs(x - c.minX);
            const penRight = Math.abs(c.maxX - x);
            const penTop = Math.abs(z - c.minZ);
            const penBot = Math.abs(c.maxZ - z);
            const minPen = Math.min(penLeft, penRight, penTop, penBot);
            if (minPen === penLeft) x = c.minX - r;
            else if (minPen === penRight) x = c.maxX + r;
            else if (minPen === penTop) z = c.minZ - r;
            else z = c.maxZ + r;
          }
        }
      }
    }
    return { x, z };
  }

  _updateCamera(dt) {
    const dirX = -Math.sin(this.yaw) * Math.cos(this.pitch);
    const dirY = Math.sin(this.pitch);
    const dirZ = -Math.cos(this.yaw) * Math.cos(this.pitch);

    if (this.cameraMode === 'first') {
      const bob = this.isMoving && this.onGround ? Math.sin(this.walkCycle * 2) * 0.045 : 0;
      const eyeX = this.position.x;
      const eyeY = this.position.y + 1.66 + bob;
      const eyeZ = this.position.z;

      this.camera.position.set(eyeX, eyeY, eyeZ);
      this.camera.lookAt(eyeX + dirX * 10, eyeY + dirY * 10, eyeZ + dirZ * 10);
      return;
    }

    // Third-person 360° orbit camera with wall-avoidance ray march
    const pivotX = this.position.x;
    const pivotY = this.position.y + 1.52;
    const pivotZ = this.position.z;

    let desiredDist = this.orbitDistance;
    // Sample along ray from pivot backward (-dir) to prevent clipping through walls/ceilings
    const steps = 14;
    for (let i = 1; i <= steps; i++) {
      const d = (i / steps) * this.orbitDistance;
      const sx = pivotX - dirX * d;
      const sy = pivotY - dirY * d;
      const sz = pivotZ - dirZ * d;

      // Don't go below floor
      if (sy < this.position.y + 0.28) {
        desiredDist = Math.min(desiredDist, Math.max(1.1, d - 0.25));
        break;
      }

      // Check solid wall colliders
      let hit = false;
      for (const c of this.world.colliders) {
        if (!c.active || c.tag === 'railing' || c.tag === 'pool' || c.tag === 'boundary') continue;
        if (sx >= c.minX - 0.18 && sx <= c.maxX + 0.18 &&
            sz >= c.minZ - 0.18 && sz <= c.maxZ + 0.18 &&
            sy >= c.minY && sy <= c.maxY) {
          hit = true;
          break;
        }
      }
      if (hit) {
        desiredDist = Math.max(1.0, d - 0.35);
        break;
      }
    }

    this.currentOrbitDist = THREE.MathUtils.lerp(this.currentOrbitDist, desiredDist, Math.min(1, dt * 14));

    const camX = pivotX - dirX * this.currentOrbitDist;
    const camY = Math.max(this.position.y + 0.28, pivotY - dirY * this.currentOrbitDist);
    const camZ = pivotZ - dirZ * this.currentOrbitDist;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(pivotX + dirX * 4, pivotY + dirY * 4, pivotZ + dirZ * 4);
  }
}
