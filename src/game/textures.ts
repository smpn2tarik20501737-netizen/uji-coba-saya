import * as THREE from 'three';

export function createTrackTexture(
  baseHex: string,
  neonPrimary: string,
  neonSecondary: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base road gradient
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt / tech grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Outer edge neon stripes
  ctx.fillStyle = neonPrimary;
  ctx.fillRect(0, 0, 18, 512);
  ctx.fillRect(494, 0, 18, 512);

  // Inner subtle edge glow
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(4, 0, 5, 512);
  ctx.fillRect(503, 0, 5, 512);

  // Two lane divider dashed glowing lines (3 lanes: 0..170, 170..341, 341..512)
  const laneXs = [171, 341];
  for (const lx of laneXs) {
    ctx.fillStyle = neonSecondary;
    for (let y = 16; y < 512; y += 64) {
      ctx.fillRect(lx - 4, y, 8, 36);
    }
  }

  // Subtle speed chevrons down center of each lane
  const centers = [85, 256, 427];
  ctx.strokeStyle = `${neonPrimary}44`;
  ctx.lineWidth = 5;
  for (const cx of centers) {
    for (let y = 64; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(cx - 26, y + 18);
      ctx.lineTo(cx, y - 10);
      ctx.lineTo(cx + 26, y + 18);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export type VisorExpression = 'normal' | 'boost' | 'hit' | 'victory' | 'defeat';

export function createVisorTexture(
  glowColor: string,
  expression: VisorExpression
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Dark digital visor screen
  ctx.fillStyle = '#070C18';
  ctx.fillRect(0, 0, 256, 128);

  // Scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < 128; y += 6) {
    ctx.fillRect(0, y, 256, 2);
  }

  ctx.strokeStyle = glowColor;
  ctx.fillStyle = glowColor;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 14;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';

  if (expression === 'normal') {
    // Expressive glowing futuristic eyes + friendly smile arc
    ctx.beginPath();
    ctx.roundRect(42, 34, 52, 42, 16);
    ctx.roundRect(162, 34, 52, 42, 16);
    ctx.fill();
    // Bright white pupil glint
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(76, 48, 7, 0, Math.PI * 2);
    ctx.arc(196, 48, 7, 0, Math.PI * 2);
    ctx.fill();
    // Small digital smile
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 86, 20, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (expression === 'boost') {
    // Fierce determined chevron eyes > <
    ctx.beginPath();
    ctx.moveTo(40, 36);
    ctx.lineTo(96, 56);
    ctx.lineTo(40, 76);
    ctx.moveTo(216, 36);
    ctx.lineTo(160, 56);
    ctx.lineTo(216, 76);
    ctx.stroke();
    // Energy mouth bar
    ctx.fillRect(92, 92, 72, 12);
  } else if (expression === 'hit') {
    // Shocked X eyes in red-orange
    ctx.strokeStyle = '#FF3B30';
    ctx.shadowColor = '#FF3B30';
    ctx.beginPath();
    ctx.moveTo(46, 34);
    ctx.lineTo(90, 78);
    ctx.moveTo(90, 34);
    ctx.lineTo(46, 78);
    ctx.moveTo(166, 34);
    ctx.lineTo(210, 78);
    ctx.moveTo(210, 34);
    ctx.lineTo(166, 78);
    ctx.stroke();
  } else if (expression === 'victory') {
    // Happy curved ^ ^ eyes + wide grin
    ctx.beginPath();
    ctx.arc(68, 66, 26, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(188, 66, 26, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 76, 28, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (expression === 'defeat') {
    // Funny dizzy spiral / wavy eyes + crooked mouth
    ctx.strokeStyle = '#FACC15';
    ctx.shadowColor = '#FACC15';
    ctx.lineWidth = 7;
    [68, 188].forEach((cx) => {
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.3) {
        const r = a * 2.1;
        const x = cx + Math.cos(a) * r;
        const y = 54 + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(96, 102);
    ctx.quadraticCurveTo(128, 84, 160, 102);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createBuildingWindowTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0B132B';
  ctx.fillRect(0, 0, 128, 256);

  for (let y = 10; y < 248; y += 22) {
    for (let x = 10; x < 118; x += 26) {
      const lit = Math.random() > 0.3;
      if (lit) {
        ctx.fillStyle = Math.random() > 0.25 ? accentHex : '#E0F2FE';
        ctx.fillRect(x, y, 16, 11);
      } else {
        ctx.fillStyle = '#14213D';
        ctx.fillRect(x, y, 16, 11);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
