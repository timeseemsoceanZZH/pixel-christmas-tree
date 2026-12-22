/**
 * Hero Stardew-style 2D Pixel Christmas Tree with crimson scalloped tree skirt,
 * tiered snow-dusted boughs, twinkling lights, multicolor baubles, candy canes,
 * golden 5-pointed star topper, star burst ring, swirling pastel ribbon, and diagonal rainbow shimmer.
 */

function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class PixelChristmasTree {
  constructor() {
    this.width = 96;
    this.height = 114;
    this.offscreen = document.createElement('canvas');
    this.offscreen.width = this.width;
    this.offscreen.height = this.height;
    this.lights = [];
    this.baubles = [];
    this._bakeStaticTree();
  }

  _bakeStaticTree() {
    const ctx = this.offscreen.getContext('2d');
    const cx = Math.floor(this.width / 2);
    const baseY = this.height - 14;
    const rand = seeded(20261224);

    // ---- 1. Crimson Circular Tree Skirt with Cream/Gold Trim ----
    const skirtRx = 31;
    const skirtRy = 8;
    for (let dy = -skirtRy - 1; dy <= skirtRy + 1; dy++) {
      for (let dx = -skirtRx - 1; dx <= skirtRx + 1; dx++) {
        const d = (dx * dx) / (skirtRx * skirtRx) + (dy * dy) / (skirtRy * skirtRy);
        if (d > 1.12) continue;
        if (d > 0.96) {
          ctx.fillStyle = '#1a1b33';
        } else if (d > 0.82) {
          ctx.fillStyle = (dx + dy) % 2 === 0 ? '#f6efe4' : '#e6cf99';
        } else if (d > 0.72) {
          ctx.fillStyle = '#b9313d';
        } else {
          ctx.fillStyle = dy < 0 ? '#8c202d' : '#a82a38';
        }
        ctx.fillRect(cx + dx, baseY + 3 + dy, 1, 1);
      }
    }

    // ---- 2. Warm Wooden Trunk ----
    ctx.fillStyle = '#1a1b33';
    ctx.fillRect(cx - 5, baseY - 8, 11, 12);
    ctx.fillStyle = '#6c3e26';
    ctx.fillRect(cx - 4, baseY - 7, 9, 10);
    ctx.fillStyle = '#8b5435';
    ctx.fillRect(cx - 3, baseY - 7, 4, 9);
    ctx.fillStyle = '#4e2b1a';
    ctx.fillRect(cx + 2, baseY - 7, 3, 9);

    // ---- 3. 6 Lush Tiered Conifer Boughs ----
    const tiers = [
      { topY: baseY - 82, h: 15, topW: 1, botW: 10 },
      { topY: baseY - 70, h: 16, topW: 5, botW: 16 },
      { topY: baseY - 57, h: 17, topW: 9, botW: 22 },
      { topY: baseY - 43, h: 18, topW: 13, botW: 28 },
      { topY: baseY - 29, h: 18, topW: 17, botW: 34 },
      { topY: baseY - 16, h: 14, topW: 22, botW: 38 },
    ];

    const occupied = new Set();

    tiers.forEach((tier, tIdx) => {
      for (let row = 0; row < tier.h; row++) {
        const u = row / Math.max(1, tier.h - 1);
        const rawHalfW = tier.topW + (tier.botW - tier.topW) * Math.pow(u, 0.92);
        const edgeJitter = row === tier.h - 1 ? 1 : Math.round(Math.sin(row * 1.9 + tIdx) * 0.7);
        const halfW = Math.round(rawHalfW + edgeJitter);
        const py = tier.topY + row;

        // Crisp dark indigo silhouette outline
        ctx.fillStyle = '#15192e';
        ctx.fillRect(cx - halfW - 1, py, (halfW + 1) * 2 + 1, 1);

        for (let dx = -halfW; dx <= halfW; dx++) {
          const normX = dx / Math.max(1, halfW);
          const isBottomBough = row >= tier.h - 2;
          // Scalloped pine branch droop along bottom edge of each tier
          if (isBottomBough && Math.abs(dx) % 5 === 2 && row === tier.h - 1) {
            ctx.fillStyle = '#15192e';
            ctx.fillRect(cx + dx, py, 1, 1);
            continue;
          }

          // Multi-tone Stardew emerald foliage shading (warm-lit upper-left, deeper forest right/bottom)
          const noise = rand();
          let col = '#2c6c4e';
          if (row <= 1 && tIdx > 0) {
            col = '#1a4234'; // Under-tier shadow
          } else if (normX < -0.25 && u < 0.75) {
            col = noise > 0.35 ? '#489968' : '#5cb37c';
          } else if (normX > 0.38) {
            col = noise > 0.4 ? '#1e4f3c' : '#266147';
          } else {
            col = noise > 0.65 ? '#3e8a5e' : noise > 0.25 ? '#2d6e4f' : '#235841';
          }

          // Frosted snow-dusted pine branch tips near outer bottom edges
          if (row >= tier.h - 3 && Math.abs(normX) > 0.68 && noise > 0.32) {
            col = row === tier.h - 2 ? '#e6f0ff' : '#bfd4f2';
          }

          ctx.fillStyle = col;
          ctx.fillRect(cx + dx, py, 1, 1);
          occupied.add(`${cx + dx},${py}`);
        }
      }
    });

    // ---- 4. Draped Golden Garland Swags ----
    const garRows = [baseY - 64, baseY - 50, baseY - 35, baseY - 21, baseY - 9];
    garRows.forEach((gy, idx) => {
      const span = 10 + idx * 6;
      for (let dx = -span; dx <= span; dx++) {
        const u = dx / Math.max(1, span);
        const sag = Math.round((1 - u * u) * (3 + idx * 0.5));
        const py = gy + sag;
        if (!occupied.has(`${cx + dx},${py}`)) continue;
        ctx.fillStyle = dx % 2 === 0 ? '#f6d57a' : '#d6a449';
        ctx.fillRect(cx + dx, py, 1, 1);
        if (dx % 4 === 0) {
          this.lights.push({
            x: cx + dx,
            y: py + 1,
            color: ['#ffe885', '#ff8099', '#7ef2ff', '#a8ff9e', '#ffb86c'][(idx + Math.abs(dx)) % 5],
            phase: rand() * Math.PI * 2,
          });
        }
      }
    });

    // ---- 5. Pixel Baubles, Bows & Candy Canes ----
    const baubleColors = [
      ['#f25465', '#ff9ba6'], // Crimson red
      ['#ffd966', '#fff4ba'], // Gold
      ['#64c8ff', '#bdf0ff'], // Sky cyan
      ['#ff88be', '#ffd0e6'], // Blossom pink
      ['#c28aff', '#ead2ff'], // Lavender
    ];

    const baubleSpecs = [
      [-4, -67], [5, -63], [-9, -54], [2, -52], [10, -49],
      [-14, -41], [-3, -39], [8, -38], [15, -35],
      [-19, -27], [-8, -25], [3, -24], [14, -23], [21, -21],
      [-25, -13], [-13, -11], [-2, -12], [10, -10], [23, -12],
    ];

    baubleSpecs.forEach(([dx, dy], i) => {
      const bx = cx + dx;
      const by = baseY + dy;
      const [main, hi] = baubleColors[i % baubleColors.length];
      ctx.fillStyle = '#181a2e';
      ctx.fillRect(bx - 2, by - 1, 5, 3);
      ctx.fillRect(bx - 1, by - 2, 3, 5);
      ctx.fillStyle = main;
      ctx.fillRect(bx - 1, by - 1, 3, 3);
      ctx.fillStyle = hi;
      ctx.fillRect(bx - 1, by - 1, 1, 1);
      this.baubles.push({ x: bx, y: by, color: hi, phase: i * 0.9 });
    });

    // Cute tiny pixel candy canes nestled in the branches
    const canes = [
      [cx + 6, baseY - 58],
      [cx - 12, baseY - 33],
      [cx + 16, baseY - 16],
    ];
    canes.forEach(([kx, ky]) => {
      ctx.fillStyle = '#f8f8ff';
      ctx.fillRect(kx, ky, 2, 1);
      ctx.fillRect(kx + 1, ky + 1, 1, 4);
      ctx.fillStyle = '#eb4858';
      ctx.fillRect(kx, ky + 1, 1, 1);
      ctx.fillRect(kx + 1, ky + 2, 1, 1);
      ctx.fillRect(kx + 1, ky + 4, 1, 1);
    });

    // Tiny extra twinkling fairy lights distributed across foliage
    for (let i = 0; i < 24; i++) {
      const t = 0.1 + rand() * 0.8;
      const py = Math.round(baseY - 8 - t * 72);
      const maxX = Math.round((1 - t) * 30) + 2;
      const px = cx + Math.round((rand() * 2 - 1) * maxX);
      if (occupied.has(`${px},${py}`)) {
        this.lights.push({
          x: px,
          y: py,
          color: ['#fff2a6', '#ff82a4', '#7af4ff', '#9cffb4'][i % 4],
          phase: rand() * Math.PI * 2,
        });
      }
    }
  }

  draw(ctx, cx, groundY, time, effects) {
    const left = Math.round(cx - this.width / 2);
    const top = Math.round(groundY - (this.height - 14));
    const starX = Math.round(cx);
    const starY = top + 14;

    // 1. Soft pastel rainbow reflection pool on the snow underneath during shimmer/magic
    const glowStrength = Math.max(0.22, effects.shimmerGlow);
    const poolGrad = ctx.createRadialGradient(cx, groundY + 2, 4, cx, groundY + 2, 52);
    poolGrad.addColorStop(0, `rgba(195, 245, 255, ${(0.34 * glowStrength).toFixed(2)})`);
    poolGrad.addColorStop(0.45, `rgba(218, 175, 255, ${(0.22 * glowStrength).toFixed(2)})`);
    poolGrad.addColorStop(0.75, `rgba(148, 245, 212, ${(0.14 * glowStrength).toFixed(2)})`);
    poolGrad.addColorStop(1, 'rgba(148, 245, 212, 0)');
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 54, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Blit baked pixel tree
    ctx.drawImage(this.offscreen, left, top);

    // 3. Twinkling fairy lights across boughs
    for (let i = 0; i < this.lights.length; i++) {
      const l = this.lights[i];
      const pulse = Math.sin(time * 4.2 + l.phase);
      if (pulse > -0.15) {
        ctx.fillStyle = l.color;
        ctx.fillRect(left + l.x, top + l.y, 1, 1);
        if (pulse > 0.72) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillRect(left + l.x, top + l.y, 1, 1);
        }
      }
    }

    // 4. Diagonal prism light beam sweep across the tree (just like John's video 00:17!)
    if (effects.shimmerProgress >= 0 && effects.shimmerProgress <= 1.2) {
      const p = effects.shimmerProgress;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const beamX = cx - 44 + p * 92;
      for (let dy = 16; dy < 98; dy += 2) {
        const halfTree = ((dy - 14) / 84) * 35;
        const bx = Math.round(beamX - (dy - 55) * 0.42);
        if (Math.abs(bx - cx) < halfTree + 2) {
          ctx.fillStyle = 'rgba(180, 246, 255, 0.24)';
          ctx.fillRect(bx - 3, top + dy, 7, 2);
          ctx.fillStyle = 'rgba(255, 252, 230, 0.55)';
          ctx.fillRect(bx - 1, top + dy, 3, 2);
        }
      }
      ctx.restore();
    }

    // 5. Swirling glowing white-pastel light ribbon wrapping upward around the tree
    if (effects.ribbonAlpha > 0.02) {
      const alpha = effects.ribbonAlpha;
      const turns = 3.2;
      const steps = 92;
      const head = effects.ribbonPhase; // 0..1.4
      for (let i = 0; i < steps; i++) {
        const u = i / steps; // 0 bottom -> 1 top
        if (u > head || u < head - 0.85) continue;
        const trailFade = 1 - Math.abs(head - u) / 0.85;
        const angle = u * Math.PI * 2 * turns - time * 2.6;
        // Only draw front arc brightly, back arc faintly
        const z = Math.sin(angle);
        const radius = (1 - u * 0.86) * 37 + 3;
        const rx = Math.round(cx + Math.cos(angle) * radius);
        const ry = Math.round(groundY - 4 - u * 80 + z * 3.5);
        const a = alpha * trailFade * (z > -0.15 ? 0.92 : 0.22);
        ctx.fillStyle = `rgba(255, 254, 245, ${a.toFixed(2)})`;
        ctx.fillRect(rx, ry, z > 0 ? 2 : 1, 2);
        if (z > 0.1 && i % 3 === 0) {
          ctx.fillStyle = `rgba(170, 240, 255, ${(a * 0.65).toFixed(2)})`;
          ctx.fillRect(rx - 1, ry + 1, 1, 1);
        }
      }
    }

    // 6. Golden 5-Pointed Pixel Star Topper + Halo
    const starGlow = 0.6 + 0.25 * Math.sin(time * 3.2) + effects.starFlash * 0.5;
    const sGrad = ctx.createRadialGradient(starX, starY, 1, starX, starY, 15 + effects.starFlash * 10);
    sGrad.addColorStop(0, `rgba(255, 246, 178, ${Math.min(1, starGlow).toFixed(2)})`);
    sGrad.addColorStop(0.5, `rgba(255, 214, 98, ${(0.35 * starGlow).toFixed(2)})`);
    sGrad.addColorStop(1, 'rgba(255, 214, 98, 0)');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.arc(starX, starY, 16 + effects.starFlash * 10, 0, Math.PI * 2);
    ctx.fill();

    const starGrid = [
      '....o....',
      '...oYo...',
      '...oYo...',
      'oooYWYooo',
      'oYYYYYYYo',
      '.oYYWYYo.',
      '..oYYYo..',
      '.oYYoYYo.',
      '.oo...oo.',
    ];
    const starPal = { o: '#251e2c', Y: '#ffd859', W: '#fffbe0' };
    for (let r = 0; r < starGrid.length; r++) {
      for (let c = 0; c < starGrid[0].length; c++) {
        const ch = starGrid[r][c];
        if (ch === '.') continue;
        ctx.fillStyle = starPal[ch];
        ctx.fillRect(starX - 4 + c, starY - 4 + r, 1, 1);
      }
    }

    // 7. Expanding Circular Pixel Activation Ring from the Star (John's video 00:07!)
    if (effects.starRingRadius > 0 && effects.starRingAlpha > 0.02) {
      const R = effects.starRingRadius;
      const dots = Math.max(18, Math.round(R * 2.4));
      ctx.fillStyle = `rgba(255, 248, 200, ${effects.starRingAlpha.toFixed(2)})`;
      for (let i = 0; i < dots; i++) {
        const a = (i / dots) * Math.PI * 2;
        ctx.fillRect(Math.round(starX + Math.cos(a) * R), Math.round(starY + Math.sin(a) * R), 1, 1);
      }
    }
  }
}
