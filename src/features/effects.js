import * as THREE from 'three';

export class AerialTour {
  constructor(camera) {
    this.camera = camera;
    this.active = false;
    this.elapsed = 0;
    this.duration = 60; // 60s 一镜到底

    this.curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(40, 16, 152),
        new THREE.Vector3(38, 22, 92),
        new THREE.Vector3(6, 20, 42),
        new THREE.Vector3(-68, 24, 52),
        new THREE.Vector3(-126, 28, 78),
        new THREE.Vector3(-56, 26, -12),
        new THREE.Vector3(-8, 22, -98),
        new THREE.Vector3(68, 28, -86),
        new THREE.Vector3(124, 28, 12),
        new THREE.Vector3(56, 48, 138)
      ],
      false
    );

    this.lookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(40, 8, 120),
        new THREE.Vector3(76, 8, 96),
        new THREE.Vector3(2, 6, 70),
        new THREE.Vector3(-64, 7, 84),
        new THREE.Vector3(-162, 8, 82),
        new THREE.Vector3(-4, 9, -38),
        new THREE.Vector3(-8, 6, -68),
        new THREE.Vector3(80, 4, -34),
        new THREE.Vector3(158, 8, 12),
        new THREE.Vector3(12, 8, 36)
      ],
      false
    );
  }

  start() {
    this.active = true;
    this.elapsed = 0;
  }

  stop() {
    this.active = false;
  }

  update(dt) {
    if (!this.active) return false;
    this.elapsed += dt;
    const t = Math.min(1, this.elapsed / this.duration);
    const pos = this.curve.getPointAt(t);
    const target = this.lookCurve.getPointAt(t);
    this.camera.position.copy(pos);
    this.camera.lookAt(target);

    if (t >= 1) {
      this.active = false;
      return true; // finished
    }
    return false;
  }
}

export class FireworksShow {
  constructor(scene, audio) {
    this.scene = scene;
    this.audio = audio;
    this.active = false;
    this.spawnTimer = 0;
    this.bursts = [];
  }

  start() {
    this.active = true;
    this.spawnTimer = 0;
    this._spawnBurst();
  }

  stop() {
    this.active = false;
    this.bursts.forEach((b) => this.scene.remove(b.points));
    this.bursts = [];
  }

  _spawnBurst() {
    const count = 90;
    const cx = (Math.random() - 0.5) * 120;
    const cy = 36 + Math.random() * 26;
    const cz = -20 + (Math.random() - 0.5) * 110;

    const positions = new Float32Array(count * 3);
    const velocities = [];
    const palette = [0xffd166, 0xef476f, 0x06d6a0, 0x38bdf8, 0xf97316, 0xe879f9];
    const color = palette[Math.floor(Math.random() * palette.length)];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = cx;
      positions[i * 3 + 1] = cy;
      positions[i * 3 + 2] = cz;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 10 + Math.random() * 14;
      velocities.push({
        x: Math.sin(phi) * Math.cos(theta) * speed,
        y: Math.cos(phi) * speed,
        z: Math.sin(phi) * Math.sin(theta) * speed
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size: 1.5,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.bursts.push({ points, mat, velocities, age: 0, maxAge: 2.1 });
    this.audio.playFireworkPop();
  }

  update(dt) {
    if (this.active) {
      this.spawnTimer += dt;
      if (this.spawnTimer >= 0.75) {
        this.spawnTimer = 0;
        this._spawnBurst();
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const pos = b.points.geometry.attributes.position;
      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j];
        v.y -= 7.5 * dt;
        v.x *= 0.985;
        v.z *= 0.985;
        pos.setXYZ(j, pos.getX(j) + v.x * dt, pos.getY(j) + v.y * dt, pos.getZ(j) + v.z * dt);
      }
      pos.needsUpdate = true;
      b.mat.opacity = Math.max(0, 1 - b.age / b.maxAge);

      if (b.age >= b.maxAge) {
        this.scene.remove(b.points);
        this.bursts.splice(i, 1);
      }
    }
  }
}
