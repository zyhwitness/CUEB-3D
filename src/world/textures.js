import * as THREE from 'three';

export function createSignTexture(text, options = {}) {
  const {
    width = 512,
    height = 128,
    bgColor = '#8d242b',
    borderColor = '#e6c27a',
    textColor = '#fff6dc',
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
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, width - 12, height - 12);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtitle) {
    ctx.font = `bold ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillText(text, width / 2, height * 0.4);
    ctx.font = `500 ${Math.round(fontSize * 0.44)}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = '#f2d99b';
    ctx.fillText(subtitle, width / 2, height * 0.74);
  } else {
    ctx.font = `bold ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillText(text, width / 2, height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWindowTexture(isNight = false, accentHex = '#2a3d54') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8bfb2';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 4;
  const rows = 4;
  const padX = 12;
  const padY = 14;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = isNight && ((r * 3 + c * 5) % 3 !== 0);
      ctx.fillStyle = lit ? '#ffd984' : accentHex;
      ctx.fillRect(c * cellW + padX / 2, r * cellH + padY / 2, cellW - padX, cellH - padY);

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(c * cellW + padX / 2, r * cellH + padY / 2, cellW - padX, cellH - padY);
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

  ctx.fillStyle = '#333740';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle asphalt grain
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 45 + Math.floor(Math.random() * 25);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Center dashed line
  ctx.fillStyle = 'rgba(245, 245, 245, 0.82)';
  ctx.fillRect(124, 24, 8, 92);
  ctx.fillRect(124, 154, 8, 92);

  // Edge lines
  ctx.fillStyle = 'rgba(235, 215, 165, 0.55)';
  ctx.fillRect(10, 0, 4, 256);
  ctx.fillRect(242, 0, 4, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
