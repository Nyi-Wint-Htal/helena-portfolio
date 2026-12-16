/**
 * Point formations for the data field. Every formation has the same point
 * count, so the shader can morph point i from one formation to the next.
 *
 *   0  Raw data   — an unsorted, noisy cloud with outliers
 *   1  Explore    — the same points arranged on a lattice (structured)
 *   2  Pattern    — four clusters emerge
 *   3  Model      — a smooth surface fitted through the data
 *   4  Insight    — one clear line, fuzzy at the start, certain at the end
 */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Formations = {
  count: number;
  positions: Float32Array[]; // 5 formations, xyz each
  rand: Float32Array;
  cluster: Float32Array;
};

export function buildFormations(gridSide: number): Formations {
  const N = gridSide ** 3;
  const rnd = mulberry32(20291);
  const gauss = () => {
    const u = Math.max(rnd(), 1e-6);
    const v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  const raw = new Float32Array(N * 3);
  const grid = new Float32Array(N * 3);
  const clusters = new Float32Array(N * 3);
  const surface = new Float32Array(N * 3);
  const line = new Float32Array(N * 3);
  const rand = new Float32Array(N);
  const cluster = new Float32Array(N);

  // Shuffle order so neighbouring indices don't stay neighbours across formations
  const order = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const centers = [
    [-1.25, 0.75, 0.1],
    [1.15, 0.85, -0.35],
    [-0.55, -0.95, 0.4],
    [1.2, -0.75, 0.15],
  ];
  const weights = [0.34, 0.27, 0.24, 0.15];
  const spreads = [0.42, 0.34, 0.38, 0.22];

  const S = Math.ceil(Math.sqrt(N));
  const tilt = 0.62;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const spacing = 2.7 / (gridSide - 1);

  for (let i = 0; i < N; i++) {
    const k = i * 3;
    rand[i] = rnd();

    // 0 — raw: anisotropic skewed blob + uniform outliers
    if (rnd() < 0.14) {
      raw[k] = (rnd() - 0.5) * 5.2;
      raw[k + 1] = (rnd() - 0.5) * 3.6;
      raw[k + 2] = (rnd() - 0.5) * 3.0;
    } else {
      const g = gauss();
      raw[k] = g * 1.05 + Math.abs(gauss()) * 0.35;
      raw[k + 1] = gauss() * 0.7 + g * 0.18;
      raw[k + 2] = gauss() * 0.75;
    }

    // 1 — grid lattice (via shuffled index)
    const o = order[i];
    const gx = o % gridSide;
    const gy = Math.floor(o / gridSide) % gridSide;
    const gz = Math.floor(o / (gridSide * gridSide));
    grid[k] = (gx - (gridSide - 1) / 2) * spacing;
    grid[k + 1] = (gy - (gridSide - 1) / 2) * spacing;
    grid[k + 2] = (gz - (gridSide - 1) / 2) * spacing;

    // 2 — clusters
    let r = rnd();
    let c = 0;
    while (c < 3 && r > weights[c]) {
      r -= weights[c];
      c++;
    }
    cluster[i] = c;
    clusters[k] = centers[c][0] + gauss() * spreads[c];
    clusters[k + 1] = centers[c][1] + gauss() * spreads[c] * 0.85;
    clusters[k + 2] = centers[c][2] + gauss() * spreads[c];

    // 3 — fitted surface, tilted toward the viewer
    const u = (i % S) / (S - 1) - 0.5;
    const v = Math.floor(i / S) / (S - 1) - 0.5;
    const x = u * 4.2;
    const z = v * 4.2;
    const y = 0.42 * Math.sin(x * 1.25) * Math.cos(z * 1.05) + 0.14 * x;
    surface[k] = x;
    surface[k + 1] = y * ct - z * st;
    surface[k + 2] = y * st + z * ct;

    // 4 — insight: a rising curve whose uncertainty narrows to a line
    const t = i / (N - 1);
    const spread = 0.42 * (1 - t) ** 2.2 + 0.012;
    line[k] = (t - 0.5) * 4.6 + gauss() * spread * 0.5;
    line[k + 1] = -0.95 + 1.85 * t ** 1.7 + gauss() * spread;
    line[k + 2] = gauss() * spread;
  }

  return { count: N, positions: [raw, grid, clusters, surface, line], rand, cluster };
}
