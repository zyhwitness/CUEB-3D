import { LANDMARKS, CAMPUS_CATS, CANTEEN_DISHES } from '../data/campusData.js';

export class ModalManager {
  constructor({ store, minimap, onTeleport, onToast, onUpdateCounts }) {
    this.store = store;
    this.minimap = minimap;
    this.onTeleport = onTeleport;
    this.onToast = onToast;
    this.onUpdateCounts = onUpdateCounts;

    this.overlay = document.getElementById('modal-overlay');
    this.titleEl = document.getElementById('modal-title');
    this.bodyEl = document.getElementById('modal-body');
    this.closeBtn = document.getElementById('modal-close');

    this.pomodoroTimer = null;
    this.pomodoroSeconds = 25 * 60;
    this.dormLightsOn = true;

    this.closeBtn.addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
  }

  open(title, html) {
    this._stopPomodoro();
    this.titleEl.textContent = title;
    this.bodyEl.innerHTML = html;
    this.overlay.classList.remove('hidden');
  }

  close() {
    this._stopPomodoro();
    this.overlay.classList.add('hidden');
  }

  isOpen() {
    return !this.overlay.classList.contains('hidden');
  }

  _stopPomodoro() {
    if (this.pomodoroTimer) {
      clearInterval(this.pomodoroTimer);
      this.pomodoroTimer = null;
    }
  }

  showLandmarkInfo(landmark) {
    const checked = this.store.data.checkins.includes(landmark.id);
    this.open(
      `${landmark.name} · 历史详情`,
      `
        <div class="modal-tag-row">
          <span class="modal-tag">编号 #${landmark.index}</span>
          <span class="modal-tag">${landmark.category}</span>
          <span class="modal-tag">${checked ? '✅ 已打卡' : '📍 未打卡'}</span>
        </div>
        <p>${landmark.history}</p>
        <button id="btn-modal-tp" class="modal-action-btn">🚀 一键传送到此地标</button>
      `
    );
    document.getElementById('btn-modal-tp').addEventListener('click', () => {
      this.close();
      this.onTeleport(landmark);
    });
  }

  showFullMap(playerX, playerZ, playerYaw) {
    this.open(
      '🗺️ 首经贸花乡校区全图（点击编号一键传送）',
      `
        <div class="fullmap-wrap">
          <canvas id="fullmap-canvas" width="560" height="520"></canvas>
          <div style="font-size:12px;color:#9ba6be;">黄色圆点为已打卡地标，绿色箭头为当前所在位置与朝向</div>
        </div>
      `
    );
    const canvas = document.getElementById('fullmap-canvas');
    const pins = this.minimap.drawTo(canvas, playerX, playerZ, playerYaw, this.store.data.checkins, true);
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) * canvas.width) / rect.width;
      const cy = ((e.clientY - rect.top) * canvas.height) / rect.height;
      let hit = null;
      let best = 24;
      for (const p of pins) {
        const d = Math.hypot(cx - p.mx, cy - p.my);
        if (d < best) {
          best = d;
          hit = p.landmark;
        }
      }
      if (hit) {
        this.close();
        this.onTeleport(hit);
      }
    });
  }

  showLibraryScene() {
    this.pomodoroSeconds = 25 * 60;
    const renderTime = () => {
      const m = String(Math.floor(this.pomodoroSeconds / 60)).padStart(2, '0');
      const s = String(this.pomodoroSeconds % 60).padStart(2, '0');
      const el = document.getElementById('pomo-clock');
      if (el) el.textContent = `${m}:${s}`;
    };

    this.open(
      '📚 首经贸图书馆自习室',
      `
        <div class="scene-stage">
          <div style="font-size:13px;color:#9fd8cb;">沉浸式期末周自习室 · 窗外是金秋银杏与玉琢桥</div>
          <div id="pomo-clock" class="pomodoro-clock">25:00</div>
          <div style="font-size:13px;color:#c7d2e6;">“崇德尚能，经世济民”——保持专注，高分稳过！</div>
          <div class="btn-row">
            <button id="pomo-start" class="modal-action-btn">▶ 开始番茄钟</button>
            <button id="pomo-reset" class="hud-btn">↺ 重置 25:00</button>
          </div>
        </div>
      `
    );

    document.getElementById('pomo-start').addEventListener('click', (e) => {
      if (this.pomodoroTimer) {
        this._stopPomodoro();
        e.target.textContent = '▶ 继续番茄钟';
        return;
      }
      e.target.textContent = '⏸ 暂停专注';
      this.pomodoroTimer = setInterval(() => {
        if (this.pomodoroSeconds > 0) {
          this.pomodoroSeconds--;
          renderTime();
        } else {
          this._stopPomodoro();
          this.onToast('🎉 恭喜完成一轮 25 分钟首经贸图书馆自习！');
        }
      }, 1000);
    });

    document.getElementById('pomo-reset').addEventListener('click', () => {
      this._stopPomodoro();
      this.pomodoroSeconds = 25 * 60;
      renderTime();
      const btn = document.getElementById('pomo-start');
      if (btn) btn.textContent = '▶ 开始番茄钟';
    });
  }

  showCanteenScene() {
    const renderContent = (picked = null) => {
      const unlocked = this.store.data.dishes;
      const cards = CANTEEN_DISHES.map((d) => {
        const has = unlocked.includes(d.id);
        return `
          <div class="codex-card ${has ? 'unlocked' : ''}">
            <h4>${has ? '🍽️ ' + d.name : '🔒 未知美食'}</h4>
            <p>${has ? `${d.floor} · ${d.tag}<br/>${d.desc}` : '点击上方按钮抽取食堂盲盒解锁'}</p>
          </div>
        `;
      }).join('');

      this.bodyEl.innerHTML = `
        <div class="scene-stage">
          <div style="font-size:14px;color:#ffd886;">🍜 第一食堂（“亚洲第一大食堂”）· 今日吃什么盲盒</div>
          <div style="margin:10px 0;font-size:15px;">
            ${
              picked
                ? `🎉 抽中：<strong>${picked.name}</strong>（${picked.floor}）<br/><span style="font-size:12px;color:#bac6dc;">${picked.desc}</span>`
                : '下课铃响了！快抽一份首经贸风味盲盒吧~'
            }
          </div>
          <button id="btn-draw-dish" class="modal-action-btn">🎲 抽一份食堂盲盒 (${unlocked.length}/${CANTEEN_DISHES.length})</button>
        </div>
        <div class="codex-grid">${cards}</div>
      `;

      document.getElementById('btn-draw-dish').addEventListener('click', () => {
        const dish = CANTEEN_DISHES[Math.floor(Math.random() * CANTEEN_DISHES.length)];
        const isNew = this.store.unlockDish(dish.id);
        this.onUpdateCounts();
        this.onToast(isNew ? `🍽️ 解锁新菜品：${dish.name}！` : `🍽️ 今日推荐：${dish.name}`);
        renderContent(dish);
      });
    };

    this.open('🍜 首经贸第一食堂 · 风味盲盒', '');
    renderContent();
  }

  showDormScene() {
    const renderDorm = () => {
      const bg = this.dormLightsOn
        ? 'linear-gradient(135deg, rgba(68, 56, 36, 0.9), rgba(32, 28, 22, 0.95))'
        : 'linear-gradient(135deg, rgba(10, 14, 26, 0.96), rgba(6, 8, 16, 0.98))';

      this.bodyEl.innerHTML = `
        <div class="scene-stage" style="background:${bg};transition:all 0.3s;">
          <div style="font-size:34px;margin-bottom:8px;">${this.dormLightsOn ? '💡' : '🌙'}</div>
          <h3 style="color:#ffe29e;margin-bottom:6px;">
            ${this.dormLightsOn ? '4号楼“鸳鸯楼” / 赛欧公寓 · 亮灯中' : '23:00 已准时熄灯 · 寝室卧谈会模式'}
          </h3>
          <p style="font-size:13px;color:#bac6dc;">
            ${
              this.dormLightsOn
                ? '书桌台灯亮着，室友正在赶明早八点的计量经济学作业，窗外还能望见花乡校园的灯火。'
                : '咔哒一声熄灯了！打开小台灯还是和室友聊到凌晨？别忘了明天还有慎思楼的早八哦。'
            }
          </p>
          <div class="btn-row">
            <button id="btn-toggle-dorm-light" class="modal-action-btn">
              ${this.dormLightsOn ? '🔌 拉下 23:00 熄灯开关' : '💡 重新开灯'}
            </button>
          </div>
        </div>
      `;

      document.getElementById('btn-toggle-dorm-light').addEventListener('click', () => {
        this.dormLightsOn = !this.dormLightsOn;
        this.onToast(this.dormLightsOn ? '💡 宿舍大灯已打开' : '🌙 23:00 准时熄灯，晚安首经贸！');
        renderDorm();
      });
    };

    this.open('🛏️ 经典宿舍（4号楼 / 5号楼 / 赛欧）', '');
    renderDorm();
  }

  showCatCodex() {
    const unlocked = this.store.data.cats;
    const html = `
      <p style="font-size:13px;color:#aab6ce;">在校园里走近猫咪即可自动撸猫并收录进图鉴！已收录 ${unlocked.length}/${CAMPUS_CATS.length} 只。</p>
      <div class="codex-grid">
        ${CAMPUS_CATS.map((c) => {
          const has = unlocked.includes(c.id);
          return `
            <div class="codex-card ${has ? 'unlocked' : ''}">
              <h4>${has ? '🐱 ' + c.name : '🐾 未知校猫'}</h4>
              <p>出没地：${c.spot}<br/>${has ? c.desc : '前往该地点附近寻找并撸猫解锁'}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
    this.open('🐱 首经贸校猫图鉴', html);
  }

  showSightCodex() {
    const unlocked = this.store.data.checkins;
    const html = `
      <p style="font-size:13px;color:#aab6ce;">漫游或传送至各地标即可自动点亮打卡！已打卡 ${unlocked.length}/${LANDMARKS.length} 处。</p>
      <div class="codex-grid">
        ${LANDMARKS.map((lm) => {
          const has = unlocked.includes(lm.id);
          return `
            <div class="codex-card ${has ? 'unlocked' : ''}">
              <h4>${has ? '✅' : '📍'} #${lm.index} ${lm.shortName}</h4>
              <p>${lm.category} · ${has ? '已打卡' : '未打卡'}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
    this.open('🏛️ 花乡校区打卡图鉴', html);
  }
}
