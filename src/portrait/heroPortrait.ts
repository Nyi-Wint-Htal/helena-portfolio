import {
  BufferAttribute,
  BufferGeometry,
  Group,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Timer,
  WebGLRenderer,
} from "three";

/**
 * Helena's portrait as a depth relief: a background-removed photo displaced
 * by a cleaned-up depth map (packed texture: R = depth, G = distance from the
 * silhouette edge, B = mask).
 *
 * Intro (~3s): a cloud of raw data points converges onto her shape; the
 * surface resolves cell by cell outward from the face, each cell flashing as
 * it locks in; depth swells from flat to full while she turns to face you.
 */

const ASPECT = 960 / 1130;
const HH = 4.3;
const WW = HH * ASPECT;
const DEPTH = 1.0;
const GRID = [44, 52] as const; // resolve cells
const FACE = [0.37, 0.82] as const; // face centre in uv
const MAX_TILT_Y = 0.3; // keep turns where the depth map holds up
const MAX_TILT_X = 0.12;

// reveal time (s) of a cell, shared by the surface and the particles
const REVEAL = { start: 0.75, perDist: 1.7, noise: 0.35 };

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutBack = (t: number) => {
  const c = 1.4;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

const surfaceVertex = /* glsl */ `
  uniform sampler2D uData; uniform float uGrow;
  varying vec2 vUv; varying vec3 vView;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z = texture2D(uData, uv).r * ${DEPTH.toFixed(2)} * uGrow;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`;

const surfaceFragment = /* glsl */ `
  uniform sampler2D uColor; uniform sampler2D uData; uniform float uT;
  varying vec2 vUv; varying vec3 vView;
  const vec2 GRID = vec2(${GRID[0].toFixed(1)}, ${GRID[1].toFixed(1)});
  const vec2 FACE = vec2(${FACE[0]}, ${FACE[1]});
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec4 d = texture2D(uData, vUv);
    if (d.b < 0.5) discard;

    // cell-by-cell resolve, outward from the face
    vec2 cell = floor(vUv * GRID);
    vec2 cc = (cell + 0.5) / GRID;
    float dist = length((cc - FACE) * vec2(${ASPECT.toFixed(3)}, 1.0));
    float reveal = ${REVEAL.start.toFixed(2)} + dist * ${REVEAL.perDist.toFixed(2)} + hash(cell) * ${REVEAL.noise.toFixed(2)};
    float age = uT - reveal;
    if (age < 0.0) discard;

    vec4 c = texture2D(uColor, vUv);
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    float light = 0.8 + 0.3 * max(dot(n, normalize(vec3(-0.45, 0.5, 0.8))), 0.0);
    vec3 col = c.rgb * light;

    // a newly resolved cell flashes sky blue with a thin outline
    float flash = 1.0 - smoothstep(0.0, 0.45, age);
    vec2 f = fract(vUv * GRID);
    float outline = 1.0 - step(0.07, min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)));
    vec3 sky = vec3(0.549, 0.812, 1.0);
    col = mix(col, sky, flash * (0.45 + 0.55 * outline));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

const particleVertex = /* glsl */ `
  attribute vec3 aStart; attribute vec3 aColor; attribute vec3 aRaw; attribute float aReveal; attribute float aRand;
  uniform float uT; uniform float uSize;
  varying vec3 vColor; varying float vA;
  void main() {
    float t0 = max(0.0, aReveal - 1.15);
    float k = clamp((uT - t0) / (aReveal - t0 + 0.0001), 0.0, 1.0);
    float e = 1.0 - pow(1.0 - k, 3.0);
    // swirl in: rotate the start offset as the point travels
    float ang = (1.0 - e) * (1.4 + aRand * 1.2);
    vec3 s = aStart;
    s.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * s.xz;
    vec3 p = mix(s, position, e);
    vColor = mix(aRaw, aColor, smoothstep(0.5, 1.0, e));
    // visible from the start, gone shortly after its cell resolves
    vA = (1.0 - smoothstep(0.0, 0.35, uT - aReveal)) * smoothstep(0.0, 0.25, uT) * mix(0.8, 1.0, e);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (9.0 / -mv.z) * mix(1.25, 1.0, e);
  }`;

const particleFragment = /* glsl */ `
  varying vec3 vColor; varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vA < 0.01) discard;
    gl_FragColor = vec4(vColor, vA * smoothstep(0.5, 0.3, d));
  }`;

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

async function readPixels(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  return { w: c.width, h: c.height, px: ctx.getImageData(0, 0, c.width, c.height).data };
}

function buildParticles(color: Uint8ClampedArray, data: Uint8ClampedArray, w: number, h: number, step: number, dpr: number) {
  let seed = 9;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(rnd(), 1e-6))) * Math.cos(2 * Math.PI * rnd());
  const raws = [
    [0.067, 0.075, 0.082],
    [0.09, 0.29, 0.439],
    [0.573, 0.451, 0.365],
  ];
  const pos: number[] = [];
  const start: number[] = [];
  const col: number[] = [];
  const raw: number[] = [];
  const reveal: number[] = [];
  const rand: number[] = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (data[i + 2] < 150) continue;
      const jx = x + (rnd() - 0.5) * step;
      const jy = y + (rnd() - 0.5) * step;
      pos.push((jx / w - 0.5) * WW, -(jy / h - 0.5) * HH, (data[i] / 255) * DEPTH);
      start.push(gauss() * 0.95 + 0.1, gauss() * 0.85 + 0.15, gauss() * 0.7);
      col.push(color[i] / 255, color[i + 1] / 255, color[i + 2] / 255);
      const r = rnd();
      raw.push(...raws[r > 0.9 ? 2 : r > 0.8 ? 1 : 0]);
      // same timing rule as the surface cells (uv y is flipped)
      const u = jx / w;
      const v = 1 - jy / h;
      const cx = Math.floor(u * GRID[0]);
      const cy = Math.floor(v * GRID[1]);
      const ccx = (cx + 0.5) / GRID[0];
      const ccy = (cy + 0.5) / GRID[1];
      const dist = Math.hypot((ccx - FACE[0]) * ASPECT, ccy - FACE[1]);
      reveal.push(REVEAL.start + dist * REVEAL.perDist + hash(cx, cy) * REVEAL.noise);
      rand.push(rnd());
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aStart", new BufferAttribute(new Float32Array(start), 3));
  g.setAttribute("aColor", new BufferAttribute(new Float32Array(col), 3));
  g.setAttribute("aRaw", new BufferAttribute(new Float32Array(raw), 3));
  g.setAttribute("aReveal", new BufferAttribute(new Float32Array(reveal), 1));
  g.setAttribute("aRand", new BufferAttribute(new Float32Array(rand), 1));
  const m = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: { value: 0 }, uSize: { value: (step * 1.05 + 1.0) * dpr } },
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
  });
  const maxReveal = Math.max(...reveal);
  return { points: new Points(g, m), material: m, geometry: g, end: maxReveal + 0.4 };
}

export type HeroPortraitOptions = { base?: string; mobile?: boolean; reducedMotion?: boolean; onReady?: () => void };

export async function mountHeroPortrait(host: HTMLElement, opts: HeroPortraitOptions = {}) {
  const { base = "/portrait", mobile = false, reducedMotion = false, onReady } = opts;
  const size = mobile ? "sm" : "lg";
  const dpr = Math.min(window.devicePixelRatio, mobile ? 1.75 : 2);

  const loader = new TextureLoader();
  const [colorTex, dataTex, smColor, smData] = await Promise.all([
    loader.loadAsync(`${base}/helena-color-${size}.webp`),
    loader.loadAsync(`${base}/helena-data-${size}.png`),
    readPixels(`${base}/helena-color-sm.webp`),
    readPixels(`${base}/helena-data-sm.png`),
  ]);
  colorTex.colorSpace = SRGBColorSpace;
  for (const t of [colorTex, dataTex]) {
    t.minFilter = LinearFilter;
    t.generateMipmaps = false;
  }

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr);
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const turn = new Group(); // intro turn + mouse tilt
  const body = new Group(); // depth centring + float
  turn.add(body);
  scene.add(turn);
  body.position.z = -DEPTH * 0.45;

  const segs = mobile ? 150 : 300;
  const surfaceGeo = new PlaneGeometry(WW, HH, segs, Math.round(segs / ASPECT));
  const surfaceMat = new ShaderMaterial({
    uniforms: { uColor: { value: colorTex }, uData: { value: dataTex }, uGrow: { value: 1 }, uT: { value: 99 } },
    vertexShader: surfaceVertex,
    fragmentShader: surfaceFragment,
  });
  body.add(new Mesh(surfaceGeo, surfaceMat));

  const particles = reducedMotion ? null : buildParticles(smColor.px, smData.px, smColor.w, smColor.h, mobile ? 6 : 4, dpr);
  if (particles) body.add(particles.points);
  const introEnd = particles ? Math.max(particles.end, 3.0) : 0;

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const need = Math.max(HH * 1.06, (WW * 1.12) / camera.aspect);
    camera.position.set(0, 0, need / 2 / Math.tan((camera.fov * Math.PI) / 360) + DEPTH * 0.5);
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const pointer = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  // only render while the hero is on screen
  let visible = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  });
  io.observe(host);

  const timer = new Timer();
  timer.connect(document);
  const tilt = { x: 0, y: 0 };
  let raf = 0;
  let readySent = false;

  function tick() {
    raf = 0;
    timer.update();
    const t = reducedMotion ? 99 : timer.getElapsed();

    // depth swells from flat to full with a slight overshoot
    const grow = reducedMotion ? 1 : 0.2 + 0.8 * easeOutBack(clamp01((t - 0.5) / 2.2));
    surfaceMat.uniforms.uGrow.value = grow;
    surfaceMat.uniforms.uT.value = t;
    if (particles) {
      particles.material.uniforms.uT.value = t;
      particles.points.visible = t < introEnd;
    }

    if (!reducedMotion) {
      // three-quarter view turning to face the visitor, then mouse tilt
      const intro = easeOutCubic(clamp01(t / 2.8));
      const introY = -0.5 * (1 - intro);
      const follow = clamp01((t - 2.2) / 1.2);
      tilt.y += (pointer.x * MAX_TILT_Y * follow - tilt.y) * 0.06;
      tilt.x += (pointer.y * MAX_TILT_X * follow - tilt.x) * 0.06;
      turn.rotation.set(tilt.x, introY + tilt.y + Math.sin(t * 0.3) * 0.03 * follow, 0);
      turn.scale.setScalar(0.94 + 0.06 * intro);
      body.position.y = Math.sin(t * 0.8) * 0.025 * follow;
    }

    renderer.render(scene, camera);
    if (!readySent) {
      readySent = true;
      onReady?.();
    }
    // reduced motion: one frame is enough until something changes
    if (visible && !reducedMotion) raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  const onResizeRender = () => reducedMotion && requestAnimationFrame(tick);
  window.addEventListener("resize", onResizeRender);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", onResizeRender);
    timer.dispose();
    surfaceGeo.dispose();
    surfaceMat.dispose();
    particles?.geometry.dispose();
    particles?.material.dispose();
    colorTex.dispose();
    dataTex.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
