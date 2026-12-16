import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Timer,
  Sphere,
  Vector3,
  WebGLRenderer,
} from "three";
import { buildFormations } from "./formations";
import { desktopKeyframes, fieldStore, mobileKeyframes, sampleKeyframes } from "./fieldStore";

const vertexShader = /* glsl */ `
  attribute vec3 p0;
  attribute vec3 p1;
  attribute vec3 p2;
  attribute vec3 p3;
  attribute vec3 p4;
  attribute float aRand;
  attribute float aCluster;

  uniform float uState;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uMotion;

  varying vec3 vColor;
  varying float vAlpha;

  const vec3 INK   = vec3(0.067, 0.075, 0.082);
  const vec3 DEEP  = vec3(0.090, 0.290, 0.439);
  const vec3 SKY   = vec3(0.549, 0.812, 1.000);
  const vec3 BROWN = vec3(0.573, 0.451, 0.365);
  const vec3 WHITE = vec3(1.0);

  vec3 posAt(float k) {
    if (k < 0.5) return p0;
    if (k < 1.5) return p1;
    if (k < 2.5) return p2;
    if (k < 3.5) return p3;
    return p4;
  }

  vec3 colorAt(float k, vec3 p) {
    if (k < 0.5) {
      // raw: mostly ink, a few coloured outliers
      if (aRand > 0.94) return BROWN;
      if (aRand > 0.88) return DEEP;
      return INK;
    }
    if (k < 1.5) {
      // explore: a scan plane sweeps across the lattice
      float scan = smoothstep(0.22, 0.0, abs(p.x - sin(uTime * 0.45) * 1.5));
      return mix(DEEP, SKY, scan);
    }
    if (k < 2.5) {
      if (aCluster < 0.5) return DEEP;
      if (aCluster < 1.5) return SKY * 0.92;
      if (aCluster < 2.5) return BROWN;
      return INK;
    }
    if (k < 3.5) {
      float h = clamp(p.y * 0.7 + 0.5, 0.0, 1.0);
      return mix(DEEP, SKY, h);
    }
    float t = clamp(p.x / 4.6 + 0.5, 0.0, 1.0);
    return mix(SKY * 0.85, WHITE, t);
  }

  float sizeAt(float k) {
    if (k < 0.5) return mix(0.6, 2.1, aRand * aRand);
    if (k < 1.5) return 1.0;
    if (k < 2.5) return 1.15;
    if (k < 3.5) return 0.95;
    return 1.1;
  }

  void main() {
    float s = clamp(uState, 0.0, 4.0);
    float i = min(floor(s), 3.0);
    float f = s - i;
    // staggered morph: each point leaves at its own moment
    float d = aRand * 0.45;
    float m = smoothstep(d, d + 0.55, f);

    vec3 a = posAt(i);
    vec3 b = posAt(i + 1.0);
    vec3 pos = mix(a, b, m);

    // gentle drift, strongest while the data is still raw
    float rawness = 1.0 - smoothstep(0.0, 1.0, s);
    float drift = (0.018 + 0.05 * rawness) * uMotion;
    pos += vec3(
      sin(uTime * 0.55 + aRand * 41.0),
      cos(uTime * 0.47 + aRand * 29.0),
      sin(uTime * 0.39 + aRand * 17.0)
    ) * drift;

    vColor = mix(colorAt(i, a), colorAt(i + 1.0, b), m);
    float size = mix(sizeAt(i), sizeAt(i + 1.0), m);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * size * uPixelRatio * (8.0 / -mv.z);
    vAlpha = 0.92;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.36, d) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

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
    const maxDpr = mobile ? 1.5 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 8);

    const f = buildFormations(mobile ? 11 : 14);
    const geometry = new BufferGeometry();
    // "position" is required by three; the shader reads p0–p4 instead
    geometry.setAttribute("position", new BufferAttribute(f.positions[0], 3));
    f.positions.forEach((p, i) => geometry.setAttribute(`p${i}`, new BufferAttribute(p, 3)));
    geometry.setAttribute("aRand", new BufferAttribute(f.rand, 1));
    geometry.setAttribute("aCluster", new BufferAttribute(f.cluster, 1));
    geometry.boundingSphere = new Sphere(new Vector3(), 6);

    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uState: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: mobile ? 5.5 : 6.5 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uOpacity: { value: 1 },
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

    let aspect = 1;
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const frames = mobile ? mobileKeyframes : desktopKeyframes;
    const s = sampleKeyframes(frames, fieldStore.progress);
    const clock = new Timer();
    clock.connect(document);
    let raf = 0;
    let visible = !document.hidden;

    const tick = () => {
      raf = 0;
      clock.update();
      const delta = Math.min(clock.getDelta(), 0.1);
      const target = sampleKeyframes(frames, fieldStore.progress);
      // reduced motion: jump straight to the target, no easing
      const k = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.2);
      s.state += (target.state - s.state) * k;
      s.x += (target.x - s.x) * k;
      s.y += (target.y - s.y) * k;
      s.scale += (target.scale - s.scale) * k;
      s.opacity += (target.opacity - s.opacity) * k;

      const u = material.uniforms;
      u.uState.value = s.state;
      if (!reducedMotion) u.uTime.value = clock.getElapsed();
      u.uOpacity.value = s.opacity;

      // keep horizontal offsets inside narrower viewports
      const aspectFit = Math.min(1, aspect / 1.78);
      group.position.set(s.x * aspectFit, s.y, 0);
      group.scale.setScalar(s.scale * (mobile ? 1 : Math.max(0.78, aspectFit)));

      if (!reducedMotion) {
        // slow turn, settling once the data has become a line
        const spin = 1 - Math.min(1, Math.max(0, s.state - 3));
        group.rotation.y += delta * 0.07 * spin;
        group.rotation.y *= 1 - (1 - spin) * 0.04;
        tilt.rotation.x += (fieldStore.pointer.y * 0.18 - tilt.rotation.x) * 0.05;
        tilt.rotation.y += (fieldStore.pointer.x * 0.28 - tilt.rotation.y) * 0.05;
      }

      renderer.render(scene, camera);
      if (visible) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && !raf) {
        clock.reset();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onLost = (e: Event) => {
      e.preventDefault();
      onFail?.();
    };
    renderer.domElement.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      clock.dispose();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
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
