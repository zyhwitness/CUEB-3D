import * as THREE from 'three';
import { CAMPUS_CATS, BUILDING_SKINS } from '../data/campusData.js';
import { createSignTexture, createWindowTexture, createRoadTexture } from './textures.js';

export class CampusWorld {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.foliageMeshes = [];
    this.lampBulbs = [];
    this.lampLights = [];
    this.windowMaterials = [];
    this.primaryBuildingMaterials = [];
    this.secondaryBuildingMaterials = [];
    this.roofMaterials = [];
    this.catGroups = [];
    this.snowParticles = null;
    this.waterMesh = null;
    this.skinIndex = 0;
    this.isNight = false;

    this.dayWindowTex = createWindowTexture(false, '#2b4259');
    this.nightWindowTex = createWindowTexture(true, '#182436');

    this._buildGroundAndRoads();
    this._buildPerimeterWalls();
    this._buildSouthGate();
    this._buildChongdePlaza();
    this._buildLibrary();
    this._buildAcademicBuildings();
    this._buildLakeAndBridge();
    this._buildCanteensAndDorms();
    this._buildSportsArea();
    this._buildTreesAndLamps();
    this._buildCampusCats();
    this._buildSnowSystem();
  }

  _addCollider(x, z, halfW, halfD) {
    this.colliders.push({ minX: x - halfW, maxX: x + halfW, minZ: z - halfD, maxZ: z + halfD });
  }

  _makePrimaryMat(color = BUILDING_SKINS[0].primary) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.06 });
    this.primaryBuildingMaterials.push(m);
    return m;
  }

  _makeSecondaryMat(color = BUILDING_SKINS[0].secondary) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.05 });
    this.secondaryBuildingMaterials.push(m);
    return m;
  }

  _makeRoofMat(color = BUILDING_SKINS[0].roof) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.12 });
    this.roofMaterials.push(m);
    return m;
  }

  _makeWindowMat(repeatX = 3, repeatY = 2) {
    const tex = this.dayWindowTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(repeatX, repeatY);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.35,
      metalness: 0.25,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0
    });
    this.windowMaterials.push({ mat, repeatX, repeatY });
    return mat;
  }

  _buildGroundAndRoads() {
    // Base grass lawn
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 420),
      new THREE.MeshStandardMaterial({ color: 0x4f7d3a, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const roadTexMain = createRoadTexture();
    roadTexMain.repeat.set(1, 24);
    const roadMatMain = new THREE.MeshStandardMaterial({ map: roadTexMain, roughness: 0.88 });

    // Central North-South Boulevard ("首经贸长安街")
    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 300), roadMatMain);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(0, 0.03, 18);
    mainRoad.receiveShadow = true;
    this.scene.add(mainRoad);

    // Sidewalks along main avenue
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xc2bab0, roughness: 0.9 });
    [-9.5, 9.5].forEach((sx) => {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 290), sidewalkMat);
      sw.rotation.x = -Math.PI / 2;
      sw.position.set(sx, 0.025, 18);
      sw.receiveShadow = true;
      this.scene.add(sw);
    });

    // Horizontal cross roads
    const roadTexCross = createRoadTexture();
    roadTexCross.repeat.set(1, 18);
    const roadMatCross = new THREE.MeshStandardMaterial({ map: roadTexCross, roughness: 0.88 });

    [126, 36, -24, -84].forEach((rz) => {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 270), roadMatCross);
      road.rotation.x = -Math.PI / 2;
      road.rotation.z = Math.PI / 2;
      road.position.set(0, 0.028, rz);
      road.receiveShadow = true;
      this.scene.add(road);
    });

    // West & East ring roads
    [-86, 86].forEach((rx) => {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 220), roadMatMain);
      road.rotation.x = -Math.PI / 2;
      road.position.set(rx, 0.027, 16);
      road.receiveShadow = true;
      this.scene.add(road);
    });
  }

  _buildPerimeterWalls() {
    const wallMat = this._makePrimaryMat();
    const capMat = this._makeSecondaryMat();

    // South wall split around South Gate
    const segments = [
      { x: -86, z: 146, w: 142, d: 1.5 },
      { x: 86, z: 146, w: 142, d: 1.5 },
      { x: 0, z: -132, w: 314, d: 1.5 },
      { x: -156, z: 7, w: 1.5, d: 280 },
      { x: 156, z: 7, w: 1.5, d: 280 }
    ];

    segments.forEach((s) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(s.w, 3.2, s.d), wallMat);
      wall.position.set(s.x, 1.6, s.z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.4, 0.35, s.d + 0.4), capMat);
      cap.position.set(s.x, 3.35, s.z);
      this.scene.add(cap);
    });
  }

  _buildSouthGate() {
    const group = new THREE.Group();
    group.position.set(0, 0, 145);

    const brickMat = this._makePrimaryMat();
    const stoneMat = this._makeSecondaryMat();

    // Two grand red-brick pillars flanking the main avenue
    [-11.5, 11.5].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 17, 4.2), brickMat);
      pillar.position.set(px, 8.5, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);

      const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 5.2), stoneMat);
      base.position.set(px, 1.1, 0);
      group.add(base);

      this._addCollider(px, 145, 2.6, 2.6);
    });

    // Top lintel & ceremonial arch beam
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(28.5, 3.6, 4.6), brickMat);
    lintel.position.set(0, 17.5, 0);
    lintel.castShadow = true;
    group.add(lintel);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 5.2), stoneMat);
    crown.position.set(0, 19.6, 0);
    group.add(crown);

    // Main University Signboard on both sides of the gate
    const signTex = createSignTexture('首都经济贸易大学', {
      subtitle: 'CAPITAL UNIVERSITY OF ECONOMICS AND BUSINESS',
      width: 768,
      height: 160,
      fontSize: 58
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
    [2.38, -2.38].forEach((sz, idx) => {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.4), signMat);
      sign.position.set(0, 17.5, sz);
      if (idx === 1) sign.rotation.y = Math.PI;
      group.add(sign);
    });

    // Guard house on west side
    const guard = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.6, 4.5), stoneMat);
    guard.position.set(-16.5, 1.8, 1.2);
    guard.castShadow = true;
    group.add(guard);
    this._addCollider(-16.5, 146.2, 3, 2.5);

    // Two stylized stone lions in front
    [-14.5, 14.5].forEach((lx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), stoneMat);
      ped.position.set(lx, 0.8, 4.8);
      group.add(ped);
      const lion = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), stoneMat);
      lion.position.set(lx, 2.3, 4.8);
      lion.castShadow = true;
      group.add(lion);
      this._addCollider(lx, 149.8, 1.3, 1.3);
    });

    this.scene.add(group);
  }

  _buildChongdePlaza() {
    const group = new THREE.Group();
    group.position.set(0, 0, 96);

    // Circular ceremonial stone plaza
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 18.4, 0.22, 48),
      new THREE.MeshStandardMaterial({ color: 0xd4cbc0, roughness: 0.85 })
    );
    plaza.position.y = 0.11;
    plaza.receiveShadow = true;
    group.add(plaza);

    const innerRing = new THREE.Mesh(
      new THREE.CylinderGeometry(10, 10, 0.25, 36),
      new THREE.MeshStandardMaterial({ color: 0xb99d7a, roughness: 0.8 })
    );
    innerRing.position.y = 0.13;
    innerRing.receiveShadow = true;
    group.add(innerRing);

    // Granite Pedestal for 《骆驼》 Sculpture
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 2.2, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x5c5854, roughness: 0.7 })
    );
    ped.position.y = 1.2;
    ped.castShadow = true;
    ped.receiveShadow = true;
    group.add(ped);
    this._addCollider(0, 96, 3.6, 2.5);

    // Bronze 《骆驼》 Sculpture (stylized 3D camel)
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x6e4f2c,
      roughness: 0.35,
      metalness: 0.78
    });
    const camel = new THREE.Group();
    camel.position.y = 2.3;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 1.35), bronzeMat);
    torso.position.set(0, 2.1, 0);
    torso.castShadow = true;
    camel.add(torso);

    // Two humps
    [-0.75, 0.75].forEach((hx) => {
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 10), bronzeMat);
      hump.scale.set(1, 1.15, 0.82);
      hump.position.set(hx, 3.1, 0);
      hump.castShadow = true;
      camel.add(hump);
    });

    // Neck & Head facing South (towards gate)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.1, 10), bronzeMat);
    neck.position.set(1.9, 3.0, 0);
    neck.rotation.z = -0.55;
    neck.castShadow = true;
    camel.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.6), bronzeMat);
    head.position.set(2.65, 3.9, 0);
    head.castShadow = true;
    camel.add(head);

    // 4 legs
    [
      [-1.2, 0.95, 0.45],
      [-1.2, 0.95, -0.45],
      [1.2, 0.95, 0.45],
      [1.2, 0.95, -0.45]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 2.0, 8), bronzeMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      camel.add(leg);
    });

    camel.rotation.y = -Math.PI / 2;
    group.add(camel);

    // Motto plaque on pedestal
    const mottoTex = createSignTexture('崇德尚能 · 经世济民', {
      subtitle: '首都经济贸易大学 · 骆驼精神',
      bgColor: '#3a2c22',
      borderColor: '#d4a957',
      width: 512,
      height: 128,
      fontSize: 40
    });
    const mottoPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 1.3),
      new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.4 })
    );
    mottoPlate.position.set(0, 1.25, 2.13);
    group.add(mottoPlate);

    this.scene.add(group);
  }

  _buildLibrary() {
    const group = new THREE.Group();
    group.position.set(0, 0, 12);

    const brickMat = this._makePrimaryMat();
    const stoneMat = this._makeSecondaryMat();
    const roofMat = this._makeRoofMat();
    const winMat = this._makeWindowMat(6, 3);

    // Grand steps
    const steps = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 6), stoneMat);
    steps.position.set(0, 0.6, 12);
    steps.receiveShadow = true;
    group.add(steps);

    // Main central body
    const main = new THREE.Mesh(new THREE.BoxGeometry(36, 18, 20), brickMat);
    main.position.set(0, 9.2, 0);
    main.castShadow = true;
    main.receiveShadow = true;
    group.add(main);

    // Left & right symmetric wings
    [-23, 23].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(12, 14, 16), stoneMat);
      wing.position.set(wx, 7, 1);
      wing.castShadow = true;
      wing.receiveShadow = true;
      group.add(wing);

      const wingWin = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), winMat);
      wingWin.position.set(wx, 7.5, 9.06);
      group.add(wingWin);
    });

    // Central glass atrium facade
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x3b6998,
      roughness: 0.15,
      metalness: 0.65
    });
    const atrium = new THREE.Mesh(new THREE.BoxGeometry(16, 15.5, 1.4), glassMat);
    atrium.position.set(0, 8.8, 9.8);
    group.add(atrium);

    // Columns
    [-9.5, -5.5, 5.5, 9.5].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 15, 12), stoneMat);
      col.position.set(cx, 8, 10.6);
      col.castShadow = true;
      group.add(col);
    });

    // Roof crown
    const roof = new THREE.Mesh(new THREE.BoxGeometry(38, 1.6, 22), roofMat);
    roof.position.set(0, 18.8, 0);
    group.add(roof);

    // Sign
    const signTex = createSignTexture('图书馆', {
      subtitle: 'CUEB LIBRARY',
      width: 384,
      height: 112,
      fontSize: 48
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 2.5),
      new THREE.MeshStandardMaterial({ map: signTex })
    );
    sign.position.set(0, 16.5, 10.65);
    group.add(sign);

    this._addCollider(0, 12, 30, 12);
    this.scene.add(group);
  }

  _buildStandardBuilding({ name, subtitle, x, z, w, h, d, rotY = 0, useStone = false }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    const bodyMat = useStone ? this._makeSecondaryMat() : this._makePrimaryMat();
    const trimMat = useStone ? this._makePrimaryMat() : this._makeSecondaryMat();
    const roofMat = this._makeRoofMat();
    const winMatFront = this._makeWindowMat(Math.max(2, Math.round(w / 6)), Math.max(2, Math.round(h / 4.5)));

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.1, d + 1.2), roofMat);
    roof.position.y = h + 0.55;
    group.add(roof);

    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.2, d + 0.6), trimMat);
    base.position.y = 0.6;
    group.add(base);

    // Front & back window planes
    [d / 2 + 0.08, -(d / 2 + 0.08)].forEach((wz, idx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(w - 2.6, h - 3.2), winMatFront);
      win.position.set(0, h / 2 + 0.3, wz);
      if (idx === 1) win.rotation.y = Math.PI;
      group.add(win);
    });

    // Building name plaque facing front
    const signTex = createSignTexture(name, {
      subtitle: subtitle || '',
      width: 448,
      height: 112,
      fontSize: 44
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(11, w * 0.45), 2.4),
      new THREE.MeshStandardMaterial({ map: signTex })
    );
    sign.position.set(0, h - 1.4, d / 2 + 0.25);
    group.add(sign);

    const halfW = Math.abs(Math.cos(rotY)) * (w / 2) + Math.abs(Math.sin(rotY)) * (d / 2) + 0.6;
    const halfD = Math.abs(Math.sin(rotY)) * (w / 2) + Math.abs(Math.cos(rotY)) * (d / 2) + 0.6;
    this._addCollider(x, z, halfW, halfD);

    this.scene.add(group);
  }

  _buildAcademicBuildings() {
    this._buildStandardBuilding({ name: '博学楼', subtitle: '学术报告厅 · 教学楼', x: -56, z: 36, w: 28, h: 15, d: 14, rotY: Math.PI / 2 });
    this._buildStandardBuilding({ name: '博纳楼', subtitle: '综合办公楼', x: 56, z: 36, w: 28, h: 15, d: 14, rotY: -Math.PI / 2, useStone: true });
    this._buildStandardBuilding({ name: '博远楼', subtitle: '校友之家 · 综合楼', x: -58, z: -24, w: 28, h: 16, d: 14, rotY: Math.PI / 2, useStone: true });
    this._buildStandardBuilding({ name: '启铸恭温楼', subtitle: '研究生院 · 原华侨学院', x: 58, z: -24, w: 30, h: 17, d: 15, rotY: -Math.PI / 2 });
    this._buildStandardBuilding({ name: '慎思楼', subtitle: '本科教学楼', x: -56, z: -84, w: 28, h: 14, d: 14, rotY: 0 });
    this._buildStandardBuilding({ name: '明辨楼', subtitle: '本科教学楼', x: 56, z: -84, w: 28, h: 14, d: 14, rotY: 0, useStone: true });
  }

  _buildLakeAndBridge() {
    const group = new THREE.Group();
    group.position.set(0, 0, -52);

    // Scenic lake ("景湖")
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x2b7a9b,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.88
    });
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 0.25, 40), waterMat);
    lake.scale.set(1.25, 1, 0.68);
    lake.position.y = 0.08;
    group.add(lake);
    this.waterMesh = lake;

    // Stone bank ring
    const bank = new THREE.Mesh(
      new THREE.TorusGeometry(24, 0.7, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0xaba296, roughness: 0.9 })
    );
    bank.rotation.x = Math.PI / 2;
    bank.scale.set(1.25, 0.68, 1);
    bank.position.y = 0.2;
    group.add(bank);

    // Yuzhuo Bridge ("玉琢桥") spanning north-south over lake
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6e1d8, roughness: 0.65 });
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.7, 34), stoneMat);
    bridgeDeck.position.set(0, 0.85, 0);
    bridgeDeck.castShadow = true;
    bridgeDeck.receiveShadow = true;
    group.add(bridgeDeck);

    [-3.0, 3.0].forEach((bx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 34), stoneMat);
      rail.position.set(bx, 1.65, 0);
      group.add(rail);
    });

    // Lotus pads on lake
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0x3f8c4a, roughness: 0.75 });
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const dist = 11 + (i % 3) * 4;
      const lx = Math.cos(angle) * dist * 1.15;
      const lz = Math.sin(angle) * dist * 0.55;
      if (Math.abs(lx) < 5) continue;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 12), lotusMat);
      pad.position.set(lx, 0.24, lz);
      group.add(pad);
    }

    this.scene.add(group);
  }

  _buildCanteensAndDorms() {
    // First Canteen ("亚洲第一大食堂")
    this._buildStandardBuilding({ name: '第一食堂', subtitle: '风味广场 · 干饭圣地', x: -112, z: -16, w: 30, h: 11, d: 20, rotY: Math.PI / 2 });
    // Third Canteen
    this._buildStandardBuilding({ name: '第三食堂', subtitle: '面食小炒餐厅', x: -112, z: -74, w: 24, h: 9.5, d: 16, rotY: Math.PI / 2, useStone: true });
    // Dormitory Zone: 4号楼("鸳鸯楼"), 5号楼("公主楼"), 赛欧公寓
    this._buildStandardBuilding({ name: '4号楼 · 鸳鸯楼', subtitle: '学生公寓', x: -112, z: 36, w: 26, h: 16, d: 13, rotY: Math.PI / 2 });
    this._buildStandardBuilding({ name: '5号楼 · 公主楼', subtitle: '学生公寓', x: -112, z: 72, w: 26, h: 16, d: 13, rotY: Math.PI / 2, useStone: true });
    this._buildStandardBuilding({ name: '赛欧学生公寓', subtitle: '生活园区', x: -112, z: 108, w: 26, h: 18, d: 13, rotY: Math.PI / 2 });
  }

  _buildSportsArea() {
    // Main Stadium (east side, z = 36)
    const stadium = new THREE.Group();
    stadium.position.set(118, 0, 36);

    const track = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.14, 78),
      new THREE.MeshStandardMaterial({ color: 0xb84637, roughness: 0.85 })
    );
    track.position.y = 0.07;
    track.receiveShadow = true;
    stadium.add(track);

    const pitch = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.18, 60),
      new THREE.MeshStandardMaterial({ color: 0x3b8c40, roughness: 0.9 })
    );
    pitch.position.y = 0.09;
    pitch.receiveShadow = true;
    stadium.add(pitch);

    // Center white circle
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(5.5, 5.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.2;
    stadium.add(ring);

    // Soccer Goals
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
    [-28, 28].forEach((gz) => {
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(8, 0.22, 0.22), postMat);
      crossbar.position.set(0, 2.8, gz);
      stadium.add(crossbar);
      [-4, 4].forEach((gx) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 0.22), postMat);
        post.position.set(gx, 1.4, gz);
        stadium.add(post);
      });
    });

    this.scene.add(stadium);

    // Gymnasium (north-east, z = -28)
    const gymGroup = new THREE.Group();
    gymGroup.position.set(120, 0, -24);
    const gymBody = new THREE.Mesh(new THREE.BoxGeometry(28, 11, 22), this._makeSecondaryMat());
    gymBody.position.y = 5.5;
    gymBody.castShadow = true;
    gymGroup.add(gymBody);

    const gymRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 12, 29, 16, 1, false, 0, Math.PI),
      this._makeRoofMat()
    );
    gymRoof.rotation.z = Math.PI / 2;
    gymRoof.position.y = 11;
    gymRoof.scale.set(0.45, 1, 1);
    gymGroup.add(gymRoof);

    const gymSign = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 2.5),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('体育馆', { subtitle: 'CUEB GYMNASIUM', width: 384, height: 112, fontSize: 46 })
      })
    );
    gymSign.rotation.y = -Math.PI / 2;
    gymSign.position.set(-14.2, 8, 0);
    gymGroup.add(gymSign);

    this._addCollider(120, -24, 14.5, 11.5);
    this.scene.add(gymGroup);

    // Outdoor Basketball Court (z = -56)
    const court = new THREE.Group();
    court.position.set(112, 0, -56);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0x3c6e8f, roughness: 0.85 })
    );
    floor.position.y = 0.07;
    floor.receiveShadow = true;
    court.add(floor);

    // Two hoops
    [-11.5, 11.5].forEach((hx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.2, 8), postMat);
      pole.position.set(hx, 2.1, 0);
      court.add(pole);

      const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 2.2), postMat);
      board.position.set(hx + (hx > 0 ? -0.6 : 0.6), 3.6, 0);
      court.add(board);

      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.06, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xe85d22 })
      );
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(hx + (hx > 0 ? -1.15 : 1.15), 3.25, 0);
      court.add(hoop);
    });

    this.scene.add(court);
  }

  _buildTreesAndLamps() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
    const treePositions = [];

    // Ginkgo Avenue lining the main boulevard ("长安街")
    for (let z = 132; z >= -112; z -= 14) {
      if (Math.abs(z - 96) < 18 || Math.abs(z - 12) < 18 || Math.abs(z + 52) < 18) continue;
      treePositions.push([-14, z, true], [14, z, true]);
    }

    // Scenic trees around lawns, lake, and perimeter
    const extraSpots = [
      [-28, 128], [28, 128], [-44, 110], [44, 110],
      [-32, 76], [32, 76], [-28, 2], [28, 2],
      [-34, -46], [34, -46], [-26, -68], [26, -68],
      [-80, 92], [-80, 14], [-80, -48], [80, 92], [80, -4], [80, -68],
      [-138, 12], [-138, -48], [138, -88], [-32, -112], [32, -112]
    ];
    extraSpots.forEach(([x, z]) => treePositions.push([x, z, false]));

    treePositions.forEach(([tx, tz, isGinkgo], idx) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);

      const scale = 0.85 + ((idx * 17) % 10) * 0.04;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.2, 7), trunkMat);
      trunk.position.y = 1.6;
      trunk.castShadow = true;
      tree.add(trunk);

      const foliageMat = new THREE.MeshStandardMaterial({
        color: isGinkgo ? 0xe5b134 : 0x5c8a3c,
        roughness: 0.82
      });
      const crown = new THREE.Mesh(
        isGinkgo ? new THREE.ConeGeometry(2.6, 5.2, 7) : new THREE.DodecahedronGeometry(2.5, 0),
        foliageMat
      );
      crown.position.y = isGinkgo ? 5.2 : 4.5;
      crown.castShadow = true;
      tree.add(crown);

      tree.scale.setScalar(scale);
      this.scene.add(tree);
      this.foliageMeshes.push({ mesh: crown, mat: foliageMat, isGinkgo, variant: idx % 4 });
    });

    // Streetlamps along main road & cross roads
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a303c, roughness: 0.5, metalness: 0.6 });
    const lampCoords = [];
    for (let z = 136; z >= -100; z -= 26) {
      lampCoords.push([-10.5, z], [10.5, z]);
    }
    lampCoords.push([-48, 36], [48, 36], [-48, -24], [48, -24]);

    lampCoords.forEach(([lx, lz], idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.2, 6), poleMat);
      pole.position.set(lx, 3.1, lz);
      this.scene.add(pole);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfff3cc,
        emissive: 0xffc966,
        emissiveIntensity: 0.1
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bulbMat);
      bulb.position.set(lx, 6.3, lz);
      this.scene.add(bulb);
      this.lampBulbs.push(bulbMat);

      // Keep real point lights sparse for 60fps performance
      if (idx % 4 === 0) {
        const pt = new THREE.PointLight(0xffcb78, 0, 28, 1.8);
        pt.position.set(lx, 6.0, lz);
        this.scene.add(pt);
        this.lampLights.push(pt);
      }
    });
  }

  _buildCampusCats() {
    CAMPUS_CATS.forEach((catData, idx) => {
      const group = new THREE.Group();
      group.position.set(catData.x, 0, catData.z);
      group.userData = { catId: catData.id, catData };

      const furMat = new THREE.MeshStandardMaterial({ color: catData.color, roughness: 0.85 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.42), furMat);
      body.position.y = 0.32;
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.38), furMat);
      head.position.set(0.45, 0.52, 0);
      group.add(head);

      // Ears
      [-0.12, 0.12].forEach((ez) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), furMat);
        ear.position.set(0.48, 0.76, ez);
        group.add(ear);
      });

      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 6), furMat);
      tail.position.set(-0.46, 0.52, 0);
      tail.rotation.z = 0.6;
      group.add(tail);

      this.scene.add(group);
      this.catGroups.push({ group, tail, data: catData, phase: idx * 1.1 });
    });
  }

  _buildSnowSystem() {
    const count = 900;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 300;
      positions[i * 3 + 1] = Math.random() * 70 + 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 300;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.65, transparent: true, opacity: 0.85 });
    this.snowParticles = new THREE.Points(geo, mat);
    this.snowParticles.visible = false;
    this.scene.add(this.snowParticles);
  }

  applyEnvironment(env) {
    this.isNight = env.isNight;

    // Update foliage colors
    this.foliageMeshes.forEach((item) => {
      const palette = env.foliageColors;
      const color = item.isGinkgo ? palette[item.variant % 2] : palette[item.variant % palette.length];
      item.mat.color.setHex(color);
    });

    // Night streetlamps
    this.lampBulbs.forEach((mat) => {
      mat.emissiveIntensity = env.isNight ? 2.2 : 0.1;
    });
    this.lampLights.forEach((light) => {
      light.intensity = env.isNight ? 18 : 0;
    });

    // Night lit windows
    this.windowMaterials.forEach(({ mat, repeatX, repeatY }) => {
      const base = env.isNight ? this.nightWindowTex : this.dayWindowTex;
      const tex = base.clone();
      tex.needsUpdate = true;
      tex.repeat.set(repeatX, repeatY);
      mat.map = tex;
      mat.emissive.setHex(env.isNight ? 0xffcb78 : 0x000000);
      mat.emissiveIntensity = env.isNight ? 0.32 : 0;
      mat.needsUpdate = true;
    });

    if (this.snowParticles) {
      this.snowParticles.visible = Boolean(env.snow);
    }
  }

  cycleBuildingSkin() {
    this.skinIndex = (this.skinIndex + 1) % BUILDING_SKINS.length;
    const skin = BUILDING_SKINS[this.skinIndex];
    this.primaryBuildingMaterials.forEach((m) => m.color.setHex(skin.primary));
    this.secondaryBuildingMaterials.forEach((m) => m.color.setHex(skin.secondary));
    this.roofMaterials.forEach((m) => m.color.setHex(skin.roof));
    return skin;
  }

  update(dt, elapsed) {
    // Animate cats gently
    this.catGroups.forEach((c) => {
      c.tail.rotation.x = Math.sin(elapsed * 3.2 + c.phase) * 0.35;
      c.group.rotation.y = Math.sin(elapsed * 0.5 + c.phase) * 0.4;
    });

    // Animate snow if active
    if (this.snowParticles && this.snowParticles.visible) {
      const pos = this.snowParticles.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 6.5;
        if (y < 0.2) y = 68;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  }
}
