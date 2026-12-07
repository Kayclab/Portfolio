import { useEffect, useRef } from 'react';

/**
 * Soft lilac glassmorphism Pixel Trail inspired by ReactBits PixelTrail.
 * Renders a 25-column pixel grid over a pure white background, illuminating
 * only a subtle, frosted lilac trail around the cursor.
 */
export default function PixelTrail({
  gridSize = 25,
  trailSize = 0.08,
  interpolate = 1.9,
  shine = 1,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOnly =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(hover: hover)').matches;
    if (prefersReduced || isTouchOnly) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let cellSize = width / gridSize;
    let cols = Math.ceil(width / cellSize);
    let rows = Math.ceil(height / cellSize);
    let intensities = new Float32Array(cols * rows);

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      active: false,
    };

    let rafId = 0;

    const wake = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cellSize = Math.max(width, height) / gridSize;
      cols = Math.ceil(width / cellSize) + 1;
      rows = Math.ceil(height / cellSize) + 1;
      intensities = new Float32Array(cols * rows);
    };

    resize();

    const stamp = (px, py) => {
      const radiusPx = Math.max(width, height) * trailSize;
      const colCenter = px / cellSize;
      const rowCenter = py / cellSize;
      const cellRadius = Math.ceil(radiusPx / cellSize) + 1;

      const minC = Math.max(0, Math.floor(colCenter - cellRadius));
      const maxC = Math.min(cols - 1, Math.ceil(colCenter + cellRadius));
      const minR = Math.max(0, Math.floor(rowCenter - cellRadius));
      const maxR = Math.min(rows - 1, Math.ceil(rowCenter + cellRadius));

      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const cx = (c + 0.5) * cellSize;
          const cy = (r + 0.5) * cellSize;
          const dist = Math.hypot(cx - px, cy - py);
          if (dist < radiusPx) {
            const falloff = 1 - dist / radiusPx;
            const boost = falloff * falloff;
            const idx = r * cols + c;
            if (boost > intensities[idx]) {
              intensities[idx] = boost;
            }
          }
        }
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const x = e.clientX;
      const y = e.clientY;

      if (!pointer.active) {
        pointer.active = true;
        pointer.x = x;
        pointer.y = y;
        pointer.prevX = x;
        pointer.prevY = y;
        stamp(x, y);
        wake();
        return;
      }

      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = x;
      pointer.y = y;

      const dx = pointer.x - pointer.prevX;
      const dy = pointer.y - pointer.prevY;
      const dist = Math.hypot(dx, dy);
      const step = Math.max(4, cellSize / Math.max(1, interpolate));
      const steps = Math.min(24, Math.max(1, Math.ceil(dist / step)));

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        stamp(pointer.prevX + dx * t, pointer.prevY + dy * t);
      }
      wake();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      wake();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const render = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);

      // Soft ambient glass glow strictly around the active cursor
      if (pointer.active) {
        const glowRadius = Math.max(width, height) * (trailSize * 1.45);
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          glowRadius
        );
        grad.addColorStop(0, 'rgba(200, 168, 244, 0.14)');
        grad.addColorStop(0.55, 'rgba(216, 192, 250, 0.06)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(
          pointer.x - glowRadius,
          pointer.y - glowRadius,
          glowRadius * 2,
          glowRadius * 2
        );
      }

      const gap = 2.5;
      const radius = 6;
      let hasActiveCells = false;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const val = intensities[idx];
          if (val <= 0.008) {
            intensities[idx] = 0;
            continue;
          }

          hasActiveCells = true;
          const x = c * cellSize + gap * 0.5;
          const y = r * cellSize + gap * 0.5;
          const s = cellSize - gap;

          // Subtle lilac frosted glass cell
          const fillAlpha = val * 0.19;
          ctx.fillStyle = `rgba(196, 158, 240, ${fillAlpha.toFixed(4)})`;
          ctx.beginPath();
          ctx.roundRect(x, y, s, s, radius);
          ctx.fill();

          // Soft glassmorphism border + specular shine
          if (shine > 0) {
            const borderAlpha = val * 0.24 * shine;
            ctx.strokeStyle = `rgba(182, 138, 232, ${borderAlpha.toFixed(4)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Delicate top-left glass highlight
            const highlightAlpha = val * 0.42 * shine;
            ctx.strokeStyle = `rgba(255, 255, 255, ${highlightAlpha.toFixed(4)})`;
            ctx.beginPath();
            ctx.moveTo(x + radius, y + 1);
            ctx.lineTo(x + s - radius, y + 1);
            ctx.stroke();
          }

          // Smooth decay
          intensities[idx] *= 0.925;
        }
      }

      // Stop loop completely when all trail cells have decayed to 0
      if (hasActiveCells) {
        rafId = requestAnimationFrame(render);
      }
    };

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [gridSize, trailSize, interpolate, shine]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}
