/**
 * Point formations for the data field. Every formation has the same point
 * count, so the shader can morph point i from one formation to the next.
 *
 *   0  Raw        — an unsorted, noisy cloud with outliers
 *   1  Database   — three stacked cylinders whose sides are rows of records
 *   2  Table      — rows and columns; some rows match a query
 *   3  Pattern    — four clusters emerge
 *   4  Model      — a smooth surface fitted through the data
 *   5  Insight    — one clear line, fuzzy at the start, certain at the end
 */

export const FORMATION_COUNT = 6;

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

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type Formations = {
  count: number;
  positions: Float32Array[];
  rand: Float32Array;
  cluster: Float32Array;
  /** x: database role (1 = rim), y: table role (0 row, 1 matching row, 2 header) */
  meta: Float32Array;
};

export function buildFormations(count: number): Formations {
  const N = count;
  const rnd = mulberry32(20291);
  const gauss = () => {
    const u = Math.max(rnd(), 1e-6);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
  };

  const pos = Array.from({ length: FORMATION_COUNT }, () => new Float32Array(N * 3));
  const [raw, db, table, clusters, surface, line] = pos;
  const rand = new Float32Array(N);
  const cluster = new Float32Array(N);
  const meta = new Float32Array(N * 2);

  // database geometry
  const R = 1.4;
  const H = 0.5;
  const GAP = 0.36;
  const RECORD_LINES = 3;

  // table geometry: columns × rows, scaled to the point budget
  const COLS = 6;
  const ROWS = 11; // body rows
  const tableW = 4.2;
  const tableH = 2.7;
  const cellW = tableW / COLS;
  const cellH = tableH / (ROWS + 1);

  const centers = [
    [-1.2, 0.7, 0.1],
    [1.1, 0.8, -0.35],
    [-0.5, -0.9, 0.4],
    [1.15, -0.7, 0.15],
  ];
  const weights = [0.34, 0.27, 0.24, 0.15];
  const spreads = [0.4, 0.33, 0.36, 0.22];

  const S = Math.ceil(Math.sqrt(N));

  for (let i = 0; i < N; i++) {
    const k = i * 3;
    rand[i] = rnd();

    // 0 — raw cloud
    if (rnd() < 0.14) {
      raw[k] = (rnd() - 0.5) * 4.6;
      raw[k + 1] = (rnd() - 0.5) * 3.2;
      raw[k + 2] = (rnd() - 0.5) * 2.6;
    } else {
      const g = gauss();
      raw[k] = g * 0.95 + Math.abs(gauss()) * 0.3;
      raw[k + 1] = gauss() * 0.62 + g * 0.16;
      raw[k + 2] = gauss() * 0.7;
    }

    // 1 — database: the familiar icon. Three stacked disks drawn as front
    //     arcs and side edges, records as lines, and a full lid on top.
    {
      const c = i % 3;
      const yc = (c - 1) * (H + GAP);
      const r = rnd();
      const front = rnd() * Math.PI; // z > 0: the half facing the camera
      let a = front;
      let y: number;
      let radius = R;
      let rim = 1;
      if (c === 2 && r < 0.3) {
        // lid: a full ellipse plus faint inner rings
        a = rnd() * Math.PI * 2;
        radius = rnd() < 0.7 ? R : (R * (1 + Math.floor(rnd() * 3))) / 4;
        y = yc + H / 2;
      } else if (r < 0.55) {
        // bottom edge and top edge of the disk, front half only
        y = yc + (rnd() < 0.62 ? -H / 2 : H / 2);
      } else if (r < 0.68) {
        // left and right silhouette
        a = rnd() < 0.5 ? 0 : Math.PI;
        y = yc - H / 2 + rnd() * H;
      } else {
        // records: broken horizontal lines across the front
        const l = Math.floor(rnd() * RECORD_LINES);
        y = yc - H / 2 + ((l + 1) / (RECORD_LINES + 1)) * H;
        const seg = Math.floor(rnd() * 14);
        a = ((seg + rnd() * 0.7) / 14) * Math.PI;
        rim = 0;
      }
      db[k] = Math.cos(a) * radius;
      db[k + 1] = y;
      db[k + 2] = Math.sin(a) * radius;
      meta[i * 2] = rim;
    }

    // 2 — table: header + rows of cell values
    {
      const cells = COLS * (ROWS + 1);
      const cell = i % cells;
      const row = Math.floor(cell / COLS); // 0 = header
      const col = cell % COLS;
      const valueW = row === 0 ? cellW * 0.55 : cellW * (0.22 + 0.55 * hash(row, col));
      table[k] = -tableW / 2 + col * cellW + cellW * 0.12 + rnd() * valueW;
      table[k + 1] = tableH / 2 - row * cellH - cellH / 2 + (rnd() - 0.5) * 0.03;
      if (row === 0 && rnd() < 0.35) {
        // rule under the header
        table[k] = -tableW / 2 + rnd() * tableW;
        table[k + 1] = tableH / 2 - cellH * 1.02;
      }
      table[k + 2] = (rnd() - 0.5) * 0.02;
      meta[i * 2 + 1] = row === 0 ? 2 : hash(row, 7.3) < 0.3 ? 1 : 0;
    }

    // 3 — clusters
    {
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
    }

    // 4 — fitted surface, tilted toward the viewer
    {
      const tilt = 0.62;
      const u = (i % S) / (S - 1) - 0.5;
      const v = Math.floor(i / S) / (S - 1) - 0.5;
      const x = u * 4.0;
      const z = v * 4.0;
      const y = 0.42 * Math.sin(x * 1.25) * Math.cos(z * 1.05) + 0.14 * x;
      surface[k] = x;
      surface[k + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
      surface[k + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
    }

    // 5 — insight: a rising curve whose uncertainty narrows to a line
    {
      const t = i / (N - 1);
      const spread = 0.4 * (1 - t) ** 2.2 + 0.012;
      line[k] = (t - 0.5) * 4.4 + gauss() * spread * 0.5;
      line[k + 1] = -0.9 + 1.8 * t ** 1.7 + gauss() * spread;
      line[k + 2] = gauss() * spread;
    }
  }

  return { count: N, positions: pos, rand, cluster, meta };
}

/** How each formation is framed: base scale, rotation, and how much it sways. */
export const framing = [
  { scale: 1.05, rotX: 0.0, rotY: 0.0, sway: 0.5 }, // raw
  { scale: 1.1, rotX: 0.42, rotY: 0.0, sway: 0.22 }, // database
  { scale: 1.32, rotX: -0.16, rotY: 0.2, sway: 0.06 }, // table
  { scale: 1.0, rotX: 0.0, rotY: 0.0, sway: 0.4 }, // clusters
  { scale: 1.0, rotX: 0.0, rotY: -0.2, sway: 0.3 }, // surface
  { scale: 1.18, rotX: 0.0, rotY: 0.0, sway: 0.0 }, // insight
];
