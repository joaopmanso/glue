// The app's icons (ADR 0212): mobile/app/icon.svg rendered at 1024 × 1024 by Edge, then `cargo tauri icon` makes
// every size into src-tauri/icons (its ios/ folder is the AppIcon set `tauri ios build` copies in). Run from the repo: node mobile/scripts/icon.mjs
import { chromium } from '@playwright/test';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..', 'app');
const svg = readFileSync(join(app, 'icon.svg'), 'utf8');
const dir = mkdtempSync(join(tmpdir(), 'glue-icon-'));
const png = join(dir, 'icon.png');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  await page.setContent(`<style>html,body{margin:0}svg{display:block}</style>${svg}`);
  await page.locator('svg').screenshot({ path: png, omitBackground: false });
} finally { await browser.close(); }
// The repo's own Tauri CLI (package.json), so no cargo-tauri is needed on Windows.
execFileSync('npx', ['tauri', 'icon', png, '-o', join(app, 'src-tauri', 'icons')], { cwd: join(app, 'src-tauri'), stdio: 'inherit', shell: true });
rmSync(dir, { recursive: true, force: true });
