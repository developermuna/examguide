import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

function collectAssetPaths(dir: string, baseDir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectAssetPaths(full, baseDir, out);
    } else if (/\.(js|css|woff2?)$/i.test(entry.name)) {
      const rel = `/${path.relative(baseDir, full).replace(/\\/g, '/')}`;
      out.push(rel);
    }
  }
  return out;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(configDir, 'dist');
          const srcAssets = path.resolve(configDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      // Inject all built JS/CSS/font chunks and any static PDFs into dist/sw.js for full offline availability
      {
        name: 'inject-sw-precache',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(configDir, 'dist');
          const swPath = path.join(distDir, 'sw.js');
          if (!fs.existsSync(swPath)) return;
          const assets = collectAssetPaths(path.join(distDir, 'assets'), distDir);
          const staticPdfs: string[] = [];
          const walkPdfs = (dir: string) => {
            if (!fs.existsSync(dir)) return;
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) walkPdfs(full);
              else if (/\.pdf$/i.test(entry.name)) {
                staticPdfs.push(`/${path.relative(distDir, full).replace(/\\/g, '/')}`);
              }
            }
          };
          walkPdfs(distDir);
          const swContent = fs.readFileSync(swPath, 'utf-8');
          const stamp = Date.now().toString(36);
          const updated = swContent
            .replace("const CACHE_VERSION = 'v3';", `const CACHE_VERSION = 'v3-${stamp}';`)
            .replace('/* __EXAMGUID_PRECACHE__ */ []', JSON.stringify(assets))
            .replace('/* __EXAMGUID_PDF_PRECACHE__ */ []', JSON.stringify(staticPdfs));
          fs.writeFileSync(swPath, updated, 'utf-8');
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(configDir, '.'),
      },
    },
    build: {
      target: 'es2020',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (
                id.includes('react-dom') ||
                id.includes('/react/') ||
                id.includes('scheduler')
              ) {
                return 'react-vendor';
              }
              if (id.includes('jspdf')) {
                return 'pdf-vendor';
              }
              if (id.includes('lucide-react')) {
                return 'icons-vendor';
              }
              if (
                id.includes('react-markdown') ||
                id.includes('remark') ||
                id.includes('unified') ||
                id.includes('micromark') ||
                id.includes('mdast')
              ) {
                return 'markdown-vendor';
              }
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
