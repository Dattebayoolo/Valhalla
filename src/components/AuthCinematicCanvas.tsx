import { useEffect, useRef } from 'react'

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = rot * p * 2.06 + vec2(9.7, 17.3);
    a *= 0.5;
  }
  return v;
}

vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// High-contrast physical black-body plasma ramp (Interstellar Gargantua palette)
vec3 blackbody(float temp, float doppler) {
  vec3 cDark   = vec3(0.05, 0.014, 0.008); // smoky dark dust lane
  vec3 cEmber  = vec3(0.46, 0.12, 0.025);  // deep ionized ember
  vec3 cAmber  = vec3(0.95, 0.42, 0.09);   // blazing orange-amber
  vec3 cGold   = vec3(1.00, 0.78, 0.40);   // radiant solar gold
  vec3 cWhite  = vec3(1.00, 0.96, 0.89);   // white-hot core

  vec3 c = mix(cDark, cEmber, smoothstep(0.05, 0.28, temp));
  c = mix(c, cAmber, smoothstep(0.22, 0.52, temp));
  c = mix(c, cGold, smoothstep(0.48, 0.78, temp));
  c = mix(c, cWhite, smoothstep(0.76, 1.05, temp));

  // Subtle realistic relativistic blue-white shift on the approaching side
  float shift = smoothstep(0.05, 0.92, doppler) * smoothstep(0.4, 1.0, temp);
  c = mix(c, vec3(0.84, 0.92, 1.0), shift * 0.24);
  return c;
}

// Gravitationally lensed deep-space starfield
vec3 sampleStars(vec3 dir, float t) {
  float u = atan(dir.z, dir.x) / 6.2831853 + 0.5;
  float v = asin(clamp(dir.y, -1.0, 1.0)) / 3.1415926 + 0.5;
  vec3 col = vec3(0.0);

  vec2 g1 = vec2(u * 290.0, v * 145.0);
  vec2 id1 = floor(g1);
  vec2 f1 = fract(g1) - 0.5;
  float h1 = hash21(id1);
  if (h1 > 0.958) {
    vec2 offs = (vec2(hash21(id1 + 11.3), hash21(id1 + 37.9)) - 0.5) * 0.7;
    float d = length(f1 - offs);
    float tw = 0.74 + 0.26 * sin(t * (1.1 + h1 * 2.3) + h1 * 57.0);
    float b = exp(-d * d * 240.0) * pow((h1 - 0.958) / 0.042, 1.4) * tw;
    vec3 tint = mix(vec3(0.76, 0.87, 1.0), vec3(1.0, 0.90, 0.74), hash21(id1 + 73.1));
    col += tint * b * 0.95;
  }

  vec2 g2 = vec2(u * 110.0, v * 55.0);
  vec2 id2 = floor(g2);
  vec2 f2 = fract(g2) - 0.5;
  float h2 = hash21(id2 + 5.7);
  if (h2 > 0.978) {
    vec2 offs = (vec2(hash21(id2 + 2.3), hash21(id2 + 19.1)) - 0.5) * 0.6;
    float d = length(f2 - offs);
    float tw = 0.82 + 0.18 * sin(t * (0.8 + h2 * 1.6) + h2 * 41.0);
    float core = exp(-d * d * 360.0);
    float halo = exp(-d * 24.0) * 0.22;
    vec3 tint = mix(vec3(0.70, 0.84, 1.0), vec3(1.0, 0.86, 0.64), hash21(id2 + 15.2));
    col += tint * (core + halo) * tw * 1.3;
  }

  return col;
}

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 res = max(uRes, vec2(1.0));
  vec2 uv = (frag - 0.5 * res) / min(res.x, res.y);
  // Shift halo center down slightly so tagline rests in clean deep black sky
  uv.y += 0.04;

  float t = uTime;

  // Classic Gargantua tilted composition + subtle responsive parallax
  float roll = -0.19 + sin(t * 0.12) * 0.018;
  vec2 uvR = rot2(roll) * uv;

  float yaw = uPointer.x * 0.22 + sin(t * 0.08) * 0.05;
  float pitch = 0.135 + uPointer.y * 0.08 + cos(t * 0.10) * 0.018;

  vec3 ro = vec3(0.0, 0.0, 18.2);
  ro.yz = rot2(pitch) * ro.yz;
  ro.xz = rot2(yaw) * ro.xz;

  vec3 forward = normalize(-ro);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 rd = normalize(forward * 1.48 + right * uvR.x + up * uvR.y);

  // Schwarzschild null-geodesic integration
  const float R_S = 1.0;        // Schwarzschild event horizon radius
  const float R_IN = 2.05;      // Inner edge of luminous plasma halo
  const float R_OUT = 6.2;      // Outer dust disk radius

  vec3 hVec = cross(ro, rd);
  float h2 = dot(hVec, hVec);

  vec3 p = ro;
  vec3 v = rd;
  vec3 accum = vec3(0.0);
  float trans = 1.0;
  float minR = 100.0;
  float hitBH = 0.0;
  float diskCrossGlow = 0.0;

  for (int i = 0; i < 110; i++) {
    float r2 = dot(p, p);
    float r = sqrt(r2);
    minR = min(minR, r);

    if (r < R_S * 1.02) {
      hitBH = 1.0;
      break;
    }
    if (r > 28.0 && dot(p, v) > 0.0) {
      break;
    }

    float absY = abs(p.y);
    // Fine adaptive integration near photon sphere & equatorial plane (zero stepping artifacts)
    float dt = clamp(0.036 * r + 0.025 * min(absY, 1.5), 0.028, 0.42);
    if (r > R_IN * 0.85 && r < R_OUT * 1.08) {
      dt = min(dt, max(0.032, absY * 0.30 + 0.026));
    }

    // Symplectic midpoint bending: exact null-geodesic curvature around event horizon
    vec3 acc = -1.5 * R_S * h2 * p / (r2 * r2 * max(r, 0.25));
    vec3 vMid = normalize(v + acc * (0.5 * dt));
    vec3 pNext = p + vMid * dt;
    float r2N = dot(pNext, pNext);
    vec3 accN = -1.5 * R_S * h2 * pNext / (r2N * r2N * max(sqrt(r2N), 0.25));
    vec3 vNext = normalize(v + 0.5 * (acc + accN) * dt);

    // Volumetric accretion halo sampling (continuous soft envelope — zero sharp slab clipping)
    if (r > R_IN * 0.78 && r < R_OUT * 1.1) {
      float rn = clamp((r - R_IN) / (R_OUT - R_IN), 0.0, 1.0);
      float diskH = mix(0.058, 0.22, pow(rn, 1.1));
      float vert = exp(-(absY * absY) / max(diskH * diskH, 0.0018));

      if (vert > 0.015) {
        float innerEdge = smoothstep(R_IN * 0.86, R_IN + 0.22, r);
        float outerEdge = pow(1.0 - smoothstep(R_IN, R_OUT, r), 1.85);

        // Keplerian differential swirl: inner plasma orbits rapidly, outer glides slowly
        float ang = atan(p.z, p.x);
        float omega = 1.9 / pow(max(r, 1.0), 1.35);
        float swirl = ang - t * omega * 0.52 + log(max(r, 0.6)) * 6.4;

        // Multi-scale turbulent gaseous filaments + crisp dark dust lanes
        vec2 polar = vec2(cos(swirl), sin(swirl)) * (r * 0.78 + 0.65);
        float fA = fbm(polar * 1.45 + vec2(t * 0.04, -t * 0.03));
        float fB = fbm(vec2(swirl * 1.4 + r * 3.8, r * 2.8 - t * 0.16));
        float lane1 = 0.5 + 0.5 * sin(r * 11.2 + fA * 5.2 - t * 0.35);
        float lane2 = 0.5 + 0.5 * sin(r * 23.0 - fB * 4.0 + t * 0.55);
        float structure = mix(lane1 * lane1, lane2, 0.38) * smoothstep(0.18, 0.90, mix(fA, fB, 0.5));

        float density = innerEdge * outerEdge * vert * (0.09 + 1.85 * structure);

        if (density > 0.003) {
          // Physical Doppler beaming: approaching left side flares white-gold, receding right deepens amber
          vec3 tangent = normalize(vec3(-p.z, 0.0, p.x));
          float doppler = dot(tangent, -vMid);
          float beaming = pow(clamp(1.0 + doppler * 0.52, 0.32, 1.72), 2.35);

          float coreHeat = exp(-rn * 3.1);
          float temp = clamp(coreHeat * 0.68 + structure * 0.62 - rn * 0.14, 0.0, 1.08);
          vec3 emit = blackbody(temp, doppler);

          float lum = density * beaming * (1.25 + 2.85 * coreHeat) * dt;
          accum += trans * emit * lum;

          // Subtle photon-ring grazing highlight when rays kiss the inner ISCO edge
          diskCrossGlow += trans * innerEdge * exp(-rn * 5.2) * vert * dt * 0.45;

          // Self-absorption lets front dust lanes dramatically shadow the rear halo
          trans *= exp(-density * 0.92 * dt);
          if (trans < 0.015) break;
        }
      }
    }

    p = pNext;
    v = vNext;
  }

  // Pure obsidian deep-space backdrop + razor-crisp lensed stars
  vec3 col = vec3(0.0);
  if (hitBH < 0.5) {
    vec3 deepSky = vec3(0.0022, 0.0038, 0.0085);
    col += deepSky * trans;
    col += sampleStars(v, t) * trans;
  }

  col += accum;

  // Razor-thin physical photon ring hugging the black event horizon shadow
  float photonRing = exp(-pow(abs(minR - 1.54) * 26.0, 1.55)) * (1.0 - hitBH * 0.55);
  col += vec3(1.0, 0.87, 0.64) * photonRing * 1.15;

  // Very tight optical bloom strictly around the incandescent ring — leaves deep space velvet black
  float innerGlow = exp(-max(0.0, minR - 1.55) * 4.8) * 0.16;
  col += vec3(1.0, 0.64, 0.30) * innerGlow * (1.0 - hitBH * 0.85);
  col += vec3(1.0, 0.78, 0.48) * min(diskCrossGlow, 0.6) * 0.18;

  // Subtle horizontal anamorphic lens flare anchored to the brightest Doppler limb
  float flareDistY = abs(uvR.y - 0.01);
  float streak = exp(-flareDistY * 44.0) * exp(-abs(uvR.x + 0.19) * 3.4);
  col += vec3(0.68, 0.82, 1.0) * streak * 0.11;

  // Soft edge framing so tagline & pause icon sit in deep clean contrast
  vec2 screenUv = frag / res;
  float edgeX = smoothstep(0.0, 0.12, screenUv.x) * smoothstep(0.0, 0.12, 1.0 - screenUv.x);
  float topDark = smoothstep(0.0, 0.24, 1.0 - screenUv.y);
  float botDark = smoothstep(0.0, 0.14, screenUv.y);
  col *= mix(0.62, 1.0, edgeX) * mix(0.28, 1.0, topDark) * mix(0.42, 1.0, botDark);

  // ACES Filmic tone mapping & sRGB gamma (true cinema highlight rolloff)
  col = acesFilm(col * 1.24);
  col = pow(col, vec3(1.0 / 2.2));

  // Ultra-fine 35mm cinema grain to remove any gradient banding
  float grain = (hash12(frag + fract(t) * 513.7) - 0.5) * (2.0 / 255.0);
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function AuthCinematicCanvas({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const timeRef = useRef(18.4)
  const rafRef = useRef<number | null>(null)
  const startLoopRef = useRef<(() => void) | null>(null)
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  useEffect(() => {
    pausedRef.current = paused
    if (paused) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    } else {
      startLoopRef.current?.()
    }
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })

    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      return
    }

    const prog = gl.createProgram()
    if (!prog) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      return
    }

    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )

    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uPointer = gl.getUniformLocation(prog, 'uPointer')

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderW = 1
    let renderH = 1

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      // Cap DPR smoothly at 1.5 for ultra-crisp optics + effortless 60fps across laptops
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      renderW = Math.max(1, Math.round(rect.width * dpr))
      renderH = Math.max(1, Math.round(rect.height * dpr))
      canvas.width = renderW
      canvas.height = renderH
      gl.viewport(0, 0, renderW, renderH)
    }

    const draw = (t: number) => {
      const p = pointerRef.current
      p.x += (p.tx - p.x) * 0.055
      p.y += (p.ty - p.y) * 0.055
      gl.uniform2f(uRes, renderW, renderH)
      gl.uniform1f(uTime, t)
      gl.uniform2f(uPointer, p.x, p.y)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    resize()
    draw(timeRef.current)

    const ro = new ResizeObserver(() => {
      resize()
      draw(timeRef.current)
    })
    ro.observe(canvas)

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
      pointerRef.current.tx = Math.max(-1, Math.min(1, nx))
      pointerRef.current.ty = Math.max(-1, Math.min(1, ny))
    }
    const onPointerLeave = () => {
      pointerRef.current.tx = 0
      pointerRef.current.ty = 0
    }

    const parent = canvas.parentElement
    parent?.addEventListener('pointermove', onPointerMove)
    parent?.addEventListener('pointerleave', onPointerLeave)

    let lastTs = performance.now()
    const tick = (now: number) => {
      if (pausedRef.current || reducedMotion) {
        rafRef.current = null
        return
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000))
      lastTs = now
      timeRef.current += dt
      draw(timeRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reducedMotion || pausedRef.current || rafRef.current !== null) return
      lastTs = performance.now()
      rafRef.current = requestAnimationFrame(tick)
    }
    startLoopRef.current = startLoop
    startLoop()

    return () => {
      startLoopRef.current = null
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      ro.disconnect()
      parent?.removeEventListener('pointermove', onPointerMove)
      parent?.removeEventListener('pointerleave', onPointerLeave)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="tv-authpage-canvas"
      aria-hidden="true"
    />
  )
}
