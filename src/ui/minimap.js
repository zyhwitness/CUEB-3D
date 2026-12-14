import { CAMPUS_BOUNDS, LANDMARKS } from '../data/campusData.js';

export class Minimap {
  constructor(canvas, onTeleport) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTeleport = onTeleport;
    this.pinPositions = [];

    this.canvas.addEventListener('click', (e) => this._handleClick(e, this.canvas));
  }

  _worldToMap(wx, wz, size) {
    const pad = 14;
    const usable = size - pad * 2;
    const nx = (wx - CAMPUS_BOUNDS.minX) / (CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX);
    const nz = (wz - CAMPUS_BOUNDS.minZ) / (CAMPUS_BOUNDS.maxZ - CAMPUS_BOUNDS.minZ);
    return {
      x: pad + nx * usable,
      y: pad + nz * usable
    };
  }

  _handleClick(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;

    let closest = null;
    let bestDist = 20;
    for (const pin of this.pinPositions) {
      const d = Math.hypot(cx - pin.mx, cy - pin.my);
      if (d < bestDist) {
        bestDist = d;
        closest = pin.landmark;
      }
    }
    if (closest) {
      this.onTeleport(closest);
    }
  }

  drawTo(canvas, playerX, playerZ, playerYaw, checkedIds, showLabels = false) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#111927';
    ctx.fillRect(0, 0, w, h);

    // Subtle campus block
    ctx.fillStyle = '#1d2d28';
    ctx.fillRect(10, 10, w - 20, h - 20);

    // Roads
    ctx.strokeStyle = '#475469';
    ctx.lineWidth = showLabels ? 6 : 3;

    const mainTop = this._worldToMap(0, -128, w);
    const mainBot = this._worldToMap(0, 150, w);
    ctx.beginPath();
    ctx.moveTo(mainTop.x, mainTop.y);
    ctx.lineTo(mainBot.x, mainBot.y);
    ctx.stroke();

    [126, 36, -24, -84].forEach((rz) => {
      const l = this._worldToMap(-130, rz, w);
      const r = this._worldToMap(130, rz, w);
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    });

    // Lake
    const lakePos = this._worldToMap(0, -52, w);
    ctx.fillStyle = '#256c8a';
    ctx.beginPath();
    ctx.ellipse(lakePos.x, lakePos.y, w * 0.085, h * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stadium
    const stadPos = this._worldToMap(118, 36, w);
    ctx.fillStyle = '#8a3931';
    ctx.fillRect(stadPos.x - w * 0.06, stadPos.y - h * 0.11, w * 0.12, h * 0.22);
    ctx.fillStyle = '#2f7a3e';
    ctx.fillRect(stadPos.x - w * 0.04, stadPos.y - h * 0.08, w * 0.08, h * 0.16);

    // Landmarks
    const pins = [];
    LANDMARKS.forEach((lm) => {
      const p = this._worldToMap(lm.x, lm.z, w);
      pins.push({ mx: p.x, my: p.y, landmark: lm });
      const checked = checkedIds.includes(lm.id);

      ctx.beginPath();
      ctx.arc(p.x, p.y, showLabels ? 10 : 6.5, 0, Math.PI * 2);
      ctx.fillStyle = checked ? '#e8a838' : '#35496b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = checked ? '#16120a' : '#eaf0fa';
      ctx.font = `bold ${showLabels ? 11 : 8}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(lm.index), p.x, p.y + 0.5);

      if (showLabels) {
        ctx.fillStyle = '#f2f5fa';
        ctx.font = '11px "PingFang SC", sans-serif';
        ctx.fillText(lm.shortName, p.x, p.y + 18);
      }
    });

    if (canvas === this.canvas) {
      this.pinPositions = pins;
    }

    // Player marker & heading
    const pp = this._worldToMap(playerX, playerZ, w);
    ctx.save();
    ctx.translate(pp.x, pp.y);
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = '#38f2a2';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5.5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    return pins;
  }

  render(playerX, playerZ, playerYaw, checkedIds) {
    this.drawTo(this.canvas, playerX, playerZ, playerYaw, checkedIds, false);
  }
}
