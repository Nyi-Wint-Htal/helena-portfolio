import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Sphere,
  Timer,
  Vector3,
  WebGLRenderer,
} from "three";
import { buildFormations, FORMATION_COUNT, framing } from "./formations";

/**
 * One fixed, transparent canvas. Each frame it finds the [data-figure] boxes
 * in view and draws the point field *only inside those boxes* (viewport +
 * scissor), so points can never sit on top of text. A box's data-figure value
 * is its formation; as the box scrolls into view the points morph from the
 * previous formation into it.
 */

const vertexShader = /* glsl */ `
  attribute vec3 p0;
  attribute vec3 p1;
  attribute vec3 p2;
  attribute vec3 p3;
  attribute vec3 p4;
  attribute vec3 p5;
  attribute float aRand;
  attribute float aCluster;
  attribute vec2 aMeta;

  uniform float uState;
  uniform float uTime;
  uniform float uSize;
  uniform float uMotion;

  varying vec3 vColor;
  varying float vAlpha;

  const vec3 INK   = vec3(0.067, 0.075, 0.082);
  const vec3 DEEP  = vec3(0.090, 0.290, 0.439);
  const vec3 SKY   = vec3(0.549, 0.812, 1.000);
  const vec3 BROWN = vec3(0.573, 0.451, 0.365);
  const vec3 MUTE  = vec3(0.60, 0.66, 0.71);
  const vec3 WHITE = vec3(1.0);

  vec3 posAt(float k) {
    if (k < 0.5) return p0;
    if (k < 1.5) return p1;
    if (k < 2.5) return p2;
    if (k < 3.5) return p3;
    if (k < 4.5) return p4;
    return p5;
  }

  // rgb + alpha for formation k
  vec4 styleAt(float k, vec3 p) {
    if (k < 0.5) {
      if (aRand > 0.94) return vec4(BROWN, 0.95);
      if (aRand > 0.88) return vec4(DEEP, 0.95);
      return vec4(INK, 0.9);
    }
    if (k < 1.5) {
      // database: sky rims, deep records, a brown band reading one record
      float band = 1.0 - smoothstep(0.0, 0.07, abs(p.y - sin(uTime * 0.55) * 1.05));
      vec3 c = aMeta.x > 0.5 ? SKY * 0.9 : DEEP;
      return vec4(mix(c, BROWN, band * (1.0 - aMeta.x)), 0.95);
    }
    if (k < 2.5) {
      // table: ink header, matching rows highlighted, the rest muted
      if (aMeta.y > 1.5) return vec4(INK, 1.0);
      if (aMeta.y > 0.5) {
        float pulse = 0.5 + 0.5 * sin(uTime * 1.4 - p.x * 1.2);
        return vec4(mix(DEEP, SKY * 0.85, pulse * 0.6), 1.0);
      }
      return vec4(MUTE, 0.7);
    }
    if (k < 3.5) {
      if (aCluster < 0.5) return vec4(DEEP, 0.92);
      if (aCluster < 1.5) return vec4(SKY * 0.9, 0.92);
      if (aCluster < 2.5) return vec4(BROWN, 0.92);
      return vec4(INK, 0.92);
    }
    if (k < 4.5) {
      float h = clamp(p.y * 0.7 + 0.5, 0.0, 1.0);
      return vec4(mix(DEEP, SKY, h), 0.92);
    }
    float t = clamp(p.x / 4.4 + 0.5, 0.0, 1.0);
    return vec4(mix(SKY * 0.85, WHITE, t), 1.0);
  }

  float sizeAt(float k) {
    if (k < 0.5) return mix(0.6, 2.1, aRand * aRand);
    if (k < 1.5) return 0.95;
    if (k < 2.5) return aMeta.y > 1.5 ? 1.05 : 0.9;
    if (k < 3.5) return 1.1;
    if (k < 4.5) return 0.95;
    return 1.1;
  }

  void main() {
    float s = clamp(uState, 0.0, 5.0);
    float i = min(floor(s), 4.0);
    float f = s - i;
    float d = aRand * 0.45;
    float m = smoothstep(d, d + 0.55, f);

    vec3 a = posAt(i);
    vec3 b = posAt(i + 1.0);
    vec3 pos = mix(a, b, m);

    float rawness = 1.0 - smoothstep(0.0, 1.0, s);
    float drift = (0.012 + 0.045 * rawness) * uMotion;
    pos += vec3(
      sin(uTime * 0.55 + aRand * 41.0),
      cos(uTime * 0.47 + aRand * 29.0),
      sin(uTime * 0.39 + aRand * 17.0)
    ) * drift;

    vec4 st = mix(styleAt(i, a), styleAt(i + 1.0, b), m);
    vColor = st.rgb;
    vAlpha = st.a;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * mix(sizeAt(i), sizeAt(i + 1.0), m) * (8.0 / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.36, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function framingAt(state: number) {
  const i = Math.min(Math.floor(state), FORMATION_COUNT - 2);
  const f = smoothstep(0, 1, state - i);
  const a = framing[i];
  const b = framing[i + 1];
  return {
    scale: lerp(a.scale, b.scale, f),
    rotX: lerp(a.rotX, b.rotX, f),
    rotY: lerp(a.rotY, b.rotY, f),
    sway: lerp(a.sway, b.sway, f),
  };
}

type Props = { mobile: boolean; reducedMotion: boolean; onFail?: () => void };

export default function DataField({ mobile, reducedMotion, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      onFail?.();
      return;
    }
    const dpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(new Color(0), 0);
    renderer.autoClear = false;
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 8);

    const f = buildFormations(mobile ? 1400 : 2600);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(f.positions[0], 3));
    f.positions.forEach((p, i) => geometry.setAttribute(`p${i}`, new BufferAttribute(p, 3)));
    geometry.setAttribute("aRand", new BufferAttribute(f.rand, 1));
    geometry.setAttribute("aCluster", new BufferAttribute(f.cluster, 1));
    geometry.setAttribute("aMeta", new BufferAttribute(f.meta, 2));
    geometry.boundingSphere = new Sphere(new Vector3(), 6);

    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uState: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: 6 },
        uMotion: { value: reducedMotion ? 0 : 1 },
      },
    });

    const points = new Points(geometry, material);
    points.frustumCulled = false;
    const group = new Group();
    const tilt = new Group();
    group.add(points);
    tilt.add(group);
    scene.add(tilt);

    let figures: HTMLElement[] = [];
    const collect = () => {
      figures = Array.from(document.querySelectorAll<HTMLElement>("[data-figure]"));
    };
    collect();
    const mo = new MutationObserver(collect);
    mo.observe(document.body, { childList: true, subtree: true });

    let vw = 0;
    let vh = 0;
    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      renderer.setSize(vw, vh, false);
    };
    resize();
    window.addEventListener("resize", resize);

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / vw) * 2 - 1;
      pointer.y = (e.clientY / vh) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const smoothed = new Map<HTMLElement, number>();
    const tiltState = { x: 0, y: 0 };
    const timer = new Timer();
    timer.connect(document);
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.1);
      const time = reducedMotion ? 0 : timer.getElapsed();
      material.uniforms.uTime.value = time;

      if (!reducedMotion) {
        tiltState.x += (pointer.y * 0.12 - tiltState.x) * 0.05;
        tiltState.y += (pointer.x * 0.2 - tiltState.y) * 0.05;
      }
      tilt.rotation.set(tiltState.x, tiltState.y, 0);

      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);

      for (const fig of figures) {
        const r = fig.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || r.width < 2 || r.height < 2) continue;

        // morph from the previous formation as the box enters the viewport
        const k = Number(fig.dataset.figure) || 0;
        const enter = smoothstep(vh * 1.0, vh * 0.35, r.top + r.height * 0.25);
        const target = k === 0 ? 0 : reducedMotion ? k : k - 1 + enter;
        const prev = smoothed.get(fig) ?? target;
        const state = reducedMotion ? target : prev + (target - prev) * (1 - Math.exp(-delta * 4));
        smoothed.set(fig, state);

        const aspect = r.width / r.height;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();

        // fit: the widest formation is ~4.6 units; visible height is ~5.04 units
        const fr = framingAt(state);
        group.scale.setScalar(Math.min(fr.scale, (5.04 * aspect * 0.92) / 4.6));
        group.rotation.set(fr.rotX, fr.rotY + Math.sin(time * 0.18) * fr.sway, 0);

        material.uniforms.uState.value = state;
        material.uniforms.uSize.value = 6.2 * dpr * Math.min(1.15, Math.max(0.6, r.height / 720));

        const x = r.left;
        const y = vh - r.bottom;
        renderer.setViewport(x, y, r.width, r.height);
        renderer.setScissor(x, y, r.width, r.height);
        renderer.render(scene, camera);
      }
    };
    raf = requestAnimationFrame(tick);

    const onLost = (e: Event) => {
      e.preventDefault();
      onFail?.();
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      timer.dispose();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mobile, reducedMotion, onFail]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
