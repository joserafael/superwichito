import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')];
}

/**
 * Procedural wood grain texture + bump map for the bridge planks and posts.
 */
export function createWoodTextures(baseHex = '#a66a38', grainHex = '#6e401b') {
  const [canvas, ctx] = makeCanvas(256, 256);
  const [bumpCanvas, bCtx] = makeCanvas(256, 256);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // Longitudinal wood fibers
  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * 256;
    const alpha = 0.08 + ((i * 37) % 10) * 0.02;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) {
      const wave = Math.sin(x * 0.04 + i * 0.7) * 2.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
    bCtx.globalAlpha = 0.35;
    bCtx.lineWidth = 1.5;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) {
      const wave = Math.sin(x * 0.04 + i * 0.7) * 2.5;
      bCtx.lineTo(x, y + wave);
    }
    bCtx.stroke();
  }

  // Subtle wood knots
  ctx.globalAlpha = 0.25;
  bCtx.globalAlpha = 0.45;
  for (const [kx, ky, kr] of [
    [68, 72, 10],
    [190, 178, 8]
  ]) {
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(kx, ky, kr * 1.6, kr * 0.7, 0.1, 0, Math.PI * 2);
    ctx.stroke();

    bCtx.strokeStyle = '#404040';
    bCtx.beginPath();
    bCtx.ellipse(kx, ky, kr * 1.6, kr * 0.7, 0.1, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Plank edge bevel & nail heads
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#3b210c';
  ctx.fillRect(0, 0, 256, 5);
  ctx.fillRect(0, 251, 256, 5);

  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#2d3138';
  for (const nx of [18, 238]) {
    for (const ny of [22, 234]) {
      ctx.beginPath();
      ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Procedural water normal-like bump & color shimmer texture for Lake Maracaibo.
 */
export function createWaterBumpTexture() {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 8) {
    for (let x = 0; x < 256; x += 8) {
      const v =
        128 +
        Math.sin(x * 0.098 + y * 0.049) * 38 +
        Math.cos(y * 0.123 - x * 0.049) * 32;
      const c = Math.max(0, Math.min(255, Math.round(v)));
      ctx.fillStyle = `rgb(${c},${c},${c})`;
      ctx.fillRect(x, y, 8, 8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 14);
  return tex;
}

/**
 * Procedural fish scales texture tinted by fish color.
 */
export function createFishScaleTexture(colorHex) {
  const [canvas, ctx] = makeCanvas(256, 256);
  const base = new THREE.Color(colorHex);
  const lighter = base.clone().offsetHSL(0, -0.05, 0.14);
  const darker = base.clone().offsetHSL(0, 0.05, -0.14);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);

  const r = 18;
  for (let row = 0; row < 18; row++) {
    for (let col = -1; col < 10; col++) {
      const cx = col * r * 1.6 + (row % 2) * r * 0.8;
      const cy = row * r * 0.85;

      const grad = ctx.createRadialGradient(cx, cy - 3, 2, cx, cy, r);
      grad.addColorStop(0, `#${lighter.getHexString()}`);
      grad.addColorStop(0.7, `#${base.getHexString()}`);
      grad.addColorStop(1, `#${darker.getHexString()}`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255,255,255,0.18)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.82, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Procedural sky dome gradient texture.
 */
export function createSkyTexture() {
  const [canvas, ctx] = makeCanvas(32, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1e7be6');
  grad.addColorStop(0.45, '#59b9ff');
  grad.addColorStop(0.78, '#b5ebff');
  grad.addColorStop(1, '#fff3d6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural ground speckle texture for grass/sand.
 */
export function createGroundTexture(baseHex, accentHex) {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = accentHex;
  for (let i = 0; i < 220; i++) {
    const x = (i * 53) % 128;
    const y = (i * 97) % 128;
    const s = 1 + (i % 3);
    ctx.globalAlpha = 0.18 + (i % 4) * 0.05;
    ctx.fillRect(x, y, s, s);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}
