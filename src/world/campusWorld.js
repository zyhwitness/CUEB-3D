import * as THREE from 'three';
import { CAMPUS_CATS, BUILDING_SKINS } from '../data/campusData.js';
import {
  createGraniteTexture,
  createGoldLetteringTexture,
  createSignTexture,
  createWindowTexture,
  createRoadTexture
} from './textures.js';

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

    this.dayWindowTex = createWindowTexture(false, '#2b4d70', '#dfd9ce');
    this.nightWindowTex = createWindowTexture(true, '#182436', '#a8a296');
    this.graniteTex = createGraniteTexture('#968879', '#6e6256');
    this.lightStoneTex = createGraniteTexture('#dad3c7', '#b8b0a3');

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
    const tex = this.lightStoneTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(2, 2);
    const m = new THREE.MeshStandardMaterial({ color, map: tex, roughness: 0.82, metalness: 0.05 });
    this.secondaryBuildingMaterials.push(m);
    return m;
  }

  _makeGraniteMat(repeatX = 3, repeatY = 2) {
    const tex = this.graniteTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(repeatX, repeatY);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.08 });
  }

  _makeRoofMat(color = BUILDING_SKINS[0].roof) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.14 });
    this.roofMaterials.push(m);
    return m;
  }

  _makeGlassMat(color = 0x35648c) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.14,
      metalness: 0.68
    });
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

  // 直接镌刻在墙面/门楣上的透明底烫金字
  _makeGoldLabelMesh(text, width, height, fontSize = 72, letterSpacing = 14) {
    const tex = createGoldLetteringTexture(text, {
      width: 1024,
      height: 192,
      fontSize,
      letterSpacing
    });
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.05,
      roughness: 0.32,
      metalness: 0.75
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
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
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(480, 400),
      new THREE.MeshStandardMaterial({ color: 0x4f7d3a, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 4 Perimeter City Roads
    this._addRoadSegment(0, -132, 410, 12, 0.024);   // 首经贸北路
    this._addRoadSegment(0, 136, 410, 12, 0.024);    // 首经贸南路
    this._addRoadSegment(-124, 2, 12, 280, 0.025);   // 樊羊路
    this._addRoadSegment(116, 2, 12, 280, 0.025);    // 芳菲路
    this._addRoadSegment(156, 46, 80, 10, 0.024);    // 首经贸中街

    // Major Internal East-West Artery: 光华路 (z = 42)
    this._addRoadSegment(-4, 42, 240, 10, 0.032);
    this._addRoadSegment(-4, 35.5, 224, 3, 0.026, 0xc4bcb2);
    this._addRoadSegment(-4, 48.5, 224, 3, 0.026, 0xc4bcb2);

    // Major Internal North-South Arteries
    this._addRoadSegment(40, 18, 9, 236, 0.031);     // 枣林路
    this._addRoadSegment(-22, -38, 7, 160, 0.03);    // 金台路
    this._addRoadSegment(-36, 86, 7, 94, 0.03);      // 博远路
    this._addRoadSegment(-54, -26, 6, 136, 0.028);   // 阳明路

    // Internal Cross Roads
    this._addRoadSegment(-12, -92, 104, 6, 0.029);   // 诚明/慎思路
    this._addRoadSegment(-6, -58, 96, 6, 0.029);     // 行知路
    this._addRoadSegment(-18, -18, 118, 6, 0.029);   // 春华路
    this._addRoadSegment(-72, 68, 72, 5.5, 0.029);   // 敏行路
    this._addRoadSegment(2, 92, 76, 5.5, 0.029);     // 博学路
    this._addRoadSegment(-34, 104, 148, 5.5, 0.029); // 博纳路

    // Gate access paths
    this._addRoadSegment(-8, -124, 28, 14, 0.031, 0x454b54); // 北门广场入口铺装
    this._addRoadSegment(-124, 82, 40, 8, 0.031);    // 西门 <-> 华侨学院东门
    this._addRoadSegment(124, 14, 30, 7, 0.031);     // 芳菲路 <-> 赛欧公寓西门
  }

  // =========================================================================
  // 一比一还原真实照片中的首经贸【北门】（暖灰褐花岗岩石材横梁三开间 + 附壁圆柱 + 两侧弧形门卫亭 + 烫金书法大字 + 红木花箱）
  // =========================================================================
  _buildNorthGate() {
    const gx = -8;
    const gz = -120;
    const group = new THREE.Group();
    group.position.set(gx, 0, gz);

    const graniteBeamMat = this._makeGraniteMat(8, 1.5);
    const granitePierMat = this._makeGraniteMat(2, 3);
    const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0x7d7063, roughness: 0.72, metalness: 0.08 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.45, metalness: 0.72 });
    const glassMat = this._makeGlassMat(0x284154);

    // 1. Wide monumental horizontal granite entablature (三开间宽大石材横梁)
    const beam = new THREE.Mesh(new THREE.BoxGeometry(36, 3.6, 5.2), graniteBeamMat);
    beam.position.set(0, 9.6, 0);
    beam.castShadow = true;
    beam.receiveShadow = true;
    group.add(beam);

    // Stepped multi-tier cornice moldings on top (多层叠级石材挑檐线脚)
    const cornice1 = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.45, 5.8), trimStoneMat);
    cornice1.position.set(0, 11.6, 0);
    group.add(cornice1);
    const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(37.6, 0.4, 6.4), graniteBeamMat);
    cornice2.position.set(0, 12.0, 0);
    group.add(cornice2);
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(36.4, 0.3, 5.5), trimStoneMat);
    soffit.position.set(0, 7.75, 0);
    group.add(soffit);

    // 2. Direct Metallic Gold Calligraphic Lettering on BOTH faces: 首都經濟貿易大學
    const goldFront = this._makeGoldLabelMesh('首都經濟貿易大學', 24, 3.2, 86, 26);
    goldFront.position.set(0, 9.65, -2.66);
    goldFront.rotation.y = Math.PI; // Facing North (outward to 首经贸北路)
    group.add(goldFront);

    const goldBack = this._makeGoldLabelMesh('首都經濟貿易大學', 24, 3.2, 86, 26);
    goldBack.position.set(0, 9.65, 2.66); // Facing South (inward to 经贸广场)
    group.add(goldBack);

    // 3. Two massive square stone piers flanked by engaged classical round columns
    [-7.6, 7.6].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.8, 4.2), granitePierMat);
      pier.position.set(px, 3.9, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);

      // Recessed decorative stone panel frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.4, 4.4), trimStoneMat);
      frame.position.set(px, 7.4, 0);
      group.add(frame);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.9, 4.6), trimStoneMat);
      plinth.position.set(px, 0.45, 0);
      group.add(plinth);

      // 4 engaged classical round columns around the square pier (just like the photo!)
      [
        [-2.0, -1.75],
        [2.0, -1.75],
        [-2.0, 1.75],
        [2.0, 1.75]
      ].forEach(([cx, cz]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.4, 14), trimStoneMat);
        col.position.set(px + cx, 3.85, cz);
        col.castShadow = true;
        group.add(col);
      });

      this._addCollider(gx + px, gz, 2.4, 2.4);
    });

    // 4. Flanking Curved Cylindrical Granite & Glass Guardhouse Pavilions (两侧弧形门卫亭与副檐)
    [-15.2, 15.2].forEach((sx) => {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 7.6, 20), granitePierMat);
      drum.position.set(sx, 3.8, 0.2);
      drum.castShadow = true;
      group.add(drum);

      // Lower glass reception band
      const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(3.52, 3.52, 2.9, 20, 1, true), glassMat);
      glassBand.position.set(sx, 1.65, 0.2);
      group.add(glassBand);

      // Extending curved lower wing canopy (照片右侧向外延伸的弧形低檐)
      const wing = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 3.4, 18), granitePierMat);
      wing.position.set(sx + (sx > 0 ? 3.2 : -3.2), 1.7, 0.6);
      wing.castShadow = true;
      group.add(wing);

      const wingCap = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.45, 18), trimStoneMat);
      wingCap.position.set(sx + (sx > 0 ? 3.2 : -3.2), 3.6, 0.6);
      group.add(wingCap);

      this._addCollider(gx + sx, gz + 0.2, 3.6, 3.6);
    });

    // 5. Retractable Metal Accordion Gate & Pedestrian Turnstiles (电动伸缩门与人行闸机)
    for (let rx = -4.2; rx <= 4.2; rx += 0.85) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.25), darkMetalMat);
      bar.position.set(rx, 0.75, 0);
      group.add(bar);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 0.25), darkMetalMat);
    topRail.position.set(0, 1.48, 0);
    group.add(topRail);

    // Pedestrian turnstiles in side bays
    [-11.2, 11.2].forEach((tx) => {
      [-0.8, 0.8].forEach((ox) => {
        const turnstile = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 1.1), darkMetalMat);
        turnstile.position.set(tx + ox, 0.52, 0);
        group.add(turnstile);
      });
    });

    // 6. Signature Red Wooden Planter Boxes with Autumn Flowers in front of North Gate (照片前景两排红木花箱)
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x6f231e, roughness: 0.82 });
    const flowerColors = [0xd62828, 0xf77f00, 0xfcbf49, 0x9d0208];
    const planterCoords = [
      [-10.5, -5.2], [-8.0, -5.2], [-5.5, -5.2],
      [5.5, -5.2], [8.0, -5.2], [10.5, -5.2],
      [6.5, -7.8], [9.2, -7.8], [11.9, -7.8]
    ];
    planterCoords.forEach(([bx, bz], i) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 0.85), boxMat);
      box.position.set(bx, 0.48, bz);
      box.castShadow = true;
      group.add(box);

      const bush = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.45, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x3b6e2d, roughness: 0.9 })
      );
      bush.position.set(bx, 1.05, bz);
      group.add(bush);

      for (let f = -0.6; f <= 0.6; f += 0.4) {
        const bloom = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.42, 6),
          new THREE.MeshStandardMaterial({ color: flowerColors[(i + Math.round(f * 10 + 10)) % flowerColors.length], roughness: 0.75 })
        );
        bloom.position.set(bx + f, 1.38, bz);
        group.add(bloom);
      }
    });

    this.scene.add(group);
  }

  // 统一采用首经贸真实花岗岩石材+直接烫金书法字风格的其他校门（南门/东门/西门/华侨学院东门/赛欧公寓西门）
  _buildGraniteGate({ x, z, rotY = 0, title, width = 20, grand = false }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    const beamMat = this._makeGraniteMat(6, 1.4);
    const pierMat = this._makeGraniteMat(2, 2.5);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x7a6d60, roughness: 0.74 });
    const halfSpan = width / 2;
    const h = grand ? 8.6 : 6.8;
    const pw = grand ? 3.8 : 2.5;

    [-halfSpan, halfSpan].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(pw, h, pw), pierMat);
      pier.position.set(px, h / 2, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      group.add(pier);

      const base = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.6, 1.0, pw + 0.6), trimMat);
      base.position.set(px, 0.5, 0);
      group.add(base);

      if (grand) {
        [-pw / 2, pw / 2].forEach((cx) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, h - 0.6, 12), trimMat);
          col.position.set(px + cx, h / 2, pw / 2 - 0.25);
          group.add(col);
        });
      }

      const wx = x + Math.cos(rotY) * px;
      const wz = z - Math.sin(rotY) * px;
      this._addCollider(wx, wz, pw * 0.55, pw * 0.55);
    });

    const beamH = grand ? 3.2 : 2.3;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width + pw * 2.2, beamH, pw + 0.6), beamMat);
    beam.position.set(0, h + beamH / 2, 0);
    beam.castShadow = true;
    group.add(beam);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + pw * 2.4, 0.45, pw + 1.2), trimMat);
    cornice.position.set(0, h + beamH + 0.22, 0);
    group.add(cornice);

    const labelW = grand ? 20 : 11;
    const labelH = grand ? 2.8 : 1.9;
    const offsetZ = (pw + 0.6) / 2 + 0.08;
    [offsetZ, -offsetZ].forEach((sz, idx) => {
      const label = this._makeGoldLabelMesh(title, labelW, labelH, grand ? 82 : 68, grand ? 20 : 12);
      label.position.set(0, h + beamH / 2, sz);
      if (idx === 1) label.rotation.y = Math.PI;
      group.add(label);
    });

    this.scene.add(group);
  }

  _buildPerimeterWallsAndGates() {
    const wallMat = this._makeGraniteMat(14, 1);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x76695c, roughness: 0.75 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x333942, roughness: 0.5, metalness: 0.65 });

    // Main campus perimeter: x in [-114, 106], z in [-120, 128]
    const segments = [
      // North wall (z = -120), wider gap for North Gate at x = -8 (-28..12)
      { x: -71, z: -120, w: 86, d: 1.1 },
      { x: 59, z: -120, w: 94, d: 1.1 },
      // South wall (z = 128), gap for South Gate at x = 40 (26..54)
      { x: -44, z: 128, w: 140, d: 1.1 },
      { x: 80, z: 128, w: 52, d: 1.1 },
      // West wall (x = -114), gaps for 光华路 (z=42) & 西门 (z=82)
      { x: -114, z: -42.5, w: 1.1, d: 155 },
      { x: -114, z: 61.5, w: 1.1, d: 25 },
      { x: -114, z: 109, w: 1.1, d: 38 },
      // East wall (x = 106), gap for 东门 (z=46)
      { x: 106, z: -41, w: 1.1, d: 158 },
      { x: 106, z: 91, w: 1.1, d: 74 }
    ];

    segments.forEach((s) => {
      // Lower granite base wall + iron fence top (authentic modern university perimeter)
      const wall = new THREE.Mesh(new THREE.BoxGeometry(s.w, 1.3, s.d), wallMat);
      wall.position.set(s.x, 0.65, s.z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.2, 0.2, s.d + 0.2), capMat);
      cap.position.set(s.x, 1.4, s.z);
      this.scene.add(cap);

      const fence = new THREE.Mesh(new THREE.BoxGeometry(s.w, 1.1, s.d * 0.2), railMat);
      fence.position.set(s.x, 2.05, s.z);
      this.scene.add(fence);
    });

    // North Gate (1:1 from real photo IMG_8133.HEIC!)
    this._buildNorthGate();

    // South Gate, East Gate, West Gate & Annex Gates in matching CUEB granite style
    this._buildGraniteGate({ x: 40, z: 128, rotY: 0, title: '首都經濟貿易大學', width: 22, grand: true });
    this._buildGraniteGate({ x: 106, z: 46, rotY: Math.PI / 2, title: '东门', width: 14 });
    this._buildGraniteGate({ x: -114, z: 82, rotY: Math.PI / 2, title: '西门', width: 14 });
    this._buildGraniteGate({ x: -134, z: 82, rotY: Math.PI / 2, title: '启铸恭温楼', width: 12 });
    this._buildGraniteGate({ x: 126, z: 14, rotY: Math.PI / 2, title: '赛欧公寓', width: 12 });
  }

  // Modern CUEB academic / residential building builder with realistic architectural articulation:
  // warm cream/grey stone main facade + terracotta-red cornice/plinth/core accents + direct gold name
  _buildModernBuilding({
    name,
    x,
    z,
    w,
    h,
    d,
    rotY = 0,
    brickBody = false,
    redCornice = true,
    redCore = false,
    pitchedRoof = false,
    hasPortico = false,
    signFront = true
  }) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;

    const stoneMat = this._makeSecondaryMat();
    const brickMat = this._makePrimaryMat();
    const roofMat = this._makeRoofMat();
    const bodyMat = brickBody ? brickMat : stoneMat;
    const accentMat = brickBody ? stoneMat : brickMat;
    const winMat = this._makeWindowMat(Math.max(2, Math.round(w / 5.5)), Math.max(2, Math.round(h / 4.2)));

    // Lower stone/brick plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 1.8, d + 0.5), accentMat);
    plinth.position.y = 0.9;
    plinth.receiveShadow = true;
    group.add(plinth);

    // Main body
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 1.5, d), bodyMat);
    body.position.y = 1.5 + (h - 1.5) / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Optional brick-red vertical stairwell/entrance core (seen in real North Gate photo background!)
    if (redCore) {
      const core = new THREE.Mesh(new THREE.BoxGeometry(Math.min(7, w * 0.24), h + 0.8, d + 0.8), brickMat);
      core.position.set(0, (h + 0.8) / 2, 0);
      core.castShadow = true;
      group.add(core);
    }

    // Window bands on front & back
    [d / 2 + 0.08, -(d / 2 + 0.08)].forEach((wz, idx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(2, w - 2.6), Math.max(2, h - 3.6)), winMat);
      win.position.set(0, 1.2 + (h - 1.4) / 2, wz);
      if (idx === 1) win.rotation.y = Math.PI;
      group.add(win);
    });

    // Side narrow windows
    if (d >= 10) {
      [w / 2 + 0.08, -(w / 2 + 0.08)].forEach((wx, idx) => {
        const swin = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(2, d - 3), Math.max(2, h - 4)), winMat);
        swin.position.set(wx, 1.2 + (h - 1.4) / 2, 0);
        swin.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(swin);
      });
    }

    // Roof cornice / pitched roof cap
    if (pitchedRoof) {
      const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.7, d + 1.4), brickMat);
      eave.position.y = h + 0.35;
      group.add(eave);

      const ridge = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.55, 2.8, 4), brickMat);
      ridge.rotation.y = Math.PI / 4;
      ridge.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
      ridge.position.y = h + 2.0;
      ridge.castShadow = true;
      group.add(ridge);
    } else {
      const cornice = new THREE.Mesh(
        new THREE.BoxGeometry(w + 1.0, 0.9, d + 1.0),
        redCornice ? brickMat : roofMat
      );
      cornice.position.y = h + 0.45;
      group.add(cornice);
    }

    // Optional classical entrance portico (columns + canopy)
    if (hasPortico) {
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(Math.min(12, w * 0.42), 0.7, 3.4), stoneMat);
      canopy.position.set(0, 4.8, d / 2 + 1.6);
      canopy.castShadow = true;
      group.add(canopy);

      const span = Math.min(4.6, w * 0.16);
      [-span, -span * 0.35, span * 0.35, span].forEach((cx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.6, 10), stoneMat);
        col.position.set(cx, 2.3, d / 2 + 2.8);
        col.castShadow = true;
        group.add(col);
      });
    }

    // Direct gold architectural lettering (clean, no ugly dark rectangle!)
    if (signFront && name) {
      const label = this._makeGoldLabelMesh(name, Math.min(11, w * 0.5), 2.1, 76, 14);
      label.position.set(0, h - 0.9, d / 2 + (redCore ? 0.48 : 0.2));
      group.add(label);
    }

    const halfW = Math.abs(Math.cos(rotY)) * (w / 2) + Math.abs(Math.sin(rotY)) * (d / 2) + 0.5;
    const halfD = Math.abs(Math.sin(rotY)) * (w / 2) + Math.abs(Math.cos(rotY)) * (d / 2) + 0.5;
    this._addCollider(x, z, halfW, halfD);

    this.scene.add(group);
  }

  _buildSouthCenterArea() {
    // 1. 崇德广场 · 《骆驼》雕塑 (x: 2, z: 56)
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
      this._makeGraniteMat(2, 1)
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
    camel.rotation.y = Math.PI / 2;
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

    // 2. 博学楼 (U-shaped warm-cream stone complex with central classical portico & terracotta roof!)
    this._buildModernBuilding({
      name: '博学楼',
      x: 2,
      z: 79,
      w: 44,
      h: 15,
      d: 11,
      rotY: Math.PI,
      brickBody: false,
      redCornice: true,
      redCore: true,
      hasPortico: true
    });
    this._buildModernBuilding({
      name: '',
      x: -15,
      z: 66,
      w: 10,
      h: 13.5,
      d: 16,
      rotY: 0,
      brickBody: false,
      redCornice: true,
      signFront: false
    });
    this._buildModernBuilding({
      name: '',
      x: 19,
      z: 66,
      w: 10,
      h: 13.5,
      d: 16,
      rotY: 0,
      brickBody: false,
      redCornice: true,
      signFront: false
    });

    // 3. 栋梁广场 · 栋梁柱 (west of 博学楼, x: -25, z: 82)
    const dongliang = new THREE.Group();
    dongliang.position.set(-25, 0, 82);
    const dlBase = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.22, 18),
      new THREE.MeshStandardMaterial({ color: 0xc9c2b8, roughness: 0.85 })
    );
    dlBase.position.y = 0.11;
    dlBase.receiveShadow = true;
    dongliang.add(dlBase);

    const pillarMat = this._makeGraniteMat(1, 3);
    [-5.5, 0, 5.5].forEach((pz, i) => {
      const h = 6.8 + (i === 1 ? 1.8 : 0);
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 1.1), pillarMat);
      p.position.set(0, h / 2 + 0.2, pz);
      p.castShadow = true;
      dongliang.add(p);
    });
    this.scene.add(dongliang);

    // 4. 南区停车场 (x: 2, z: 116)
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
    // 敏行楼 (modern light-stone rectangular block with terracotta roof edge)
    this._buildModernBuilding({
      name: '敏行楼',
      x: -74,
      z: 56,
      w: 44,
      h: 13,
      d: 11,
      rotY: Math.PI,
      brickBody: false,
      redCornice: true,
      redCore: true
    });

    // 博远楼 & 琢玉讲堂 (iconic modern curved cream-stone & blue-glass curtain wall building!)
    const boyuan = new THREE.Group();
    boyuan.position.set(-64, 0, 84);
    const stoneMat = this._makeSecondaryMat();
    const brickMat = this._makePrimaryMat();
    const glassMat = this._makeGlassMat(0x2f6894);

    // East rectangular glass-and-stone office wing
    const eastWing = new THREE.Mesh(new THREE.BoxGeometry(18, 15, 20), stoneMat);
    eastWing.position.set(9, 7.5, 0);
    eastWing.castShadow = true;
    eastWing.receiveShadow = true;
    boyuan.add(eastWing);

    const eastGlass = new THREE.Mesh(new THREE.BoxGeometry(18.3, 10.5, 16), glassMat);
    eastGlass.position.set(9, 7.8, 0);
    boyuan.add(eastGlass);

    const eastCap = new THREE.Mesh(new THREE.BoxGeometry(19, 1.0, 21), brickMat);
    eastCap.position.set(9, 15.4, 0);
    boyuan.add(eastCap);

    // West curved auditorium drum (琢玉讲堂) with sleek glass ribbon & cream stone bands
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.8, 12.5, 28), stoneMat);
    drum.position.set(-8, 6.25, 0);
    drum.castShadow = true;
    drum.receiveShadow = true;
    boyuan.add(drum);

    const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(11.7, 11.7, 6.8, 28, 1, true), glassMat);
    drumGlass.position.set(-8, 6.8, 0);
    boyuan.add(drumGlass);

    const drumCap = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 1.0, 28), brickMat);
    drumCap.position.set(-8, 12.9, 0);
    boyuan.add(drumCap);

    const byLabel = this._makeGoldLabelMesh('博远楼 · 琢玉讲堂', 14, 2.2, 72, 10);
    byLabel.position.set(0, 14.0, -10.3);
    byLabel.rotation.y = Math.PI;
    boyuan.add(byLabel);

    this._addCollider(-64, 84, 20, 12);
    this.scene.add(boyuan);

    // 驼韵广场 (x: -96, z: 86)
    const tuoyun = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0xc2b8a8, roughness: 0.88 })
    );
    tuoyun.position.set(-96, 0.08, 86);
    tuoyun.receiveShadow = true;
    this.scene.add(tuoyun);

    // 博纳楼 (modern light-stone block along 首经贸南路)
    this._buildModernBuilding({
      name: '博纳楼',
      x: -74,
      z: 116,
      w: 44,
      h: 13,
      d: 11,
      rotY: Math.PI,
      brickBody: false,
      redCornice: true,
      redCore: true
    });
  }

  _buildSouthEastArea() {
    // 第三餐厅 (modern white-and-terracotta curved cantilevered roof dining hall!)
    const c3 = new THREE.Group();
    c3.position.set(76, 0, 64);
    const stoneMat = this._makeSecondaryMat();
    const brickMat = this._makePrimaryMat();
    const glassMat = this._makeGlassMat(0x3a6f96);

    const base = new THREE.Mesh(new THREE.BoxGeometry(26, 9.5, 18), stoneMat);
    base.position.y = 4.75;
    base.castShadow = true;
    base.receiveShadow = true;
    c3.add(base);

    // Bright glass dining hall windows
    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(26.3, 5.2, 14), glassMat);
    glassBand.position.y = 4.5;
    c3.add(glassBand);

    // Sweeping curved terracotta-red roof overhang
    const curvedRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 28, 18, 1, false, 0, Math.PI),
      brickMat
    );
    curvedRoof.rotation.z = Math.PI / 2;
    curvedRoof.scale.set(0.22, 1, 0.8);
    curvedRoof.position.y = 9.6;
    curvedRoof.castShadow = true;
    c3.add(curvedRoof);

    const c3Label = this._makeGoldLabelMesh('第三餐厅', 9, 2.0, 76, 16);
    c3Label.rotation.y = -Math.PI / 2;
    c3Label.position.set(-13.3, 8.2, 0);
    c3.add(c3Label);

    this._addCollider(76, 64, 13.5, 9.5);
    this.scene.add(c3);

    // 体育馆 (iconic double-wing silver-blue wave metallic roof gymnasium!)
    const gymGroup = new THREE.Group();
    gymGroup.position.set(76, 0, 102);

    const gymStone = this._makeSecondaryMat();
    const gymGlass = this._makeGlassMat(0x34678f);
    const waveRoofMat = new THREE.MeshStandardMaterial({
      color: 0x6f8ea8,
      roughness: 0.3,
      metalness: 0.65
    });

    const gymBody = new THREE.Mesh(new THREE.BoxGeometry(34, 9.5, 25), gymStone);
    gymBody.position.y = 4.75;
    gymBody.castShadow = true;
    gymBody.receiveShadow = true;
    gymGroup.add(gymBody);

    const gymGlazing = new THREE.Mesh(new THREE.BoxGeometry(34.4, 5.0, 20), gymGlass);
    gymGlazing.position.y = 4.8;
    gymGroup.add(gymGlazing);

    // Sweeping silver-blue arch roof with overhanging eaves
    const gymRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(16, 16, 38, 22, 1, false, 0, Math.PI),
      waveRoofMat
    );
    gymRoof.rotation.z = Math.PI / 2;
    gymRoof.position.y = 9.2;
    gymRoof.scale.set(0.38, 1, 0.92);
    gymRoof.castShadow = true;
    gymGroup.add(gymRoof);

    // Red accent front fascia strip
    const accentTrim = new THREE.Mesh(new THREE.BoxGeometry(35, 0.7, 26), this._makePrimaryMat());
    accentTrim.position.y = 9.6;
    gymGroup.add(accentTrim);

    const gymLabel = this._makeGoldLabelMesh('体育馆', 10, 2.2, 80, 18);
    gymLabel.rotation.y = -Math.PI / 2;
    gymLabel.position.set(-17.3, 8.2, 0);
    gymGroup.add(gymLabel);

    this._addCollider(76, 102, 17.5, 13.5);
    this.scene.add(gymGroup);
  }

  _buildNorthCoreArea() {
    // 经贸广场 (inside 北门, with white commemorative stone columns visible in IMG_8133.HEIC!)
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

    // White stone columns lining 经贸广场 (seen directly through North Gate in real photo!)
    const whiteColMat = new THREE.MeshStandardMaterial({ color: 0xe6e2da, roughness: 0.7 });
    [-16, -12, -4, 0].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 12), whiteColMat);
      col.position.set(cx, 2.3, -104);
      col.castShadow = true;
      this.scene.add(col);
    });

    // 诚明楼 & 慎思楼 (warm light-grey stone facades with brick-red stairwell cores, matching real photo background!)
    this._buildModernBuilding({
      name: '诚明楼',
      x: -44,
      z: -105,
      w: 28,
      h: 14,
      d: 13,
      rotY: 0,
      brickBody: false,
      redCornice: true,
      redCore: true
    });
    this._buildModernBuilding({
      name: '慎思楼',
      x: 20,
      z: -105,
      w: 28,
      h: 14,
      d: 13,
      rotY: 0,
      brickBody: false,
      redCornice: true,
      redCore: true
    });

    // 行知楼 & 明辨楼 (terracotta-brick academic wings with cream classical porticoes & pitched roofs!)
    this._buildModernBuilding({
      name: '行知楼',
      x: -38,
      z: -74,
      w: 22,
      h: 13.5,
      d: 14,
      rotY: 0,
      brickBody: true,
      pitchedRoof: true,
      hasPortico: true
    });
    this._buildModernBuilding({
      name: '明辨楼',
      x: 18,
      z: -74,
      w: 24,
      h: 13.5,
      d: 14,
      rotY: 0,
      brickBody: true,
      pitchedRoof: true,
      hasPortico: true
    });

    // 图书馆主楼 (symmetrical cream-stone & terracotta-trimmed modern library with glass atrium)
    const lib = new THREE.Group();
    lib.position.set(-4, 0, -38);

    const brickMat = this._makePrimaryMat();
    const stoneMat = this._makeSecondaryMat();
    const roofMat = this._makeRoofMat();
    const winMat = this._makeWindowMat(5, 3);
    const glassMat = this._makeGlassMat(0x326591);

    const steps = new THREE.Mesh(new THREE.BoxGeometry(18, 1.0, 4.5), this._makeGraniteMat(4, 1));
    steps.position.set(0, 0.5, 10.5);
    steps.receiveShadow = true;
    lib.add(steps);

    // Cream-stone main block with terracotta base & top cornice
    const libPlinth = new THREE.Mesh(new THREE.BoxGeometry(24.6, 2.2, 17.6), brickMat);
    libPlinth.position.set(0, 1.1, 0);
    lib.add(libPlinth);

    const main = new THREE.Mesh(new THREE.BoxGeometry(24, 15.5, 17), stoneMat);
    main.position.set(0, 9.8, 0);
    main.castShadow = true;
    main.receiveShadow = true;
    lib.add(main);

    // Central blue-glass atrium facade
    const atrium = new THREE.Mesh(new THREE.BoxGeometry(11.5, 14.5, 1.4), glassMat);
    atrium.position.set(0, 8.8, 8.4);
    lib.add(atrium);

    // Classical stone columns framing atrium
    [-7.4, -4.4, 4.4, 7.4].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 14.5, 12), stoneMat);
      col.position.set(cx, 8.2, 9.2);
      col.castShadow = true;
      lib.add(col);
    });

    const backWin = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), winMat);
    backWin.position.set(0, 9.5, -8.6);
    backWin.rotation.y = Math.PI;
    lib.add(backWin);

    // Stepped terracotta roof crown
    const crown = new THREE.Mesh(new THREE.BoxGeometry(25.6, 1.3, 18.6), brickMat);
    crown.position.set(0, 18.1, 0);
    lib.add(crown);
    const topPent = new THREE.Mesh(new THREE.BoxGeometry(14, 1.8, 10), roofMat);
    topPent.position.set(0, 19.6, 0);
    lib.add(topPent);

    const libLabel = this._makeGoldLabelMesh('图书馆', 9, 2.2, 82, 22);
    libLabel.position.set(0, 16.5, 9.35);
    lib.add(libLabel);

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
    // 6号学生公寓（校医院·地下一层）
    this._buildModernBuilding({
      name: '6号学生公寓',
      x: -40,
      z: -38,
      w: 22,
      h: 14,
      d: 11,
      rotY: Math.PI / 2,
      brickBody: false,
      redCornice: true
    });

    // 大学生活动中心 · 经贸超市
    this._buildModernBuilding({
      name: '大学生活动中心',
      x: -4,
      z: 10,
      w: 21,
      h: 11,
      d: 22,
      rotY: 0,
      brickBody: false,
      redCornice: true,
      hasPortico: true
    });

    // 1~4号学生公寓 (warm cream-stone residential facades with terracotta cornices)
    this._buildModernBuilding({ name: '1号学生公寓', x: -36, z: -4, w: 16, h: 14, d: 11, rotY: 0 });
    this._buildModernBuilding({ name: '2号学生公寓', x: -36, z: 20, w: 16, h: 14, d: 11, rotY: 0 });
    this._buildModernBuilding({ name: '3号学生公寓', x: 20, z: -4, w: 18, h: 14, d: 11, rotY: 0 });
    this._buildModernBuilding({ name: '4号学生公寓', x: 20, z: 20, w: 18, h: 14, d: 11, rotY: 0 });

    // 第二餐厅 · 教工食堂
    this._buildModernBuilding({
      name: '第二餐厅',
      x: -72,
      z: 10,
      w: 24,
      h: 10,
      d: 16,
      rotY: Math.PI / 2,
      brickBody: false,
      redCornice: true,
      hasPortico: true
    });

    // 7号学生公寓 & 浴室
    this._buildModernBuilding({ name: '7号学生公寓', x: 82, z: 20, w: 26, h: 15, d: 12, rotY: 0 });
    this._buildModernBuilding({ name: '浴室', x: 54, z: 20, w: 12, h: 6.5, d: 14, rotY: 0 });
  }

  _buildNorthEastSports() {
    // 乒羽馆
    this._buildModernBuilding({
      name: '乒羽馆',
      x: 60,
      z: -104,
      w: 18,
      h: 9.5,
      d: 14,
      rotY: 0,
      brickBody: false,
      redCornice: true
    });

    // 羽毛球气膜馆 (white inflated dome!)
    const domeGroup = new THREE.Group();
    domeGroup.position.set(88, 0, -104);
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.48 });
    const dome = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.5, 22, 22, 1, false, 0, Math.PI),
      domeMat
    );
    dome.rotation.z = Math.PI / 2;
    dome.position.y = 0.5;
    dome.scale.set(0.95, 1, 1);
    dome.castShadow = true;
    domeGroup.add(dome);

    const domeLabel = this._makeGoldLabelMesh('羽毛球气膜馆', 10, 2.0, 68, 10);
    domeLabel.position.set(0, 4.5, 8.7);
    domeGroup.add(domeLabel);
    this._addCollider(88, -104, 11.5, 8.8);
    this.scene.add(domeGroup);

    // 室外篮球场 (x: 78, z: -80)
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
    const standMat = this._makeGraniteMat(4, 1);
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
    // 1. 启铸恭温楼（原华侨学院）— cream stone & terracotta trim H/X-wing building
    this._buildModernBuilding({
      name: '启铸恭温楼',
      x: -162,
      z: 82,
      w: 22,
      h: 16,
      d: 28,
      rotY: Math.PI / 2,
      brickBody: false,
      redCornice: true,
      hasPortico: true
    });
    const wingOffsets = [
      [-14, -15, 0.45],
      [14, -15, -0.45],
      [-14, 15, -0.45],
      [14, 15, 0.45]
    ];
    wingOffsets.forEach(([ox, oz, ry]) => {
      this._buildModernBuilding({
        name: '',
        x: -162 + ox,
        z: 82 + oz,
        w: 14,
        h: 13,
        d: 8,
        rotY: ry,
        brickBody: false,
        redCornice: true,
        signFront: false
      });
    });

    // 2. 赛欧公寓 (warm beige residential wings with terracotta cornices)
    this._buildModernBuilding({ name: '赛欧公寓', x: 158, z: 0, w: 42, h: 17, d: 10, rotY: 0 });
    this._buildModernBuilding({ name: '赛欧公寓', x: 158, z: 24, w: 42, h: 17, d: 10, rotY: Math.PI });
  }

  _buildTreesAndLamps() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
    const treePositions = [];

    // Ginkgo trees lining 光华路
    for (let x = -102; x <= 96; x += 18) {
      if (Math.abs(x - 40) < 12 || Math.abs(x + 22) < 10 || Math.abs(x + 36) < 10) continue;
      treePositions.push([x, 33, true], [x, 50, true]);
    }

    // Ginkgo trees lining 枣林路
    for (let z = 118; z >= -86; z -= 18) {
      if (Math.abs(z - 42) < 12 || Math.abs(z - 128) < 10) continue;
      treePositions.push([33, z, true], [47, z, true]);
    }

    // Lush trees flanking North Gate (matching IMG_8133.HEIC!) & campus plazas
    const extraSpots = [
      [-31, -124], [15, -124], [-26, -110], [10, -110],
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

    // Streetlamps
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
