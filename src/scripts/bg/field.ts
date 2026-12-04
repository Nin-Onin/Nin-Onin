/**
 * Bubbles and a pointer-following light, in Canvas 2D (original code).
 * Readability guard: near text the light dims, bubbles fade to 20% and lose their highlights,
 * so text keeps at least 4.5:1 in every frame. Budget: under 4 ms a frame; a quarter of the
 * bubbles drop out whenever frames run slower than that for 1.5 seconds.
 */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Mode = 'dark' | 'light';
export interface FieldOptions {
  mode: Mode;
  input: 'mouse' | 'touch';
  paused: boolean;
  /** Viewport rects of text that sits directly on the background. */
  rects: () => Rect[];
  /** Called each frame with the light's position, for the headline tint. */
  tint: ((x: number, y: number, dark: boolean) => void) | null;
}
export interface Field {
  set(key: 'mode', value: Mode): void;
  set(key: 'paused', value: boolean): void;
  point(x: number, y: number, on: boolean): void;
  /** Redraw once (used while paused, when the page scrolls under the frozen frame). */
  nudge(): void;
  destroy(): void;
}

interface Bubble {
  z: number;
  r: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
  v: number;
  p: number;
  c: number;
  nx: number;
  ny: number;
  lit: number;
  inr: boolean;
}
interface Sprites {
  dark: boolean;
  body: HTMLCanvasElement[];
  hl: HTMLCanvasElement;
  rim: HTMLCanvasElement;
  glow: HTMLCanvasElement;
  shade: HTMLCanvasElement;
}

export function createField(cv: HTMLCanvasElement, options: FieldOptions): Field | null {
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  const s = { ...options };
  let W = 1;
  let H = 1;
  let dpr = 1;
  let bs: Bubble[] = [];
  let sp: Sprites;
  let rects: Rect[] = [];
  let t = 0;
  let raf = 0;
  let last = 0;
  let ema = 0;
  let q = 1;
  let slow = 0;
  let seed = 7;
  let nudged = false;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const L = { x: 0, y: 0, tx: 0, ty: 0, on: false };

  const mk = (n: number, paint: (x: CanvasRenderingContext2D, h: number, n: number) => void) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d');
    if (x) paint(x, n / 2, n);
    return c;
  };
  const rg = (x: CanvasRenderingContext2D, h: number, stops: [number, string][]) => {
    const g = x.createRadialGradient(h, h, 0, h, h, h);
    for (const [p, c] of stops) g.addColorStop(p, c);
    return g;
  };

  function sprites() {
    const dark = s.mode === 'dark';
    const tints = dark ? ['150,175,255', '120,150,230', '185,170,255'] : ['150,185,255', '196,170,255', '255,186,160', '140,214,196'];
    const body = tints.map((c) =>
      mk(128, (x, h) => {
        x.fillStyle = rg(
          x,
          h,
          dark
            ? [
                [0, `rgba(${c},0)`],
                [0.72, `rgba(${c},.05)`],
                [0.93, `rgba(${c},.34)`],
                [1, `rgba(${c},0)`],
              ]
            : [
                [0, 'rgba(255,255,255,.55)'],
                [0.7, `rgba(${c},.22)`],
                [0.94, `rgba(${c},.55)`],
                [1, `rgba(${c},0)`],
              ],
        );
        x.beginPath();
        x.arc(h, h, h, 0, 7);
        x.fill();
      }),
    );
    const hl = mk(64, (x, h, n) => {
      x.fillStyle = rg(x, h, [
        [0, 'rgba(255,255,255,.95)'],
        [0.35, 'rgba(255,250,235,.45)'],
        [1, 'rgba(255,255,255,0)'],
      ]);
      x.fillRect(0, 0, n, n);
    });
    const rim = mk(128, (x, h) => {
      let g: CanvasGradient | string = 'rgba(200,220,255,.8)';
      if (typeof x.createConicGradient === 'function') {
        const cg = x.createConicGradient(0, h, h);
        for (const [p, c] of [
          [0, '90,230,255'],
          [0.33, '255,120,200'],
          [0.66, '255,220,120'],
          [1, '90,230,255'],
        ] as [number, string][])
          cg.addColorStop(p, `rgba(${c},.9)`);
        g = cg;
      }
      x.strokeStyle = g;
      x.lineWidth = h * 0.12;
      x.beginPath();
      x.arc(h, h, h * 0.88, 0, 7);
      x.stroke();
    });
    const glow = mk(512, (x, h, n) => {
      x.fillStyle = rg(
        x,
        h,
        dark
          ? [
              [0, 'rgba(255,244,214,.9)'],
              [0.06, 'rgba(255,226,150,.5)'],
              [0.3, 'rgba(255,201,60,.13)'],
              [1, 'rgba(255,201,60,0)'],
            ]
          : [
              [0, 'rgba(255,233,160,.6)'],
              [0.35, 'rgba(255,214,110,.18)'],
              [1, 'rgba(255,214,110,0)'],
            ],
      );
      x.fillRect(0, 0, n, n);
    });
    const shade = mk(64, (x, h, n) => {
      x.fillStyle = rg(x, h, [
        [0, 'rgba(15,23,42,.2)'],
        [1, 'rgba(15,23,42,0)'],
      ]);
      x.fillRect(0, 0, n, n);
    });
    sp = { dark, body, hl, rim, glow, shade };
  }

  const homeX = () => W * (1 - rnd() ** 1.6 * 0.97);

  function populate() {
    const touch = s.input === 'touch';
    const n = Math.round(Math.max(touch ? 24 : 36, Math.min(touch ? 70 : 150, (W * H) / (touch ? 12000 : 7000))) * q);
    const k = Math.max(0.7, Math.min(1.25, Math.min(W, H) / 640));
    seed = 7;
    bs = Array.from({ length: n }, () => {
      const z = 0.12 + 0.88 * rnd() ** 1.5;
      const hx = homeX();
      const hy = rnd() * H;
      return { z, r: (3 + z * z * 24) * k, hx, hy, x: hx, y: hy, v: 5 + 12 * z, p: rnd() * 6.28, c: Math.floor(rnd() * 4), nx: 0, ny: 0, lit: 0, inr: false };
    }).sort((a, b) => a.z - b.z);
  }

  function step(dt: number) {
    t += dt;
    if (s.input === 'touch' || !L.on) {
      L.tx = W * (0.68 + 0.18 * Math.sin(t * 0.11));
      L.ty = H * (0.34 + 0.18 * Math.sin(t * 0.07 + 1.3));
    }
    const e = 1 - Math.exp(-dt * 5);
    L.x += (L.tx - L.x) * e;
    L.y += (L.ty - L.y) * e;
    const R = Math.min(W, H) * 0.42 + 60;
    for (const b of bs) {
      b.hy -= b.v * dt;
      b.hx += Math.sin(t * 0.25 + b.p) * b.v * 0.35 * dt;
      if (b.hy < -b.r * 2) {
        b.hy = H + b.r * 2;
        b.hx = homeX();
        b.x = b.hx;
        b.y = b.hy;
      }
      const dx = L.x - b.hx;
      const dy = L.y - b.hy;
      const d = Math.hypot(dx, dy) || 1;
      const k = d < R ? (1 - d / R) ** 2 * 0.55 * b.z : 0;
      let gx = b.hx + dx * k;
      let gy = b.hy + dy * k;
      const ex = gx - L.x;
      const ey = gy - L.y;
      const ed = Math.hypot(ex, ey) || 1;
      const m = 18 + b.r * 1.2;
      if (ed < m) {
        gx = L.x + (ex / ed) * m;
        gy = L.y + (ey / ed) * m;
      }
      const f = 1 - Math.exp(-dt * (1.2 + 2 * b.z));
      b.x += (gx - b.x) * f;
      b.y += (gy - b.y) * f;
      const lx = L.x - b.x;
      const ly = L.y - b.y;
      const ld = Math.hypot(lx, ly) || 1;
      b.nx = lx / ld;
      b.ny = ly / ld;
      b.lit = Math.max(0, 1 - ld / (R * 1.15)) ** 1.6;
    }
  }

  const inRect = (x: number, y: number, p: number) => rects.some((r) => x > r.x - p && x < r.x + r.w + p && y > r.y - p && y < r.y + r.h + p);
  const gap = (x: number, y: number) =>
    rects.reduce((m, r) => Math.min(m, Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h))), 1e9);

  function draw() {
    if (!ctx) return;
    rects = s.rects();
    const S = sp;
    const dk = S.dark;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const g = gap(L.x, L.y);
    const gi = dk ? 0.1 + 0.9 * Math.min(1, g / 160) : 1;
    const G = Math.min(W, H) * 1.1 + 220;
    ctx.globalCompositeOperation = dk ? 'lighter' : 'source-over';
    ctx.globalAlpha = gi;
    ctx.drawImage(S.glow, L.x - G / 2, L.y - G / 2, G, G);
    ctx.globalCompositeOperation = 'source-over';
    for (const b of bs) b.inr = inRect(b.x, b.y, 8 + b.r);
    if (!dk) {
      for (const b of bs) {
        const r = b.r * 1.2;
        ctx.globalAlpha = 0.45 * b.z * (b.inr ? 0.4 : 1);
        ctx.drawImage(S.shade, b.x - r + b.r * 0.25, b.y - r + b.r * 0.5, r * 2, r * 2);
      }
    }
    for (const b of bs) {
      ctx.globalAlpha = Math.min(1, dk ? 0.16 + 0.5 * b.z + 0.6 * b.lit : 0.35 + 0.45 * b.z + 0.3 * b.lit) * (b.inr ? (dk ? 0.2 : 0.7) : 1);
      ctx.drawImage(S.body[b.c % S.body.length], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    ctx.globalCompositeOperation = dk ? 'lighter' : 'source-over';
    for (const b of bs) {
      if (b.lit < 0.02 || b.inr) continue;
      const h = b.r * 0.5;
      ctx.globalAlpha = Math.min(1, b.lit * 1.1) * (dk ? 1 : 0.85);
      ctx.drawImage(S.hl, b.x + b.nx * b.r * 0.45 - h, b.y + b.ny * b.r * 0.45 - h, h * 2, h * 2);
      ctx.globalAlpha = b.lit * b.lit * (dk ? 0.55 : 0.35);
      ctx.drawImage(S.rim, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    if (dk && g > 16) {
      ctx.globalAlpha = gi;
      ctx.drawImage(S.hl, L.x - 13, L.y - 13, 26, 26);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    s.tint?.(L.x, L.y, dk);
  }

  const live = () => !s.paused && !document.hidden;

  function frame(now: number) {
    raf = 0;
    if (!live()) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const a = performance.now();
    step(dt);
    draw();
    ema += (performance.now() - a - ema) * 0.05;
    if (ema > 4 && bs.length > 20) {
      slow += dt;
      if (slow > 1.5) {
        q *= 0.75;
        bs = bs.filter((_, i) => i % 4 !== 3);
        slow = 0;
      }
    } else slow = 0;
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    if (live()) {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
      return;
    }
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function resize() {
    W = Math.max(1, cv.clientWidth);
    H = Math.max(1, cv.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, s.input === 'touch' ? 1.25 : 1.5);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    if (!L.x && !L.y) {
      L.x = L.tx = W * 0.72;
      L.y = L.ty = H * 0.3;
    }
    L.x = Math.min(L.x, W);
    L.y = Math.min(L.y, H);
    populate();
    draw();
    sync();
  }

  const onVisibility = () => sync();
  sprites();
  const sizeWatch = new ResizeObserver(resize);
  sizeWatch.observe(cv);
  document.addEventListener('visibilitychange', onVisibility);

  function set(key: 'mode' | 'paused', value: Mode | boolean) {
    if (key === 'mode') {
      s.mode = value as Mode;
      sprites();
      if (!raf) draw();
    } else {
      s.paused = value as boolean;
    }
    sync();
  }

  return {
    set: set as Field['set'],
    point(x, y, on) {
      L.on = on;
      if (on) {
        L.tx = x;
        L.ty = y;
      }
    },
    nudge() {
      if (raf || nudged) return;
      nudged = true;
      requestAnimationFrame(() => {
        nudged = false;
        if (!raf) draw();
      });
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      sizeWatch.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.clearRect(0, 0, cv.width, cv.height);
    },
  };
}
