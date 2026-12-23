/**
 * Thumbnails for the grid view: line art generated from a seed. The same seed always gives the
 * same picture, so a note keeps its thumbnail from one build to the next.
 */
const W = 320;
const H = 200;

type Random = () => number;
type Point = [number, number];

/** FNV-1a into mulberry32: small, and well mixed even for similar seeds. */
function randomFrom(seed: string): Random {
  let a = 2166136261;
  for (const c of seed) a = Math.imul(a ^ c.codePointAt(0)!, 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => String(Math.round(v * 10) / 10);
const at = ([x, y]: Point) => `${n(x)} ${n(y)}`;
const range = <T,>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i));

/** A soft curve steered by the given points. */
function curve(points: Point[]): string {
  let d = `M${at(points[0]!)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, q] = [points[i]!, points[i + 1]!];
    d += `Q${at(p)} ${at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])}`;
  }
  return `${d}L${at(points.at(-1)!)}`;
}

const circle = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;

/** Each style returns a list of strokes; one of them is picked out in colour. */
const STYLES: ((r: Random) => string[])[] = [
  function hills(r) {
    const [f1, f2, p1, p2] = [1 + r() * 2, 3 + r() * 3, r() * 6, r() * 6];
    const peak = 0.3 + r() * 0.4;
    return range(15, (i) =>
      curve(
        range(13, (j) => {
          const x = j / 12;
          const swell = Math.exp(-(((x - peak) / 0.24) ** 2));
          const wave = Math.sin(x * f1 * 6 + p1 + i * 0.32) + 0.6 * Math.sin(x * f2 * 6 + p2 - i * 0.45);
          return [x * W, 38 + i * 10.5 - swell * (14 + wave * 15)];
        }),
      ),
    );
  },
  function rings(r) {
    const angle = r() * Math.PI * 2;
    const drift = 2 + r() * 3.4;
    const [x, y] = [W * (0.35 + r() * 0.3), H * (0.4 + r() * 0.2)];
    return range(17, (i) => circle(x + Math.cos(angle) * drift * i, y + Math.sin(angle) * drift * i, 5 + i * 7));
  },
  function turning(r) {
    const sides = 3 + Math.floor(r() * 4);
    const twist = (0.06 + r() * 0.1) * (r() < 0.5 ? -1 : 1);
    const start = r() * Math.PI;
    return range(20, (i) => {
      const size = 150 * 0.87 ** i;
      const corner = (k: number): Point => {
        const a = start + twist * i + (k / sides) * Math.PI * 2;
        return [W / 2 + Math.cos(a) * size, H / 2 + Math.sin(a) * size];
      };
      return `M${range(sides, (k) => at(corner(k))).join('L')}Z`;
    });
  },
  function pendulum(r) {
    const a = 2 + Math.floor(r() * 2);
    const b = a + 1;
    const [p, q] = [r() * 6, r() * 6];
    const detune = 0.012 + r() * 0.02;
    const points = range(190, (i): Point => {
      const t = i * 0.19;
      const fade = Math.exp(-t * 0.024);
      return [W / 2 + 142 * fade * Math.sin((a + detune) * t + p), H / 2 + 86 * fade * Math.sin(b * t + q)];
    });
    // In pieces, so that only a stretch of the line takes the colour.
    return range(9, (i) => curve(points.slice(i * 21, i * 21 + 22)));
  },
  function strings(r) {
    const pins = range(4, (): Point => [r() * W, r() * H]);
    pins[0]![0] = 14 + r() * 30;
    pins[1]![0] = W / 2 - r() * 70;
    pins[2]![0] = W / 2 + r() * 70;
    pins[3]![0] = W - 14 - r() * 30;
    // The rails run in opposite directions, so the strings always cross.
    pins[0]![1] = 12;
    pins[1]![1] = H - 12;
    pins[2]![1] = H - 12;
    pins[3]![1] = 12;
    const along = (p: Point, q: Point, t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    return range(34, (i) => `M${at(along(pins[0]!, pins[1]!, i / 33))}L${at(along(pins[2]!, pins[3]!, i / 33))}`);
  },
  function maze(r) {
    const s = 40;
    const h = s / 2;
    return range((W / s) * (H / s), (i) => {
      const [x, y] = [(i % (W / s)) * s, Math.floor(i / (W / s)) * s];
      return r() < 0.5
        ? `M${x + h} ${y}a${h} ${h} 0 0 1-${h} ${h}M${x + s} ${y + h}a${h} ${h} 0 0 0-${h} ${h}`
        : `M${x + h} ${y}a${h} ${h} 0 0 0 ${h} ${h}M${x} ${y + h}a${h} ${h} 0 0 1 ${h} ${h}`;
    });
  },
];

const ACCENTS = ['accent', 'alert', 'tint'];

export function LineArt({ seed }: { seed: string }) {
  const r = randomFrom(seed);
  const strokes = STYLES[Math.floor(r() * STYLES.length)]!(r);
  const picked = Math.floor(r() * strokes.length);
  const accent = ACCENTS[Math.floor(r() * ACCENTS.length)];
  return (
    <svg className="art" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <path d={strokes.filter((_, i) => i !== picked).join('')} />
      <path className={accent} d={strokes[picked]} />
    </svg>
  );
}
