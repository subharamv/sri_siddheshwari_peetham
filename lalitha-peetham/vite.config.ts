import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

// Unique per build. Baked into the bundle and also written to /version.json, so an open tab
// can tell when a newer build has gone live (see src/updateCheck.ts).
const APP_VERSION = new Date().toISOString();

const versionFile = (): Plugin => ({
  name: 'emit-version-json',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: APP_VERSION }) });
  },
});

// PWA service worker: fills pwa/sw.template.js with this build's version and its JS/CSS files,
// so each deploy ships a new worker that precaches the new shell and drops the old one.
const pwaServiceWorker = (): Plugin => ({
  name: 'emit-pwa-sw',
  apply: 'build',
  generateBundle(_opts, bundle) {
    const precache = Object.keys(bundle).filter(f => /^assets\/.*\.(js|css)$/.test(f)).map(f => `/${f}`);
    const source = readFileSync(resolve(__dirname, 'pwa/sw.template.js'), 'utf8')
      .replace('__SW_VERSION__', JSON.stringify(APP_VERSION))
      .replace('__SW_PRECACHE__', JSON.stringify(precache));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  },
});

// Standalone Sri Lalitha Peetham site. Build output is served by the Worker in ./worker.
export default defineConfig({
  root: __dirname,
  appType: 'spa',
  define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
  plugins: [react(), tailwindcss(), versionFile(), pwaServiceWorker()],
  build: { outDir: 'dist', emptyOutDir: true },
  server: {
    port: 3100,
    // Proxy the API to `wrangler dev` (port 8787) during frontend development.
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
});
