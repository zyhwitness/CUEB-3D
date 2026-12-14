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
    this.skinIndex = 0;
    this.isNight = false;

    this.dayWindowTex = createWindowTexture(false, '#2b4259');
    this.nightWindowTex = createWindowTexture(true, '#182436');

    this._buildGroundAndRoads();
    this._buildPerimeterWallsAndGates();
    this._buildSouthCenterArea(); // 崇德广场·博学楼·栋梁广场·停车场
    this._buildSouthWestArea();   // 敏行楼·博远楼(琢玉讲堂)·博纳楼·驼韵广场
    this._buildSouthEastArea();   // 第三餐厅·体育馆
    this._buildNorthCoreArea();   // 经贸广场·诚明/慎思/行知/明辨楼·图书馆·青春广场
    this._buildNorthLifeArea();   // 大学生活动中心·1~4/6/7号公寓·第二餐厅·浴室
    this._buildNorthEastSports(); // 主体育场(带看台)·室外篮球场·乒羽馆·气膜馆
    this._buildAdjacentCampuses();// 启铸恭温楼(原华侨学院)·赛欧公寓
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

  _addRoadSegment(x, z, w, d, y = 0.03, color = null) {
    const isHorizontal = w > d;
    const len = isHorizontal ? w : d;
    const width = isHorizontal ? d : w;
    let mat;
    if (color) {
      mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    } else {
      const tex = createRoadTexture();
      tex.repeat.set(1, Math.max(2, Math.round(len / 14)));
      mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 });
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, len), mat);
    mesh.rotation.x = -Math.PI / 2;
    if (isHorizontal) mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  _buildGroundAndRoads() {
    // Base grass lawn covering main campus + adjacent Qizhu & Saiou compounds
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(480, 400),
      new THREE.MeshStandardMaterial({ color: 0x4f7d3a, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 4 Perimeter City Roads: 首经贸北路 / 首经贸南路 / 樊羊路 / 芳菲路 / 首经贸中街
    this._addRoadSegment(0, -132, 410, 12, 0.024);   // 首经贸北路
    this._addRoadSegment(0, 136, 410, 12, 0.024);    // 首经贸南路
    this._addRoadSegment(-124, 2, 12, 280, 0.025);   // 樊羊路
    this._addRoadSegment(116, 2, 12, 280, 0.025);    // 芳菲路
    this._addRoadSegment(156, 46, 80, 10, 0.024);    // 首经贸中街

    // Major Internal East-West Artery: 光华路 (z = 42)
    this._addRoadSegment(-4, 42, 240, 10, 0.032);
    // Sidewalks along 光华路
    this._addRoadSegment(-4, 35.5, 224, 3, 0.026, 0xc4bcb2);
    this._addRoadSegment(-4, 48.5, 224, 3, 0.026, 0xc4bcb2);

    // Major Internal North-South Arteries:
    this._addRoadSegment(40, 18, 9, 236, 0.031);     // 枣林路 (直通南门)
    this._addRoadSegment(-22, -38, 7, 160, 0.03);    // 金台路 (北区西中轴)
    this._addRoadSegment(-36, 86, 7, 94, 0.03);      // 博远路 (南区西中轴)
    this._addRoadSegment(-54, -26, 6, 136, 0.028);   // 阳明路 (宿舍西侧路)

    // Internal Cross Roads:
    this._addRoadSegment(-12, -92, 104, 6, 0.029);   // 诚明路 / 慎思路
    this._addRoadSegment(-6, -58, 96, 6, 0.029);     // 行知路
    this._addRoadSegment(-18, -18, 118, 6, 0.029);   // 春华路
    this._addRoadSegment(-72, 68, 72, 5.5, 0.029);   // 敏行路
    this._addRoadSegment(2, 92, 76, 5.5, 0.029);     // 博学路
    this._addRoadSegment(-34, 104, 148, 5.5, 0.029); // 博纳路

    // Connecting access paths to 西门 & 启铸恭温楼 & 赛欧公寓
    this._addRoadSegment(-124, 82, 40, 8, 0.031);    // 西门 <-> 华侨学院东门
    this._addRoadSegment(124, 14, 30, 7, 0.031);     // 芳菲路 <-> 赛欧公寓西门
  }

  _buildGate({ x, z, rotY = 0, title, subtitle, width = 20, grand = false }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    const brickMat = this._makePrimaryMat();
    const stoneMat = this._makeSecondaryMat();
    const halfSpan = width / 2;
    const h = grand ? 15 : 10.5;
    const pw = grand ? 3.8 : 2.6;

    [-halfSpan, halfSpan].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(pw, h, pw), brickMat);
      pillar.position.set(px, h / 2, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);

      const base = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.8, 1.8, pw + 0.8), stoneMat);
      base.position.set(px, 0.9, 0);
      group.add(base);

      // Compute world collider for pillar
      const wx = x + Math.cos(rotY) * px;
      const wz = z - Math.sin(rotY) * px;
      this._addCollider(wx, wz, pw * 0.55, pw * 0.55);
    });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + pw + 1.5, grand ? 3.2 : 2.2, pw + 0.4), brickMat);
    lintel.position.set(0, h + (grand ? 0.6 : 0.4), 0);
    lintel.castShadow = true;
    group.add(lintel);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(width + pw + 2.6, 0.7, pw + 1), stoneMat);
    crown.position.set(0, h + (grand ? 2.4 : 1.7), 0);
    group.add(crown);

    const signTex = createSignTexture(title, {
      subtitle: subtitle || '',
      width: 768,
      height: 160,
      fontSize: grand ? 56 : 48
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
    const signW = grand ? 16 : 11;
    const signH = grand ? 3.0 : 2.0;
    const offsetZ = (pw + 0.4) / 2 + 0.08;
    [offsetZ, -offsetZ].forEach((sz, idx) => {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
      sign.position.set(0, h + (grand ? 0.6 : 0.4), sz);
      if (idx === 1) sign.rotation.y = Math.PI;
      group.add(sign);
    });

    this.scene.add(group);
  }

  _buildPerimeterWallsAndGates() {
    const wallMat = this._makePrimaryMat();
    const capMat = this._makeSecondaryMat();

    // Main campus perimeter: x in [-114, 106], z in [-120, 128]
    const segments = [
      // North wall (z = -120), gap for 北门 at x = -8 (-20..4)
      { x: -67, z: -120, w: 94, d: 1.4 },
      { x: 55, z: -120, w: 102, d: 1.4 },
      // South wall (z = 128), gap for 南门 at x = 40 (28..52)
      { x: -43, z: 128, w: 142, d: 1.4 },
      { x: 79, z: 128, w: 54, d: 1.4 },
      // West wall (x = -114), gaps for 光华路 (z=42, 35..49) & 西门 (z=82, 74..90)
      { x: -114, z: -42.5, w: 1.4, d: 155 },
      { x: -114, z: 61.5, w: 1.4, d: 25 },
      { x: -114, z: 109, w: 1.4, d: 38 },
      // East wall (x = 106), gap for 东门 (z=46, 38..54)
      { x: 106, z: -41, w: 1.4, d: 158 },
      { x: 106, z: 91, w: 1.4, d: 74 }
    ];

    segments.forEach((s) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(s.w, 2.8, s.d), wallMat);
      wall.position.set(s.x, 1.4, s.z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.3, 0.3, s.d + 0.3), capMat);
      cap.position.set(s.x, 2.95, s.z);
      this.scene.add(cap);
    });

    // Campus Gates
    this._buildGate({
      x: 40,
      z: 128,
      rotY: 0,
      title: '首都经济贸易大学 · 南门',
      subtitle: 'CAPITAL UNIVERSITY OF ECONOMICS AND BUSINESS',
      width: 22,
      grand: true
    });
    this._buildGate({
      x: -8,
      z: -120,
      rotY: 0,
      title: '首都经济贸易大学 · 北门',
      subtitle: 'CUEB NORTH GATE · 经贸广场',
      width: 20,
      grand: true
    });
    this._buildGate({
      x: 106,
      z: 46,
      rotY: Math.PI / 2,
      title: '东门',
      subtitle: 'EAST GATE · 芳菲路',
      width: 14
    });
    this._buildGate({
      x: -114,
      z: 82,
      rotY: Math.PI / 2,
      title: '西门',
      subtitle: 'WEST GATE · 樊羊路',
      width: 14
    });
    this._buildGate({
      x: -134,
      z: 82,
      rotY: Math.PI / 2,
      title: '华侨学院东门',
      subtitle: '启铸恭温楼',
      width: 12
    });
    this._buildGate({
      x: 126,
      z: 14,
      rotY: Math.PI / 2,
      title: '赛欧公寓西门',
      subtitle: 'SAIOU APARTMENT',
      width: 12
    });
  }

  _buildStandardBuilding({ name, subtitle, x, z, w, h, d, rotY = 0, useStone = false, signFront = true }) {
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

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 1.0, d + 1.0), roofMat);
    roof.position.y = h + 0.5;
    group.add(roof);

    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 1.1, d + 0.5), trimMat);
    base.position.y = 0.55;
    group.add(base);

    // Front & back window planes
    [d / 2 + 0.08, -(d / 2 + 0.08)].forEach((wz, idx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(2, w - 2.4), Math.max(2, h - 3.0)), winMatFront);
      win.position.set(0, h / 2 + 0.3, wz);
      if (idx === 1) win.rotation.y = Math.PI;
      group.add(win);
    });

    if (signFront && name) {
      const signTex = createSignTexture(name, {
        subtitle: subtitle || '',
        width: 448,
        height: 112,
        fontSize: 44
      });
      const signMat = new THREE.MeshStandardMaterial({ map: signTex });
      const signW = Math.min(11, w * 0.55);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(signW, 2.2), signMat);
      sign.position.set(0, h - 1.3, d / 2 + 0.25);
      group.add(sign);
    }

    const halfW = Math.abs(Math.cos(rotY)) * (w / 2) + Math.abs(Math.sin(rotY)) * (d / 2) + 0.5;
    const halfD = Math.abs(Math.sin(rotY)) * (w / 2) + Math.abs(Math.cos(rotY)) * (d / 2) + 0.5;
    this._addCollider(x, z, halfW, halfD);

    this.scene.add(group);
  }

  _buildSouthCenterArea() {
    // 1. 崇德广场 · 《骆驼》雕塑 (x: 2, z: 56 — right in front of 博学楼!)
    const plazaGroup = new THREE.Group();
    plazaGroup.position.set(2, 0, 56);

    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xd4cbc0, roughness: 0.85 })
    );
    plaza.position.y = 0.1;
    plaza.receiveShadow = true;
    plazaGroup.add(plaza);

    const innerRing = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.4, 0.24, 32),
      new THREE.MeshStandardMaterial({ color: 0xb99d7a, roughness: 0.8 })
    );
    innerRing.position.y = 0.13;
    innerRing.receiveShadow = true;
    plazaGroup.add(innerRing);

    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.0, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x5c5854, roughness: 0.7 })
    );
    ped.position.y = 1.1;
    ped.castShadow = true;
    ped.receiveShadow = true;
    plazaGroup.add(ped);
    this._addCollider(2, 56, 3.1, 2.2);

    // Bronze 《骆驼》 Sculpture
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x6e4f2c, roughness: 0.35, metalness: 0.78 });
    const camel = new THREE.Group();
    camel.position.y = 2.1;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.35, 1.2), bronzeMat);
    torso.position.set(0, 1.9, 0);
    torso.castShadow = true;
    camel.add(torso);

    [-0.68, 0.68].forEach((hx) => {
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), bronzeMat);
      hump.scale.set(1, 1.15, 0.82);
      hump.position.set(hx, 2.8, 0);
      hump.castShadow = true;
      camel.add(hump);
    });

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 1.9, 10), bronzeMat);
    neck.position.set(1.7, 2.75, 0);
    neck.rotation.z = -0.55;
    neck.castShadow = true;
    camel.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.58, 0.55), bronzeMat);
    head.position.set(2.35, 3.55, 0);
    head.castShadow = true;
    camel.add(head);

    [
      [-1.05, 0.85, 0.4],
      [-1.05, 0.85, -0.4],
      [1.05, 0.85, 0.4],
      [1.05, 0.85, -0.4]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 1.8, 8), bronzeMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      camel.add(leg);
    });
    camel.rotation.y = Math.PI / 2; // Facing North toward 光华路
    plazaGroup.add(camel);

    const mottoTex = createSignTexture('崇德尚能 · 经世济民', {
      subtitle: '崇德广场 · 首经贸骆驼精神',
      bgColor: '#3a2c22',
      borderColor: '#d4a957',
      width: 512,
      height: 128,
      fontSize: 38
    });
    const mottoPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 1.2),
      new THREE.MeshStandardMaterial({ map: mottoTex, roughness: 0.4 })
    );
    mottoPlate.position.set(0, 1.15, -1.84);
    mottoPlate.rotation.y = Math.PI;
    plazaGroup.add(mottoPlate);
    this.scene.add(plazaGroup);

    // 2. 博学楼 (U-shaped main complex framing 崇德广场, x: 2, z: 74)
    this._buildStandardBuilding({
      name: '博学楼',
      subtitle: '经济 · 会计 · 法学 · 人工智能学院',
      x: 2,
      z: 79,
      w: 44,
      h: 15,
      d: 11,
      rotY: Math.PI
    });
    this._buildStandardBuilding({
      name: '',
      x: -15,
      z: 66,
      w: 10,
      h: 14,
      d: 16,
      rotY: 0,
      signFront: false
    });
    this._buildStandardBuilding({
      name: '',
      x: 19,
      z: 66,
      w: 10,
      h: 14,
      d: 16,
      rotY: 0,
      signFront: false
    });

    // 3. 栋梁广场 · 栋梁柱 (west of 博学楼, x: -24, z: 82)
    const dongliang = new THREE.Group();
    dongliang.position.set(-25, 0, 82);
    const dlBase = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.22, 18),
      new THREE.MeshStandardMaterial({ color: 0xc9c2b8, roughness: 0.85 })
    );
    dlBase.position.y = 0.11;
    dlBase.receiveShadow = true;
    dongliang.add(dlBase);

    const pillarMat = this._makeSecondaryMat();
    [-5, 0, 5].forEach((pz, i) => {
      const h = 6.5 + (i === 1 ? 1.8 : 0);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, h, 10), pillarMat);
      p.position.set(0, h / 2 + 0.2, pz);
      p.castShadow = true;
      dongliang.add(p);
    });
    this.scene.add(dongliang);

    // 4. 南区停车场 (south of 博纳路, x: 2, z: 116)
    const parking = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 16),
      new THREE.MeshStandardMaterial({ color: 0x676f7a, roughness: 0.92 })
    );
    parking.rotation.x = -Math.PI / 2;
    parking.position.set(2, 0.03, 116);
    parking.receiveShadow = true;
    this.scene.add(parking);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xdfe6f0 });
    for (let px = -20; px <= 24; px += 5.5) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 5.5), lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(px, 0.04, 116);
      this.scene.add(line);
    }
  }

  _buildSouthWestArea() {
    // 敏行楼 (south of 光华路, x: -74, z: 56)
    this._buildStandardBuilding({
      name: '敏行楼',
      subtitle: '教学综合楼',
      x: -74,
      z: 56,
      w: 44,
      h: 13,
      d: 11,
      rotY: Math.PI
    });

    // 琢玉讲堂 · 博远楼 (x: -64, z: 84)
    this._buildStandardBuilding({
      name: '博远楼',
      subtitle: '校友之家 · 综合楼',
      x: -54,
      z: 84,
      w: 18,
      h: 15,
      d: 18,
      rotY: Math.PI / 2,
      useStone: true
    });
    // Rounded 琢玉讲堂 attached to west side of 博远楼
    const hallGroup = new THREE.Group();
    hallGroup.position.set(-72, 0, 84);
    const hallBody = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.5, 11, 24), this._makePrimaryMat());
    hallBody.position.y = 5.5;
    hallBody.castShadow = true;
    hallBody.receiveShadow = true;
    hallGroup.add(hallBody);
    const hallRoof = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 11.8, 1.0, 24), this._makeRoofMat());
    hallRoof.position.y = 11.4;
    hallGroup.add(hallRoof);
    const hallSign = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 2.0),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('琢玉讲堂', { subtitle: 'ZHUOYU HALL', width: 384, height: 100, fontSize: 44 })
      })
    );
    hallSign.position.set(0, 9.2, -11.6);
    hallSign.rotation.y = Math.PI;
    hallGroup.add(hallSign);
    this._addCollider(-72, 84, 11.5, 11.5);
    this.scene.add(hallGroup);

    // 驼韵广场 (west of 琢玉讲堂, x: -96, z: 86)
    const tuoyun = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0xc2b8a8, roughness: 0.88 })
    );
    tuoyun.position.set(-96, 0.08, 86);
    tuoyun.receiveShadow = true;
    this.scene.add(tuoyun);

    // 博纳楼 (south of 博纳路, along 首经贸南路, x: -74, z: 116)
    this._buildStandardBuilding({
      name: '博纳楼',
      subtitle: '综合办公楼',
      x: -74,
      z: 116,
      w: 44,
      h: 13,
      d: 11,
      rotY: Math.PI,
      useStone: true
    });
  }

  _buildSouthEastArea() {
    // 第三餐厅 (south of 光华路, east of 枣林路, x: 76, z: 64)
    this._buildStandardBuilding({
      name: '第三餐厅',
      subtitle: '美食广场 · 东门旁',
      x: 76,
      z: 64,
      w: 26,
      h: 11,
      d: 18,
      rotY: -Math.PI / 2
    });

    // 体育馆 (south of 第三餐厅, SE corner, x: 76, z: 102)
    const gymGroup = new THREE.Group();
    gymGroup.position.set(76, 0, 102);

    const gymBody = new THREE.Mesh(new THREE.BoxGeometry(34, 11, 26), this._makePrimaryMat());
    gymBody.position.y = 5.5;
    gymBody.castShadow = true;
    gymBody.receiveShadow = true;
    gymGroup.add(gymBody);

    const gymRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 35, 18, 1, false, 0, Math.PI),
      this._makeRoofMat()
    );
    gymRoof.rotation.z = Math.PI / 2;
    gymRoof.position.y = 11;
    gymRoof.scale.set(0.42, 1, 1);
    gymGroup.add(gymRoof);

    const gymSign = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 2.6),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('体育馆', { subtitle: 'CUEB GYMNASIUM', width: 420, height: 112, fontSize: 48 })
      })
    );
    gymSign.rotation.y = -Math.PI / 2;
    gymSign.position.set(-17.2, 8.2, 0);
    gymGroup.add(gymSign);

    this._addCollider(76, 102, 17.5, 13.5);
    this.scene.add(gymGroup);
  }

  _buildNorthCoreArea() {
    // 经贸广场 (inside 北门, x: -8, z: -86)
    const jmPlaza = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.18, 42),
      new THREE.MeshStandardMaterial({ color: 0xd1c8bc, roughness: 0.86 })
    );
    jmPlaza.position.set(-8, 0.09, -86);
    jmPlaza.receiveShadow = true;
    this.scene.add(jmPlaza);

    const jmLawn = new THREE.Mesh(
      new THREE.CylinderGeometry(6, 6, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0x4b873e, roughness: 0.9 })
    );
    jmLawn.position.set(-8, 0.12, -82);
    this.scene.add(jmLawn);

    // 诚明楼 (NW of 北门, x: -44, z: -105)
    this._buildStandardBuilding({
      name: '诚明楼',
      subtitle: '金融 · 统计 · 工商管理',
      x: -44,
      z: -105,
      w: 28,
      h: 14,
      d: 13,
      rotY: 0
    });

    // 慎思楼 (NE of 北门, x: 20, z: -105)
    this._buildStandardBuilding({
      name: '慎思楼',
      subtitle: '本科教学楼',
      x: 20,
      z: -105,
      w: 28,
      h: 14,
      d: 13,
      rotY: 0,
      useStone: true
    });

    // 行知楼 (west of 经贸广场, x: -38, z: -74)
    this._buildStandardBuilding({
      name: '行知楼',
      subtitle: '教学实验楼',
      x: -38,
      z: -74,
      w: 22,
      h: 14,
      d: 14,
      rotY: 0,
      useStone: true
    });

    // 明辨楼 (east of 经贸广场, x: 18, z: -74)
    this._buildStandardBuilding({
      name: '明辨楼',
      subtitle: '本科教学楼',
      x: 18,
      z: -74,
      w: 24,
      h: 14,
      d: 14,
      rotY: 0
    });

    // 图书馆主楼 (center of North Campus, x: -4, z: -38)
    const lib = new THREE.Group();
    lib.position.set(-4, 0, -38);

    const brickMat = this._makePrimaryMat();
    const stoneMat = this._makeSecondaryMat();
    const roofMat = this._makeRoofMat();
    const winMat = this._makeWindowMat(5, 3);

    const steps = new THREE.Mesh(new THREE.BoxGeometry(18, 1.0, 4.5), stoneMat);
    steps.position.set(0, 0.5, 10.5);
    steps.receiveShadow = true;
    lib.add(steps);

    const main = new THREE.Mesh(new THREE.BoxGeometry(24, 17, 17), brickMat);
    main.position.set(0, 8.7, 0);
    main.castShadow = true;
    main.receiveShadow = true;
    lib.add(main);

    const glassMat = new THREE.MeshStandardMaterial({ color: 0x3b6998, roughness: 0.15, metalness: 0.65 });
    const atrium = new THREE.Mesh(new THREE.BoxGeometry(12, 14.5, 1.2), glassMat);
    atrium.position.set(0, 8.2, 8.5);
    lib.add(atrium);

    [-7, -4, 4, 7].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 14, 12), stoneMat);
      col.position.set(cx, 7.5, 9.2);
      col.castShadow = true;
      lib.add(col);
    });

    const backWin = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), winMat);
    backWin.position.set(0, 8.5, -8.6);
    backWin.rotation.y = Math.PI;
    lib.add(backWin);

    const libRoof = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 19), roofMat);
    libRoof.position.set(0, 17.8, 0);
    lib.add(libRoof);

    const signTex = createSignTexture('图书馆', {
      subtitle: 'CUEB LIBRARY',
      width: 384,
      height: 112,
      fontSize: 48
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 2.4),
      new THREE.MeshStandardMaterial({ map: signTex })
    );
    sign.position.set(0, 15.8, 9.25);
    lib.add(sign);

    this._addCollider(-4, -38, 13.5, 10.5);
    this.scene.add(lib);

    // 青春广场 (directly east of 图书馆, x: 22, z: -38)
    const qcGroup = new THREE.Group();
    qcGroup.position.set(22, 0, -38);
    const qcOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 11.8, 0.16, 36),
      new THREE.MeshStandardMaterial({ color: 0xd0c7b8, roughness: 0.88 })
    );
    qcOuter.position.y = 0.08;
    qcOuter.receiveShadow = true;
    qcGroup.add(qcOuter);

    const qcInner = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 6.8, 0.2, 32),
      new THREE.MeshStandardMaterial({ color: 0x4c8a3f, roughness: 0.92 })
    );
    qcInner.position.y = 0.11;
    qcInner.receiveShadow = true;
    qcGroup.add(qcInner);
    this.scene.add(qcGroup);
  }

  _buildNorthLifeArea() {
    // 6号学生公寓（校医院·地下一层）(west of 金台路, x: -40, z: -38)
    this._buildStandardBuilding({
      name: '6号学生公寓',
      subtitle: '校医院 · 地下一层',
      x: -40,
      z: -38,
      w: 22,
      h: 14,
      d: 11,
      rotY: Math.PI / 2,
      useStone: true
    });

    // 大学生活动中心 · 经贸超市 (south of 图书馆, x: -4, z: 10)
    this._buildStandardBuilding({
      name: '文化活动中心',
      subtitle: '大学生活动中心 · 经贸超市',
      x: -4,
      z: 10,
      w: 21,
      h: 11,
      d: 22,
      rotY: 0
    });

    // 1号 & 2号学生公寓 (west of 金台路)
    this._buildStandardBuilding({
      name: '1号学生公寓',
      subtitle: '学生生活区',
      x: -36,
      z: -4,
      w: 16,
      h: 14,
      d: 11,
      rotY: 0,
      useStone: true
    });
    this._buildStandardBuilding({
      name: '2号学生公寓',
      subtitle: '学生生活区',
      x: -36,
      z: 20,
      w: 16,
      h: 14,
      d: 11,
      rotY: 0
    });

    // 3号 & 4号学生公寓 (east of 活动中心, west of 枣林路)
    this._buildStandardBuilding({
      name: '3号学生公寓',
      subtitle: '学生生活区',
      x: 20,
      z: -4,
      w: 18,
      h: 14,
      d: 11,
      rotY: 0
    });
    this._buildStandardBuilding({
      name: '4号学生公寓',
      subtitle: '学生生活区',
      x: 20,
      z: 20,
      w: 18,
      h: 14,
      d: 11,
      rotY: 0,
      useStone: true
    });

    // 第二餐厅 · 教工食堂 (west of 阳明路, x: -72, z: 10)
    this._buildStandardBuilding({
      name: '第二餐厅',
      subtitle: '教工食堂 · 美食广场',
      x: -72,
      z: 10,
      w: 24,
      h: 10,
      d: 16,
      rotY: Math.PI / 2
    });

    // 7号学生公寓 & 浴室/锅炉房 (south of 体育场, north of 光华路)
    this._buildStandardBuilding({
      name: '7号学生公寓',
      subtitle: '学生生活区',
      x: 82,
      z: 20,
      w: 26,
      h: 15,
      d: 12,
      rotY: 0
    });
    this._buildStandardBuilding({
      name: '浴室',
      subtitle: '生活服务区',
      x: 54,
      z: 20,
      w: 12,
      h: 6.5,
      d: 14,
      rotY: 0,
      useStone: true
    });
  }

  _buildNorthEastSports() {
    // 乒羽馆 (far NE, x: 60, z: -104)
    this._buildStandardBuilding({
      name: '乒羽馆',
      subtitle: '室内运动馆',
      x: 60,
      z: -104,
      w: 18,
      h: 9.5,
      d: 14,
      rotY: 0
    });

    // 羽毛球气膜馆 (far NE, x: 88, z: -104 — distinctive inflated dome!)
    const domeGroup = new THREE.Group();
    domeGroup.position.set(88, 0, -104);
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xeae5dc, roughness: 0.55 });
    const dome = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.5, 22, 20, 1, false, 0, Math.PI),
      domeMat
    );
    dome.rotation.z = Math.PI / 2;
    dome.position.y = 0.5;
    dome.scale.set(0.95, 1, 1);
    dome.castShadow = true;
    domeGroup.add(dome);

    const domeSign = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 2.0),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('气膜馆', { subtitle: '羽毛球气膜馆', width: 360, height: 100, fontSize: 44 })
      })
    );
    domeSign.position.set(0, 4.5, 8.6);
    domeGroup.add(domeSign);
    this._addCollider(88, -104, 11.5, 8.8);
    this.scene.add(domeGroup);

    // 室外篮球场 (north of 主体育场, x: 78, z: -80)
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
    const court = new THREE.Group();
    court.position.set(78, 0, -80);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0x3c6e8f, roughness: 0.85 })
    );
    floor.position.y = 0.07;
    floor.receiveShadow = true;
    court.add(floor);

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

    // 主体育场（绿茵操场 + 西侧看台）(x: 80, z: -34)
    const stadium = new THREE.Group();
    stadium.position.set(80, 0, -34);

    const track = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.14, 66),
      new THREE.MeshStandardMaterial({ color: 0xb84637, roughness: 0.85 })
    );
    track.position.y = 0.07;
    track.receiveShadow = true;
    stadium.add(track);

    const pitch = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.18, 50),
      new THREE.MeshStandardMaterial({ color: 0x3b8c40, roughness: 0.9 })
    );
    pitch.position.y = 0.09;
    pitch.receiveShadow = true;
    stadium.add(pitch);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.5, 4.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.2;
    stadium.add(ring);

    [-23, 23].forEach((gz) => {
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(7, 0.22, 0.22), postMat);
      crossbar.position.set(0, 2.6, gz);
      stadium.add(crossbar);
      [-3.5, 3.5].forEach((gx) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), postMat);
        post.position.set(gx, 1.3, gz);
        stadium.add(post);
      });
    });
    this.scene.add(stadium);

    // 西侧看台 (x: 55, z: -34)
    const stand = new THREE.Group();
    stand.position.set(55, 0, -34);
    const standMat = this._makePrimaryMat();
    const stepMat = this._makeSecondaryMat();
    for (let i = 0; i < 4; i++) {
      const tier = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1 + i * 1.1, 44), i % 2 === 0 ? standMat : stepMat);
      tier.position.set(-i * 1.6 + 2.4, (1.1 + i * 1.1) / 2, 0);
      tier.castShadow = true;
      stand.add(tier);
    }
    this._addCollider(55, -34, 4.5, 22.5);
    this.scene.add(stand);
  }

  _buildAdjacentCampuses() {
    // 1. 启铸恭温楼（原华侨学院）— across 樊羊路 in SW (x: -162, z: 82)
    // Iconic H/X-wing building footprint
    this._buildStandardBuilding({
      name: '启铸恭温楼',
      subtitle: '研究生院 · 原华侨学院',
      x: -162,
      z: 82,
      w: 22,
      h: 16,
      d: 28,
      rotY: Math.PI / 2
    });
    // 4 angled corner wings matching the official map silhouette
    const wingOffsets = [
      [-14, -15, 0.45],
      [14, -15, -0.45],
      [-14, 15, -0.45],
      [14, 15, 0.45]
    ];
    wingOffsets.forEach(([ox, oz, ry]) => {
      this._buildStandardBuilding({
        name: '',
        x: -162 + ox,
        z: 82 + oz,
        w: 14,
        h: 13,
        d: 8,
        rotY: ry,
        signFront: false
      });
    });

    // 2. 赛欧公寓 — across 芳菲路 in East (x: 158, z: 12)
    this._buildStandardBuilding({
      name: '赛欧公寓（北楼）',
      subtitle: '学生生活园区',
      x: 158,
      z: 0,
      w: 42,
      h: 17,
      d: 10,
      rotY: 0
    });
    this._buildStandardBuilding({
      name: '赛欧公寓（南楼）',
      subtitle: '学生生活园区',
      x: 158,
      z: 24,
      w: 42,
      h: 17,
      d: 10,
      rotY: Math.PI,
      useStone: true
    });
  }

  _buildTreesAndLamps() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
    const treePositions = [];

    // Ginkgo trees lining 光华路 (z = 42)
    for (let x = -102; x <= 96; x += 18) {
      if (Math.abs(x - 40) < 12 || Math.abs(x + 22) < 10 || Math.abs(x + 36) < 10) continue;
      treePositions.push([x, 33, true], [x, 50, true]);
    }

    // Ginkgo trees lining 枣林路 (x = 40)
    for (let z = 118; z >= -86; z -= 18) {
      if (Math.abs(z - 42) < 12 || Math.abs(z - 128) < 10) continue;
      treePositions.push([33, z, true], [47, z, true]);
    }

    // Scenic trees around plazas, lawns, and dorms
    const extraSpots = [
      [-100, 74], [-100, 98], [-86, 102], [-96, 56],
      [-24, 58], [-24, 100], [28, 96], [28, 114],
      [-64, -38], [-86, -38], [-86, -74], [-92, 10],
      [-14, -96], [2, -96], [14, -46], [30, -46], [30, -30],
      [-148, 56], [-176, 56], [-148, 108], [-176, 108],
      [142, 12], [158, 12], [174, 12]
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
        isGinkgo ? new THREE.ConeGeometry(2.5, 5.0, 7) : new THREE.DodecahedronGeometry(2.4, 0),
        foliageMat
      );
      crown.position.y = isGinkgo ? 5.1 : 4.4;
      crown.castShadow = true;
      tree.add(crown);

      tree.scale.setScalar(scale);
      this.scene.add(tree);
      this.foliageMeshes.push({ mesh: crown, mat: foliageMat, isGinkgo, variant: idx % 4 });
    });

    // Streetlamps along 光华路, 枣林路, 金台路
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a303c, roughness: 0.5, metalness: 0.6 });
    const lampCoords = [];
    for (let x = -98; x <= 98; x += 28) {
      lampCoords.push([x, 36], [x, 48]);
    }
    for (let z = 116; z >= -86; z -= 28) {
      lampCoords.push([35, z], [45, z]);
    }
    lampCoords.push([-18, -88], [-18, -42], [-18, 6], [2, 50], [-36, 76]);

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
      positions[i * 3] = (Math.random() - 0.5) * 380;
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

    this.foliageMeshes.forEach((item) => {
      const palette = env.foliageColors;
      const color = item.isGinkgo ? palette[item.variant % 2] : palette[item.variant % palette.length];
      item.mat.color.setHex(color);
    });

    this.lampBulbs.forEach((mat) => {
      mat.emissiveIntensity = env.isNight ? 2.2 : 0.1;
    });
    this.lampLights.forEach((light) => {
      light.intensity = env.isNight ? 18 : 0;
    });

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
    this.catGroups.forEach((c) => {
      c.tail.rotation.x = Math.sin(elapsed * 3.2 + c.phase) * 0.35;
      c.group.rotation.y = Math.sin(elapsed * 0.5 + c.phase) * 0.4;
    });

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
