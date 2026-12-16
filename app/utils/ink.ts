/*
 * A small WebGL renderer for the opening ink: three plumes of colour
 * (magenta, lime, cyan) unfurl from different points, braid into one cloud,
 * then collapse into a white-hot core. Everything is one fragment shader
 * over a full-screen triangle; no textures, no libraries.
 */

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uGrow;
uniform float uCollapse;
uniform vec3 uBg;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  // Neighbouring cells hash the same corners, and both must get the same
  // number or a hard seam shows between them. Some drivers (Intel through
  // Direct3D) leave floor() a hair off a whole number; rounding each corner
  // again gives both cells exactly the same input.
  float a = hash(floor(i + 0.5));
  float b = hash(floor(i + vec2(1.5, 0.5)));
  float c = hash(floor(i + vec2(0.5, 1.5)));
  float d = hash(floor(i + vec2(1.5, 1.5)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = r * p * 2.03 + 17.0;
    a *= 0.5;
  }
  return v;
}

// A plume rises from its origin: it reaches farther up than sideways and
// barely below, so the ink bursts upward from the bottom of the screen.
float plume(vec2 p, vec2 origin, float edge, float jitter) {
  vec2 d = p - origin;
  d.x *= 1.25;
  d.y *= d.y > 0.0 ? 0.62 : 1.9;
  float r = length(d);
  return 1.0 - smoothstep(edge - 0.45, edge, r + jitter);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime;
  float k = uCollapse * uCollapse;

  // While collapsing the cloud twists and is drawn toward the centre.
  float twist = k * 3.0 * (1.0 - clamp(length(uv), 0.0, 1.0));
  uv = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * uv;
  vec2 p = uv * (1.0 + k * 4.0);

  // Domain-warped field: soft volume plus thin ridged filaments.
  // The field drifts upward, so the smoke keeps rising as it spreads.
  vec2 rise = vec2(0.0, -t * 0.22);
  vec2 q = vec2(fbm(p * 1.25 + rise + vec2(0.0, t * 0.05)), fbm(p * 1.25 + rise + vec2(5.2, 1.3) - t * 0.04));
  vec2 w = vec2(fbm(p * 1.05 + 3.6 * q + vec2(1.7, 9.2) + t * 0.06), fbm(p * 1.05 + 3.6 * q + vec2(8.3, 2.8) - t * 0.05));
  float f = fbm(p * 1.35 + 3.1 * w);

  float ridge = 1.0 - abs(f * 2.0 - 1.0);
  float filament = pow(ridge, 8.0);
  float body = smoothstep(0.42, 0.9, f);
  float density = filament * 1.7 + body * 0.85;

  // Each colour unfurls from its own point and meets the others.
  float edge = uGrow * 1.6;
  float jitter = (w.x - 0.5) * 0.8;
  float pm = plume(p, vec2(-0.16, -0.62), edge, jitter);
  float pl = plume(p, vec2(0.02, -0.7), edge * 0.97, jitter);
  float pc = plume(p, vec2(0.2, -0.6), edge * 1.03, -jitter);

  vec3 magenta = vec3(1.0, 0.09, 0.53);
  vec3 lime = vec3(0.55, 0.95, 0.12);
  vec3 cyan = vec3(0.08, 0.78, 0.97);

  float wm = pm * (0.55 + 0.45 * smoothstep(0.3, 0.7, q.x));
  float wl = pl * (0.45 + 0.55 * smoothstep(0.35, 0.75, w.y));
  float wc = pc * (0.5 + 0.5 * smoothstep(0.3, 0.8, w.x));
  float wsum = wm + wl + wc + 1e-4;
  vec3 colour = (magenta * wm + lime * wl + cyan * wc) / wsum;
  float reach = clamp(max(max(pm, pl), pc), 0.0, 1.0);

  float r = length(p);
  float core = exp(-r * r * (5.0 + 26.0 * (1.0 - k))) * k * 2.4;

  float ink = clamp(density * reach, 0.0, 1.0);
  vec3 lit = colour * density * 1.2 + vec3(1.0) * (pow(filament, 3.0) * 0.4 * reach);
  vec3 c = mix(uBg, lit, ink) + vec3(1.0) * core + colour * core * 0.35;

  gl_FragColor = vec4(c, 1.0);
}
`

export interface InkUniforms {
  time: number
  grow: number
  collapse: number
  background: [number, number, number]
}

export interface InkRenderer {
  resize: (width: number, height: number) => void
  render: (uniforms: InkUniforms) => void
  destroy: () => void
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)

  if (!shader)
    return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }

  return shader
}

/** Returns null when WebGL is unavailable, so callers can skip the ink. */
export function createInkRenderer(canvas: HTMLCanvasElement): InkRenderer | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  })

  if (!gl)
    return null

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()

  if (!vertex || !fragment || !program)
    return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    return null

  gl.useProgram(program)

  // One triangle that covers the whole viewport.
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

  const position = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uRes = gl.getUniformLocation(program, 'uRes')
  const uTime = gl.getUniformLocation(program, 'uTime')
  const uGrow = gl.getUniformLocation(program, 'uGrow')
  const uCollapse = gl.getUniformLocation(program, 'uCollapse')
  const uBg = gl.getUniformLocation(program, 'uBg')

  return {
    resize(width, height) {
      canvas.width = Math.max(1, Math.round(width))
      canvas.height = Math.max(1, Math.round(height))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
    },

    render({ time, grow, collapse, background }) {
      gl.uniform1f(uTime, time)
      gl.uniform1f(uGrow, grow)
      gl.uniform1f(uCollapse, collapse)
      gl.uniform3f(uBg, background[0], background[1], background[2])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },

    destroy() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
