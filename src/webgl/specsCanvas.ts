// Interactive 3D Rotating Isometric Maram A4 (210 x 297 mm) 500-Sheet Ream Wireframe
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0.56;
  let floatPhase = 0;
  const targetSpeed = 0.0055;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.014;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const halfW = 0.62;
  const halfL = 0.88;
  const stackH = 0.34;
  const tiltX = 0.58;

  const project = (
    x: number,
    y: number,
    z: number,
    yaw: number,
    cx: number,
    cy: number,
    scale: number
  ) => {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const rx = x * cosY - z * sinY;
    const rz = x * sinY + z * cosY;

    const cosT = Math.cos(tiltX);
    const sinT = Math.sin(tiltX);
    const ry = y * cosT - rz * sinT;
    const rz2 = y * sinT + rz * cosT;

    const persp = 4.2 / (4.2 + rz2);
    return {
      x: cx + rx * scale * persp,
      y: cy - ry * scale * persp,
    };
  };

  const drawRect = (
    y: number,
    yaw: number,
    cx: number,
    cy: number,
    scale: number,
    strokeStyle: string,
    fillStyle?: string,
    lineWidth = 1.2
  ) => {
    const pts = [
      project(-halfW, y, -halfL, yaw, cx, cy, scale),
      project(halfW, y, -halfL, yaw, cx, cy, scale),
      project(halfW, y, halfL, yaw, cx, cy, scale),
      project(-halfW, y, halfL, yaw, cx, cy, scale),
    ];

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();

    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    return pts;
  };

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(241, 238, 242, 0.28)'
      : 'rgba(54, 58, 66, 0.26)';
    const strokeSoft = isDark
      ? 'rgba(241, 238, 242, 0.14)'
      : 'rgba(54, 58, 66, 0.12)';
    const strokePlum = isDark
      ? 'rgba(181, 104, 132, 0.92)'
      : 'rgba(116, 62, 84, 0.88)';
    const strokeRose = isDark
      ? 'rgba(226, 124, 134, 0.88)'
      : 'rgba(220, 109, 120, 0.85)';
    const fillSheet = isDark
      ? 'rgba(162, 86, 114, 0.10)'
      : 'rgba(116, 62, 84, 0.05)';
    const fillTopSheet = isDark
      ? 'rgba(162, 86, 114, 0.18)'
      : 'rgba(244, 245, 247, 0.78)';

    const cx = w * 0.69;
    const cy = h * 0.44;
    const scale = Math.min(w, h) * 0.46;
    const lw = Math.max(1.1, w / 440);

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
      floatPhase += 0.022;
    }

    const bottomPts = drawRect(-stackH * 0.5, angle, cx, cy, scale, strokeMain, fillSheet, lw);

    const layers = 6;
    for (let i = 1; i < layers; i++) {
      const y = -stackH * 0.5 + (stackH * i) / layers;
      drawRect(y, angle, cx, cy, scale, i === 3 ? strokeRose : strokeSoft, undefined, lw * 0.9);
    }

    const topPts = drawRect(stackH * 0.5, angle, cx, cy, scale, strokeMain, fillSheet, lw * 1.15);

    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = lw;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(bottomPts[i].x, bottomPts[i].y);
      ctx.lineTo(topPts[i].x, topPts[i].y);
      ctx.stroke();
    }

    // Floating single A4 sheet with Maram chevron hint
    const hoverY = stackH * 0.5 + 0.18 + Math.sin(floatPhase) * 0.04;
    const hoverYaw = angle + 0.08 + Math.sin(floatPhase * 0.7) * 0.03;
    const floatPts = drawRect(
      hoverY,
      hoverYaw,
      cx,
      cy,
      scale,
      strokePlum,
      fillTopSheet,
      lw * 1.45
    );

    // Subtle rose chevron line across floating sheet echoing packaging
    const midLeft = {
      x: (floatPts[0].x + floatPts[3].x) * 0.5,
      y: (floatPts[0].y + floatPts[3].y) * 0.5,
    };
    const midRight = {
      x: (floatPts[1].x + floatPts[2].x) * 0.5,
      y: (floatPts[1].y + floatPts[2].y) * 0.5,
    };
    const apex = {
      x: (floatPts[0].x + floatPts[1].x) * 0.5,
      y: (floatPts[0].y + floatPts[1].y) * 0.5,
    };
    ctx.beginPath();
    ctx.strokeStyle = strokeRose;
    ctx.lineWidth = lw * 1.3;
    ctx.moveTo(midLeft.x, midLeft.y);
    ctx.lineTo(apex.x, apex.y);
    ctx.lineTo(midRight.x, midRight.y);
    ctx.stroke();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
