import { POS } from './levels.js';

export function drawScene(ctx, x, y, w, h, active, time = 0) {
  const isDiff = (id) => {
    if (!active) return false;
    if (typeof active.has === 'function') return active.has(id);
    return Boolean(active[id]);
  };

  const tSec = (time || 0) / 1000;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // 1. DEEP DUSK SKY & MOON
  const skyGrad = ctx.createLinearGradient(x, y, x, y + h * 0.55);
  skyGrad.addColorStop(0, '#050a1a');
  skyGrad.addColorStop(0.4, '#1a1433');
  skyGrad.addColorStop(0.8, '#4a1e3c');
  skyGrad.addColorStop(1, '#c84e3a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, h * 0.55);

  // Crescent Moon
  ctx.save();
  ctx.translate(x + w * 0.82, y + h * 0.12);
  ctx.rotate(-0.2);
  ctx.fillStyle = '#fff9e6';
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(-w * 0.015, -w * 0.005, w * 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. STARS (More of them)
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 40; i++) {
    const si = (i * 137.5) % 1; // Pseudo-random but stable
    const sj = (i * 433.1) % 1;
    const sx = x + si * w;
    const sy = y + sj * h * 0.45;
    
    // Check if this is the diff star
    const distToDiffStar = Math.hypot(si - POS.star.x, sj - POS.star.y);
    if (distToDiffStar < 0.02 && isDiff('starGone')) continue;

    const twink = 1 + 0.5 * Math.sin(tSec * 2 + i);
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 * twink, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. CLOUDS
  ctx.fillStyle = 'rgba(60, 40, 70, 0.4)';
  for (let i = 0; i < 4; i++) {
    const cx = x + ((0.1 + i * 0.25 + tSec * 0.005) % 1.2 - 0.1) * w;
    const cy = y + (0.15 + (i % 2) * 0.1) * h;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.1, h * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. LIGHTHOUSE (POS.lighthouse, POS.stripe)
  const lhX = x + POS.lighthouse.x * w;
  const lhY = y + POS.lighthouse.y * h;
  const lhW = w * 0.05;
  const lhH = h * 0.3;

  // Beam
  ctx.save();
  ctx.translate(lhX, lhY - lhH);
  const beamAngle = Math.sin(tSec * 0.6) * 0.5 - 0.2;
  ctx.rotate(beamAngle);
  const beamGrad = ctx.createLinearGradient(0, 0, w * 0.6, 0);
  beamGrad.addColorStop(0, 'rgba(255, 255, 200, 0.9)');
  beamGrad.addColorStop(1, 'rgba(255, 255, 150, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.5, -h * 0.12);
  ctx.lineTo(w * 0.5, h * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tower
  ctx.fillStyle = '#eee';
  ctx.beginPath();
  ctx.moveTo(lhX - lhW * 0.5, lhY);
  ctx.lineTo(lhX - lhW * 0.35, lhY - lhH);
  ctx.lineTo(lhX + lhW * 0.35, lhY - lhH);
  ctx.lineTo(lhX + lhW * 0.5, lhY);
  ctx.fill();

  // Stripes
  ctx.fillStyle = '#b3001b';
  ctx.fillRect(lhX - lhW * 0.45, lhY - lhH * 0.75, lhW * 0.9, lhH * 0.2);
  if (!isDiff('stripeGone')) {
    ctx.fillRect(lhX - lhW * 0.5, lhY - lhH * 0.35, lhW * 1.0, lhH * 0.2);
  }

  // Cap
  ctx.fillStyle = '#111';
  ctx.fillRect(lhX - lhW * 0.45, lhY - lhH - h * 0.02, lhW * 0.9, h * 0.02);
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath();
  ctx.arc(lhX, lhY - lhH - h * 0.01, lhW * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 5. HARBOR HOUSES (Row of 4)
  const houseBaseX = x + POS.houses.x * w - w * 0.15;
  const houseBaseY = y + POS.houses.y * h;
  for (let i = 0; i < 4; i++) {
    const hX = houseBaseX + i * w * 0.08;
    const hY = houseBaseY;
    const hH = h * 0.1 + (i % 2) * h * 0.02;
    const hW = w * 0.06;

    // Body
    ctx.fillStyle = ['#2a2d3e', '#3e2a2a', '#2a3e2d', '#3e3a2a'][i];
    ctx.fillRect(hX, hY - hH, hW, hH);
    // Roof
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(hX - 5, hY - hH);
    ctx.lineTo(hX + hW / 2, hY - hH - 20);
    ctx.lineTo(hX + hW + 5, hY - hH);
    ctx.fill();

    // Windows
    const isTargetHouse = (Math.abs(hX + hW / 2 - (x + POS.window.x * w)) < w * 0.05);
    ctx.fillStyle = (isTargetHouse && isDiff('windowDark')) ? '#111' : '#ffcc33';
    ctx.fillRect(hX + 10, hY - hH + 10, 12, 12);
    ctx.fillStyle = '#ffcc33';
    ctx.fillRect(hX + hW - 22, hY - hH + 10, 12, 12);
  }

  // 6. WATER & REFLECTIONS
  const waterY = y + h * 0.55;
  const waterH = h * 0.45;
  const waterGrad = ctx.createLinearGradient(x, waterY, x, y + h);
  waterGrad.addColorStop(0, '#0c1a2b');
  waterGrad.addColorStop(1, '#02050a');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(x, waterY, w, waterH);

  // Sparkle reflections under houses and lantern
  const reflectionX = [houseBaseX + w * 0.12, x + POS.lantern.x * w];
  reflectionX.forEach(rx => {
    ctx.fillStyle = 'rgba(255, 204, 51, 0.2)';
    for (let j = 0; j < 10; j++) {
      const rw = (10 - j) * 4;
      const ry = waterY + 10 + j * 15 + Math.sin(tSec * 2 + j) * 5;
      ctx.fillRect(rx - rw / 2, ry, rw, 2);
    }
  });

  // 7. PIER SPANNING LOWER THIRD (POS.pier, POS.lantern, POS.cat, POS.crate)
  const pierY = y + h * 0.72;
  ctx.fillStyle = '#1a130f';
  ctx.fillRect(x + w * 0.1, pierY, w * 0.8, h * 0.06);
  // Posts
  for (let px = x + w * 0.15; px < x + w * 0.9; px += w * 0.1) {
    ctx.fillStyle = '#111';
    ctx.fillRect(px, pierY + h * 0.06, w * 0.02, h * 0.2);
  }

  // Lantern (POS.lantern)
  if (!isDiff('lanternGone')) {
    const lantX = x + POS.lantern.x * w;
    const lantY = y + POS.lantern.y * h;
    ctx.fillStyle = '#222';
    ctx.fillRect(lantX - 2, lantY - h * 0.1, 4, h * 0.1);
    ctx.fillStyle = '#ffaa00';
    ctx.beginPath();
    ctx.arc(lantX, lantY - h * 0.1, 8, 0, Math.PI * 2);
    ctx.fill();
    const lGlow = ctx.createRadialGradient(lantX, lantY - h * 0.1, 2, lantX, lantY - h * 0.1, 40);
    lGlow.addColorStop(0, 'rgba(255, 170, 0, 0.6)');
    lGlow.addColorStop(1, 'rgba(255, 170, 0, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lantX, lantY - h * 0.1, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cat (POS.cat)
  const catX = (isDiff('catMoved') ? POS.cat.x + 0.1 : POS.cat.x) * w + x;
  const catY = y + POS.cat.y * h;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(catX, catY - 10, 10, 15, 0, 0, Math.PI * 2); // Body
  ctx.fill();
  ctx.beginPath();
  ctx.arc(catX, catY - 25, 8, 0, Math.PI * 2); // Head
  ctx.fill();
  ctx.beginPath(); // Ears
  ctx.moveTo(catX - 6, catY - 28); ctx.lineTo(catX - 3, catY - 35); ctx.lineTo(catX, catY - 28);
  ctx.moveTo(catX + 6, catY - 28); ctx.lineTo(catX + 3, catY - 35); ctx.lineTo(catX, catY - 28);
  ctx.fill();

  // Crates (POS.crate)
  const crX = x + POS.crate.x * w;
  const crY = y + POS.crate.y * h;
  ctx.fillStyle = '#4a3222';
  ctx.fillRect(crX - 20, crY - 40, 40, 40);
  if (isDiff('extraCrate')) {
    ctx.fillStyle = '#5a4232';
    ctx.fillRect(crX + 25, crY - 35, 35, 35);
  }

  // 8. SAILBOATS (POS.sail, POS.flag, POS.boatStripe)
  const boatX = x + POS.boatStripe.x * w;
  const boatY = y + POS.boatStripe.y * h;
  
  // Hull
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.moveTo(boatX - 60, boatY); ctx.lineTo(boatX + 80, boatY);
  ctx.lineTo(boatX + 50, boatY + 30); ctx.lineTo(boatX - 40, boatY + 30);
  ctx.closePath();
  ctx.fill();
  // Stripe
  ctx.fillStyle = isDiff('boatStripe') ? '#00f2ff' : '#ff3366';
  ctx.fillRect(boatX - 45, boatY + 8, 110, 6);

  // Mast & Sail
  ctx.fillStyle = '#111';
  ctx.fillRect(boatX + 10, boatY - 120, 4, 120);
  const sX = x + POS.sail.x * w;
  const sY = y + POS.sail.y * h;
  ctx.fillStyle = isDiff('sailColor') ? '#48cae4' : '#e63946';
  ctx.beginPath();
  ctx.moveTo(boatX + 12, boatY - 110);
  ctx.lineTo(sX - 30, sY + 30);
  ctx.lineTo(boatX + 12, sY + 30);
  ctx.fill();

  // Flag
  const fX = x + POS.flag.x * w;
  const fY = y + POS.flag.y * h;
  ctx.fillStyle = isDiff('flagColor') ? '#ffbe0b' : '#fb5607';
  ctx.beginPath();
  ctx.moveTo(boatX + 14, fY - 15);
  ctx.lineTo(fX + 40, fY);
  ctx.lineTo(boatX + 14, fY + 15);
  ctx.fill();

  // Second Sailboat (Larger)
  const b2X = x + w * 0.58;
  const b2Y = y + h * 0.52;
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.moveTo(b2X - 40, b2Y); ctx.lineTo(b2X + 40, b2Y);
  ctx.lineTo(b2X + 25, b2Y + 15); ctx.lineTo(b2X - 20, b2Y + 15);
  ctx.fill();
  ctx.fillStyle = '#f1faee';
  ctx.beginPath();
  ctx.moveTo(b2X, b2Y - 50); ctx.lineTo(b2X - 30, b2Y - 5); ctx.lineTo(b2X, b2Y - 5);
  ctx.fill();

  // 9. BIRDS (POS.bird)
  const drawGull = (gx, gy) => {
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx - 8, gy, 8, Math.PI * 1.2, Math.PI * 1.9);
    ctx.arc(gx + 8, gy, 8, Math.PI * 1.1, Math.PI * 1.8);
    ctx.stroke();
  };
  const bX = x + POS.bird.x * w;
  const bY = y + POS.bird.y * h;
  drawGull(bX - 40, bY - 20);
  drawGull(bX + 50, bY + 10);
  if (isDiff('extraBird')) drawGull(bX, bY);

  // 10. FOREGROUND ROCKS
  ctx.fillStyle = '#0a0a0a';
  // Left Rocks
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.15, y + h);
  ctx.lineTo(x + w * 0.08, y + h * 0.85); ctx.lineTo(x, y + h * 0.8);
  ctx.fill();
  // Right Rocks
  ctx.beginPath();
  ctx.moveTo(x + w, y + h); ctx.lineTo(x + w * 0.8, y + h);
  ctx.lineTo(x + w * 0.9, y + h * 0.88); ctx.lineTo(x + w, y + h * 0.82);
  ctx.fill();

  drawEnrichmentHelper(ctx, x, y, w, h, tSec);
  ctx.restore();
}

function drawEnrichmentHelper(ctx, x, y, w, h, tSec) {
  // Vignette
  const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.3, x + w / 2, y + h / 2, w * 0.7);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);
  
  // Atmosphere haze
  ctx.fillStyle = 'rgba(100, 150, 255, 0.03)';
  ctx.fillRect(x, y, w, h);
}
