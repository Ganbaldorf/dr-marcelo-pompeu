(function () {
  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const eBackOut = (t, s = 1.15) => {
    const u = t - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  };

  function cubicBezier(x1, y1, x2, y2) {
    return function (t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let lo = 0, hi = 1, u = t;
      for (let i = 0; i < 10; i++) {
        u = (lo + hi) * 0.5;
        const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
        if (x < t) lo = u;
        else hi = u;
      }
      return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
    };
  }
  const eGlide = cubicBezier(0.25, 0.75, 0.2, 1);

  /* =========================================================
     1. Scaling System
     ========================================================= */
  let W = window.innerWidth;
  let H = window.innerHeight;
  let isMobile = false;
  let cw = 218;
  let nUnit = 1;
  let hfs = 88;
  let pfs = 46;

  function computeScale() {
    W = window.innerWidth;
    H = window.innerHeight;
    isMobile = W < 820 && W < H * 1.1;

    const u = Math.min(W / 1440, H / 800);
    nUnit = isMobile ? Math.min(1, W / 560) : clamp(W / 1440, 0.62, 1.25);
    hfs = isMobile ? Math.min(W * 0.12, H * 0.09) : Math.min(W * 0.074, H * 0.135);
    const ic = hfs * 0.62;
    pfs = isMobile ? Math.min(W * 0.085, 40) : Math.min(W * 0.0335, H * 0.062);
    const sfs = isMobile ? Math.min(W * 0.09, 44) : Math.min(W * 0.042, H * 0.078);
    const camw = isMobile ? Math.min(W * 0.62, H * 0.34) : Math.min(W * 0.19, H * 0.36);
    cw = isMobile ? Math.min(W * 0.3, H * 0.2) : Math.min(W / 1440, H / 780) * 218;

    root.style.setProperty('--u', `${u}px`);
    root.style.setProperty('--n', `${nUnit}px`);
    root.style.setProperty('--hfs', `${hfs}px`);
    root.style.setProperty('--ic', `${ic}px`);
    root.style.setProperty('--pfs', `${pfs}px`);
    root.style.setProperty('--sfs', `${sfs}px`);
    root.style.setProperty('--camw', `${camw}px`);
    root.style.setProperty('--cw', `${cw}`);
  }
  computeScale();

  /* =========================================================
     2. Pixel Icons + Hero Headline Morph ("Reparo Seguro")
     ========================================================= */
  const ICON_PALETTE = { k: '#1F2430', b: '#7DA3BB', w: '#FFFFFF', p: '#DDAD95' };
  const PIXEL_GRIDS = [
    ['........k', '......kkb', '....kkwkb', '..kkwwkb.', 'kkwwwkbb.', '..kkkbb..', '....kb...', '....k....', '.........'],
    ['...kkk...', '..kbwbk..', '.kbwbwbk.', 'kbwbwbwbk', 'kwbwbwbwk', '.kbwbwbk.', '..kbbbk..', '...kkk...', '.........'],
    ['....k....', '....kb...', '....kbb..', '...wkbbb.', '..wwkbbb.', '....k....', 'kkkkkkkkk', '.kpppppk.', '..kkkkk..'],
    ['...kkk...', '..kbbbk..', '...kwk...', '...kbk...', '...kwk...', '...kbk...', '..kwwwk..', '..kbbbk..', '.kkkkkkk.'],
    ['.........', '...kkk..k', '..kbbbkkk', '.kbwbbbbk', 'kbbbbbkkk', '.kbbbbk.k', '..kkkk...', '.........', '.........'],
    ['.........', '...kkk...', '..kbbbk..', '.kbwwbbk.', 'kbw..kbbk', 'kb....kbk', 'bbbbbbbbb', 'kkkkkkkkk', '.........'],
    ['....p....', '.p..k..p.', '...kpk...', '..kpppk..', 'pkpppppkp', '..kpppk..', '...kpk...', '.p..k..p.', '....p....'],
  ];

  function createPixelSvg(grid) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 9 9');
    svg.setAttribute('shape-rendering', 'crispEdges');
    grid.forEach((row, y) => {
      for (let x = 0; x < 9; x++) {
        const ch = row[x];
        if (!ch || ch === '.') continue;
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '1.02');
        rect.setAttribute('height', '1.02');
        rect.setAttribute('fill', ICON_PALETTE[ch]);
        svg.appendChild(rect);
      }
    });
    return svg;
  }

  const HERO_TEXT = 'Reparo Seguro';
  const wordRow = document.getElementById('wordRow');
  const iconRow = document.getElementById('iconRow');
  const heroHeadline = document.getElementById('heroHeadline');
  const heroChars = [];
  const iconEls = [];

  for (const ch of HERO_TEXT) {
    const span = document.createElement('span');
    span.className = ch === ' ' ? 'hc space' : 'hc';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.display = 'none';
    wordRow.appendChild(span);
    heroChars.push(span);
  }

  PIXEL_GRIDS.forEach((grid) => {
    const wrap = document.createElement('div');
    wrap.className = 'px-icon';
    wrap.appendChild(createPixelSvg(grid));
    iconRow.appendChild(wrap);
    iconEls.push(wrap);
  });
  iconRow.classList.add('no-words');

  /* =========================================================
     3. 12 Complication Cards (Grid A, B, C)
     ========================================================= */
  const CARD_SHEETS = [
    'assets/complications-grid-a.jpg',
    'assets/complications-grid-b.jpg',
    'assets/complications-grid-c.jpg',
  ];
  const CARD_MAP = [
    [1, 1, 1],
    [0, 1, 0],
    [0, 0, 1],
    [0, 1, 1],
    [1, 0, 0],
    [1, 1, 0],
    [2, 1, 0],
    [2, 0, 0],
    [1, 0, 1],
    [0, 0, 0],
    [2, 0, 1],
    [2, 1, 1],
  ];

  const cardsLayer = document.getElementById('cardsLayer');
  const cardEls = [];
  const cardCur = [];
  const cardTarget = [];

  CARD_MAP.forEach(([gridIdx, col, row]) => {
    const el = document.createElement('div');
    el.className = 'story-card';
    el.style.backgroundImage = `url("${CARD_SHEETS[gridIdx]}")`;
    el.style.backgroundPosition = `${col * 100}% ${row * 100}%`;
    cardsLayer.appendChild(el);
    cardEls.push(el);
    cardCur.push([W * 0.5, H * 1.4, 0, 1, 0]);
    cardTarget.push([W * 0.5, H * 1.4, 0, 1, 0]);
  });

  function stepAngle(R) {
    const ratio = clamp((1.05 * cw) / (2 * R), -0.99, 0.99);
    return 2 * Math.asin(ratio);
  }

  function getFanPose(i) {
    if (i >= 6) return [W * 0.5, H * 1.4, 0, 1, 0];
    if (isMobile) {
      const R = W * 1.35;
      const th = (i - 2.5) * stepAngle(R);
      const cx = W * 0.5;
      const cy = H * 0.78 + R;
      return [cx + R * Math.sin(th), cy - R * Math.cos(th) + cw * 0.2, (th * 180) / Math.PI, 1, 1];
    }
    const R = (1250 * W) / 1440;
    const th = (i - 2.5) * stepAngle(R);
    const cx = W * 0.55;
    const cy = H * 0.78 + R;
    return [cx + R * Math.sin(th) - W * 0.02, cy - R * Math.cos(th), (th * 180) / Math.PI, 1, 1];
  }

  const SCATTER_DESKTOP = [
    [0.10, 0.36, -18],
    [0.22, 0.68, -12],
    [0.78, 0.66, 14],
    [0.40, 0.82, -8],
    [0.90, 0.34, 16],
    [0.60, 0.82, 9],
  ];
  const SCATTER_MOBILE = [
    [0.08, 0.50, -18],
    [0.45, 0.56, 12],
    [0.92, 0.50, 16],
    [0.24, 0.78, -14],
    [0.76, 0.80, 9],
    [0.50, 0.96, 0],
  ];

  function getScatterPose(i) {
    if (i >= 6) return [W * 0.5, H * 1.4, 0, 1, 0];
    const src = isMobile ? SCATTER_MOBILE[i] : SCATTER_DESKTOP[i];
    let yFrac = src[1];
    if (H < 500 && yFrac < 0.1) yFrac += 0.08;
    return [W * src[0], H * yFrac, src[2], 1, 1];
  }

  function getPilePose(i, opacity = 1) {
    const x = W * 0.5 + ((i % 3) - 1) * cw * 0.08;
    const y = H * 0.55 + (((i * 7) % 5) - 2) * cw * 0.04;
    const sign = i % 2 === 0 ? 1 : -1;
    const rot = sign * (4 + i * 1.3);
    return [x, y, rot, 1, opacity];
  }

  function getWheelPose(i, rotSlots) {
    const raw = (i + rotSlots) % 12;
    const mod = raw < 0 ? raw + 12 : raw;
    const slot = mod - 5.5;
    const R = isMobile ? W * 1.2 : (900 * W) / 1440;
    const th = slot * stepAngle(R);
    const deg = (th * 180) / Math.PI;
    const cx = W * 0.5;
    const cy = (isMobile ? H * 0.62 : H * 0.64) + R;
    const vis = Math.abs(deg) < 62 ? 1 : 0;
    return [cx + R * Math.sin(th), cy - R * Math.cos(th), deg, 1, vis];
  }

  /* =========================================================
     4. Load Sequence (Snappy Catmull-Rom Plane + Icons -> Letters)
     ========================================================= */
  const navBrand = document.getElementById('navBrand');
  const navLinkEls = Array.from(document.querySelectorAll('#navLinks a'));
  const navCta = document.getElementById('navCta');
  const paperPlane = document.getElementById('paperPlane');

  const PLANE_PTS = [
    [0.15, -3, 73],
    [0.22, 4, 71],
    [0.31, 13, 65],
    [0.37, 22, 55],
    [0.43, 31, 44],
    [0.48, 32.5, 47.5],
    [0.52, 26, 48],
    [0.56, 21.5, 45],
    [0.61, 22.5, 51.5],
    [0.66, 27, 52],
    [0.72, 37, 41],
  ];

  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
    );
  }

  function samplePlane(tSec) {
    const first = PLANE_PTS[0];
    const last = PLANE_PTS[PLANE_PTS.length - 1];
    if (tSec <= first[0]) return [first[1], first[2], 0];
    if (tSec >= last[0]) return [last[1], last[2], 0];

    let seg = 0;
    for (let i = 0; i < PLANE_PTS.length - 1; i++) {
      if (tSec >= PLANE_PTS[i][0] && tSec <= PLANE_PTS[i + 1][0]) {
        seg = i;
        break;
      }
    }
    const p0 = PLANE_PTS[Math.max(0, seg - 1)];
    const p1 = PLANE_PTS[seg];
    const p2 = PLANE_PTS[seg + 1];
    const p3 = PLANE_PTS[Math.min(PLANE_PTS.length - 1, seg + 2)];
    const u = (tSec - p1[0]) / (p2[0] - p1[0]);
    const x = catmullRom(p0[1], p1[1], p2[1], p3[1], u);
    const y = catmullRom(p0[2], p1[2], p2[2], p3[2], u);

    const eps = 0.02;
    const uNext = Math.min(1, u + eps);
    const xNext = catmullRom(p0[1], p1[1], p2[1], p3[1], uNext);
    const yNext = catmullRom(p0[2], p1[2], p2[2], p3[2], uNext);
    const angle = (Math.atan2((yNext - y) * H, (xNext - x) * W) * 180) / Math.PI + 18;
    return [x, y, angle];
  }

  const CARD_RISE_ORDER = [5, 2, 0, 1, 3, 4];
  const CARD_RISE_TIMES = [0.25, 0.3, 0.34, 0.38, 0.43, 0.48];

  let morphStarted = false;
  let morphLettersShown = 0;
  let morphLastStep = -1;
  const TOTAL_CHARS = heroChars.length;
  let introDone = prefersReducedMotion;

  function applyReducedHero() {
    navBrand.style.opacity = '1';
    navLinkEls.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    navCta.style.clipPath = 'inset(0 0 0 0)';
    heroChars.forEach((span) => {
      span.style.display = 'inline-block';
      span.classList.add('is-in');
    });
    iconEls.forEach((el) => {
      el.style.display = 'none';
    });
    iconRow.style.display = 'none';
    paperPlane.style.opacity = '0';
  }

  if (prefersReducedMotion) {
    applyReducedHero();
  }

  /* =========================================================
     5. Scroll Choreography + Smooth Wheel
     ========================================================= */
  const storyEl = document.getElementById('story');
  const processBlock = document.getElementById('processBlock');
  const processWords = Array.from(document.querySelectorAll('#processTitle .pw'));
  const processSub = document.getElementById('processSub');
  const processBtn = document.getElementById('processBtn');
  const skyPanel = document.getElementById('skyPanel');
  const skyPlate = document.getElementById('skyPlate');
  const skyVideo = document.getElementById('skyVideo');
  const skyCamera = document.getElementById('skyCamera');
  const skyWords = Array.from(document.querySelectorAll('#skyPanel .sw'));
  const blackoutLayer = document.getElementById('blackoutLayer');

  skyVideo.playbackRate = 0.6;
  skyVideo.addEventListener('playing', () => {
    skyVideo.classList.add('is-playing');
  });

  let processRevealed = false;
  let processTimers = [];
  function triggerProcessReveal() {
    if (processRevealed) return;
    processRevealed = true;
    processWords.forEach((w, i) => {
      const t = setTimeout(() => w.classList.add('is-in'), i * 110);
      processTimers.push(t);
    });
    processTimers.push(setTimeout(() => processSub.classList.add('is-in'), 700));
    processTimers.push(setTimeout(() => processBtn.classList.add('is-in'), 850));
  }
  function resetProcessReveal() {
    if (!processRevealed) return;
    processRevealed = false;
    processTimers.forEach(clearTimeout);
    processTimers = [];
    processWords.forEach((w) => w.classList.remove('is-in'));
    processSub.classList.remove('is-in');
    processBtn.classList.remove('is-in');
  }

  let skyWordsRevealed = false;
  let skyTimers = [];
  const SKY_DELAYS = [0, 120, 240, 360, 520, 640, 760, 880];
  function triggerSkyWords() {
    if (skyWordsRevealed) return;
    skyWordsRevealed = true;
    skyWords.forEach((w, i) => {
      const t = setTimeout(() => w.classList.add('is-in'), SKY_DELAYS[i] || i * 120);
      skyTimers.push(t);
    });
  }
  function resetSkyWords() {
    if (!skyWordsRevealed) return;
    skyWordsRevealed = false;
    skyTimers.forEach(clearTimeout);
    skyTimers = [];
    skyWords.forEach((w) => w.classList.remove('is-in'));
  }

  let ty = window.scrollY;
  let sy = window.scrollY;
  let lastWheelTime = 0;

  if (isFinePointer && !prefersReducedMotion) {
    window.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey) return;
        e.preventDefault();
        const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - H);
        ty = clamp(ty + delta * 0.95, 0, maxScroll);
        window.scrollTo(0, ty);
        lastWheelTime = performance.now();
      },
      { passive: false }
    );
  }

  document.querySelectorAll('[data-jump]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const kind = link.dataset.jump;
      const storyTop = storyEl.offsetTop;
      const storySpan = Math.max(1, storyEl.offsetHeight - H);
      let dest = null;
      if (kind === 'top') dest = 0;
      else if (kind === 'process') dest = storyTop + storySpan * 0.2;
      else if (kind === 'product') dest = storyTop + storySpan * 0.74;
      if (dest !== null) {
        e.preventDefault();
        ty = dest;
        if (prefersReducedMotion || !isFinePointer) sy = dest;
        window.scrollTo({ top: dest, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  const bookingEl = document.getElementById('agendamento');
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const startTime = performance.now();
  let lastFrame = startTime;
  let skyDisplayProgress = 0;
  let skyWasVisible = false;

  function tick(now) {
    const dt = Math.min(50, now - lastFrame);
    lastFrame = now;
    const tSec = (now - startTime) / 1000;

    if (isFinePointer && !prefersReducedMotion) {
      if (now - lastWheelTime > 250) {
        ty = window.scrollY;
      }
      const kScroll = 1 - Math.pow(1 - 0.12, dt / 16.67);
      sy += (ty - sy) * kScroll;
      if (Math.abs(ty - sy) < 0.2) sy = ty;
    } else {
      sy = window.scrollY;
    }

    const storyTop = storyEl.offsetTop;
    const storySpan = Math.max(1, storyEl.offsetHeight - H);
    const p = prefersReducedMotion ? 0 : clamp((sy - storyTop) / storySpan, 0, 1);

    const headRectTop = H * 0.41 - sy;
    const navH = 86 * nUnit;
    const fadeStart = navH + 1.9 * hfs;
    const fadeEnd = navH + 0.55 * hfs;
    const headAlpha = clamp((headRectTop - fadeEnd) / Math.max(1, fadeStart - fadeEnd), 0, 1);
    heroHeadline.style.opacity = String(headAlpha);

    if (!introDone) {
      const logoAlpha = eOutCubic(clamp((tSec - 0.1) / 0.2, 0, 1));
      navBrand.style.opacity = String(logoAlpha);

      navLinkEls.forEach((el, i) => {
        const lt = clamp((tSec - (0.15 + i * 0.03)) / 0.2, 0, 1);
        const le = eOutCubic(lt);
        el.style.opacity = String(le);
        el.style.transform = `translateY(${(1 - le) * 6}px)`;
      });

      const ctaT = eOutCubic(clamp((tSec - 0.18) / 0.18, 0, 1));
      const clipLeft = (1 - ctaT) * 100;
      navCta.style.clipPath = `inset(0 0 0 ${clipLeft}% round ${12 * nUnit}px)`;

      if (tSec >= 0.15 && tSec <= 0.78) {
        const [px, py, ang] = samplePlane(Math.min(tSec, 0.72));
        let pScale = 1;
        let pOp = 1;
        if (tSec > 0.72) {
          const ft = (tSec - 0.72) / 0.06;
          pScale = lerp(1, 0.6, ft);
          pOp = 1 - ft;
        }
        paperPlane.style.opacity = String(pOp);
        paperPlane.style.transform = `translate3d(${(px / 100) * W}px, ${(py / 100) * H}px, 0) rotate(${ang}deg) scale(${pScale})`;
      } else {
        paperPlane.style.opacity = '0';
      }

      if (tSec >= 0.72 && !morphStarted) {
        iconEls.forEach((el, j) => {
          const start = j === 0 ? 0.72 : 0.72 + 0.02 + (j - 1) * 0.04;
          const st = clamp((tSec - start) / 0.22, 0, 1);
          const ft = clamp((tSec - start) / 0.1, 0, 1);
          if (st > 0) {
            el.style.opacity = String(ft);
            el.style.transform = `scale(${lerp(0.2, 1, eBackOut(st, 1.15))})`;
          }
        });
      }

      if (tSec >= 1.05) {
        morphStarted = true;
        const stepFloat = (tSec - 1.05) / 0.11;
        const stepIdx = Math.min(TOTAL_CHARS - 1, Math.floor(stepFloat));
        const stepFrac = clamp(stepFloat - stepIdx, 0, 1);

        if (stepIdx !== morphLastStep && morphLettersShown < TOTAL_CHARS) {
          morphLastStep = stepIdx;
          morphLettersShown = stepIdx + 1;
          for (let c = 0; c <= stepIdx; c++) {
            heroChars[c].style.display = 'inline-block';
            heroChars[c].classList.add('is-in');
          }
          iconRow.classList.remove('no-words');

          const iconsLeft = Math.ceil((7 * (TOTAL_CHARS - morphLettersShown)) / TOTAL_CHARS);
          iconEls.forEach((el, idx) => {
            if (idx < 7 - iconsLeft) {
              el.style.display = 'none';
            }
          });
          if (iconsLeft === 0) iconRow.style.display = 'none';
        }

        const iconsLeft = Math.ceil((7 * (TOTAL_CHARS - morphLettersShown)) / TOTAL_CHARS);
        const activeIconIdx = 7 - iconsLeft;
        if (activeIconIdx >= 0 && activeIconIdx < 7 && stepFloat < TOTAL_CHARS) {
          const activeIcon = iconEls[activeIconIdx];
          if (stepFrac < 0.45) {
            const k = stepFrac / 0.45;
            activeIcon.style.transform = `scaleX(${lerp(1, 1.25, k)}) scaleY(${lerp(1, 0.16, k)}) rotate(${lerp(0, -28, k)}deg)`;
            activeIcon.style.filter = `brightness(${lerp(1, 0, k)})`;
            activeIcon.style.opacity = '1';
          } else {
            const k = (stepFrac - 0.45) / 0.55;
            activeIcon.style.transform = `scaleX(1.25) scaleY(0.16) rotate(${lerp(-28, -90, k)}deg)`;
            activeIcon.style.opacity = String(1 - k);
          }
        }

        if (tSec > 1.05 + TOTAL_CHARS * 0.11 + 0.2) {
          introDone = true;
        }
      }
    }

    for (let i = 0; i < 12; i++) {
      let target;
      if (p <= 0.004) {
        const f = getFanPose(i);
        const riseIdx = CARD_RISE_ORDER.indexOf(i);
        if (!prefersReducedMotion && riseIdx !== -1 && tSec < 1.1) {
          const rt = clamp((tSec - CARD_RISE_TIMES[riseIdx]) / 0.48, 0, 1);
          const re = eBackOut(rt, 1.15);
          target = [
            f[0],
            lerp(H + cw * 1.2, f[1], re),
            lerp(f[2] + 8, f[2], re),
            1,
            rt > 0 ? 1 : 0,
          ];
        } else {
          target = f;
        }
      } else if (p <= 0.085) {
        const t = eInOut((p - 0.004) / (0.085 - 0.004));
        const a = getFanPose(i);
        const b = getScatterPose(i);
        target = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 1, lerp(a[4], b[4], t)];
      } else if (p <= 0.21) {
        target = getScatterPose(i);
      } else if (p <= 0.31) {
        const t = eInOut((p - 0.21) / (0.31 - 0.21));
        const a = getScatterPose(i);
        const b = getPilePose(i, 1);
        target = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 1, lerp(a[4], b[4], t)];
      } else if (p <= 0.41) {
        const t = eGlide((p - 0.31) / (0.41 - 0.31));
        const a = getPilePose(i, 1);
        const b = getWheelPose(i, 0);
        target = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 1, lerp(a[4], b[4], t)];
      } else if (p <= 0.57) {
        const t = eInOut((p - 0.41) / (0.57 - 0.41));
        target = getWheelPose(i, -3 * t);
      } else {
        target = getWheelPose(i, -3);
      }
      cardTarget[i] = target;
    }

    let allSettled = true;
    const direct = prefersReducedMotion || p < 0.003;
    for (let i = 0; i < 12; i++) {
      const c = cardCur[i];
      const tg = cardTarget[i];
      if (direct) {
        for (let j = 0; j < 5; j++) c[j] = tg[j];
      } else {
        const w = 0.11 + (i % 4) * 0.014;
        const k = 1 - Math.pow(1 - w, dt / 16.67);
        for (let j = 0; j < 5; j++) c[j] += (tg[j] - c[j]) * k;
        if (Math.abs(c[0] - tg[0]) > 3 || Math.abs(c[1] - tg[1]) > 3 || Math.abs(c[2] - tg[2]) > 1) {
          allSettled = false;
        }
      }
      cardEls[i].style.transform = `translate3d(${c[0]}px, ${c[1]}px, 0) rotate(${c[2]}deg) scale(${c[3]})`;
      cardEls[i].style.opacity = String(c[4]);
    }

    if (p < 0.05) {
      processBlock.style.opacity = '0';
      processBlock.classList.remove('is-active');
      resetProcessReveal();
    } else {
      const pIn = p < 0.075 ? (p - 0.05) / 0.025 : 1;
      const pOut = 1 - clamp(skyDisplayProgress * 2.5, 0, 1);
      const pOp = pIn * pOut;
      processBlock.style.opacity = String(pOp);
      processBlock.classList.toggle('is-active', pOp > 0.2);
      if (p > 0.078) triggerProcessReveal();
    }

    const wheelFinished = p >= 0.62 && allSettled;
    const skyTarget = p < 0.62 ? 0 : wheelFinished ? clamp((p - 0.62) / 0.12, 0, 1) : skyDisplayProgress;
    if (prefersReducedMotion) {
      skyDisplayProgress = p >= 0.62 ? 1 : 0;
    } else {
      const kSky = 1 - Math.pow(1 - 0.15, dt / 16.67);
      skyDisplayProgress += (skyTarget - skyDisplayProgress) * kSky;
      if (Math.abs(skyTarget - skyDisplayProgress) < 0.002) skyDisplayProgress = skyTarget;
    }

    if (skyDisplayProgress > 0.005) {
      if (!skyWasVisible) {
        skyWasVisible = true;
        skyPanel.style.visibility = 'visible';
        if (!prefersReducedMotion) skyVideo.play().catch(() => {});
      }
      const se = eInOut(skyDisplayProgress);
      const top0 = isMobile ? 36 : 28;
      const side0 = isMobile ? 29 : 41.5;
      const bot0 = isMobile ? 48 : 52;
      const rad = lerp(14, 0, se);
      skyPanel.style.clipPath = `inset(${lerp(top0, 0, se)}% ${lerp(side0, 0, se)}% ${lerp(bot0, 0, se)}% ${lerp(side0, 0, se)}% round ${rad}px)`;

      const bgScale = lerp(1.18, 1, se);
      skyPlate.style.transform = `scale(${bgScale})`;
      skyVideo.style.transform = `scale(${bgScale})`;

      if (skyDisplayProgress > 0.96) triggerSkyWords();
      else resetSkyWords();
    } else {
      if (skyWasVisible) {
        skyWasVisible = false;
        skyPanel.style.visibility = 'hidden';
        skyVideo.pause();
        resetSkyWords();
      }
    }

    const yawT = clamp((p - 0.74) / 0.14, 0, 1);
    const yawDeg = lerp(-10, 10, yawT);
    const bob = prefersReducedMotion ? 0 : Math.sin(tSec * 1.6) * 6 * nUnit;
    const rawQ = clamp((p - 0.88) / 0.09, 0, 1);
    const gateQ = clamp((skyDisplayProgress - 0.9) / 0.1, 0, 1);
    const q = Math.pow(rawQ, 1.6) * gateQ;
    const camScale = lerp(0.5, 1, eInOut(skyDisplayProgress)) * (1 + q * q * 28);

    skyCamera.style.transform = `translate3d(-50%, calc(-50% + ${bob}px), 0) perspective(900px) rotateY(${yawDeg}deg) scale(${camScale})`;

    const blackout = Math.max(clamp((q - 0.45) / 0.4, 0, 1), clamp((p - 0.95) / 0.04, 0, 1));
    blackoutLayer.style.opacity = String(blackout);

    const pastStory = sy >= storyTop + storySpan - 40;
    const bookingRect = bookingEl ? bookingEl.getBoundingClientRect() : null;
    const inBooking = bookingRect ? bookingRect.top < navH && bookingRect.bottom > 20 : false;
    document.body.classList.toggle('solid-nav', pastStory);
    document.body.classList.toggle('dark-nav', inBooking);

    // Guarantee any section entering the viewport reveals immediately (never stays blank)
    if (revealItems.length) {
      for (let r = 0; r < revealItems.length; r++) {
        const el = revealItems[r];
        if (!el.classList.contains('is-visible')) {
          const rect = el.getBoundingClientRect();
          if (rect.top < H + 80) {
            el.classList.add('is-visible');
          }
        }
      }
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', computeScale);
  requestAnimationFrame(tick);

  /* =========================================================
     6. Below-fold Reveal + Mobile Menu + Triage
     ========================================================= */
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = Array.from(entry.target.parentElement?.querySelectorAll('[data-reveal]') || []);
          const index = Math.max(0, siblings.indexOf(entry.target));
          entry.target.style.transitionDelay = `${Math.min(index * 45, 180)}ms`;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));

    window.addEventListener('hashchange', () => {
      ty = window.scrollY;
      sy = window.scrollY;
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    });

    document.querySelectorAll('a[href^="#"]:not([data-jump])').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href').slice(1);
        const targetEl = id ? document.getElementById(id) : null;
        if (!targetEl) return;
        e.preventDefault();
        const dest = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 86 * nUnit);
        ty = dest;
        sy = dest;
        targetEl.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
        window.scrollTo({ top: dest, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });
  }

  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  const symptomButtons = Array.from(document.querySelectorAll('[data-symptom]'));
  const timingButtons = Array.from(document.querySelectorAll('[data-timing]'));
  const priorityEl = document.getElementById('triage-priority');
  const summaryEl = document.getElementById('triage-summary');
  const conductEl = document.getElementById('triage-conduct');
  const examEl = document.getElementById('triage-exam');
  const ctaEl = document.getElementById('triage-cta');

  const state = { symptom: 'vascular', timing: 'agudo' };
  const symptomLabels = {
    vascular: 'Dor intensa, palidez ou mancha arroxeada',
    nodulo: 'Caroço, nódulo ou endurecimento local',
    assimetria: 'Excesso, inchaço persistente ou migração',
    queimadura: 'Ferida, crosta ou mancha pós-laser/peeling',
  };
  const timingLabels = {
    agudo: 'Últimas 72 horas',
    subagudo: 'Entre 4 dias e 4 semanas',
    tardio: 'Mais de 1 mês',
  };

  const triageMatrix = {
    vascular: {
      agudo: {
        priority: 'Prioridade imediata: atendimento no mesmo dia',
        summary:
          'Sinais agudos como dor desproporcional, livedo ou palidez nas primeiras 72 horas sugerem comprometimento vascular e exigem avaliação presencial rápida para reversão.',
        conduct:
          'Não aplicar gelo, evitar compressão local e manter a área fotografada para registro evolutivo até a consulta.',
        exam: 'Exame clínico vascular e mapeamento do plano subcutâneo para conduta imediata.',
      },
      subagudo: {
        priority: 'Prioridade alta: avaliação em até 24 horas',
        summary:
          'Alterações de cor persistentes, crostas ou dor após o quarto dia podem indicar isquemia em evolução ou sofrimento tecidual que ainda se beneficia de suporte direcionado.',
        conduct:
          'Não manipular crostas e não aplicar pomadas sem prescrição. Levar registro fotográfico da evolução desde o procedimento.',
        exam: 'Avaliação vascular cutânea e suporte de perfusão local.',
      },
      tardio: {
        priority: 'Avaliação reparadora programada',
        summary:
          'Após um mês de um evento vascular ou alteração isquêmica, o foco passa a ser o reparo cicatricial, controle de eritema residual e recuperação da textura cutânea.',
        conduct:
          'Evitar exposição solar direta sobre a área afetada e reunir informações sobre o produto originalmente aplicado.',
        exam: 'Mapeamento de plano subcutâneo e planejamento reparador.',
      },
    },
    nodulo: {
      agudo: {
        priority: 'Avaliação prioritária: em até 48 horas',
        summary:
          'Nódulos endurecidos precoces podem decorrer de acúmulo superficial de produto, hematoma organizado ou início de reação inflamatória.',
        conduct:
          'Evitar massagear por conta própria caso haja dor, calor ou vermelhidão local.',
        exam: 'Avaliação dermatológica para diferenciar hematoma, edema ou depósito.',
      },
      subagudo: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Caroços que persistem após a segunda semana exigem diferenciação entre depósito mal posicionado, reação inflamatória tardia ou biofilme.',
        conduct:
          'Se houver calor local, febre ou saída de secreção, sinalize no contato para antecipação de horário.',
        exam: 'Mapeamento anatômico para identificar o tipo de substância e profundidade.',
      },
      tardio: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Nódulos tardios após meses ou anos costumam estar ligados a reação granulomatosa, biofilme ou migração de bioestimuladores e polímeros.',
        conduct:
          'Reunir, se possível, o histórico de todos os procedimentos realizados na região nos últimos anos.',
        exam: 'Avaliação de alta precisão para distinguir ácido hialurônico, bioestimuladores ou PMMA.',
      },
    },
    assimetria: {
      agudo: {
        priority: 'Avaliação de acompanhamento: 5 a 7 dias',
        summary:
          'Inchaço assimétrico nas primeiras 72 horas frequentemente reflete edema pós-procedimento. Caso não haja dor intensa ou mudança de cor, aguarda-se a acomodação inicial antes de intervir.',
        conduct:
          'Observar evolução nas próximas 48 horas. Se surgir dor forte ou mancha esbranquiçada/arroxeada, mude a seleção para sinal vascular.',
        exam: 'Avaliação clínica comparativa caso o edema persista.',
      },
      subagudo: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Persistência de volume excessivo, efeito Tyndall (tom azulado em olheiras) ou deslocamento após a regressão do edema indica necessidade de ajuste guiado.',
        conduct:
          'Levar fotos anteriores ao procedimento para comparação precisa de proporções.',
        exam: 'Mapeamento anatômico para localizar o plano exato do preenchedor.',
      },
      tardio: {
        priority: 'Avaliação para dissolução seletiva',
        summary:
          'Preenchedores migrados ou acumulados ao longo do tempo podem ser dissolvidos de forma seletiva e controlada, sem necessidade de remover todo o volume facial.',
        conduct:
          'Evitar novos preenchimentos sobre a área antes da limpeza e reorganização tecidual.',
        exam: 'Avaliação dermatológica para quantificar depósitos residuais.',
      },
    },
    queimadura: {
      agudo: {
        priority: 'Prioridade alta: atendimento em até 24 horas',
        summary:
          'Lesões térmicas, bolhas ou crostas extensas após laser, jato de plasma ou peeling profundo exigem proteção imediata da barreira cutânea para prevenir infecção e cicatriz.',
        conduct:
          'Não estourar bolhas, não arrancar crostas e suspender ácidos ou maquiagem sobre a área.',
        exam: 'Dermatoscopia clínica e protocolo de reparação de barreira cutânea.',
      },
      subagudo: {
        priority: 'Avaliação prioritária: em até 72 horas',
        summary:
          'Entre 4 dias e 4 semanas, o manejo precoce reduz o risco de hiperpigmentação pós-inflamatória persistente e retração cicatricial.',
        conduct:
          'Manter fotoproteção física rigorosa e evitar qualquer novo procedimento térmico.',
        exam: 'Avaliação dermatoscópica de profundidade da lesão e plano despigmentante seguro.',
      },
      tardio: {
        priority: 'Avaliação reparadora programada',
        summary:
          'Manchas residuais, hipocromias ou cicatrizes tardias pós-queimadura demandam protocolo gradual para uniformização de tom e textura.',
        conduct:
          'Informar qual equipamento ou substância química foi utilizado na sessão original.',
        exam: 'Análise clínica de fototipo, profundidade cicatricial e resposta inflamatória.',
      },
    },
  };

  function renderTriage() {
    const entry = triageMatrix[state.symptom]?.[state.timing];
    if (!entry) return;
    priorityEl.textContent = entry.priority;
    summaryEl.textContent = entry.summary;
    conductEl.textContent = entry.conduct;
    examEl.textContent = entry.exam;

    const text = encodeURIComponent(
      `Olá! Vim pela landing page do Dr. Marcelo Pompeu e fiz a triagem inicial:\n` +
        `• Sinal principal: ${symptomLabels[state.symptom]}\n` +
        `• Tempo decorrido: ${timingLabels[state.timing]}\n` +
        `• Prioridade indicada: ${entry.priority}\n\n` +
        `Gostaria de verificar disponibilidade de avaliação.`
    );
    ctaEl.href = `https://api.whatsapp.com/send?phone=5561985493951&text=${text}`;
  }

  function bindGroup(buttons, key) {
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((item) => {
          item.classList.remove('is-active');
          item.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        state[key] = btn.dataset[key];
        renderTriage();
      });
    });
  }

  bindGroup(symptomButtons, 'symptom');
  bindGroup(timingButtons, 'timing');
  renderTriage();
})();
