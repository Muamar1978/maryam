// Procedural WebGL2 Halftone Dot & Chevron Contour Shader matching Maram packaging
export function initHeroCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return () => {};

  const vsSource = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const fsSource = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_res;
  uniform float u_isDark;

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Maram packaging halftone dot pattern (subtle diagonal fade)
    vec2 dotGrid = uv * vec2(u_res.x, u_res.y) / 18.0;
    vec2 cell = fract(dotGrid) - 0.5;
    float dotDist = length(cell);
    float dotWave = 0.5 + 0.5 * sin(p.x * 3.0 - p.y * 2.2 + u_time * 0.35);
    float dotRadius = mix(0.08, 0.22, dotWave * smoothstep(-0.6, 0.9, p.x - p.y * 0.35));
    float halftone = 1.0 - smoothstep(dotRadius - 0.05, dotRadius + 0.05, dotDist);

    // Architectural chevron bands echoing Maram's V-ribbon wrapper motif
    float chev = abs(p.y + 0.06 * sin(u_time * 0.45)) * 1.15 - (p.x * 0.72 + 0.15);
    float stripe1 = smoothstep(0.032, 0.022, abs(chev - 0.34));
    float stripe2 = smoothstep(0.022, 0.014, abs(chev - 0.05));
    float stripe3 = smoothstep(0.016, 0.010, abs(chev + 0.28));

    // Gentle cursor spotlight in soft plum/rose tint
    vec2 mPos = (u_mouse - 0.5) * vec2(aspect, 1.0);
    float mDist = length(p - mPos);
    float glow = exp(-mDist * mDist * 2.4);

    // Exact Maram brand palette
    vec3 lightBg = vec3(0.957, 0.961, 0.969);       // #f4f5f7
    vec3 lightPlum = vec3(0.455, 0.243, 0.329);     // #743e54
    vec3 lightRose = vec3(0.863, 0.427, 0.471);     // #dc6d78
    vec3 lightSlate = vec3(0.45, 0.49, 0.54);

    vec3 darkBg = vec3(0.075, 0.067, 0.082);        // #131115
    vec3 darkPlum = vec3(0.635, 0.337, 0.447);      // #a25672
    vec3 darkRose = vec3(0.886, 0.486, 0.525);      // #e27c86
    vec3 darkSlate = vec3(0.55, 0.51, 0.57);

    vec3 baseCol = mix(lightBg, darkBg, u_isDark);
    vec3 plumCol = mix(lightPlum, darkPlum, u_isDark);
    vec3 roseCol = mix(lightRose, darkRose, u_isDark);
    vec3 slateCol = mix(lightSlate, darkSlate, u_isDark);

    vec3 col = baseCol;
    col = mix(col, slateCol, halftone * (u_isDark > 0.5 ? 0.07 : 0.085));
    col = mix(col, plumCol, glow * (u_isDark > 0.5 ? 0.16 : 0.065));
    col = mix(col, roseCol, stripe1 * (u_isDark > 0.5 ? 0.09 : 0.08));
    col = mix(col, plumCol, stripe2 * (u_isDark > 0.5 ? 0.08 : 0.045));
    col = mix(col, roseCol, stripe3 * (u_isDark > 0.5 ? 0.06 : 0.05));

    outColor = vec4(col, 1.0);
  }`;

  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const prog = gl.createProgram();
  if (!prog) return () => {};
  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    gl.deleteProgram(prog);
    return () => {};
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(prog);
    return () => {};
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, 'a_pos');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uIsDark = gl.getUniformLocation(prog, 'u_isDark');

  let mouseX = 0.72;
  let mouseY = 0.5;
  let targetX = 0.72;
  let targetY = 0.5;
  let rafId = 0;

  const resize = () => {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = (e.clientX - rect.left) / rect.width;
    targetY = 1.0 - (e.clientY - rect.top) / rect.height;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();

  const render = (now: number) => {
    resize();
    mouseX += (targetX - mouseX) * 0.07;
    mouseY += (targetY - mouseY) * 0.07;

    const isDark =
      document.documentElement.getAttribute('data-theme') !== 'light' ? 1.0 : 0.0;
    const t = prefersReduced ? 0.0 : (now - start) * 0.001;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uIsDark, isDark);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!prefersReduced) {
      rafId = requestAnimationFrame(render);
    }
  };

  rafId = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
    gl.deleteBuffer(buf);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(prog);
  };
}
