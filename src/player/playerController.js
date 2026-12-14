import * as THREE from 'three';
import { CAMPUS_BOUNDS } from '../data/campusData.js';

const OUTFITS = [
  { name: '经典经贸蓝', jacket: 0x264b82, pants: 0x242936, bag: 0x1d2638 },
  { name: '秋日学院红', jacket: 0x9d2933, pants: 0x2f3542, bag: 0x4a3525 },
  { name: '清新白衬衫', jacket: 0xeaf0f6, pants: 0x3b4d6b, bag: 0xc28a3a },
  { name: '活力运动装', jacket: 0x2f855a, pants: 0x1e2430, bag: 0x2c3e50 }
];

export class PlayerController {
  constructor(scene, camera, domElement, colliders) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;

    this.group = new THREE.Group();
    this.group.position.set(40, 0, 142);
    this.scene.add(this.group);

    this.keys = {};
    this.velocityY = 0;
    this.isGrounded = true;
    this.isRidingBike = false;
    this.outfitIndex = 0;
    this.cameraMode = 0; // 0: 第三人称, 1: 第一人称, 2: 俯瞰视角
    this.yaw = Math.PI; // Facing North (-Z) towards South Gate & Campus
    this.pitch = 0.14;
    this.camDist = 11.5;
    this.dragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.walkPhase = 0;
    this.frozen = false;

    this.activeBalls = [];

    this._buildCharacter();
    this._buildBike();
    this._bindEvents();
  }

  _buildCharacter() {
    const o = OUTFITS[0];
    this.jacketMat = new THREE.MeshStandardMaterial({ color: o.jacket, roughness: 0.7 });
    this.pantsMat = new THREE.MeshStandardMaterial({ color: o.pants, roughness: 0.8 });
    this.bagMat = new THREE.MeshStandardMaterial({ color: o.bag, roughness: 0.75 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c9a0, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1f2128, roughness: 0.85 });

    this.charRoot = new THREE.Group();
    this.group.add(this.charRoot);

    // Legs
    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), this.pantsMat);
    this.leftLeg.position.set(-0.16, 0.39, 0);
    this.leftLeg.castShadow = true;
    this.charRoot.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), this.pantsMat);
    this.rightLeg.position.set(0.16, 0.39, 0);
    this.rightLeg.castShadow = true;
    this.charRoot.add(this.rightLeg);

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.34), this.jacketMat);
    torso.position.y = 1.15;
    torso.castShadow = true;
    this.charRoot.add(torso);

    // Backpack
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.22), this.bagMat);
    bag.position.set(0, 1.16, -0.26);
    bag.castShadow = true;
    this.charRoot.add(bag);

    // Arms
    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.2), this.jacketMat);
    this.leftArm.position.set(-0.43, 1.15, 0);
    this.leftArm.castShadow = true;
    this.charRoot.add(this.leftArm);

    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.2), this.jacketMat);
    this.rightArm.position.set(0.43, 1.15, 0);
    this.rightArm.castShadow = true;
    this.charRoot.add(this.rightArm);

    // Head & Hair
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), skinMat);
    head.position.y = 1.8;
    head.castShadow = true;
    this.charRoot.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.5), hairMat);
    hair.position.set(0, 2.02, -0.02);
    this.charRoot.add(hair);
  }

  _buildBike() {
    this.bikeGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xe6a23c, roughness: 0.35, metalness: 0.6 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.9 });

    // Wheels
    [-0.7, 0.7].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 18), tireMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(0, 0.38, wz);
      wheel.castShadow = true;
      this.bikeGroup.add(wheel);
    });

    // Frame bar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.45), frameMat);
    bar.position.set(0, 0.72, 0);
    this.bikeGroup.add(bar);

    // Handlebar
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.06), frameMat);
    handle.position.set(0, 1.08, 0.65);
    this.bikeGroup.add(handle);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6), frameMat);
    stem.position.set(0, 0.82, 0.65);
    this.bikeGroup.add(stem);

    this.bikeGroup.visible = false;
    this.group.add(this.bikeGroup);
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    this.domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.dragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });
    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging || this.frozen) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.yaw -= dx * 0.0055;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0045, -0.15, 1.15);
    });
    this.domElement.addEventListener(
      'wheel',
      (e) => {
        if (this.frozen) return;
        this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.008, 4.5, 22);
      },
      { passive: true }
    );
  }

  toggleBike() {
    this.isRidingBike = !this.isRidingBike;
    this.bikeGroup.visible = this.isRidingBike;
    this.charRoot.position.y = this.isRidingBike ? 0.35 : 0;
    return this.isRidingBike;
  }

  cycleOutfit() {
    this.outfitIndex = (this.outfitIndex + 1) % OUTFITS.length;
    const o = OUTFITS[this.outfitIndex];
    this.jacketMat.color.setHex(o.jacket);
    this.pantsMat.color.setHex(o.pants);
    this.bagMat.color.setHex(o.bag);
    return o.name;
  }

  cycleCameraMode() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    this.charRoot.visible = this.cameraMode !== 1;
    this.bikeGroup.visible = this.isRidingBike && this.cameraMode !== 1;
    return ['第三人称', '第一人称', '俯瞰视角'][this.cameraMode];
  }

  teleport(x, z, lookAt = null) {
    this.group.position.set(x, 0, z);
    this.velocityY = 0;
    this.isGrounded = true;
    if (lookAt) {
      const dx = lookAt[0] - x;
      const dz = lookAt[2] - z;
      this.yaw = Math.atan2(dx, dz);
    }
  }

  shootBall() {
    const px = this.group.position.x;
    const pz = this.group.position.z;

    // Check if near basketball court (78, -80) or soccer stadium (80, -34)
    const nearCourt = Math.hypot(px - 78, pz + 80) < 22;
    const nearStadium = Math.hypot(px - 80, pz + 34) < 38;
    if (!nearCourt && !nearStadium) {
      return { ok: false, message: '请前往东北侧主体育场或室外篮球场按 F/J 投篮射门！' };
    }

    const isBasketball = nearCourt;
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(isBasketball ? 0.24 : 0.22, 12, 12),
      new THREE.MeshStandardMaterial({
        color: isBasketball ? 0xe66a22 : 0xf5f5f5,
        roughness: 0.55
      })
    );
    ball.position.set(px, 1.5, pz);
    ball.castShadow = true;
    this.scene.add(ball);

    const target = isBasketball
      ? new THREE.Vector3(px < 78 ? 88.3 : 67.7, 3.3, -80)
      : new THREE.Vector3(80, 1.4, pz < -34 ? -11 : -57);

    const dir = target.clone().sub(ball.position);
    const flightTime = 1.05;
    const vx = dir.x / flightTime;
    const vz = dir.z / flightTime;
    const vy = (dir.y + 0.5 * 14 * flightTime * flightTime) / flightTime;

    this.activeBalls.push({ mesh: ball, vx, vy, vz, life: 2.2 });
    return {
      ok: true,
      message: isBasketball ? '🏀 空心三分！漂亮的一记投篮！' : '⚽ 劲射入网！球进了！'
    };
  }

  _canMoveTo(nx, nz) {
    if (
      nx < CAMPUS_BOUNDS.minX ||
      nx > CAMPUS_BOUNDS.maxX ||
      nz < CAMPUS_BOUNDS.minZ ||
      nz > CAMPUS_BOUNDS.maxZ
    ) {
      return false;
    }
    const r = 0.7;
    for (const c of this.colliders) {
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
        return false;
      }
    }
    return true;
  }

  update(dt) {
    // Update active thrown balls
    for (let i = this.activeBalls.length - 1; i >= 0; i--) {
      const b = this.activeBalls[i];
      b.life -= dt;
      b.vy -= 14 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      if (b.mesh.position.y < 0.24) {
        b.mesh.position.y = 0.24;
        b.vy = -b.vy * 0.45;
        b.vx *= 0.75;
        b.vz *= 0.75;
      }
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        this.activeBalls.splice(i, 1);
      }
    }

    if (this.frozen) return;

    let forward = 0;
    let strafe = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) forward += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) forward -= 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) strafe += 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) strafe -= 1;

    const moving = forward !== 0 || strafe !== 0;
    const sprint = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
    const baseSpeed = this.isRidingBike ? 17.5 : sprint ? 13.5 : 8.2;

    if (moving) {
      const sinY = Math.sin(this.yaw);
      const cosY = Math.cos(this.yaw);
      let moveX = sinY * forward + cosY * strafe;
      let moveZ = cosY * forward - sinY * strafe;
      const len = Math.hypot(moveX, moveZ) || 1;
      moveX /= len;
      moveZ /= len;

      const stepX = this.group.position.x + moveX * baseSpeed * dt;
      const stepZ = this.group.position.z + moveZ * baseSpeed * dt;

      if (this._canMoveTo(stepX, this.group.position.z)) this.group.position.x = stepX;
      if (this._canMoveTo(this.group.position.x, stepZ)) this.group.position.z = stepZ;

      const targetRot = Math.atan2(moveX, moveZ);
      let diff = targetRot - this.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.group.rotation.y += diff * Math.min(1, dt * 12);

      this.walkPhase += dt * (sprint ? 12 : 8);
      if (!this.isRidingBike) {
        const swing = Math.sin(this.walkPhase) * 0.55;
        this.leftLeg.rotation.x = swing;
        this.rightLeg.rotation.x = -swing;
        this.leftArm.rotation.x = -swing * 0.8;
        this.rightArm.rotation.x = swing * 0.8;
      }
    } else {
      this.leftLeg.rotation.x *= 0.82;
      this.rightLeg.rotation.x *= 0.82;
      this.leftArm.rotation.x *= 0.82;
      this.rightArm.rotation.x *= 0.82;
    }

    // Jump
    if (this.keys['Space'] && this.isGrounded) {
      this.velocityY = 7.4;
      this.isGrounded = false;
    }
    if (!this.isGrounded) {
      this.velocityY -= 19.5 * dt;
      this.group.position.y += this.velocityY * dt;
      if (this.group.position.y <= 0) {
        this.group.position.y = 0;
        this.velocityY = 0;
        this.isGrounded = true;
      }
    }

    this._updateCamera();
  }

  _updateCamera() {
    const p = this.group.position;
    if (this.cameraMode === 0) {
      // Third-person
      const horiz = Math.cos(this.pitch) * this.camDist;
      const vert = Math.sin(this.pitch) * this.camDist + 2.6;
      const cx = p.x - Math.sin(this.yaw) * horiz;
      const cz = p.z - Math.cos(this.yaw) * horiz;
      this.camera.position.lerp(new THREE.Vector3(cx, Math.max(1.2, p.y + vert), cz), 0.16);
      this.camera.lookAt(p.x, p.y + 1.8, p.z);
    } else if (this.cameraMode === 1) {
      // First-person
      this.camera.position.set(p.x, p.y + 1.85, p.z);
      const lookX = p.x + Math.sin(this.yaw) * 10;
      const lookY = p.y + 1.85 - Math.sin(this.pitch) * 6;
      const lookZ = p.z + Math.cos(this.yaw) * 10;
      this.camera.lookAt(lookX, lookY, lookZ);
    } else {
      // Bird's-eye overview
      this.camera.position.lerp(new THREE.Vector3(p.x, p.y + 42, p.z + 28), 0.12);
      this.camera.lookAt(p.x, p.y, p.z);
    }
  }
}
