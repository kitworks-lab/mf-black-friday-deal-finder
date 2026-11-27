import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const PROJECT_ROOT = fileURLToPath(new URL('.', import.meta.url));
const SCREENSHOT_LIMIT_BYTES = 256 * 1024;
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function resolveOutputDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
}

function assertSiteReady(): string[] {
  const indexPath = join(PROJECT_ROOT, 'app', 'index.html');
  const shotsDir = join(PROJECT_ROOT, 'screenshots');
  if (!existsSync(indexPath)) throw new Error('Missing app/index.html');
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) throw new Error('Missing screenshots/ directory');

  const screenshots = readdirSync(shotsDir).filter((name) => /\.(?:jpe?g|png|webp)$/i.test(name)).sort();
  if (!screenshots.length) throw new Error('screenshots/ has no images');
  for (const name of screenshots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > SCREENSHOT_LIMIT_BYTES) throw new Error(`${name} is ${size} bytes; limit is ${SCREENSHOT_LIMIT_BYTES}`);
  }
  return screenshots;
}

function copyEntryTrees(outputDir: string): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(PROJECT_ROOT, 'app'), join(outputDir, 'app'), { recursive: true });
  cpSync(join(PROJECT_ROOT, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

function emitDossier(outputDir: string): void {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, DOSSIER_LIMITS));
}

function printSummary(outputDir: string, screenshots: string[]): void {
  const dossierBytes = statSync(join(outputDir, 'dossier.json')).size;
  console.log(`dossier.json: ${dossierBytes} bytes; screenshots: ${screenshots.length}`);
}

const outputDir = resolveOutputDir();
const screenshots = assertSiteReady();
copyEntryTrees(outputDir);
emitDossier(outputDir);
printSummary(outputDir, screenshots);
