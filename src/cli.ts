import fs from 'node:fs/promises';
import path from 'node:path';
import { watch } from 'chokidar';
import config from '../jotdown.config';
import { contentDir, distDir } from './build/paths';
import { serve } from './build/server';
import { basePath, buildSite, type Built } from './build/site';
import type { Output } from './types';

const PORT = Number(process.env.PORT) || 4321;

function report({ site, broken }: Built, started: number) {
  console.log(`${site.pages.length} pages in ${Math.round(performance.now() - started)} ms`);
  for (const b of broken) console.warn(`  broken link  ${b}`);
}

async function build() {
  const started = performance.now();
  const built = await buildSite(config);
  await fs.rm(distDir, { recursive: true, force: true });
  for (const [file, output] of built.files) {
    const to = path.join(distDir, file);
    await fs.mkdir(path.dirname(to), { recursive: true });
    if (typeof output === 'object' && 'from' in output) await fs.copyFile(output.from, to);
    else await fs.writeFile(to, output);
  }
  // GitHub Pages would otherwise run Jekyll, which drops folders that start with an underscore.
  await fs.writeFile(path.join(distDir, '.nojekyll'), '');
  report(built, started);
  if (!process.env.SITE_URL && config.url.includes('localhost')) {
    console.log('Feeds and canonical links point at localhost. Set `url` in jotdown.config.ts before publishing.');
  }
}

async function dev() {
  let files = new Map<string, Output>();
  const rebuild = async () => {
    const started = performance.now();
    try {
      const built = await buildSite(config, { minify: false });
      files = built.files;
      report(built, started);
    } catch (err) {
      console.error(`Build failed, still serving the last good version.\n  ${(err as Error).message}`);
    }
  };
  await rebuild();
  const server = await serve(() => files, { base: basePath(config), port: PORT, live: true });
  console.log(`\n  ${server.url}\n`);

  // One build at a time; changes that arrive during a build trigger one more.
  let timer: NodeJS.Timeout | undefined;
  let queue = Promise.resolve();
  watch([contentDir, 'src/client', 'src/styles'], { ignoreInitial: true, ignored: /(^|[/\\])\.[^/\\]/ }).on('all', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      queue = queue.then(rebuild).then(server.reload);
    }, 80);
  });
}

async function preview() {
  const files = new Map<string, Output>();
  for (const e of await fs.readdir(distDir, { recursive: true, withFileTypes: true }).catch(() => [])) {
    if (!e.isFile()) continue;
    const abs = path.join(e.parentPath, e.name);
    files.set(path.relative(distDir, abs).split(path.sep).join('/'), { from: abs });
  }
  if (!files.size) throw new Error('Nothing to preview. Run `npm run build` first.');
  const server = await serve(() => files, { base: basePath(config), port: PORT, live: false });
  console.log(server.url);
}

const commands: Record<string, () => Promise<void>> = { build, dev, preview };
const run = commands[process.argv[2] ?? ''];
if (!run) {
  console.error('Usage: tsx src/cli.ts <dev|build|preview>');
  process.exit(1);
}
run().catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
