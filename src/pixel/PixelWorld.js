import {
  drawPixelGrid,
  drawStreetLamp,
  drawBenchAndCouple,
  drawSnowman,
  drawPet,
  drawPixelPine,
  HEART_RED,
  HEART_PINK,
  MUSIC_NOTE,
  SPARKLE_ICON,
  ICON_PALETTE,
} from './sprites.js';
import { PixelChristmasTree } from './ChristmasTreeArt.js';

function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class PixelChristmasWorld {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.buffer = document.createElement('canvas');
    this.bctx = this.buffer.getContext('2d');

    this.tree = new PixelChristmasTree();

    // Load all 3 aligned 1:1 native-pixel couple animation frames (idle, head-pat, cozy snuggle)
    this.coupleFrames = {};
    [
      ['idle', './sprites/couple-bench.png'],
      ['pat', './sprites/couple-pat.png'],
      ['snuggle', './sprites/couple-snuggle.png'],
    ].forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        img._ready = true;
      };
      img.src = src;
      this.coupleFrames[key] = img;
    });

    // Load the 2 custom pixel cat sprites (bicolor 30x30 = exactly 1.5x of grey 20x20)
    this.catImages = {};
    [
      ['bicolor_cat', './sprites/cat-bicolor.png'],
      ['grey_cat', './sprites/cat-grey.png'],
    ].forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        img._ready = true;
      };
      img.src = src;
      this.catImages[key] = img;
    });

    this.started = false;
    this.panProgress = 0; // 0 = intro starry mountains, 1 = full snowy courtyard
    this.panning = false;
    this.time = 0;
    this.lastFrameTime = performance.now();

    // Scene state & magic timers
    this.auroraIntensity = 0;
    this.targetAurora = 0;
    this.coupleCuddleTimer = 0;
    this.coupleAction = 'idle'; // 'idle' | 'hearts' | 'pat' | 'snuggle'
    this.coupleClickCount = 0;
    this.coupleAutoCuddleCooldown = 10;
    this.snowmanHappyTimer = 0;
    this.lampBoostLeft = 0;
    this.lampBoostRight = 0;

    this.treeEffects = {
      starFlash: 0,
      starRingRadius: 0,
      starRingAlpha: 0,
      ribbonPhase: -1,
      ribbonAlpha: 0,
      shimmerProgress: -1,
      shimmerGlow: 0,
    };

    // Dynamic world collections
    this.stars = [];
    this.clouds = [];
    this.snowflakes = [];
    this.villageLights = [];
    this.pets = [];
    this.floatingIcons = [];
    this.rockets = [];
    this.fireworks = [];

    // Layout geometry updated on resize
    this.vw = 384;
    this.vh = 216;
    this.isPortrait = false;
    this.layout = {};

    this._resize();
    this._initSceneActors();
    this._bindEvents();

    this._tick = this._tick.bind(this);
    this._raf = requestAnimationFrame(this._tick);
  }

  _resize() {
    const cssW = Math.max(300, window.innerWidth);
    const cssH = Math.max(300, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.imageSmoothingEnabled = false;

    const aspect = cssW / cssH;
    this.isPortrait = aspect < 1.05;

    if (this.isPortrait) {
      this.vw = 228;
      this.vh = Math.max(320, Math.min(430, Math.round(this.vw / aspect)));
    } else {
      this.vh = 216;
      this.vw = Math.max(320, Math.min(440, Math.round(this.vh * aspect)));
    }

    this.buffer.width = this.vw;
    this.buffer.height = this.vh;
    this.bctx.imageSmoothingEnabled = false;

    this._computeLayout();
    this._rebuildStarsAndSnow();
    this._repositionPets();
  }

  _computeLayout() {
    const w = this.vw;
    const h = this.vh;
    const cx = Math.round(w / 2);

    if (this.isPortrait) {
      const horizonY = Math.round(h * 0.54);
      const fenceY = horizonY + 12;
      const treeY = Math.round(h * 0.74);
      const benchY = Math.round(h * 0.855);
      const leftLampX = Math.max(16, Math.round(w * 0.08));
      const benchW = 60;
      const benchX = Math.max(leftLampX + 37, Math.round(w * 0.25));
      const snowmanX = Math.min(w - 34, Math.round(w * 0.79));
      this.layout = {
        skyPanRange: Math.round(h * 0.34),
        horizonY,
        fenceY,
        moonX: Math.round(w * 0.19),
        moonY: Math.round(h * 0.21),
        treeX: cx,
        treeY,
        leftLampX,
        leftLampY: benchY - 7,
        benchX,
        benchY,
        benchW,
        rightLampX: Math.min(w - 16, Math.round(w * 0.9)),
        rightLampY: benchY - 7,
        snowmanX,
        snowmanY: benchY - 1,
        // Cats strictly stay clear of the left bench (bench right edge + 18px safety margin)
        catMinX: benchX + Math.round(benchW / 2) + 20,
        catMaxX: w - 24,
        // Snakes roam cleanly in the lower foreground snow below the bench feet
        snakeMinX: 24,
        snakeMaxX: w - 24,
      };
    } else {
      const horizonY = Math.round(h * 0.44);
      const fenceY = horizonY + 12;
      const treeY = Math.round(h * 0.83);
      const benchY = Math.round(h * 0.83);
      const benchW = 60;
      const leftLampX = Math.max(18, Math.round(cx - Math.min(140, w * 0.39)));
      const benchX = Math.max(leftLampX + 38, Math.round(cx - Math.min(98, w * 0.26)));
      const snowmanX = Math.min(w - 42, Math.round(cx + Math.min(90, w * 0.26)));
      const rightLampX = Math.min(w - 18, Math.round(snowmanX + Math.min(38, w * 0.11)));
      this.layout = {
        skyPanRange: 132,
        horizonY,
        fenceY,
        moonX: Math.round(w * 0.14),
        moonY: Math.round(h * 0.24),
        treeX: cx,
        treeY,
        leftLampX,
        leftLampY: benchY - 6,
        benchX,
        benchY,
        benchW,
        snowmanX,
        snowmanY: Math.round(h * 0.84),
        rightLampX,
        rightLampY: benchY - 5,
        // Cats stay strictly to the right of the bench (zero overlap even on square windows!)
        catMinX: Math.max(benchX + Math.round(benchW / 2) + 22, cx - 12),
        catMaxX: Math.max(cx + 38, snowmanX - 20),
        // Snakes stay strictly in lower foreground snow clear of bench legs
        snakeMinX: Math.max(benchX + Math.round(benchW / 2) + 10, cx - 44),
        snakeMaxX: Math.min(w - 22, snowmanX + 12),
      };
    }
  }

  _rebuildStarsAndSnow() {
    const rand = seeded(77122131);
    const totalSkyH = this.vh + this.layout.skyPanRange;
    this.stars = [];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.floor(rand() * this.vw),
        y: Math.floor(rand() * totalSkyH),
        size: rand() > 0.85 ? 2 : 1,
        phase: rand() * Math.PI * 2,
        speed: 1.5 + rand() * 3.0,
        tint: rand() > 0.78 ? '#ffe7a8' : rand() > 0.5 ? '#c8e4ff' : '#ffffff',
      });
    }

    this.clouds = [
      { x: this.vw * 0.22, y: 58, w: 46, speed: 2.2 },
      { x: this.vw * 0.68, y: 74, w: 54, speed: 1.7 },
      { x: this.vw * 0.44, y: 40, w: 38, speed: 2.6 },
    ];

    this.villageLights = [];
    for (let i = 0; i < 24; i++) {
      this.villageLights.push({
        x: Math.floor(rand() * this.vw),
        dy: Math.floor(rand() * 5),
        phase: rand() * Math.PI * 2,
      });
    }

    this.snowflakes = [];
    const flakeCount = this.isPortrait ? 95 : 120;
    for (let i = 0; i < flakeCount; i++) {
      this.snowflakes.push({
        x: rand() * this.vw,
        y: rand() * (this.vh + this.layout.skyPanRange),
        vy: 9 + rand() * 14,
        vx: -3 + rand() * 6,
        phase: rand() * Math.PI * 2,
        big: rand() > 0.84,
      });
    }
  }

  _initSceneActors() {
    // Their 5 real pets: 2 fluffy cats (bicolor 1.5x larger than smoky grey) + 3 distinct snakes!
    const specs = [
      { type: 'bicolor_cat', facing: 1, speedMin: 5.5, speedMax: 9.0, hitW: 15, hitH: 30 },
      { type: 'grey_cat', facing: -1, speedMin: 6.5, speedMax: 10.5, hitW: 10, hitH: 20 },
      { type: 'ball_python', facing: 1, speedMin: 3.6, speedMax: 6.0, hitW: 16, hitH: 10 },
      { type: 'albino_slender', facing: -1, speedMin: 5.2, speedMax: 8.6, hitW: 18, hitH: 9 },
      { type: 'hognose', facing: 1, speedMin: 4.5, speedMax: 7.5, hitW: 10, hitH: 9 },
    ];
    this.pets = specs.map((spec, i) => ({
      ...spec,
      x: 0,
      y: 0,
      vx: 0,
      moving: i >= 2, // Snakes gently slither right away
      stateTimer: 1.5 + i * 0.9,
      jump: 0,
      jumpVy: 0,
      phase: i * 1.35,
    }));
    this._repositionPets();
  }

  _repositionPets() {
    if (!this.pets.length) return;
    const { treeX, treeY, benchY, catMinX, catMaxX, snakeMinX, snakeMaxX } = this.layout;
    const h = this.vh;

    if (this.isPortrait) {
      const catSpan = Math.max(24, catMaxX - catMinX);
      const placements = [
        [Math.round(catMinX + catSpan * 0.22), treeY + 26], // Big bicolor cat (1.5x), well clear of bench
        [Math.round(catMinX + catSpan * 0.68), treeY + 23], // Smoky grey cat (1.0x)
        [Math.round(snakeMinX + (snakeMaxX - snakeMinX) * 0.2), Math.min(h - 10, benchY + 24)], // Ball Python
        [Math.round(snakeMinX + (snakeMaxX - snakeMinX) * 0.72), h - 9], // Albino Slender Snake
        [Math.round(snakeMinX + (snakeMaxX - snakeMinX) * 0.48), Math.min(h - 16, benchY + 18)], // Tiny Hognose
      ];
      this.pets.forEach((p, i) => {
        p.x = placements[i][0];
        p.y = placements[i][1];
      });
    } else {
      const catSpan = Math.max(20, catMaxX - catMinX);
      const snakeSpan = Math.max(40, snakeMaxX - snakeMinX);
      // Place 2 cats cleanly in the open snow center-right of the tree; 3 snakes cleanly along lower foreground snow
      const placements = [
        [Math.round(catMinX + catSpan * 0.28), treeY + 12], // Big bicolor cat (1.5x)
        [Math.round(catMinX + catSpan * 0.76), treeY + 14], // Smoky grey cat (1.0x)
        [Math.round(snakeMinX + snakeSpan * 0.78), h - 10], // Thick Ball Python (8917)
        [Math.round(snakeMinX + snakeSpan * 0.46), h - 6],  // Slender Long Albino Snake (8919)
        [Math.round(snakeMinX + snakeSpan * 0.14), h - 10], // Tiny Western Hognose
      ];
      this.pets.forEach((p, i) => {
        p.x = placements[i][0];
        p.y = placements[i][1];
      });
    }
  }

  // ==================== Public Triggers ====================
  startExperience() {
    if (this.started) return;
    this.started = true;
    this.panning = true;
    this.callbacks.onSfx?.('start');
  }

  triggerTreeMagic() {
    this.treeEffects.starFlash = 1.0;
    this.treeEffects.starRingRadius = 2;
    this.treeEffects.starRingAlpha = 1.0;
    this.treeEffects.ribbonPhase = 0.02;
    this.treeEffects.ribbonAlpha = 1.0;
    this.treeEffects.shimmerProgress = 0;
    this.treeEffects.shimmerGlow = 1.0;
    this.targetAurora = 1.0;
    this.callbacks.onSfx?.('tree');

    // Also spawn happy sparkles around the star
    const starY = this.layout.treeY - 86;
    for (let i = 0; i < 4; i++) {
      this.spawnIcon('sparkle', this.layout.treeX + (i - 1.5) * 14, starY + (i % 2) * 8);
    }
  }

  triggerCoupleCuddle() {
    this.coupleClickCount = (this.coupleClickCount % 3) + 1;
    this.lampBoostLeft = 1.0;

    const { benchX, benchY, benchW } = this.layout;
    const topOffset = Math.round((benchW || 60) * 0.78);

    if (this.coupleClickCount === 1) {
      // 1st click: Sweet Hearts & Cozy Smile
      this.coupleAction = 'hearts';
      this.coupleCuddleTimer = 2.0;
      this.callbacks.onSfx?.('heart');
      this.spawnIcon('heart_red', benchX - 6, benchY - topOffset);
      setTimeout(() => this.spawnIcon('heart_pink', benchX + 6, benchY - topOffset - 3), 130);
      setTimeout(() => this.spawnIcon('sparkle', benchX, benchY - topOffset - 7), 260);
    } else if (this.coupleClickCount === 2) {
      // 2nd click: Tender Head Pat (摸摸头!)
      this.coupleAction = 'pat';
      this.coupleCuddleTimer = 2.8;
      this.callbacks.onSfx?.('pat');
      this.spawnIcon('note', benchX + 8, benchY - topOffset - 2);
      setTimeout(() => this.spawnIcon('heart_pink', benchX + 2, benchY - topOffset - 5), 220);
      setTimeout(() => this.spawnIcon('heart_red', benchX + 10, benchY - topOffset - 6), 520);
      setTimeout(() => this.spawnIcon('sparkle', benchX - 4, benchY - topOffset - 4), 820);
    } else {
      // 3rd click: Cozy Cheek-to-Shoulder Snuggle (靠肩贴贴!) + mini starry firework!
      this.coupleAction = 'snuggle';
      this.coupleCuddleTimer = 3.0;
      this.callbacks.onSfx?.('heart');
      this.spawnIcon('heart_red', benchX - 8, benchY - topOffset - 2);
      this.spawnIcon('heart_pink', benchX + 8, benchY - topOffset - 2);
      setTimeout(() => this.spawnIcon('heart_red', benchX, benchY - topOffset - 7), 180);
      setTimeout(() => this.spawnIcon('sparkle', benchX - 4, benchY - topOffset - 9), 360);
      setTimeout(() => this.spawnIcon('sparkle', benchX + 6, benchY - topOffset - 8), 520);
      this.launchFirework(Math.max(36, benchX + 12), Math.max(24, this.layout.horizonY - 36));
    }
  }

  triggerSnowman() {
    this.snowmanHappyTimer = 1.9;
    this.callbacks.onSfx?.('snowman');
    const { snowmanX, snowmanY } = this.layout;
    this.spawnIcon('heart_red', snowmanX - 4, snowmanY - 28);
    setTimeout(() => this.spawnIcon('note', snowmanX + 6, snowmanY - 30), 140);
  }

  launchFirework(targetX, targetY) {
    const startX = targetX + (Math.random() - 0.5) * 18;
    const startY = this.layout.horizonY + 8;
    this.rockets.push({
      x: startX,
      y: startY,
      tx: targetX,
      ty: Math.max(18, Math.min(this.layout.horizonY - 14, targetY)),
      progress: 0,
      color: ['#ffe885', '#ff8fb1', '#7ef2ff', '#a8ffbc', '#d4a6ff'][
        Math.floor(Math.random() * 5)
      ],
    });
    this.callbacks.onSfx?.('firework');
  }

  spawnIcon(kind, x, y) {
    this.floatingIcons.push({
      kind,
      x,
      y,
      vy: -13 - Math.random() * 6,
      life: 0,
      maxLife: 1.55 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // ==================== Hit-Testing Interaction ====================
  _bindEvents() {
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);

    this._onPointerDown = (e) => {
      if (!this.started || this.panProgress < 0.7) return;

      const rect = this.canvas.getBoundingClientRect();
      const vx = ((e.clientX - rect.left) / rect.width) * this.vw;
      const vy = ((e.clientY - rect.top) / rect.height) * this.vh;

      // 1. Check Couple on Left Bench -> bounce + floating pixel hearts above their heads!
      const { benchX, benchY, benchW } = this.layout;
      const halfBW = (benchW || 60) * 0.52;
      const bh = (benchW || 60) * 0.85;
      if (Math.abs(vx - benchX) <= halfBW && vy >= benchY - bh && vy <= benchY + 6) {
        this.triggerCoupleCuddle();
        return;
      }

      // 2. Check Custom Pets (2 fluffy cats + 3 snakes)
      for (const pet of this.pets) {
        const hw = pet.hitW || 14;
        const hh = pet.hitH || 16;
        if (Math.abs(vx - pet.x) <= hw && vy >= pet.y - hh - 4 && vy <= pet.y + 6) {
          pet.jumpVy = pet.type.includes('cat') ? 38 : 26;
          pet.moving = true;
          this.spawnIcon(
            Math.random() > 0.4 ? 'heart_red' : 'heart_pink',
            pet.x,
            pet.y - hh + 2
          );
          this.callbacks.onSfx?.('pet');
          return;
        }
      }

      // 3. Check Snowman
      const { snowmanX, snowmanY } = this.layout;
      if (Math.abs(vx - snowmanX) <= 14 && vy >= snowmanY - 30 && vy <= snowmanY + 4) {
        this.triggerSnowman();
        return;
      }

      // 4. Check Streetlamps
      if (Math.abs(vx - this.layout.leftLampX) <= 10 && vy >= this.layout.leftLampY - 46 && vy <= this.layout.leftLampY + 4) {
        this.lampBoostLeft = 1.0;
        this.spawnIcon('sparkle', this.layout.leftLampX, this.layout.leftLampY - 42);
        this.callbacks.onSfx?.('lamp');
        return;
      }
      if (Math.abs(vx - this.layout.rightLampX) <= 10 && vy >= this.layout.rightLampY - 46 && vy <= this.layout.rightLampY + 4) {
        this.lampBoostRight = 1.0;
        this.spawnIcon('sparkle', this.layout.rightLampX, this.layout.rightLampY - 42);
        this.callbacks.onSfx?.('lamp');
        return;
      }

      // 5. Check Hero Christmas Tree & Star
      const { treeX, treeY } = this.layout;
      if (Math.abs(vx - treeX) <= 40 && vy >= treeY - 96 && vy <= treeY + 8) {
        this.triggerTreeMagic();
        return;
      }

      // 6. Click anywhere in the night sky -> Launch dotted pixel firework!
      if (vy < this.layout.horizonY + 4) {
        this.launchFirework(vx, vy);
      } else {
        // Gentle snow sparkle tap
        this.spawnIcon('sparkle', vx, vy - 4);
      }
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
  }

  // ==================== Simulation Loop ====================
  _update(dt) {
    this.time += dt;

    // Camera opening pan
    if (this.panning) {
      this.panProgress = Math.min(1, this.panProgress + dt / 2.25);
      if (this.panProgress >= 1) {
        this.panning = false;
        this.triggerTreeMagic();
        // Gently cue a cozy heart above the couple right after reveal
        setTimeout(() => {
          this.coupleCuddleTimer = 2.6;
          const topOff = Math.round((this.layout.benchW || 78) * 0.86);
          this.spawnIcon('heart_pink', this.layout.benchX + 1, this.layout.benchY - topOff);
        }, 1200);
        this.callbacks.onPanComplete?.();
      }
    }

    // Smooth aurora bloom
    this.auroraIntensity += (this.targetAurora - this.auroraIntensity) * Math.min(1, dt * 1.4);

    // Couple periodic subtle spontaneous snuggle/pat so they always feel alive!
    if (this.coupleCuddleTimer > 0) {
      this.coupleCuddleTimer = Math.max(0, this.coupleCuddleTimer - dt);
      if (this.coupleCuddleTimer === 0) {
        this.coupleAction = 'idle';
      }
    } else if (this.started && this.panProgress >= 1) {
      this.coupleAutoCuddleCooldown -= dt;
      if (this.coupleAutoCuddleCooldown <= 0) {
        this.coupleAutoCuddleCooldown = 11 + Math.random() * 6;
        this.coupleAction = Math.random() > 0.45 ? 'snuggle' : 'pat';
        this.coupleCuddleTimer = 2.2;
        const topOff = Math.round((this.layout.benchW || 60) * 0.78);
        this.spawnIcon('heart_pink', this.layout.benchX, this.layout.benchY - topOff);
      }
    }

    if (this.snowmanHappyTimer > 0) this.snowmanHappyTimer = Math.max(0, this.snowmanHappyTimer - dt);
    if (this.lampBoostLeft > 0) this.lampBoostLeft = Math.max(0, this.lampBoostLeft - dt * 1.4);
    if (this.lampBoostRight > 0) this.lampBoostRight = Math.max(0, this.lampBoostRight - dt * 1.4);

    // Tree magic effects decay & progress
    const ef = this.treeEffects;
    if (ef.starFlash > 0) ef.starFlash = Math.max(0, ef.starFlash - dt * 1.4);
    if (ef.starRingAlpha > 0) {
      ef.starRingRadius += dt * 44;
      ef.starRingAlpha = Math.max(0, ef.starRingAlpha - dt * 1.15);
    }
    if (ef.ribbonPhase >= 0) {
      ef.ribbonPhase += dt * 0.42;
      if (ef.ribbonPhase > 1.75) {
        ef.ribbonAlpha = Math.max(0, ef.ribbonAlpha - dt * 0.9);
        if (ef.ribbonAlpha <= 0) ef.ribbonPhase = -1;
      }
    }
    if (ef.shimmerProgress >= 0) {
      ef.shimmerProgress += dt * 0.65;
      if (ef.shimmerProgress > 1.3) ef.shimmerProgress = -1;
    }
    if (ef.shimmerGlow > 0) ef.shimmerGlow = Math.max(0, ef.shimmerGlow - dt * 0.22);

    // Clouds
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x - c.w > this.vw + 10) c.x = -c.w - 10;
    }

    // Snowflakes
    const totalH = this.vh + this.layout.skyPanRange;
    for (const sf of this.snowflakes) {
      sf.y += sf.vy * dt;
      sf.x += (sf.vx + Math.sin(this.time * 1.4 + sf.phase) * 4) * dt;
      if (sf.y > totalH) {
        sf.y = -4;
        sf.x = Math.random() * this.vw;
      }
      if (sf.x < -2) sf.x = this.vw + 2;
      if (sf.x > this.vw + 2) sf.x = -2;
    }

    // Wandering pets (2 fluffy cats + 3 slithering snakes) with strict non-overlapping bounds
    const { catMinX, catMaxX, snakeMinX, snakeMaxX } = this.layout;
    for (const p of this.pets) {
      p.stateTimer -= dt;
      if (p.stateTimer <= 0) {
        p.moving = !p.moving;
        p.stateTimer = p.moving ? 1.8 + Math.random() * 2.6 : 1.2 + Math.random() * 2.6;
        if (p.moving) {
          p.facing = Math.random() > 0.5 ? 1 : -1;
          const spd = (p.speedMin || 5) + Math.random() * ((p.speedMax || 9) - (p.speedMin || 5));
          p.vx = p.facing * spd;
        } else {
          p.vx = 0;
        }
      }
      if (p.moving) {
        p.x += p.vx * dt;
        const isCat = p.type.includes('cat');
        const minBound = isCat ? catMinX : snakeMinX;
        const maxBound = isCat ? catMaxX : snakeMaxX;
        if (p.x < minBound) {
          p.x = minBound;
          p.facing = 1;
          p.vx = Math.abs(p.vx);
        } else if (p.x > maxBound) {
          p.x = maxBound;
          p.facing = -1;
          p.vx = -Math.abs(p.vx);
        }
      }
      if (p.jump > 0 || p.jumpVy !== 0) {
        p.jump += p.jumpVy * dt;
        p.jumpVy -= 140 * dt;
        if (p.jump <= 0) {
          p.jump = 0;
          p.jumpVy = 0;
        }
      }
    }

    // Rockets & concentric dotted pixel fireworks
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.progress += dt * 1.85;
      if (r.progress >= 1) {
        this.fireworks.push({
          x: r.tx,
          y: r.ty,
          age: 0,
          maxAge: 1.45,
          color: r.color,
          secondary: ['#ffffff', '#ffe599', '#a6f4ff'][i % 3],
        });
        this.rockets.splice(i, 1);
      }
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.age += dt;
      if (fw.age >= fw.maxAge) this.fireworks.splice(i, 1);
    }

    // Floating hearts, notes & sparkles
    for (let i = this.floatingIcons.length - 1; i >= 0; i--) {
      const ic = this.floatingIcons[i];
      ic.life += dt;
      ic.y += ic.vy * dt;
      ic.x += Math.sin(this.time * 4.2 + ic.phase) * 5 * dt;
      if (ic.life >= ic.maxLife) this.floatingIcons.splice(i, 1);
    }
  }

  // ==================== Pixel Scene Renderer ====================
  _render() {
    const ctx = this.bctx;
    const w = this.vw;
    const h = this.vh;
    const { skyPanRange, horizonY, fenceY } = this.layout;
    const camOffset = (1 - easeInOutCubic(this.panProgress)) * skyPanRange;

    // 1. Deep Indigo Stardew Night Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + camOffset + 20);
    skyGrad.addColorStop(0, '#101738');
    skyGrad.addColorStop(0.55, '#1b2654');
    skyGrad.addColorStop(1, '#2d3b70');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Twinkling Pixel Stars
    for (const s of this.stars) {
      const sy = Math.round(s.y - (skyPanRange - camOffset));
      if (sy < -2 || sy > horizonY + camOffset + 6) continue;
      const tw = 0.45 + 0.55 * Math.sin(this.time * s.speed + s.phase);
      ctx.globalAlpha = tw;
      ctx.fillStyle = s.tint;
      ctx.fillRect(s.x, sy, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    // 3. Undulating Emerald-Teal Pixel Aurora Borealis (blooms after reveal / tree click!)
    if (this.auroraIntensity > 0.02) {
      this._drawAurora(ctx, w, horizonY + camOffset);
    }

    // 4. Pixel Moon with Soft Luminous Halo
    const moonX = this.layout.moonX;
    const moonY = Math.round(this.layout.moonY + camOffset * 0.45);
    const mGrad = ctx.createRadialGradient(moonX, moonY, 3, moonX, moonY, 20);
    mGrad.addColorStop(0, 'rgba(235, 245, 255, 0.55)');
    mGrad.addColorStop(0.55, 'rgba(182, 212, 255, 0.16)');
    mGrad.addColorStop(1, 'rgba(182, 212, 255, 0)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 20, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pixel moon disc (9x9)
    const moonGrid = [
      '..wwwww..',
      '.wwwwwww.',
      'wwwwwwsww',
      'wwwwwwsww',
      'wwwwwwwsw',
      'wwwwwwssw',
      'wwwwwssww',
      '.wwwsss..',
      '..ssss...',
    ];
    drawPixelGrid(ctx, moonGrid, { w: '#f5f8ff', s: '#cfdcf5' }, moonX - 4, moonY - 4);

    // Faint drifting pixel clouds
    ctx.fillStyle = 'rgba(128, 152, 205, 0.16)';
    for (const c of this.clouds) {
      const cy = Math.round(c.y + camOffset * 0.55);
      ctx.fillRect(Math.round(c.x), cy, c.w, 3);
      ctx.fillRect(Math.round(c.x + 5), cy - 2, c.w - 10, 2);
    }

    // 5. Pixel Firework Rockets & Concentric Dotted Rings (behind mountains/tree or high in sky)
    this._drawFireworks(ctx, camOffset);

    // 6. Snow-Capped Pixel Mountain Range + Distant Village Windows
    this._drawMountains(ctx, w, Math.round(horizonY + camOffset));

    // ---- Courtyard Layer (slides up cleanly into view as camera pans down) ----
    ctx.save();
    ctx.translate(0, Math.round(camOffset));

    // 7. Distant Snowy Ridge & Row of Midground Pixel Pines
    ctx.fillStyle = '#9aaad4';
    ctx.fillRect(0, horizonY - 2, w, 16);
    ctx.fillStyle = '#b4c2e6';
    ctx.fillRect(0, horizonY + 2, w, 12);

    const midPinePositions = this.isPortrait
      ? [16, 46, 182, 212]
      : [14, 40, 68, 96, 124, 260, 290, 320, 352, 376];
    midPinePositions.forEach((px, idx) => {
      if (px > 0 && px < w) {
        drawPixelPine(ctx, px, fenceY - 1, idx % 2 === 0 ? 0.68 : 0.56);
      }
    });

    // 8. Horizontal Wooden Stardew Fence
    this._drawFence(ctx, w, fenceY);

    // 9. Lavender-Blue Pixel Snow Courtyard Ground with Dithered Patches
    this._drawSnowGround(ctx, w, fenceY + 3, h + 16);

    // 10. Left & Right Iron Street Lamps (drawn right behind bench/snowman so warm halo surrounds them!)
    drawStreetLamp(ctx, this.layout.leftLampX, this.layout.leftLampY, this.time, this.lampBoostLeft);
    drawStreetLamp(ctx, this.layout.rightLampX, this.layout.rightLampY, this.time, this.lampBoostRight);

    // 11. Hero Pixel Christmas Tree (center)
    this.tree.draw(ctx, this.layout.treeX, this.layout.treeY, this.time, this.treeEffects);

    // 12. Warm amber spill & contact shadow under the bench (couple itself is composited crisp at 120x90 on display canvas!)
    const idleImg = this.coupleFrames?.idle;
    if (idleImg && idleImg._ready) {
      const bx = Math.round(this.layout.benchX);
      const by = Math.round(this.layout.benchY);
      const drawW = this.layout.benchW || 60;
      const halfW = Math.round(drawW * 0.44);

      const benchGlow = ctx.createRadialGradient(bx - 6, by - 4, 4, bx, by, halfW + 16);
      benchGlow.addColorStop(0, 'rgba(255, 224, 138, 0.28)');
      benchGlow.addColorStop(0.65, 'rgba(255, 200, 108, 0.11)');
      benchGlow.addColorStop(1, 'rgba(255, 200, 108, 0)');
      ctx.fillStyle = benchGlow;
      ctx.beginPath();
      ctx.ellipse(bx, by - 2, halfW + 14, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(30, 38, 72, 0.36)';
      ctx.beginPath();
      ctx.ellipse(bx, by - 1, halfW, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawBenchAndCouple(
        ctx,
        this.layout.benchX,
        this.layout.benchY,
        this.time,
        this.coupleCuddleTimer
      );
    }

    // 13. Cheerful Top-Hat Pixel Snowman (right)
    drawSnowman(
      ctx,
      this.layout.snowmanX,
      this.layout.snowmanY,
      this.time,
      this.snowmanHappyTimer
    );

    // 14. 5 Custom Pixel Pets (2 fluffy cats + 3 slithering snakes, sorted by Y for clean depth overlap)
    const sortedPets = [...this.pets].sort((a, b) => a.y - b.y);
    for (const pet of sortedPets) {
      const catImg = this.catImages && this.catImages[pet.type];
      if (catImg && catImg._ready) {
        this._drawCatSprite(ctx, pet, catImg);
      } else {
        drawPet(ctx, pet, this.time);
      }
    }

    // 15. Large Framing Foreground Pine Trees (bottom-left & bottom-right corners on desktop)
    if (!this.isPortrait) {
      drawPixelPine(ctx, 12, h + 4, 1.38);
      drawPixelPine(ctx, w - 12, h + 4, 1.38);
    } else {
      drawPixelPine(ctx, 6, fenceY + 36, 0.85);
      drawPixelPine(ctx, w - 6, fenceY + 36, 0.85);
    }

    ctx.restore();

    // Blit crisp low-res pixel courtyard onto full-size display canvas (nearest-neighbor!)
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(
      this.buffer,
      0,
      0,
      this.vw,
      this.vh,
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    // 16. Composite full-detail 120x90 animated couple sprite at the exact compact bench footprint (zero blur, zero box!)
    const scaleX = this.canvas.width / this.vw;
    const scaleY = this.canvas.height / this.vh;
    if (idleImg && idleImg._ready) {
      let activeImg = idleImg;
      if (this.coupleCuddleTimer > 0) {
        if (this.coupleAction === 'pat' && this.coupleFrames.pat?._ready) {
          activeImg = this.coupleFrames.pat;
        } else if (
          (this.coupleAction === 'snuggle' || this.coupleAction === 'hearts') &&
          this.coupleFrames.snuggle?._ready
        ) {
          activeImg = this.coupleFrames.snuggle;
        }
      }

      const drawW = Math.round((this.layout.benchW || 60) * scaleX);
      const drawH = Math.round((activeImg.naturalHeight / activeImg.naturalWidth) * drawW);
      const dx = Math.round(this.layout.benchX * scaleX - drawW / 2);
      const dy = Math.round((this.layout.benchY + camOffset) * scaleY - drawH + 2 * scaleY);

      let motionPx = 0;
      if (this.coupleAction === 'pat' && this.coupleCuddleTimer > 0) {
        motionPx = Math.sin(this.time * 10.5) > 0.25 ? Math.max(2, Math.round(scaleY * 0.65)) : 0;
      } else if (this.coupleCuddleTimer > 1.6) {
        motionPx = Math.round(Math.sin((this.coupleCuddleTimer - 1.6) * 6) * scaleY * 0.8);
      } else {
        motionPx = Math.sin(this.time * 2.1) > 0.78 ? Math.max(1, Math.round(scaleY * 0.45)) : 0;
      }

      this.ctx.imageSmoothingEnabled = false;
      if (motionPx !== 0) {
        const splitY = Math.round(drawH * 0.56);
        const srcSplitY = Math.round(activeImg.naturalHeight * 0.56);
        // Bench legs & shoes remain solidly planted
        this.ctx.drawImage(
          activeImg,
          0,
          srcSplitY,
          activeImg.naturalWidth,
          activeImg.naturalHeight - srcSplitY,
          dx,
          dy + splitY,
          drawW,
          drawH - splitY
        );
        // Upper bodies gently breathe / pat
        this.ctx.drawImage(
          activeImg,
          0,
          0,
          activeImg.naturalWidth,
          srcSplitY,
          dx,
          dy - motionPx,
          drawW,
          splitY + motionPx
        );
      } else {
        this.ctx.drawImage(activeImg, dx, dy, drawW, drawH);
      }

      // Cozy gentle winter breath puff rising into the snowy night air
      const puff = (this.time * 0.42) % 3.4;
      if (puff < 1.1) {
        const p = puff / 1.1;
        const a = Math.sin(p * Math.PI) * 0.42;
        const bPx = Math.max(2, Math.round(scaleX));
        this.ctx.fillStyle = `rgba(238, 247, 255, ${a.toFixed(2)})`;
        const px = Math.round((this.layout.benchX - 4 + p * 3) * scaleX);
        const py = Math.round(dy + drawH * 0.36 - p * 5 * scaleY);
        this.ctx.fillRect(px, py, bPx * 2, bPx);
        if (p > 0.35) this.ctx.fillRect(px + bPx, py - bPx, bPx * 2, bPx);
      }
    }

    // 17. Floating Pixel Hearts, Music Notes & Sparkles on top of the couple & courtyard
    const iconPx = Math.max(2, Math.round(scaleX));
    for (const ic of this.floatingIcons) {
      const alpha = 1 - Math.pow(ic.life / ic.maxLife, 1.8);
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, alpha);
      const sprite =
        ic.kind === 'heart_red'
          ? HEART_RED
          : ic.kind === 'heart_pink'
          ? HEART_PINK
          : ic.kind === 'note'
          ? MUSIC_NOTE
          : SPARKLE_ICON;
      const ox = Math.round((ic.x - 3) * scaleX);
      const oy = Math.round((ic.y + camOffset - 3) * scaleY);
      for (let r = 0; r < sprite.length; r++) {
        for (let c = 0; c < sprite[0].length; c++) {
          const ch = sprite[r][c];
          if (ch === '.' || ch === ' ') continue;
          const col = ICON_PALETTE[ch];
          if (!col) continue;
          this.ctx.fillStyle = col;
          this.ctx.fillRect(ox + c * iconPx, oy + r * iconPx, iconPx, iconPx);
        }
      }
      this.ctx.restore();
    }

    // 18. Gentle Falling Pixel Snowflakes Across Full Screen (on top of couple & bench for depth!)
    const flakePx = Math.max(2, Math.round(scaleX));
    for (const sf of this.snowflakes) {
      const sy = sf.y - (skyPanRange - camOffset);
      if (sy < -2 || sy > h + 2) continue;
      this.ctx.fillStyle = sf.big ? 'rgba(244, 250, 255, 0.92)' : 'rgba(218, 232, 255, 0.72)';
      const sz = sf.big ? flakePx * 2 : flakePx;
      this.ctx.fillRect(Math.round(sf.x * scaleX), Math.round(sy * scaleY), sz, sz);
    }
  }

  _drawCatSprite(ctx, pet, img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    // Gentle 1px walking bob while moving, hop on click
    const bob = pet.moving ? (Math.floor(this.time * 6 + pet.phase) % 2 === 0 ? 0 : 1) : 0;
    const x = Math.round(pet.x - w / 2);
    const y = Math.round(pet.y - h - (pet.jump || 0) - bob);

    // Soft snow shadow
    ctx.fillStyle = 'rgba(34, 42, 78, 0.28)';
    ctx.fillRect(Math.round(pet.x - w * 0.36), Math.round(pet.y - 1), Math.round(w * 0.72), 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Sprite artwork looks to the left with tail on the right; mirror when walking right
    if (pet.facing > 0) {
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.drawImage(img, x, y, w, h);
    }
    ctx.restore();
  }

  _drawAurora(ctx, w, skyBottom) {
    const a = this.auroraIntensity;
    const bands = [
      { yBase: Math.round(skyBottom * 0.42), amp: 7, freq: 0.032, col1: [72, 240, 198], col2: [120, 180, 255] },
      { yBase: Math.round(skyBottom * 0.56), amp: 5, freq: 0.045, col1: [95, 228, 175], col2: [188, 138, 255] },
    ];

    bands.forEach((b, bIdx) => {
      for (let x = 0; x < w; x += 2) {
        const wave = Math.sin(x * b.freq + this.time * (0.7 + bIdx * 0.25)) * b.amp;
        const envelope = Math.sin((x / w) * Math.PI);
        const colH = Math.round((12 + Math.sin(x * 0.07 - this.time) * 5) * envelope);
        const topY = Math.round(b.yBase + wave);
        for (let dy = 0; dy < colH; dy += 2) {
          const t = dy / Math.max(1, colH);
          const alpha = a * envelope * (1 - t) * 0.34;
          if (alpha < 0.02) continue;
          const r = Math.round(b.col1[0] * (1 - t) + b.col2[0] * t);
          const g = Math.round(b.col1[1] * (1 - t) + b.col2[1] * t);
          const bl = Math.round(b.col1[2] * (1 - t) + b.col2[2] * t);
          ctx.fillStyle = `rgba(${r},${g},${bl},${alpha.toFixed(2)})`;
          ctx.fillRect(x, topY - dy, 2, 2);
        }
      }
    });
  }

  _drawMountains(ctx, w, baseY) {
    // Distant mountain ridge silhouette
    const peaks = [
      [0, 18], [0.1, 32], [0.22, 16], [0.35, 28],
      [0.48, 14], [0.62, 34], [0.76, 18], [0.88, 30], [1.0, 20],
    ];

    const getRidgeY = (xNorm) => {
      for (let i = 0; i < peaks.length - 1; i++) {
        const [x0, h0] = peaks[i];
        const [x1, h1] = peaks[i + 1];
        if (xNorm >= x0 && xNorm <= x1) {
          const t = (xNorm - x0) / (x1 - x0);
          return baseY - Math.round(h0 + (h1 - h0) * t);
        }
      }
      return baseY - 16;
    };

    for (let x = 0; x < w; x++) {
      const ry = getRidgeY(x / w);
      const height = baseY - ry;
      if (height <= 0) continue;
      // Mountain body
      ctx.fillStyle = '#253263';
      ctx.fillRect(x, ry, 1, height);
      // Snow cap on upper ridge
      const snowH = Math.min(height, 4 + Math.round(Math.sin(x * 0.25) * 1.5));
      ctx.fillStyle = '#6c82ba';
      ctx.fillRect(x, ry, 1, snowH);
      ctx.fillStyle = '#9bb2e0';
      ctx.fillRect(x, ry, 1, Math.max(1, snowH - 2));
    }

    // Tiny warm glowing distant village windows along mountain base (like John's video 00:01!)
    for (const vl of this.villageLights) {
      const blink = 0.65 + 0.35 * Math.sin(this.time * 2.2 + vl.phase);
      ctx.fillStyle = `rgba(255, 224, 140, ${blink.toFixed(2)})`;
      ctx.fillRect(vl.x, baseY - 4 + vl.dy, 1, 1);
    }
  }

  _drawFence(ctx, w, y) {
    // Horizontal rails
    ctx.fillStyle = '#241c2e';
    ctx.fillRect(0, y - 5, w, 3);
    ctx.fillRect(0, y - 1, w, 3);
    ctx.fillStyle = '#734a35';
    ctx.fillRect(0, y - 4, w, 1);
    ctx.fillRect(0, y, w, 1);

    // Repeating fence posts
    for (let x = 4; x < w; x += 14) {
      ctx.fillStyle = '#241c2e';
      ctx.fillRect(x, y - 8, 4, 11);
      ctx.fillStyle = '#8b5b41';
      ctx.fillRect(x + 1, y - 7, 2, 9);
      // Snow cap on each fence post
      ctx.fillStyle = '#dfe9fb';
      ctx.fillRect(x + 1, y - 8, 2, 1);
    }
  }

  _drawSnowGround(ctx, w, topY, botY) {
    const grad = ctx.createLinearGradient(0, topY, 0, botY);
    grad.addColorStop(0, '#9eaddb');
    grad.addColorStop(0.45, '#8998cb');
    grad.addColorStop(1, '#7585ba');
    ctx.fillStyle = grad;
    ctx.fillRect(0, topY, w, botY - topY);

    // Subtle Stardew pixel snow texture ridges & footprints/drift lines
    const rand = seeded(90210);
    for (let i = 0; i < 65; i++) {
      const sx = Math.floor(rand() * w);
      const sy = topY + 3 + Math.floor(rand() * Math.max(10, botY - topY - 8));
      const sw = 3 + Math.floor(rand() * 7);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(220, 232, 255, 0.35)' : 'rgba(68, 78, 128, 0.25)';
      ctx.fillRect(sx, sy, sw, 1);
    }
  }

  _drawFireworks(ctx, camOffset) {
    // Ascending rockets
    for (const r of this.rockets) {
      const rx = Math.round(r.x + (r.tx - r.x) * r.progress);
      const ry = Math.round(r.y + (r.ty - r.y) * r.progress + camOffset);
      ctx.fillStyle = '#fff9d6';
      ctx.fillRect(rx, ry, 2, 2);
      ctx.fillStyle = r.color;
      ctx.fillRect(rx, ry + 2, 1, 3);
    }

    // Concentric dotted pixel burst rings (matching John's video 00:28 & 00:31!)
    for (const fw of this.fireworks) {
      const p = fw.age / fw.maxAge;
      const alpha = Math.max(0, 1 - Math.pow(p, 1.6));
      const y = fw.y + camOffset + p * p * 8;
      const rings = [
        { r: p * 26, dots: 16, col: fw.color },
        { r: p * 17, dots: 12, col: fw.secondary },
        { r: p * 9, dots: 8, col: '#ffffff' },
      ];
      ctx.globalAlpha = alpha;
      rings.forEach((ring) => {
        ctx.fillStyle = ring.col;
        for (let i = 0; i < ring.dots; i++) {
          const a = (i / ring.dots) * Math.PI * 2 + p * 0.25;
          const px = Math.round(fw.x + Math.cos(a) * ring.r);
          const py = Math.round(y + Math.sin(a) * ring.r);
          ctx.fillRect(px, py, 1, 1);
        }
      });
      ctx.globalAlpha = 1;
    }
  }

  _tick(now) {
    this._raf = requestAnimationFrame(this._tick);
    const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;
    this._update(dt);
    this._render();
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
  }
}
