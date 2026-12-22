/**
 * Crisp Stardew-Valley-inspired 1x1 virtual-pixel sprite library.
 * Includes the custom cuddling couple under the left streetlamp (boy in black 'A' cap,
 * blonde hair, rimless glasses, blue-striped shirt + silver chain under black zip jacket;
 * girl in slate-blue ruffled Lolita bonnet with white lace trim, black wispy bangs,
 * and matching slate-blue ruffled capelet/dress), wooden park bench, 5 pixel pets,
 * top-hat snowman, iron streetlamps, pines, and floating pixel icons.
 */

export function drawPixelGrid(ctx, grid, palette, x, y, flipX = false) {
  const h = grid.length;
  const w = grid[0].length;
  const ox = Math.round(x);
  const oy = Math.round(y);

  for (let row = 0; row < h; row++) {
    const line = grid[row];
    for (let col = 0; col < w; col++) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const px = flipX ? ox + (w - 1 - col) : ox + col;
      ctx.fillRect(px, oy + row, 1, 1);
    }
  }
}

// ==================== Floating Pixel Icons ====================
export const HEART_RED = [
  '.oo.oo.',
  'oRRoRRo',
  'oRPRRRo',
  'oRRRRRo',
  '.oRRRo.',
  '..oRo..',
  '...o...',
];

export const HEART_PINK = [
  '.oo.oo.',
  'oPPoPPo',
  'oPWPPPo',
  'oPPPPPo',
  '.oPPPo.',
  '..oPo..',
  '...o...',
];

export const MUSIC_NOTE = [
  '...oooo',
  '...oYYo',
  '...oYoo',
  '...oYo.',
  '.oooYo.',
  'oYYoYo.',
  'oYYoo..',
  '.ooo...',
];

export const SPARKLE_ICON = [
  '...Y...',
  '...W...',
  '.Y.W.Y.',
  'YWWWWW.',
  '.Y.W.Y.',
  '...W...',
  '...Y...',
];

export const ICON_PALETTE = {
  o: '#1c1d34',
  R: '#eb4d5c',
  P: '#ff8fab',
  W: '#fff4f7',
  Y: '#ffe07d',
};

// ==================== Iron Street Lamp (13 x 44) ====================
export function drawStreetLamp(ctx, cx, groundY, time, boost = 0) {
  const x = Math.round(cx);
  const gy = Math.round(groundY);
  const flicker = 0.92 + 0.08 * Math.sin(time * 5.2 + cx) + boost * 0.25;

  // Soft warm amber light pool on snow beneath lamp
  const poolR = Math.round(28 + boost * 8);
  const gradGround = ctx.createRadialGradient(x, gy + 1, 2, x, gy + 1, poolR);
  gradGround.addColorStop(0, `rgba(255, 224, 132, ${(0.42 * flicker).toFixed(2)})`);
  gradGround.addColorStop(0.55, `rgba(255, 198, 102, ${(0.18 * flicker).toFixed(2)})`);
  gradGround.addColorStop(1, 'rgba(255, 198, 102, 0)');
  ctx.fillStyle = gradGround;
  ctx.beginPath();
  ctx.ellipse(x, gy + 1, poolR, Math.round(poolR * 0.42), 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm lantern air halo
  const ly = gy - 34;
  const haloR = Math.round(22 + boost * 7);
  const gradAir = ctx.createRadialGradient(x, ly, 2, x, ly, haloR);
  gradAir.addColorStop(0, `rgba(255, 245, 186, ${(0.62 * flicker).toFixed(2)})`);
  gradAir.addColorStop(0.45, `rgba(255, 212, 118, ${(0.22 * flicker).toFixed(2)})`);
  gradAir.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = gradAir;
  ctx.beginPath();
  ctx.arc(x, ly, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Base pedestal & cast-iron post
  ctx.fillStyle = '#181b2e';
  ctx.fillRect(x - 4, gy - 2, 9, 3);
  ctx.fillRect(x - 3, gy - 5, 7, 3);
  ctx.fillRect(x - 2, gy - 29, 5, 24);
  ctx.fillStyle = '#39415e';
  ctx.fillRect(x - 1, gy - 28, 2, 24);
  ctx.fillStyle = '#535e82';
  ctx.fillRect(x - 1, gy - 27, 1, 20);
  // Decorative ring collar
  ctx.fillStyle = '#181b2e';
  ctx.fillRect(x - 3, gy - 29, 7, 2);
  ctx.fillStyle = '#4e587a';
  ctx.fillRect(x - 2, gy - 29, 5, 1);

  // Lantern frame
  ctx.fillStyle = '#181b2e';
  ctx.fillRect(x - 4, ly - 5, 9, 10);
  // Glowing glass panes
  ctx.fillStyle = '#ffdf78';
  ctx.fillRect(x - 3, ly - 4, 7, 8);
  ctx.fillStyle = '#fff9d6';
  ctx.fillRect(x - 2, ly - 3, 5, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 1, ly - 2, 3, 4);
  // Center vertical iron mullion
  ctx.fillStyle = '#2b3148';
  ctx.fillRect(x, ly - 4, 1, 8);

  // Ornate pointed cap + snow dusting
  ctx.fillStyle = '#181b2e';
  ctx.fillRect(x - 5, ly - 6, 11, 2);
  ctx.fillRect(x - 3, ly - 8, 7, 2);
  ctx.fillRect(x - 1, ly - 10, 3, 2);
  ctx.fillStyle = '#dbe7fa';
  ctx.fillRect(x - 4, ly - 7, 4, 1);
  ctx.fillRect(x - 2, ly - 9, 3, 1);
}

// ==================== Wooden Park Bench + Cuddling Couple ====================
/**
 * Draws the vintage snow-dusted wooden park bench directly beneath the left streetlamp,
 * with the boy (black 'A' cap, golden blonde hair, rimless glasses, blue-striped shirt +
 * silver chain + black zip jacket) and girl (slate-blue ruffled Lolita bonnet with white
 * scalloped lace, black wispy bangs, slate-blue ruffled capelet/dress) snuggled together.
 */
export function drawBenchAndCouple(ctx, cx, groundY, time, cuddleTimer = 0) {
  const bx = Math.round(cx - 26); // Bench left edge (total bench width 52px)
  const gy = Math.round(groundY);
  const isCuddling = cuddleTimer > 0;
  const breath = Math.sin(time * 2.1) > 0.65 ? -1 : 0;
  const blinkCycle = time % 4.6;
  const boyBlink = blinkCycle > 4.44 && blinkCycle < 4.56;
  const girlBlink = (time + 0.7) % 4.9 > 4.74;
  const happyEyes = isCuddling && cuddleTimer > 0.35;

  // Ground shadow beneath bench
  ctx.fillStyle = 'rgba(34, 42, 78, 0.36)';
  ctx.fillRect(bx + 2, gy - 1, 48, 3);
  ctx.fillRect(bx + 5, gy + 1, 42, 2);

  // ---- 1. Bench Backrest & Iron Frame (behind the couple) ----
  const backTopY = gy - 21;
  // Iron back uprights
  ctx.fillStyle = '#1a1e33';
  ctx.fillRect(bx + 4, backTopY - 1, 3, 21);
  ctx.fillRect(bx + 45, backTopY - 1, 3, 21);
  ctx.fillStyle = '#3b4462';
  ctx.fillRect(bx + 5, backTopY, 1, 18);
  ctx.fillRect(bx + 46, backTopY, 1, 18);

  // Upper wooden backrest plank
  ctx.fillStyle = '#1b1d33';
  ctx.fillRect(bx + 1, backTopY, 50, 6);
  ctx.fillStyle = '#8b5535';
  ctx.fillRect(bx + 2, backTopY + 1, 48, 4);
  ctx.fillStyle = '#aa6e47';
  ctx.fillRect(bx + 2, backTopY + 1, 48, 2);
  ctx.fillStyle = '#6c3e24';
  ctx.fillRect(bx + 2, backTopY + 4, 48, 1);

  // Lower wooden backrest plank
  ctx.fillStyle = '#1b1d33';
  ctx.fillRect(bx + 1, backTopY + 6, 50, 6);
  ctx.fillStyle = '#7e4b2e';
  ctx.fillRect(bx + 2, backTopY + 7, 48, 4);
  ctx.fillStyle = '#99603c';
  ctx.fillRect(bx + 2, backTopY + 7, 48, 1);

  // Snow dusting perched on the outer edges of backrest
  ctx.fillStyle = '#e5eefc';
  ctx.fillRect(bx + 2, backTopY - 1, 8, 2);
  ctx.fillRect(bx + 42, backTopY - 1, 8, 2);
  ctx.fillStyle = '#c1d1ee';
  ctx.fillRect(bx + 3, backTopY + 1, 6, 1);
  ctx.fillRect(bx + 43, backTopY + 1, 6, 1);

  // Bench seat plank
  const seatY = gy - 8;
  ctx.fillStyle = '#1b1d33';
  ctx.fillRect(bx, seatY, 52, 5);
  ctx.fillStyle = '#a66942';
  ctx.fillRect(bx + 1, seatY + 1, 50, 2);
  ctx.fillStyle = '#744327';
  ctx.fillRect(bx + 1, seatY + 3, 50, 1);

  // Bench front iron legs & curved armrests
  ctx.fillStyle = '#1a1e33';
  ctx.fillRect(bx + 2, seatY + 4, 3, 5);
  ctx.fillRect(bx + 47, seatY + 4, 3, 5);
  ctx.fillRect(bx + 1, gy - 1, 5, 2);
  ctx.fillRect(bx + 46, gy - 1, 5, 2);
  // Left & right scrolled iron armrests
  ctx.fillRect(bx, seatY - 5, 4, 6);
  ctx.fillRect(bx + 48, seatY - 5, 4, 6);
  ctx.fillStyle = '#485375';
  ctx.fillRect(bx + 1, seatY - 4, 2, 1);
  ctx.fillRect(bx + 49, seatY - 4, 2, 1);
  ctx.fillRect(bx + 3, seatY + 4, 1, 4);
  ctx.fillRect(bx + 48, seatY + 4, 1, 4);

  // ---- 2. Seated Couple Snuggled Closely Together (依偎在一起) ----
  // Boy on left, girl snuggled warmly right against his shoulder on right!
  const boyX = bx + 11;
  const boyY = gy - 31 + breath;
  const girlShiftX = isCuddling ? -1 : 0; // Nuzzles even closer when tapped!
  const girlX = bx + 23 + girlShiftX;
  const girlY = gy - 29 + breath;

  // === BOY: Black 'A' cap, golden-blonde hair, wire-frame glasses, blue-white vertical striped shirt + silver chain + black zip jacket ===
  const boyPalette = {
    o: '#161829', // Crisp Stardew dark outline
    k: '#1a1e2a', // Black cap & jacket dark
    K: '#323a4d', // Black cap/jacket highlight
    w: '#f4f7fc', // Crisp white 'A' cap logo & shirt stripe
    H: '#efd079', // Golden-blonde hair bright
    h: '#c99941', // Honey-blonde hair shade
    L: '#fff0b2', // Warm streetlamp rim highlight on blonde hair
    s: '#f3cdb0', // Fair skin
    S: '#dba98a', // Skin shade
    e: '#1d2036', // Eye dark
    g: '#9ad8f8', // Glasses cyan-glass reflection
    G: '#677a96', // Thin silver/wire glasses bridge & rim
    b: '#5c84bc', // Crisp sky-blue vertical shirt stripe
    c: '#e2ecf7', // Silver chain necklace & jacket zipper
    p: '#262d42', // Dark pants
    P: '#171b29', // Boots
    r: '#f094a2', // Warm blush
  };

  // Boy torso + legs (black zip jacket open over blue-white striped shirt + silver chain, 16x15)
  const boyBody = [
    '....ooooooo.....',
    '...okKbwcbKko...',
    '..okKbcccwbKko..',
    '..okKwbwbwbKko..',
    '..okKcbwbwbKkoo.',
    '..okKwbwbwbKKkko',
    '..okKcbwbwbKKKko',
    '..okKkwbwbkKKkko',
    '..oKKkkkkkkKKko.',
    '...okkkkkkkkko..',
    '...oopppppppo...',
    '...oppppopppo...',
    '...oppp.oppp....',
    '...oPPo.oPPo....',
    '...oooo.oooo....',
  ];
  drawPixelGrid(ctx, boyBody, boyPalette, boyX, boyY + 15);

  // Boy head + blonde hair + distinct thin wire-frame glasses + black 'A' cap (16x16)
  const eyeRowBoy = happyEyes
    ? '..oHGoosGsooHo..'
    : boyBlink
    ? '..oHGoosGsooHo..'
    : '..oHGegGgegGHo..';

  const boyHead = [
    '....oooooooo....',
    '...okKKKKKKko...',
    '..okKKKwwKKKko..',
    '..okKKwKKwKKko..',
    '..okKKwwwwKKko..',
    '..okKKwKKwKKko..',
    '.oookkkkkkkkkoo.',
    'okKKKKKKKKKKKKko',
    '.ooHHLHHHHHLHoo.',
    '..oHHLsssssHHo..',
    '..oHHsGGsGGsHo..',
    eyeRowBoy.slice(0, 16),
    '..oHsrgGGgrsHo..',
    '..ohSssssssSho..',
    '...ooSssssSoo...',
    '....oooooooo....',
  ];
  const boyHeadFinal = boyHead.map((row, idx) => {
    if (idx === 12 && !isCuddling) return '..oHsgGssGgsHo..';
    return row;
  });
  drawPixelGrid(ctx, boyHeadFinal, boyPalette, boyX, boyY);

  // Boy's comforting arm wrapped warmly behind her shoulder
  ctx.fillStyle = '#161829';
  ctx.fillRect(boyX + 12, boyY + 16, 7, 4);
  ctx.fillStyle = '#262d3f';
  ctx.fillRect(boyX + 13, boyY + 17, 5, 2);

  // === GIRL: Iconic slate-blue ruffled Lolita bonnet with white scalloped lace, black wispy bangs, slate-blue ruffled capelet/dress ===
  const girlPalette = {
    o: '#161829', // Crisp outline
    l: '#eef4fb', // Silver-white scalloped bonnet lace trim
    B: '#aabed4', // Slate-blue bonnet/capelet light highlight
    b: '#859bb5', // Slate-blue midtone
    d: '#5e738e', // Slate-blue pleat shadow
    D: '#44556d', // Deep slate-blue ruffle fold
    h: '#191d2b', // Black hair
    H: '#30364c', // Black hair sheen
    s: '#f8d8c2', // Fair luminous skin
    S: '#e0b398', // Skin shadow
    e: '#1d1f33', // Expressive dark eyes
    w: '#ffffff', // Eye catchlight
    r: '#f29aa8', // Sweet rosy blush
    c: '#f7efde', // Cream lace blouse peek
    k: '#232638', // Mary-jane shoes
  };

  // Girl seated ruffled capelet & dress (18x15)
  const girlBody = [
    '.....ooooooo......',
    '...ooBbdcdBboo....',
    '..oBbbBbdBbbbBo...',
    '.oBbddBbbbBddbBo..',
    '.oBbbbBbdBbbbbBo..',
    '.oBddBbbbbBddBbo..',
    '..oBbbbBBbbbbBo...',
    '..oBdbbbbbbbdbo...',
    '..oBbbbbbbbbBbo...',
    '..olBbbBbbBbbBo...',
    '...ooBbbbbbbBoo...',
    '....ooccccoo......',
    '....okko.okko.....',
    '....oooo.oooo.....',
  ];
  drawPixelGrid(ctx, girlBody, girlPalette, girlX - 1, girlY + 15);

  // Girl head tilted lovingly toward him + iconic wide ruffled slate-blue Lolita bonnet with white scalloped lace (18x16)
  const girlEyes = happyEyes
    ? '..olbhsosssosbhlo.'
    : girlBlink
    ? '..olbhsosssosbhlo.'
    : '..olbhswewswewhlo.';

  const girlHead = [
    '.....oooooooo.....',
    '...oollBBBlBloo...',
    '..olBdbBbbBbdBlo..',
    '.olBdbBhhhhBbdBlo.',
    '.olbdBhhHhhhBdblo.',
    'olBdbhhHhhhhhbdBlo',
    'olbdBhhhshshhBdblo',
    'olBdbhhssssshbdBlo',
    'olbdBhssssssshdblo',
    girlEyes,
    '.olbhsrssssrsbhlo.',
    '.olbdhssssssshblo.',
    '..olbhhSsssShblo..',
    '...oolbhhhhbloo...',
    '....ooBdbbdBoo....',
    '......oooooo......',
  ];
  drawPixelGrid(ctx, girlHead, girlPalette, girlX - 1, girlY);

  // Warm streetlamp rim shimmer touching top of his cap & her bonnet
  ctx.fillStyle = 'rgba(255, 232, 158, 0.42)';
  ctx.fillRect(boyX + 4, boyY + 1, 6, 1);
  ctx.fillRect(girlX + 4, girlY + 1, 7, 1);

  // Gentle visible winter breath puff rising from them every few seconds
  const puffPhase = (time * 0.45) % 3.2;
  if (puffPhase < 1.1) {
    const p = puffPhase / 1.1;
    const alpha = Math.sin(p * Math.PI) * 0.42;
    ctx.fillStyle = `rgba(236, 246, 255, ${alpha.toFixed(2)})`;
    const px = Math.round(boyX + 13 + p * 3);
    const py = Math.round(boyY + 11 - p * 6);
    ctx.fillRect(px, py, 2, 1);
    if (p > 0.3) ctx.fillRect(px + 1, py - 1, 2, 1);
  }
}

// ==================== Top-Hat Pixel Snowman (Right Side) ====================
export function drawSnowman(ctx, cx, groundY, time, happyTimer = 0) {
  const wobble = happyTimer > 0 ? Math.round(Math.sin(time * 22) * 1.5) : 0;
  const x = Math.round(cx - 10) + wobble;
  const y = Math.round(groundY - 27);

  // Ground shadow
  ctx.fillStyle = 'rgba(34, 42, 78, 0.32)';
  ctx.fillRect(x + 3, groundY - 1, 14, 3);

  const pal = {
    o: '#1a1d35',
    h: '#252a40',
    H: '#414a6b',
    R: '#d94552',
    r: '#f4ece4',
    w: '#f3f7ff',
    s: '#c9d7f0',
    S: '#9db0d6',
    c: '#ff8a3d',
    t: '#6d452c',
  };

  const armWave = Math.sin(time * 2.4) > 0.4 || happyTimer > 0;
  const grid = [
    '.......oooooo.......',
    '......oHHHHHHo......',
    '......ohhhhhho......',
    '......ohhhhhho......',
    '......oRRRRRRo......',
    '....ooohhhhhhooo....',
    '....oooooooooooo....',
    '......oowwwwoo......',
    '.....owwwwwwwwo.....',
    '.....owwowwowwo.....',
    '.....owwwwccwwo.....',
    '.....oswwwwwwso.....',
    '.....ooRRRRRRoo.....',
    '....oRrRrRrRrRro....',
    armWave ? '..t.ooosRRsooo.t....' : '....ooosRRsooo......',
    armWave ? '...t.owwRRwwwo.t....' : '..t..owwRRwwwo..t...',
    '....owwwrRwwwwo.....',
    '....owwwwowwwwo.....',
    '....oswwwwwwwso.....',
    '....oswwwowwwso.....',
    '....oSswwwwwsSo.....',
    '.....oSsssssSo......',
    '......oSSSSSo.......',
    '.......ooooo........',
  ];

  drawPixelGrid(ctx, grid, pal, x, y);
}

// ==================== 2 Custom Fluffy Cats (1.5x ratio) + 3 Custom Pet Snakes ====================

const CAT_PALETTE = {
  o: '#181a30', // Stardew dark indigo outline
  // Smoky grey longhair cat (1.0x)
  g: '#5c616d', // Smoky grey mid
  G: '#7d8391', // Lighter grey fluff
  d: '#3e424d', // Deep charcoal tabby stripe
  m: '#c4c8d0', // Silvery-cream lion mane
  M: '#e2e5ec', // Bright mane highlight
  n: '#5b4448', // Small dark nose
  y: '#a8bf7a', // Green-amber eye
  // Large bicolor grey-tabby & white fluffy cat (1.5x)
  w: '#f7f9fd', // Pure snow-white chest/blaze/paws
  W: '#d9e0ec', // Soft white fur shade
  t: '#706a61', // Warm grey-brown tabby back/cap
  T: '#968d7e', // Warm taupe/sandy tabby highlight
  k: '#4a4640', // Deep tabby stripe
  p: '#f596aa', // Cute pink nose & inner ear
  e: '#a8d88e', // Bright pale-green eyes
  b: '#1a1c2e', // Pupil
};

// Smaller fluffy smoky-grey longhair cat (20 x 16, 1.0x base size)
const GREY_CAT_FRAMES = [
  [
    '..oo...oo...........',
    '.oGgo.oGgo..........',
    '.ogdgdgdgo......ooo.',
    'oGggdgdggGo....oGGgo',
    'oGgybybybGo...oGgggo',
    '.oGgmngmGo...oGggdo.',
    '.oGmMMMmgGoooGggdo..',
    '..omMMMMmGgggggdo...',
    '..oMmMMmGggggggdo...',
    '..oMmMMmGggdgggdo...',
    '...oMmmGggggggdo....',
    '...ogGggggggddo.....',
    '...oggo.oGgo.oo.....',
    '...oggo.oggo........',
    '...ooo..ooo.........',
  ],
  [
    '..oo...oo...........',
    '.oGgo.oGgo..........',
    '.ogdgdgdgo.....ooo..',
    'oGggdgdggGo...oGGgo.',
    'oGgybybybGo..oGgggo.',
    '.oGgmngmGo...oGggdo.',
    '.oGmMMMmgGoooGggdo..',
    '..omMMMMmGgggggdo...',
    '..oMmMMmGggggggdo...',
    '..oMmMMmGggdgggdo...',
    '...oMmmGggggggdo....',
    '...ogGggggggddo.....',
    '..oggo...oggo.oo....',
    '..oggo...oggo.......',
    '..ooo....ooo........',
  ],
];

// Larger fluffy bicolor grey-brown tabby & white cat (30 x 23 — ~1.5x size of grey cat!)
const BICOLOR_CAT_FRAMES = [
  [
    '...ooo.....ooo................',
    '..oTpto...otpTo...............',
    '..otkttoootkttto..........ooo.',
    '.oTtkttktktkttTto........oTTto',
    '.oTtttkwtwkttttTo.......oTTtto',
    'oTtttkwwwwwkttttTo.....oTtktt.',
    'oTtebwWwwwWwbebtTo....oTtttkto',
    'oTwbwwWWpWWwwbwwTo...oTttttkto',
    '.oWwwwwwwwwwwwwwWo..oTtktttkto',
    '.oWwwwwwwwwwwwwwWoooTtttttkto.',
    '..oWwwwwwwwwwwwWttttTtttkkto..',
    '..oWwwwwwwwwwwwWtTTttttkkto...',
    '..oWwwwwwwwwwwwWttTTtttkto....',
    '..oWwwwwwwwwwwwWtttTttkkto....',
    '...oWwwwwwwwwwWWttttttkto.....',
    '...oWwwwwwwwwWWttttttkto......',
    '....oWwwwwwwwWWtttttkto.......',
    '....oWwwWWwwwwWWtttkto........',
    '....owwWo.oWwwWo.oWwo.........',
    '....owwWo.oWwwWo.owwo.........',
    '....owwwo.owwwo..owwo.........',
    '....oooo..oooo...ooo..........',
  ],
  [
    '...ooo.....ooo................',
    '..oTpto...otpTo...............',
    '..otkttoootkttto.........ooo..',
    '.oTtkttktktkttTto.......oTTto.',
    '.oTtttkwtwkttttTo......oTTtto.',
    'oTtttkwwwwwkttttTo.....oTtktt.',
    'oTtebwWwwwWwbebtTo....oTtttkto',
    'oTwbwwWWpWWwwbwwTo...oTttttkto',
    '.oWwwwwwwwwwwwwwWo..oTtktttkto',
    '.oWwwwwwwwwwwwwwWoooTtttttkto.',
    '..oWwwwwwwwwwwwWttttTtttkkto..',
    '..oWwwwwwwwwwwwWtTTttttkkto...',
    '..oWwwwwwwwwwwwWttTTtttkto....',
    '..oWwwwwwwwwwwwWtttTttkkto....',
    '...oWwwwwwwwwwWWttttttkto.....',
    '...oWwwwwwwwwWWttttttkto......',
    '....oWwwwwwwwWWtttttkto.......',
    '....oWwwWWwwwwWWtttkto........',
    '...owwWo...oWwwWo.oWwo........',
    '...owwWo...oWwwWo..owwo.......',
    '...owwwo...owwwo...owwo.......',
    '...oooo....oooo....ooo........',
  ],
];

/**
 * Draws a crisp outlined pixel-art slithering snake along a live sinusoidal spine.
 * Supports 3 distinct species with accurate morphology & markings:
 * - 'ball_python' (8917): Thick muscular body, fairly long, classic dark-brown/bronze alien-head saddles + white sides.
 * - 'albino_slender' (8919): Long sleek slender body, snow-white with soft butter-yellow bands + ruby-red albino eye.
 * - 'hognose': Smallest cute compact body, tan/cream dorsal blotches, jet-black lower belly edge, upturned piggy snout!
 */
function drawPixelSnake(ctx, pet, time) {
  const dir = pet.facing >= 0 ? 1 : -1;
  const movePhase = time * (pet.moving ? 6.4 : 2.2) + pet.phase;
  const jumpOff = Math.round(pet.jump || 0);

  let length, baseR, amp, freq;
  if (pet.type === 'ball_python') {
    length = 28; // Fairly long & THICK chunky Ball Python (8917)
    baseR = 2.35;
    amp = 2.1;
    freq = 0.27;
  } else if (pet.type === 'albino_slender') {
    length = 34; // Longest & SLENDER graceful white/butter-yellow snake (8919)
    baseR = 1.15;
    amp = 2.4;
    freq = 0.25;
  } else {
    length = 14; // Smallest cute compact Western Hognose snake!
    baseR = 1.45;
    amp = 1.3;
    freq = 0.42;
  }

  // Soft snow shadow underneath snake
  ctx.fillStyle = 'rgba(34, 42, 78, 0.26)';
  ctx.fillRect(Math.round(pet.x - length / 2), Math.round(pet.y - 1), length, 2);

  // Build crisp integer pixel map first so we can render a clean 1px Stardew dark outline around the whole snake!
  const map = new Map();
  const setPx = (x, y, col) => map.set(`${x},${y}`, col);

  const headX = Math.round(pet.x + dir * (length * 0.45));
  const baseY = Math.round(pet.y - 3 - jumpOff);

  // 1. Spine body pixels (from tail i=length-1 up to neck i=1)
  for (let i = length - 1; i >= 1; i--) {
    const t = i / (length - 1); // 0 = neck, 1 = tail tip
    const sx = Math.round(headX - dir * i);
    const wave = Math.sin(movePhase - i * freq) * amp * (0.35 + 0.65 * Math.sin(t * Math.PI));
    const sy = Math.round(baseY + wave);

    // Taper smoothly toward tail tip, stay plump through mid-body
    const taper = t > 0.72 ? Math.max(0.35, 1 - (t - 0.72) / 0.28) : 1.0;
    const r = Math.max(0.6, baseR * taper);
    const rInt = Math.ceil(r);

    for (let dy = -rInt; dy <= rInt; dy++) {
      if (Math.abs(dy) > r + 0.15) continue;
      let col;

      if (pet.type === 'ball_python') {
        // Classic Normal Ball Python: dark black/chocolate ground + warm bronze-tan oval blotches + cream-white lower sides
        const band = (i + Math.floor(Math.sin(i * 0.4))) % 7;
        if (dy >= rInt - 1) {
          col = band < 5 ? '#eee8de' : '#3a2f2a'; // Cream-white ventral border
        } else if (band >= 1 && band <= 4 && dy >= -rInt + 1) {
          col = (band === 2 || band === 3) && dy === 0 ? '#2b221e' : band === 2 ? '#b48d64' : '#8f6b47';
        } else {
          col = dy === -rInt ? '#2a221f' : '#1f1a19';
        }
      } else if (pet.type === 'albino_slender') {
        // Albino Snow/Butter banded slender snake (8919): pearly white with soft pastel butter-yellow saddles
        const band = i % 6;
        if (band >= 1 && band <= 3 && dy <= 0) {
          col = band === 2 ? '#ecd488' : '#dfc174';
        } else {
          col = dy > 0 ? '#e3dfd8' : '#f7f5f0';
        }
      } else {
        // Western Hognose: tan/cream dorsal blotches + unmistakable JET-BLACK belly along lower edge!
        const band = i % 4;
        if (dy >= rInt) {
          col = '#191a22'; // Signature jet-black hognose belly edge!
        } else if (band === 0 || band === 1) {
          col = dy < 0 ? '#7e5a34' : '#b8945e';
        } else {
          col = dy < 0 ? '#d8c296' : '#f2ead4';
        }
      }

      setPx(sx, sy + dy, col);
    }
  }

  // 2. Species-accurate Head (perks up slightly on click/jump!)
  const perkY = jumpOff > 0 ? -1 : 0;
  const hy = baseY + perkY;

  if (pet.type === 'ball_python') {
    // Classic plump "puppy-dog" ball python head with dark crown, eye stripe & cream lip
    for (let dx = -1; dx <= 3; dx++) {
      for (let dy = -2; dy <= 1; dy++) {
        if (dx === 3 && dy === -2) continue;
        let col = '#8c6846';
        if (dy === -2) col = '#2a211d';
        else if (dy === -1) col = dx === 1 ? '#12131c' : '#241c1a'; // Dark eye stripe
        else if (dy === 1) col = '#f0eae0'; // Cream upper lip
        else if (dx === 3) col = '#a67f58';
        setPx(headX + dir * dx, hy + dy, col);
      }
    }
    // Glossy dark eye with 1px bright glint
    setPx(headX + dir * 1, hy - 1, '#ffffff');
    setPx(headX + dir * 2, hy - 1, '#12131c');
  } else if (pet.type === 'albino_slender') {
    // Sleek slender pearly-white head with soft yellow snout tip & unmistakable RUBY-RED albino eye!
    for (let dx = -1; dx <= 3; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (dx === 3 && dy === -1) continue;
        let col = '#f7f5f0';
        if (dx >= 2) col = '#f0d878'; // Soft yellow snout tip
        else if (dy === -1) col = '#ede7da';
        setPx(headX + dir * dx, hy + dy, col);
      }
    }
    // Ruby-pink/red albino eye!
    setPx(headX + dir * 1, hy - 1, '#d8385c');
    setPx(headX + dir * 1, hy, '#ff7a96');
  } else {
    // Western Hognose head with ADORABLE UPTURNED POINTY PIGGY SNOUT!
    for (let dx = -1; dx <= 2; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        let col = dy === -1 ? '#8a643c' : dy === 0 ? '#e5d4a6' : '#f4efe0';
        setPx(headX + dir * dx, hy + dy, col);
      }
    }
    // Signature upturned piggy nose tip sticking up & forward!
    setPx(headX + dir * 3, hy, '#e3d098');
    setPx(headX + dir * 3, hy - 1, '#f0e2b2');
    // Cute round dark hognose eye
    setPx(headX + dir * 1, hy - 1, '#181924');
  }

  // 3. Draw crisp 1px Stardew dark-indigo outline around the entire pixel set
  ctx.fillStyle = '#181a30';
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const key of map.keys()) {
    const [x, y] = key.split(',').map(Number);
    for (const [ox, oy] of dirs) {
      if (!map.has(`${x + ox},${y + oy}`)) {
        ctx.fillRect(x + ox, y + oy, 1, 1);
      }
    }
  }

  // 4. Fill body & head colors
  for (const [key, col] of map.entries()) {
    const [x, y] = key.split(',').map(Number);
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  // 5. Cute occasional flickering pink forked pixel tongue!
  const tongueCycle = (time + pet.phase) % 3.8;
  if (tongueCycle < 0.35 || jumpOff > 0) {
    const tipX = headX + dir * (pet.type === 'hognose' ? 4 : 4);
    ctx.fillStyle = '#ff6d8a';
    ctx.fillRect(tipX, hy, 1, 1);
    ctx.fillRect(tipX + dir, hy - 1, 1, 1);
    ctx.fillRect(tipX + dir, hy + 1, 1, 1);
  }
}

export function drawPet(ctx, pet, time) {
  if (
    pet.type === 'ball_python' ||
    pet.type === 'albino_slender' ||
    pet.type === 'hognose'
  ) {
    drawPixelSnake(ctx, pet, time);
    return;
  }

  const frames = pet.type === 'bicolor_cat' ? BICOLOR_CAT_FRAMES : GREY_CAT_FRAMES;
  const frameIdx = pet.moving || pet.jump > 0 ? Math.floor(time * 5.2) % frames.length : 0;
  const grid = frames[frameIdx];
  const w = grid[0].length;
  const h = grid.length;
  const drawX = Math.round(pet.x - w / 2);
  const drawY = Math.round(pet.y - h - pet.jump);

  // Soft snow shadow beneath fluffy cat
  ctx.fillStyle = 'rgba(34, 42, 78, 0.28)';
  ctx.fillRect(Math.round(pet.x - w * 0.36), Math.round(pet.y - 1), Math.round(w * 0.72), 2);

  // Original sprite faces LEFT; flip horizontally when facing right (+1)
  drawPixelGrid(ctx, grid, CAT_PALETTE, drawX, drawY, pet.facing > 0);
}

// ==================== Pixel Pine Trees (Background & Foreground) ====================
export function drawPixelPine(ctx, cx, baseY, scale = 1) {
  const x = Math.round(cx);
  const y = Math.round(baseY);
  const s = scale;

  // Trunk
  ctx.fillStyle = '#181a2e';
  ctx.fillRect(x - Math.round(2 * s), y - Math.round(5 * s), Math.round(5 * s), Math.round(6 * s));
  ctx.fillStyle = '#5c3b28';
  ctx.fillRect(x - Math.round(1 * s), y - Math.round(4 * s), Math.round(3 * s), Math.round(4 * s));

  const tiers = [
    { top: 24, h: 9, hw: 5 },
    { top: 18, h: 10, hw: 8 },
    { top: 12, h: 10, hw: 11 },
    { top: 6, h: 9, hw: 13 },
  ];

  tiers.forEach((tier) => {
    const ty = y - Math.round(tier.top * s);
    const th = Math.round(tier.h * s);
    const hw = Math.round(tier.hw * s);
    for (let row = 0; row < th; row++) {
      const ratio = row / Math.max(1, th - 1);
      const w = Math.max(1, Math.round(hw * ratio));
      // Outline
      ctx.fillStyle = '#141a2e';
      ctx.fillRect(x - w - 1, ty + row, (w + 1) * 2 + 1, 1);
      // Deep pine body
      ctx.fillStyle = row < th * 0.45 ? '#2d684f' : '#1f4f3d';
      ctx.fillRect(x - w, ty + row, w * 2 + 1, 1);
      // Light pine highlight on left-center
      if (w > 2) {
        ctx.fillStyle = '#3f8463';
        ctx.fillRect(x - w + 1, ty + row, Math.max(1, Math.round(w * 0.8)), 1);
      }
      // Subtle snow rim on bottom jagged edge of tier
      if (row === th - 1 && w > 3) {
        ctx.fillStyle = '#bfd2ed';
        for (let sx = -w + 1; sx < w; sx += 3) {
          ctx.fillRect(x + sx, ty + row, 2, 1);
        }
      }
    }
  });
}
