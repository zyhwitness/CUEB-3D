import * as THREE from 'three';

// 暖灰褐花岗岩干挂石材贴图（还原首经贸北门真实石材拼缝质感）
export function createGraniteTexture(baseHex = '#968778', groutHex = '#6e6257') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle granite speckle grain
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const bright = Math.random() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,248,236,0.08)' : 'rgba(42,35,28,0.10)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Dry-hung stone panel grid joints
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 2;
  const cols = 4;
  const rows = 4;
  for (let r = 0; r <= rows; r++) {
    const y = (r * 256) / rows;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let c = 0; c <= cols; c++) {
    const x = (c * 256) / cols;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// 透明底立体烫金书法大字（直接贴合在石材门楣或建筑外立面上，还原真实校门效果）
export function createGoldLetteringTexture(text, options = {}) {
  const {
    width = 1024,
    height = 192,
    fontSize = 86,
    letterSpacing = 22,
    colorTop = '#fff1b8',
    colorMid = '#d8a641',
    colorBot = '#9b6e1c'
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, width, height);
  ctx.font = `700 ${fontSize}px "Kaiti SC", "STKaiti", "Songti SC", "STSong", "PingFang SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = Array.from(text);
  const charWidths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = charWidths.reduce((a, b) => a + b, 0) + letterSpacing * Math.max(0, chars.length - 1);
  let curX = (width - totalW) / 2;
  const cy = height / 2;

  const grad = ctx.createLinearGradient(0, cy - fontSize * 0.45, 0, cy + fontSize * 0.45);
  grad.addColorStop(0, colorTop);
  grad.addColorStop(0.5, colorMid);
  grad.addColorStop(1, colorBot);

  chars.forEach((ch, idx) => {
    const cx = curX + charWidths[idx] / 2;
    // Soft carved drop shadow on stone
    ctx.fillStyle = 'rgba(28, 22, 16, 0.55)';
    ctx.fillText(ch, cx + 3, cy + 4);
    // Metallic gold face
    ctx.fillStyle = grad;
    ctx.fillText(ch, cx, cy);
    // Subtle dark bronze rim
    ctx.strokeStyle = 'rgba(110, 74, 18, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeText(ch, cx, cy);
    curX += charWidths[idx] + letterSpacing;
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSignTexture(text, options = {}) {
  const {
    width = 512,
    height = 128,
    bgColor = '#7d282b',
    borderColor = '#e2be76',
    textColor = '#fff7e2',
    fontSize = 48,
    subtitle = ''
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, width - 10, height - 10);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtitle) {
    ctx.font = `bold ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillText(text, width / 2, height * 0.4);
    ctx.font = `500 ${Math.round(fontSize * 0.42)}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = '#f2d99b';
    ctx.fillText(subtitle, width / 2, height * 0.75);
  } else {
    ctx.font = `bold ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillText(text, width / 2, height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWindowTexture(isNight = false, accentHex = '#2c4a69', wallHex = '#d8d2c7') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Horizontal concrete/stone spandrel bands between floors
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  const cols = 4;
  const rows = 4;
  const padX = 10;
  const padY = 18;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    // Subtle floor sill line
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, r * cellH + cellH - 4, 256, 3);

    for (let c = 0; c < cols; c++) {
      const lit = isNight && ((r * 3 + c * 5) % 3 !== 0);
      const wx = c * cellW + padX / 2;
      const wy = r * cellH + padY / 2;
      const ww = cellW - padX;
      const wh = cellH - padY;

      if (lit) {
        ctx.fillStyle = '#ffd984';
      } else {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, accentHex);
        g.addColorStop(1, '#1d3247');
        ctx.fillStyle = g;
      }
      ctx.fillRect(wx, wy, ww, wh);

      // Window frame & center mullion
      ctx.strokeStyle = 'rgba(240,244,248,0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy);
      ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createRoadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#363b45';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 48 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = 'rgba(245, 245, 245, 0.82)';
  ctx.fillRect(124, 24, 8, 92);
  ctx.fillRect(124, 154, 8, 92);

  ctx.fillStyle = 'rgba(235, 215, 165, 0.55)';
  ctx.fillRect(10, 0, 4, 256);
  ctx.fillRect(242, 0, 4, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
