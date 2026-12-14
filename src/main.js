import * as THREE from 'three';
import {
  LANDMARKS,
  EASTER_EGGS,
  ENV_PRESETS,
  CAMPUS_CATS,
  CANTEEN_DISHES
} from './data/campusData.js';
import { CampusWorld } from './world/campusWorld.js';
import { PlayerController } from './player/playerController.js';
import { AudioManager } from './features/audio.js';
import { AerialTour, FireworksShow } from './features/effects.js';
import { SaveStore } from './ui/storage.js';
import { Minimap } from './ui/minimap.js';
import { ModalManager } from './ui/modals.js';

class CuebApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.store = new SaveStore();
    this.audio = new AudioManager();

    this.currentLandmark = LANDMARKS[0];
    this.currentEnv = ENV_PRESETS[0];
    this.photoMode = false;

    this._initScene();
    this.world = new CampusWorld(this.scene);
    this.player = new PlayerController(this.scene, this.camera, this.renderer.domElement, this.world.colliders);
    this.aerial = new AerialTour(this.camera);
    this.fireworks = new FireworksShow(this.scene, this.audio);

    this.minimap = new Minimap(document.getElementById('minimap-canvas'), (lm) => this.teleportToLandmark(lm));
    this.modals = new ModalManager({
      store: this.store,
      minimap: this.minimap,
      onTeleport: (lm) => this.teleportToLandmark(lm),
      onToast: (msg) => this.showToast(msg),
      onUpdateCounts: () => this.updateCountsUI()
    });

    this.applyEnvironment(ENV_PRESETS[0]);
    this._bindUI();
    this.updateCountsUI();

    this.clock = new THREE.Clock();
    this.animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xe6c7a8, 0.0022);

    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.3, 620);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    // Gradient Sky Dome
    const skyGeo = new THREE.SphereGeometry(380, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x3b6ea5) },
        bottomColor: { value: new THREE.Color(0xf4c089) }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = pow(max(h, 0.0), 0.55);
          gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
        }
      `
    });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

    // Lighting
    this.ambientLight = new THREE.HemisphereLight(0xb5d0f0, 0x5c6648, 0.75);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xffd296, 2.1);
    this.sunLight.position.set(95, 72, 85);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 380;
    const d = 165;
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

  applyEnvironment(env) {
    this.currentEnv = env;
    this.skyMat.uniforms.topColor.value.setHex(env.skyTop);
    this.skyMat.uniforms.bottomColor.value.setHex(env.skyBottom);
    this.scene.fog.color.setHex(env.fogColor);
    this.sunLight.color.setHex(env.sunColor);
    this.sunLight.intensity = env.sunIntensity;
    this.sunLight.position.set(...env.sunPos);
    this.ambientLight.color.setHex(env.ambientColor);
    this.ambientLight.intensity = env.ambientIntensity;

    this.world.applyEnvironment(env);
    document.getElementById('btn-env').textContent = `${env.label} ▾`;
  }

  teleportToLandmark(lm) {
    this.stopSpecialModes();
    this.player.teleport(lm.spawnX ?? lm.x, lm.spawnZ ?? lm.z, [lm.x, 2, lm.z]);
    this.currentLandmark = lm;
    this._updateLandmarkUI(lm);
    if (this.store.unlockCheckin(lm.id)) {
      this.audio.playCheckin();
      this.updateCountsUI();
      this.showToast(`✅ 打卡成功：${lm.name}！`);
    } else {
      this.showToast(`🚀 已传送至：${lm.name}`);
    }
  }

  _updateLandmarkUI(lm) {
    document.getElementById('current-location-name').textContent = `丰台校本部 · ${lm.name}`;
    document.getElementById('landmark-pill-text').textContent = `${lm.name} 历史详情`;
  }

  updateCountsUI() {
    const cCount = `${this.store.data.checkins.length}/${LANDMARKS.length}`;
    const dCount = `${this.store.data.dishes.length}/${CANTEEN_DISHES.length}`;
    const catCount = `${this.store.data.cats.length}/${CAMPUS_CATS.length}`;
    document.getElementById('checkin-count').textContent = cCount;
    document.getElementById('sight-count').textContent = cCount;
    document.getElementById('canteen-count').textContent = dCount;
    document.getElementById('canteen-chip').textContent = dCount;
    document.getElementById('cat-count').textContent = catCount;
  }

  showToast(message) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s';
      setTimeout(() => el.remove(), 320);
    }, 2600);
  }

  _closeAllMenus() {
    document.querySelectorAll('.dropdown-menu').forEach((m) => m.classList.add('hidden'));
  }

  _showBanner(text) {
    document.getElementById('status-banner-text').textContent = text;
    document.getElementById('status-banner').classList.remove('hidden');
  }

  stopSpecialModes() {
    if (this.aerial.active) {
      this.aerial.stop();
      this.player.frozen = false;
    }
    if (this.fireworks.active) {
      this.fireworks.stop();
    }
    document.getElementById('status-banner').classList.add('hidden');
  }

  togglePhotoMode(forceOff = false) {
    this.photoMode = forceOff ? false : !this.photoMode;
    const hudIds = ['hud-top-left', 'hud-top-right', 'minimap-panel', 'hud-bottom-center', 'watermark'];
    hudIds.forEach((id) => {
      document.getElementById(id).classList.toggle('hidden', this.photoMode);
    });
    document.getElementById('photo-mode-bar').classList.toggle('hidden', !this.photoMode);
    if (this.photoMode) {
      this._closeAllMenus();
      this.showToast('📷 已进入纯净拍照模式，按 P 或 ESC 退出');
    }
  }

  _bindUI() {
    // Populate Easter Egg dropdown
    const easterMenu = document.getElementById('menu-easter');
    EASTER_EGGS.forEach((egg) => {
      const btn = document.createElement('button');
      btn.className = 'dropdown-item';
      btn.innerHTML = `<span>${egg.title}</span><span class="dropdown-item-sub">${egg.desc}</span>`;
      btn.addEventListener('click', () => {
        this._closeAllMenus();
        if (egg.action === 'scene-dorm') {
          this.modals.showDormScene();
        } else {
          this.stopSpecialModes();
          if (egg.envId) {
            const env = ENV_PRESETS.find((e) => e.id === egg.envId);
            if (env) this.applyEnvironment(env);
          }
          this.player.teleport(egg.x, egg.z, egg.lookAt);
        }
        this.showToast(egg.toast);
      });
      easterMenu.appendChild(btn);
    });

    // Populate Environment dropdown
    const envMenu = document.getElementById('menu-env');
    ENV_PRESETS.forEach((env) => {
      const btn = document.createElement('button');
      btn.className = 'dropdown-item';
      btn.innerHTML = `<span>${env.label}</span><span class="dropdown-item-sub">${env.desc}</span>`;
      btn.addEventListener('click', () => {
        this._closeAllMenus();
        this.applyEnvironment(env);
        this.showToast(`已切换氛围：${env.label}`);
      });
      envMenu.appendChild(btn);
    });

    // Dropdown toggles
    const toggleMenu = (btnId, menuId) => {
      document.getElementById(btnId).addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = document.getElementById(menuId);
        const wasHidden = menu.classList.contains('hidden');
        this._closeAllMenus();
        if (wasHidden) menu.classList.remove('hidden');
      });
    };
    toggleMenu('btn-easter', 'menu-easter');
    toggleMenu('btn-env', 'menu-env');
    toggleMenu('btn-explore', 'menu-explore');
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown-wrap')) this._closeAllMenus();
    });

    // Camera mode button
    document.getElementById('btn-camera').addEventListener('click', () => {
      const label = this.player.cycleCameraMode();
      document.getElementById('btn-camera').textContent = `👤 ${label}`;
    });

    // Explore menu actions
    document.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const act = el.getAttribute('data-action');
        this._closeAllMenus();
        if (act === 'aerial') {
          this.stopSpecialModes();
          this.player.frozen = true;
          this.aerial.start();
          this._showBanner('🎬 正在进行 60s 花乡校区航拍巡游...');
        } else if (act === 'fireworks') {
          this.stopSpecialModes();
          const night = ENV_PRESETS.find((e) => e.id === 'starry-night');
          if (night) this.applyEnvironment(night);
          this.fireworks.start();
          this._showBanner('🎆 首经贸 CUEB 庆典烟花盛放中！');
        } else if (act === 'scene-library') {
          this.modals.showLibraryScene();
        } else if (act === 'scene-canteen') {
          this.modals.showCanteenScene();
        } else if (act === 'scene-dorm') {
          this.modals.showDormScene();
        } else if (act === 'codex-cats') {
          this.modals.showCatCodex();
        } else if (act === 'codex-sights') {
          this.modals.showSightCodex();
        } else if (act === 'skin-toggle') {
          const skin = this.world.cycleBuildingSkin();
          document.getElementById('skin-label').textContent = skin.label;
          this.showToast(`🎨 校园建筑风格已切换为：${skin.label}`);
        } else if (act === 'school-bell') {
          this.audio.playSchoolBell();
          this.showToast('🔔 正在试听首经贸上下课校铃...');
        }
      });
    });

    document.getElementById('btn-stop-mode').addEventListener('click', () => this.stopSpecialModes());

    // BGM / Photo / Mute
    document.getElementById('btn-bgm').addEventListener('click', (e) => {
      const on = this.audio.toggleBgm();
      e.currentTarget.classList.toggle('active', on);
      this.showToast(on ? '🎵 校园轻音乐已开启' : '🎵 背景音乐已暂停');
    });
    document.getElementById('btn-photo').addEventListener('click', () => this.togglePhotoMode());
    document.getElementById('btn-exit-photo').addEventListener('click', () => this.togglePhotoMode(true));
    document.getElementById('btn-capture-png').addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `CUEB-3D-${Date.now()}.png`;
      link.href = this.renderer.domElement.toDataURL('image/png');
      link.click();
      this.showToast('📸 高清校园截图已保存！');
    });

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const muted = this.audio.toggleMute();
      e.currentTarget.textContent = muted ? '🔇' : '🔊';
      if (muted) document.getElementById('btn-bgm').classList.remove('active');
    });

    // Landmark info & full map
    document.getElementById('btn-landmark-info').addEventListener('click', () => {
      this.modals.showLandmarkInfo(this.currentLandmark);
    });
    document.getElementById('btn-expand-map').addEventListener('click', () => {
      const p = this.player.group.position;
      this.modals.showFullMap(p.x, p.z, this.player.yaw);
    });

    // Global hotkeys
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (this.photoMode) this.togglePhotoMode(true);
        if (this.modals.isOpen()) this.modals.close();
        this._closeAllMenus();
        return;
      }
      if (this.modals.isOpen()) return;

      if (e.code === 'KeyB') {
        const riding = this.player.toggleBike();
        this.showToast(riding ? '🚲 已骑上校园单车，按 H 响车铃！' : '🚶 已停好单车，切换步行漫游');
      } else if (e.code === 'KeyH') {
        this.audio.playBikeBell();
        this.showToast('🔔 叮铃铃~ 请注意避让校园单车！');
      } else if (e.code === 'KeyC') {
        const outfit = this.player.cycleOutfit();
        this.showToast(`👕 已切换角色穿搭：${outfit}`);
      } else if (e.code === 'KeyV') {
        const label = this.player.cycleCameraMode();
        document.getElementById('btn-camera').textContent = `👤 ${label}`;
      } else if (e.code === 'KeyM') {
        const p = this.player.group.position;
        this.modals.showFullMap(p.x, p.z, this.player.yaw);
      } else if (e.code === 'KeyP') {
        this.togglePhotoMode();
      } else if (e.code === 'KeyF' || e.code === 'KeyJ') {
        const res = this.player.shootBall();
        this.showToast(res.message);
      }
    });
  }

  _checkProximity() {
    const p = this.player.group.position;

    // Nearest landmark
    let nearest = this.currentLandmark;
    let bestDist = Infinity;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(p.x - lm.x, p.z - lm.z);
      if (d < bestDist) {
        bestDist = d;
        nearest = lm;
      }
      if (d < lm.radius && this.store.unlockCheckin(lm.id)) {
        this.audio.playCheckin();
        this.updateCountsUI();
        this.showToast(`✅ 解锁校园打卡：${lm.name}！`);
      }
    }
    if (nearest !== this.currentLandmark) {
      this.currentLandmark = nearest;
      this._updateLandmarkUI(nearest);
    }

    // Campus cats proximity
    for (const cat of CAMPUS_CATS) {
      if (Math.hypot(p.x - cat.x, p.z - cat.z) < 4.5) {
        if (this.store.unlockCat(cat.id)) {
          this.audio.playCheckin();
          this.updateCountsUI();
          this.showToast(`🐱 偶遇并撸到校猫「${cat.name}」，已收录校猫图鉴！`);
        }
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.world.update(dt, elapsed);
    this.fireworks.update(dt);

    if (this.aerial.active) {
      const finished = this.aerial.update(dt);
      if (finished) {
        this.stopSpecialModes();
        this.showToast('🎬 60s 花乡校区航拍巡游结束！');
      }
    } else {
      this.player.update(dt);
      this._checkProximity();
    }

    const p = this.player.group.position;
    document.getElementById('player-coords').textContent = `${Math.round(p.x)}, ${Math.round(p.z)}`;
    this.minimap.render(p.x, p.z, this.player.yaw, this.store.data.checkins);

    this.renderer.render(this.scene, this.camera);
  }
}

new CuebApp();
