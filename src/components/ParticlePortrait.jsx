import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val;
}

function parseColor(color, fallback) {
  if (!color) return fallback;
  const s = color.trim();
  if (s[0] === '#') {
    let hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (hex.length >= 6) {
      const n = parseInt(hex.slice(0, 6), 16);
      if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return fallback;
  }
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const parts = m[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(parseFloat);
    if (parts.length >= 3 && parts.slice(0, 3).every((v) => !Number.isNaN(v))) {
      return [parts[0], parts[1], parts[2]];
    }
  }
  return fallback;
}

function estimateBorderColor(data, cols, rows) {
  const samples = [];
  const pushPx = (x, y) => {
    const idx = (y * cols + x) * 4;
    samples.push([data[idx], data[idx + 1], data[idx + 2]]);
  };
  for (let x = 0; x < cols; x++) pushPx(x, 0);
  for (let y = 1; y < Math.round(rows * 0.7); y++) {
    pushPx(0, y);
    pushPx(cols - 1, y);
  }
  const avg = (arr) => {
    const sum = [0, 0, 0];
    for (const c of arr) {
      sum[0] += c[0];
      sum[1] += c[1];
      sum[2] += c[2];
    }
    return sum.map((v) => v / Math.max(1, arr.length));
  };
  const mean = avg(samples);
  const dist2 = (c) =>
    (c[0] - mean[0]) ** 2 + (c[1] - mean[1]) ** 2 + (c[2] - mean[2]) ** 2;
  return avg(
    samples
      .slice()
      .sort((a, b) => dist2(a) - dist2(b))
      .slice(0, Math.max(1, Math.round(samples.length * 0.6)))
  );
}

function buildParticleGrid(w, h, cell, imgData, cols, rows, invert, focus, darkInk) {
  const n = cols * rows;
  const grid = {
    n,
    cell,
    w,
    h,
    hx: new Float32Array(n),
    hy: new Float32Array(n),
    x: new Float32Array(n),
    y: new Float32Array(n),
    vx: new Float32Array(n),
    vy: new Float32Array(n),
    lum: new Float32Array(n),
    col: new Uint8ClampedArray(n * 3),
    p: new Float32Array(n),
    at: new Float32Array(n),
  };

  const startX = (w - cols * cell) / 2 + cell / 2;
  const startY = (h - rows * cell) / 2 + cell / 2;
  let minLum = 1;
  let maxLum = 0;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      grid.hx[idx] = grid.x[idx] = startX + x * cell;
      grid.hy[idx] = grid.y[idx] = startY + y * cell;

      let r = 128;
      let g = 128;
      let b = 128;
      if (imgData) {
        const pIdx = idx * 4;
        r = imgData[pIdx];
        g = imgData[pIdx + 1];
        b = imgData[pIdx + 2];
      } else {
        const nx = x / Math.max(1, cols - 1) - 0.5;
        const ny = y / Math.max(1, rows - 1) - 0.45;
        r = g = b = 255 * clamp(1 - Math.sqrt(nx * nx + ny * ny) * 1.6, 0, 1);
      }

      grid.col[idx * 3] = r;
      grid.col[idx * 3 + 1] = g;
      grid.col[idx * 3 + 2] = b;

      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      grid.lum[idx] = lum;
      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
  }

  const range = Math.max(0.05, maxLum - minLum);
  const flip = darkInk !== invert;
  let bgLum = -1;
  if (imgData && focus === 'full') {
    const bg = estimateBorderColor(imgData, cols, rows);
    bgLum = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255;
  }

  const bgMask = new Float32Array(n);
  let fgCount = 0;
  if (bgLum >= 0) {
    const span = flip ? Math.max(0.08, bgLum - minLum) : Math.max(0.08, maxLum - bgLum);
    for (let i = 0; i < n; i++) {
      const diff = flip ? bgLum - grid.lum[i] : grid.lum[i] - bgLum;
      bgMask[i] = clamp((diff - 0.035) / span, 0, 1);
      fgCount += bgMask[i];
    }
  }

  const useBgMask = bgLum >= 0 && (flip ? bgLum < 0.78 : bgLum > 0.22) && fgCount / n > 0.06;
  for (let i = 0; i < n; i++) {
    const norm = (grid.lum[i] - minLum) / range;
    const mapped = useBgMask ? bgMask[i] : flip ? 1 - norm : norm;
    grid.lum[i] = clamp((mapped - 0.07) / 0.93, 0, 1);
  }

  return grid;
}

/**
 * Exact port of Framer's Particle Portrait component:
 * Monochrome halftone particle matrix at rest; scatters into full color & photo on hover/active.
 */
export default function ParticlePortrait({
  src,
  alt = '',
  active = false,
  ink = '#F4F1EA',
  colorPixels = true,
  spacing = 4,
  dotSize = 94,
  contrast = 1.4,
  invert = false,
  focus = 'full',
  shape = 'square',
  photo = true,
  scatter = 25,
  repel = 90,
  speed = 50,
  origin = 'pointer',
  intro = true,
  className = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const gridRef = useRef(null);
  const imgRef = useRef({ img: null, ok: false });
  const sizeRef = useRef({ w: 0, h: 0 });
  const rafRef = useRef(0);
  const lastFrameRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, in: false });
  const activeValRef = useRef(active ? 1 : 0);
  const introDoneRef = useRef(false);

  const [showPhoto, setShowPhoto] = useState(Boolean(active && photo));
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [imgTick, setImgTick] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);
  const showPhotoRef = useRef(Boolean(active && photo));
  showPhotoRef.current = showPhoto;

  const [rInk, gInk, bInk] = parseColor(ink, [244, 241, 234]);
  const darkInk = (0.2126 * rInk + 0.7152 * gInk + 0.0722 * bInk) / 255 < 0.5;

  const optsRef = useRef({
    ink,
    colorPixels,
    spacing,
    dotSize,
    contrast,
    invert,
    shape,
    scatter,
    repel,
    speed,
    origin,
    intro,
    reduced: reducedMotion,
  });
  optsRef.current = {
    ink,
    colorPixels,
    spacing,
    dotSize,
    contrast,
    invert,
    shape,
    scatter,
    repel,
    speed,
    origin,
    intro,
    reduced: reducedMotion,
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(el.offsetWidth || rect.width);
      const h = Math.round(el.offsetHeight || rect.height);
      if (w !== sizeRef.current.w || h !== sizeRef.current.h) {
        sizeRef.current = { w, h };
        setDims({ w, h });
      }
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: '420px 0px 420px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport) return;
    imgRef.current = { img: null, ok: false };
    if (!src) {
      setImgTick((v) => v + 1);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (!cancelled) {
        imgRef.current = { img, ok: true };
        setImgTick((v) => v + 1);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        imgRef.current = { img: null, ok: false };
        setImgTick((v) => v + 1);
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src, nearViewport]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const grid = gridRef.current;
    if (!canvas || !grid) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const opts = optsRef.current;
    const dprScale = canvas.width / Math.max(1, grid.w);
    ctx.setTransform(dprScale, 0, 0, dprScale, 0, 0);
    ctx.clearRect(0, 0, grid.w, grid.h);

    const [ir, ig, ib] = parseColor(opts.ink, [244, 241, 234]);
    const maxRadius = (grid.cell * 0.5 * clamp(opts.dotSize, 10, 140)) / 100;
    const fullRadius = grid.cell * 0.5 + 0.35;
    const canRoundRect = typeof ctx.roundRect === 'function';
    const gamma = 1 / clamp(opts.contrast, 0.3, 4);
    const isSquare = opts.shape === 'square';

    if (opts.colorPixels) {
      if (!imgRef.current.ok) return;
      for (let i = 0; i < grid.n; i++) {
        const prog = grid.p[i];
        const px = grid.x[i];
        const py = grid.y[i];
        const cIdx = i * 3;
        const smoother = prog * prog * prog * (prog * (prog * 6 - 15) + 10);
        const baseRad = maxRadius * (0.72 + 0.28 * grid.lum[i] ** gamma);
        const rad = baseRad + (fullRadius - baseRad) * smoother;
        if (rad < 0.25) continue;

        ctx.fillStyle = `rgb(${grid.col[cIdx]},${grid.col[cIdx + 1]},${grid.col[cIdx + 2]})`;
        if (isSquare || smoother > 0.85) {
          ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    ctx.fillStyle = `rgb(${ir},${ig},${ib})`;
    ctx.beginPath();
    let hasColorMorph = false;

    for (let i = 0; i < grid.n; i++) {
      if (grid.p[i] > 0.001) {
        hasColorMorph = true;
        continue;
      }
      const rad = maxRadius * grid.lum[i] ** gamma;
      if (rad < 0.25) continue;
      if (isSquare) {
        ctx.rect(grid.x[i] - rad, grid.y[i] - rad, rad * 2, rad * 2);
      } else {
        ctx.moveTo(grid.x[i] + rad, grid.y[i]);
        ctx.arc(grid.x[i], grid.y[i], rad, 0, Math.PI * 2);
      }
    }
    ctx.fill();

    if (hasColorMorph) {
      for (let i = 0; i < grid.n; i++) {
        const prog = grid.p[i];
        if (prog <= 0.001) continue;
        const px = grid.x[i];
        const py = grid.y[i];
        const rad = maxRadius * grid.lum[i] ** gamma;
        const tInk = clamp(prog / 0.6, 0, 1);
        const inkAlpha = 1 - tInk * tInk * (3 - 2 * tInk);

        if (inkAlpha > 0.01 && rad >= 0.25) {
          ctx.globalAlpha = inkAlpha;
          ctx.fillStyle = `rgb(${ir},${ig},${ib})`;
          ctx.beginPath();
          if (isSquare) {
            ctx.rect(px - rad, py - rad, rad * 2, rad * 2);
          } else {
            ctx.arc(px, py, rad, 0, Math.PI * 2);
          }
          ctx.fill();
        }

        const smoother = prog * prog * prog * (prog * (prog * 6 - 15) + 10);
        const tCol = clamp(prog / 0.55, 0, 1);
        const colAlpha = tCol * tCol * (3 - 2 * tCol);
        const minColRad = Math.max(0.6, rad * 0.7);
        const colRad = minColRad + (fullRadius - minColRad) * smoother;
        if (colAlpha < 0.01) continue;

        const cIdx = i * 3;
        ctx.globalAlpha = colAlpha;
        ctx.fillStyle = `rgb(${grid.col[cIdx]},${grid.col[cIdx + 1]},${grid.col[cIdx + 2]})`;
        const corner = isSquare ? 0 : colRad * (1 - smoother);
        if (corner < 0.3) {
          ctx.fillRect(px - colRad, py - colRad, colRad * 2, colRad * 2);
        } else if (corner > colRad * 0.97 || !canRoundRect) {
          ctx.beginPath();
          ctx.arc(px, py, colRad, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.roundRect(px - colRad, py - colRad, colRad * 2, colRad * 2, corner);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const stepLoop = useCallback(
    (now) => {
      rafRef.current = 0;
      const grid = gridRef.current;
      if (!grid) return;

      const opts = optsRef.current;
      const dt = Math.min(0.04, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const spd = 0.4 + (clamp(opts.speed, 0, 100) / 100) * 1.6;
      const k = 120 * spd * spd;
      const damp = 2 * Math.sqrt(k);
      const targetActive = activeValRef.current;
      const morphDur = (targetActive ? 0.6 : 0.95) / spd;
      const ptr = pointerRef.current;
      const repelRadius = opts.reduced ? 0 : Math.max(0, opts.repel);
      const repelR2 = repelRadius * repelRadius;
      const repelForce = 2600 * spd;
      const secNow = now / 1000;
      let needsMore = false;

      for (let i = 0; i < grid.n; i++) {
        if (secNow >= grid.at[i]) {
          const curP = grid.p[i];
          if (curP !== targetActive) {
            const stepP = dt / morphDur;
            grid.p[i] =
              targetActive > curP
                ? Math.min(targetActive, curP + stepP)
                : Math.max(targetActive, curP - stepP);
            needsMore = true;
          }
        } else {
          needsMore = true;
        }

        let ax = -k * (grid.x[i] - grid.hx[i]) - damp * grid.vx[i];
        let ay = -k * (grid.y[i] - grid.hy[i]) - damp * grid.vy[i];

        if (repelRadius > 0 && ptr.in) {
          const rx = grid.x[i] - ptr.x;
          const ry = grid.y[i] - ptr.y;
          const d2 = rx * rx + ry * ry;
          if (d2 < repelR2 && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const falloff = 1 - dist / repelRadius;
            const push = repelForce * falloff * falloff * (1 - grid.p[i] * 0.85);
            ax += (rx / dist) * push;
            ay += (ry / dist) * push;
          }
        }

        grid.vx[i] += ax * dt;
        grid.vy[i] += ay * dt;
        grid.x[i] += grid.vx[i] * dt;
        grid.y[i] += grid.vy[i] * dt;

        if (
          Math.abs(grid.vx[i]) > 0.02 ||
          Math.abs(grid.vy[i]) > 0.02 ||
          Math.abs(grid.x[i] - grid.hx[i]) > 0.05 ||
          Math.abs(grid.y[i] - grid.hy[i]) > 0.05
        ) {
          needsMore = true;
        } else {
          grid.x[i] = grid.hx[i];
          grid.y[i] = grid.hy[i];
          grid.vx[i] = 0;
          grid.vy[i] = 0;
        }
      }

      drawFrame();
      if (needsMore || (ptr.in && !showPhotoRef.current)) {
        rafRef.current = requestAnimationFrame(stepLoop);
      }
    },
    [drawFrame]
  );

  const wakeLoop = useCallback(() => {
    if (!rafRef.current) {
      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(stepLoop);
    }
  }, [stepLoop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const { w, h } = dims;
    if (!canvas || w < 2 || h < 2) return;

    const cell = clamp(Math.round(spacing * 10) / 10, 3, 40);
    const cols = Math.max(1, Math.ceil(w / cell));
    const rows = Math.max(1, Math.ceil(h / cell));
    let imgData = null;
    const loaded = imgRef.current;

    if (loaded.ok && loaded.img) {
      try {
        const off = document.createElement('canvas');
        off.width = cols;
        off.height = rows;
        const octx = off.getContext('2d', { willReadFrequently: true });
        if (octx) {
          const nw = loaded.img.naturalWidth;
          const nh = loaded.img.naturalHeight;
          const gw = cols * cell;
          const gh = rows * cell;
          const fit = Math.max(w / nw, h / nh);
          const sw = w / fit;
          const sh = h / fit;
          octx.imageSmoothingEnabled = true;
          octx.imageSmoothingQuality = 'high';
          octx.drawImage(
            loaded.img,
            (nw - sw) / 2,
            (nh - sh) / 2,
            sw,
            sh,
            (gw - w) / 2 / cell,
            (gh - h) / 2 / cell,
            w / cell,
            h / cell
          );
          imgData = octx.getImageData(0, 0, cols, rows).data;
        }
      } catch {
        imgData = null;
      }
    }

    const dpr = 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const prevGrid = gridRef.current;
    const nextGrid = buildParticleGrid(w, h, cell, imgData, cols, rows, invert, focus, darkInk);
    nextGrid.p.fill(activeValRef.current);

    const playIntro =
      !prevGrid && !introDoneRef.current && optsRef.current.intro && !optsRef.current.reduced;
    if (playIntro) {
      for (let i = 0; i < nextGrid.n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = (0.25 + Math.random() * 0.75) * Math.max(w, h) * 0.55;
        nextGrid.x[i] = w / 2 + Math.cos(ang) * rad;
        nextGrid.y[i] = h / 2 + Math.sin(ang) * rad;
      }
    }

    gridRef.current = nextGrid;
    drawFrame();

    if (!playIntro) {
      introDoneRef.current = true;
      return;
    }

    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      introDoneRef.current = true;
      wakeLoop();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        introDoneRef.current = true;
        const tNow = performance.now() / 1000;
        const g = gridRef.current;
        if (g) {
          for (let i = 0; i < g.n; i++) g.at[i] = tNow;
        }
        wakeLoop();
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [dims, imgTick, spacing, invert, focus, darkInk, drawFrame, wakeLoop]);

  useEffect(() => {
    drawFrame();
  }, [ink, dotSize, contrast, shape, drawFrame]);

  useEffect(() => {
    const nextActive = active ? 1 : 0;
    const grid = gridRef.current;
    if (activeValRef.current === nextActive) {
      setShowPhoto(nextActive === 1 && photo);
      return;
    }
    activeValRef.current = nextActive;
    const opts = optsRef.current;

    if (!grid || opts.reduced) {
      if (grid) {
        grid.p.fill(nextActive);
        drawFrame();
      }
      setShowPhoto(nextActive === 1 && photo);
      return;
    }

    const ptr = pointerRef.current;
    const usePtr = opts.origin === 'pointer' && ptr.in;
    const ox = usePtr ? ptr.x : grid.w / 2;
    const oy = usePtr ? ptr.y : grid.h / 2;
    const maxDist = Math.max(
      1,
      Math.hypot(Math.max(ox, grid.w - ox), Math.max(oy, grid.h - oy))
    );
    const secNow = performance.now() / 1000;
    const spd = 0.4 + (clamp(opts.speed, 0, 100) / 100) * 1.6;
    const waveDur = 0.5 / spd;
    const scatterForce = (clamp(opts.scatter, 0, 100) / 100) * 520 * spd;
    const reverseDelay = nextActive ? 0 : 0.2;

    for (let i = 0; i < grid.n; i++) {
      const dx = grid.hx[i] - ox;
      const dy = grid.hy[i] - oy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const t = dist / maxDist;
      const ease = t * t * (3 - 2 * t);
      grid.at[i] = nextActive
        ? secNow + ease * waveDur + Math.random() * 0.025
        : secNow + reverseDelay + ease * waveDur * 1.25 + Math.random() * 0.18;

      if (nextActive === 1 && scatterForce > 0 && dist > 0.01) {
        const push = scatterForce * (1 - t * 0.75) * (0.85 + Math.random() * 0.3);
        const jitter = (Math.random() - 0.5) * 0.3;
        const cosJ = Math.cos(jitter);
        const sinJ = Math.sin(jitter);
        const nx = dx / dist;
        const ny = dy / dist;
        grid.vx[i] += (nx * cosJ - ny * sinJ) * push;
        grid.vy[i] += (nx * sinJ + ny * cosJ) * push;
      }
    }

    if (nextActive === 1) {
      const timer = window.setTimeout(
        () => setShowPhoto(photo && activeValRef.current === 1),
        (waveDur * 0.55 + (0.6 / spd) * 0.75) * 1000
      );
      wakeLoop();
      return () => window.clearTimeout(timer);
    }

    setShowPhoto(false);
    wakeLoop();
  }, [active, photo, drawFrame, wakeLoop]);

  useEffect(() => stopLoop, [stopLoop]);

  const handlePointerMove = (e) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scaleX = rect.width ? el.offsetWidth / rect.width : 1;
    const scaleY = rect.height ? el.offsetHeight / rect.height : 1;
    pointerRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      in: e.pointerType !== 'touch',
    };
    if (!showPhotoRef.current) {
      wakeLoop();
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.in = false;
    wakeLoop();
  };

  return (
    <div
      ref={wrapRef}
      className={`particle-portrait-wrap ${className}`}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
    >
      <canvas ref={canvasRef} className="particle-portrait-canvas" aria-hidden="true" />
      {src && photo && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="lazy"
          decoding="async"
          className="particle-portrait-photo"
          style={{
            opacity: showPhoto ? 1 : 0,
            transition: showPhoto
              ? 'opacity 0.6s cubic-bezier(.25,.1,.25,1)'
              : 'opacity 0.42s cubic-bezier(.4,0,.6,1)',
          }}
        />
      )}
    </div>
  );
}
