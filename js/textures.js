import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMarbleTexture(repeatX = 12, repeatY = 10) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');

  // Warm cream base
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile grid (2x2 tiles per texture)
  const tile = 256;
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      const shade = (gx + gy) % 2 === 0 ? '#f3ede1' : '#eae2d1';
      ctx.fillStyle = shade;
      ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);

      // Gold diamond inlay at corners
      ctx.fillStyle = 'rgba(202, 162, 86, 0.35)';
      ctx.beginPath();
      ctx.moveTo(gx * tile + tile / 2, gy * tile + 12);
      ctx.lineTo(gx * tile + tile / 2 + 12, gy * tile + 24);
      ctx.lineTo(gx * tile + tile / 2, gy * tile + 36);
      ctx.lineTo(gx * tile + tile / 2 - 12, gy * tile + 24);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Marble veins
  ctx.strokeStyle = 'rgba(178, 164, 140, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (Math.random() - 0.5) * 90;
      y += (Math.random() - 0.3) * 60;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Grout lines
  ctx.strokeStyle = 'rgba(155, 140, 118, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 509, 509);
  ctx.beginPath();
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.stroke();

  return finalizeTexture(c, repeatX, repeatY);
}

export function createCarpetTexture(repeatX = 14, repeatY = 12, baseHex = '#6b1d2b', accentHex = '#c9a155') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven grain
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }

  // Ornamental diamond lattice
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 12); ctx.lineTo(244, 128); ctx.lineTo(128, 244); ctx.lineTo(12, 128); ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(128, 52); ctx.lineTo(204, 128); ctx.lineTo(128, 204); ctx.lineTo(52, 128); ctx.closePath();
  ctx.stroke();

  ctx.globalAlpha = 0.4;
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(128, 128, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  return finalizeTexture(c, repeatX, repeatY);
}

export function createWoodTexture(repeatX = 6, repeatY = 6, light = '#9b6b43', dark = '#7e5230') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 256, 256);

  const planks = 8;
  const ph = 256 / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? light : dark;
    ctx.fillRect(0, i * ph, 256, ph - 1);

    // Wood grain streaks
    ctx.strokeStyle = 'rgba(42, 22, 8, 0.16)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 5; g++) {
      ctx.beginPath();
      const yy = i * ph + (g + 0.5) * (ph / 5);
      ctx.moveTo(0, yy);
      ctx.bezierCurveTo(80, yy + 3, 170, yy - 3, 256, yy);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(30, 15, 5, 0.45)';
    ctx.fillRect(0, i * ph + ph - 1.5, 256, 1.5);
    const splitX = ((i * 83) % 210) + 20;
    ctx.fillRect(splitX, i * ph, 1.5, ph);
  }
  return finalizeTexture(c, repeatX, repeatY);
}

export function createWallTexture(repeatX = 6, repeatY = 1, upperColor = '#f4efe4', wainscotColor = '#dfd3be') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  // Upper plaster wall
  ctx.fillStyle = upperColor;
  ctx.fillRect(0, 0, 256, 168);

  // Subtle vertical luxury wallpaper stripe
  ctx.fillStyle = 'rgba(186, 155, 100, 0.09)';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 12, 168);
  }

  // Gold chair rail molding
  ctx.fillStyle = '#c8a35a';
  ctx.fillRect(0, 165, 256, 8);

  // Lower wainscoting paneling
  ctx.fillStyle = wainscotColor;
  ctx.fillRect(0, 173, 256, 83);
  ctx.strokeStyle = 'rgba(120, 96, 66, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 184, 100, 56);
  ctx.strokeRect(142, 184, 100, 56);

  // Baseboard
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(0, 244, 256, 12);

  return finalizeTexture(c, repeatX, repeatY);
}

export function createExteriorFacadeTexture(repeatX = 8, repeatY = 3) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7dfd0';
  ctx.fillRect(0, 0, 256, 256);

  // Stone blocks
  ctx.strokeStyle = 'rgba(130, 118, 98, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const offset = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, repeatX, repeatY);
}

export function createWaterTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1fb5c9';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 10 + Math.random() * 28;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
    grad.addColorStop(0, 'rgba(180, 250, 255, 0.45)');
    grad.addColorStop(1, 'rgba(31, 181, 201, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, 4, 4);
}

export function createSignTexture(title, subtitle = '', bg = '#1b1610', fg = '#f6d687') {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = fg;
  ctx.font = 'bold 42px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 82);

  if (subtitle) {
    ctx.fillStyle = '#e8dec8';
    ctx.font = '600 22px "Segoe UI", sans-serif';
    ctx.fillText(subtitle, 256, 114);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRoomPlaqueTexture(roomNumber, tierText = 'DELUXE') {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1f1810';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#dfba68';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = '#f8df9b';
  ctx.font = 'bold 56px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(roomNumber), 128, 68);

  ctx.fillStyle = '#cbb992';
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.fillText(tierText, 128, 102);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPaintingTexture(variant = 0) {
  const c = makeCanvas(256, 192);
  const ctx = c.getContext('2d');

  const palettes = [
    ['#1d3557', '#e76f51', '#f4a261', '#e9c46a'],
    ['#264653', '#2a9d8f', '#e9c46a', '#f4a261'],
    ['#3d2c56', '#9b5de5', '#f15bb5', '#fee440'],
    ['#1b4332', '#40916c', '#95d5b2', '#d8f3dc'],
  ];
  const p = palettes[variant % palettes.length];
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, p[0]);
  grad.addColorStop(0.55, p[1]);
  grad.addColorStop(1, p[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  // Sun / moon
  ctx.fillStyle = p[3];
  ctx.beginPath();
  ctx.arc(185, 58, 26, 0, Math.PI * 2);
  ctx.fill();

  // Abstract mountain/horizon silhouettes
  ctx.fillStyle = 'rgba(15, 20, 30, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 192);
  ctx.lineTo(0, 128);
  ctx.lineTo(68, 92);
  ctx.lineTo(135, 134);
  ctx.lineTo(205, 86);
  ctx.lineTo(256, 125);
  ctx.lineTo(256, 192);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloatingIconTexture(emoji, bgColor = '#1a1e2e', borderColor = '#f2c96b') {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');

  ctx.beginPath();
  ctx.arc(64, 64, 54, 0, Math.PI * 2);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.font = '56px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 64, 68);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
