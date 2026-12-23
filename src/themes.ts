/** A colour in light mode, then in dark mode. */
export type Pair = [light: string, dark: string];

export interface Palette {
  /** The background. */
  paper: Pair;
  /** Behind code and callouts. */
  wash: Pair;
  /** Behind the search box. */
  fill: Pair;
  /** Text, and the heavy strokes. */
  ink: Pair;
  /** Quieter text: dates, descriptions, comments in code. */
  soft: Pair;
  /** Thin rules. */
  line: Pair;
  /** Links under the pointer, and keywords in code. */
  accent: Pair;
  /** Warnings and errors, and constants in code. */
  alert: Pair;
  /** Strings in code. With accent and alert, the colours used in line art. */
  tint: Pair;
  /** Highlighted text. */
  mark: Pair;
}

export const themes = {
  /** Black ink on white paper, with a pencil each of blue, red and yellow. */
  paper: {
    paper: ['#fdfdfe', '#141517'],
    wash: ['#f4f5f6', '#1c1d20'],
    fill: ['#eceef0', '#25272b'],
    ink: ['#17181a', '#e6e7e9'],
    soft: ['#63666c', '#989ba2'],
    line: ['#dfe1e4', '#303237'],
    accent: ['#1f4fd0', '#86a5ff'],
    alert: ['#c9302c', '#ff8078'],
    tint: ['#806000', '#dcb53c'],
    mark: ['#ffeb9c', '#57480f'],
  },
  /** Yves Klein: his blue, with the rose and the gold leaf he set beside it. */
  ultramarine: {
    paper: ['#f2f4fd', '#0c1150'],
    wash: ['#e7ebfb', '#141a63'],
    fill: ['#dce2f9', '#1d2474'],
    ink: ['#0d1466', '#eef0ff'],
    soft: ['#4d558f', '#a9b1ec'],
    line: ['#c9d1f3', '#2e368c'],
    accent: ['#b8155f', '#ffc845'],
    alert: ['#b3261e', '#ff9d9d'],
    tint: ['#7a5600', '#ff9fd0'],
    mark: ['#ffdf80', '#59317c'],
  },
  /** Song dynasty celadon: grey-green glaze, and iron showing through at the rim. */
  celadon: {
    paper: ['#edf3ee', '#10201c'],
    wash: ['#e1ebe4', '#172b26'],
    fill: ['#d5e3da', '#1f3831'],
    ink: ['#12302a', '#e0ede6'],
    soft: ['#48655c', '#93b3a6'],
    line: ['#c3d5ca', '#2b483f'],
    accent: ['#97400f', '#f0a36b'],
    alert: ['#a82a2a', '#ff9186'],
    tint: ['#0d6a5c', '#7fd8bd'],
    mark: ['#f3dc9c', '#3d3a12'],
  },
  /** Risograph printing: teal and fluorescent pink, slightly out of register. */
  riso: {
    paper: ['#f8fafa', '#0f2230'],
    wash: ['#edf3f4', '#162d3e'],
    fill: ['#e1ebed', '#1e394c'],
    ink: ['#0b3c49', '#e4f3f5'],
    soft: ['#4a6b75', '#93b4c0'],
    line: ['#cddde0', '#2a475b'],
    accent: ['#d0124f', '#ff86a6'],
    alert: ['#a93a00', '#ffa06b'],
    tint: ['#00707a', '#5fdccb'],
    mark: ['#ffe6eb', '#552440'],
  },
  /** Hilma af Klint's The Ten Largest: lilac grounds under orange, rose and yellow. */
  lilac: {
    paper: ['#f5f0f9', '#1e142b'],
    wash: ['#ece4f3', '#291c3a'],
    fill: ['#e2d7ed', '#35264a'],
    ink: ['#2d1a45', '#f0e8f8'],
    soft: ['#685580', '#b19fc8'],
    line: ['#d6c8e3', '#443359'],
    accent: ['#b04300', '#ffa861'],
    alert: ['#b01e55', '#ff8fb0'],
    tint: ['#5b3fc0', '#e5cc62'],
    mark: ['#ffe59c', '#4a3216'],
  },
  /** Rothko's Seagram murals: maroon and oxblood, lit from behind by orange. */
  oxblood: {
    paper: ['#faf0f0', '#270c12'],
    wash: ['#f3e4e4', '#34131a'],
    fill: ['#ecd7d8', '#431b23'],
    ink: ['#430d18', '#fbe6e0'],
    soft: ['#7d4c53', '#cf9d9c'],
    line: ['#e3c8ca', '#56262f'],
    accent: ['#b3380a', '#ff9a57'],
    alert: ['#b5123f', '#ff8d9c'],
    tint: ['#74490a', '#eebf6a'],
    mark: ['#ffd9a8', '#6d3214'],
  },
} satisfies Record<string, Palette>;

export type ThemeName = keyof typeof themes;

/** The theme's colours as CSS variables, with any the owner has replaced. */
export function themeColours(name: ThemeName = 'paper', own: Partial<Palette> = {}): Palette {
  if (!Object.hasOwn(themes, name)) {
    throw new Error(`jotdown.config.ts: there is no theme called "${name}". Choose from ${Object.keys(themes).join(', ')}.`);
  }
  const palette: Palette = { ...themes[name], ...own };
  for (const [key, pair] of Object.entries(palette)) {
    if (!Object.hasOwn(themes.paper, key)) {
      throw new Error(`jotdown.config.ts: there is no colour called "${key}". Choose from ${Object.keys(themes.paper).join(', ')}.`);
    }
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new Error(`jotdown.config.ts: "${key}" needs two colours, for light and dark: ['#ffffff', '#000000'].`);
    }
  }
  return palette;
}

export const toCss = (palette: Palette) =>
  `:root{${Object.entries(palette)
    .map(([key, [light, dark]]) => `--${key}:light-dark(${light},${dark})`)
    .join(';')}}`;
