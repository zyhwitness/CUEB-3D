import { CAMPUS_BOUNDS, LANDMARKS } from '../data/campusData.js';

export class Minimap {
  constructor(canvas, onTeleport) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTeleport = onTeleport;
    this.pinPositions = [];

    this.canvas.addEventListener('click', (e) => this._handleClick(e, this.canvas));
  }

  _worldToMap(wx, wz, w, h = w) {
    const pad = 14;
    const usableW = w - pad * 2;
    const usableH = h - pad * 2;
    const nx = (wx - CAMPUS_BOUNDS.minX) / (CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX);
    const nz = (wz - CAMPUS_BOUNDS.minZ) / (CAMPUS_BOUNDS.maxZ - CAMPUS_BOUNDS.minZ);
    return {
      x: pad + nx * usableW,
      y: pad + nz * usableH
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
    const toMap = (wx, wz) => this._worldToMap(wx, wz, w, h);

    ctx.fillStyle = '#111927';
    ctx.fillRect(0, 0, w, h);

    // Main campus block (-114..106, -120..128)
    const cTL = toMap(-114, -120);
    const cBR = toMap(106, 128);
    ctx.fillStyle = '#1d2f27';
    ctx.fillRect(cTL.x, cTL.y, cBR.x - cTL.x, cBR.y - cTL.y);

    // Qizhu (SW) & Saiou (E) annex compounds
    const qTL = toMap(-188, 52);
    const qBR = toMap(-134, 114);
    ctx.fillStyle = '#1b2c25';
    ctx.fillRect(qTL.x, qTL.y, qBR.x - qTL.x, qBR.y - qTL.y);

    const sTL = toMap(126, -10);
    const sBR = toMap(186, 36);
    ctx.fillRect(sTL.x, sTL.y, sBR.x - sTL.x, sBR.y - sTL.y);

    const drawLine = (x1, z1, x2, z2, width, color) => {
      const p1 = toMap(x1, z1);
      const p2 = toMap(x2, z2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    };

    // Perimeter city roads (首经贸北路, 首经贸南路, 樊羊路, 芳菲路, 首经贸中街)
    const outerW = showLabels ? 6 : 3;
    drawLine(-190, -132, 190, -132, outerW, '#3b485e');
    drawLine(-190, 136, 190, 136, outerW, '#3b485e');
    drawLine(-124, -132, -124, 136, outerW, '#3b485e');
    drawLine(116, -132, 116, 136, outerW, '#3b485e');
    drawLine(116, 46, 190, 46, showLabels ? 4.5 : 2.2, '#3b485e');

    // Internal main arteries: 光华路 & 枣林路 & 金台路 & 博远路
    const mainW = showLabels ? 4.5 : 2.2;
    const subW = showLabels ? 2.5 : 1.3;
    drawLine(-124, 42, 116, 42, mainW, '#5a6b85');   // 光华路
    drawLine(40, -100, 40, 136, mainW, '#5a6b85');   // 枣林路
    drawLine(-22, -118, -22, 42, subW, '#4c5c75');   // 金台路
    drawLine(-36, 42, -36, 132, subW, '#4c5c75');    // 博远路
    drawLine(-12, -92, 40, -92, subW, '#46556c');    // 诚明/慎思路
    drawLine(-52, -58, 40, -58, subW, '#46556c');    // 行知路
    drawLine(-76, -18, 40, -18, subW, '#46556c');    // 春华路
    drawLine(-106, 104, 40, 104, subW, '#46556c');   // 博纳路

    // Stadium (NE)
    const stTL = toMap(63, -67);
    const stBR = toMap(97, -1);
    ctx.fillStyle = '#8a3931';
    ctx.fillRect(stTL.x, stTL.y, stBR.x - stTL.x, stBR.y - stTL.y);
    const ptTL = toMap(69, -59);
    const ptBR = toMap(91, -9);
    ctx.fillStyle = '#2f7a3e';
    ctx.fillRect(ptTL.x, ptTL.y, ptBR.x - ptTL.x, ptBR.y - ptTL.y);

    // 青春广场 (circle east of Library)
    const qc = toMap(22, -38);
    ctx.fillStyle = '#336b43';
    ctx.beginPath();
    ctx.arc(qc.x, qc.y, showLabels ? 14 : 6, 0, Math.PI * 2);
    ctx.fill();

    // Road name labels on full map
    if (showLabels) {
      ctx.fillStyle = '#8d9cb8';
      ctx.font = '10px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      const rn = toMap(0, -132);
      ctx.fillText('首经贸北路', rn.x, rn.y - 6);
      const rs = toMap(-20, 136);
      ctx.fillText('首经贸南路', rs.x, rs.y + 12);
      const rg = toMap(-65, 42);
      ctx.fillText('光华路', rg.x, rg.y - 6);
      const rzl = toMap(40, 10);
      ctx.fillText('枣林路', rzl.x + 18, rzl.y);
    }

    // Landmarks
    const pins = [];
    LANDMARKS.forEach((lm) => {
      const p = toMap(lm.x, lm.z);
      pins.push({ mx: p.x, my: p.y, landmark: lm });
      const checked = checkedIds.includes(lm.id);

      ctx.beginPath();
      ctx.arc(p.x, p.y, showLabels ? 9.5 : 6, 0, Math.PI * 2);
      ctx.fillStyle = checked ? '#e8a838' : '#35496b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = checked ? '#16120a' : '#eaf0fa';
      ctx.font = `bold ${showLabels ? 10 : 7.5}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(lm.index), p.x, p.y + 0.5);

      if (showLabels) {
        ctx.fillStyle = '#f2f5fa';
        ctx.font = '10.5px "PingFang SC", sans-serif';
        ctx.fillText(lm.shortName, p.x, p.y + 16);
      }
    });

    if (canvas === this.canvas) {
      this.pinPositions = pins;
    }

    // Player marker & heading
    const pp = toMap(playerX, playerZ);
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
