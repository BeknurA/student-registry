import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type Plugin } from 'vitest/config';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * `measure/variants/<name>` holds files that replace files of the initial version.
 * Each variant adds one technique, which shows what that technique does alone.
 */
function variant(name: string): Plugin {
  return {
    name: 'variant',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!source.startsWith('./') || !importer) return null;
      for (const ending of ['.tsx', '.ts']) {
        const file = at(`./measure/variants/${name}/${source.slice(2)}${ending}`);
        if (existsSync(file)) return file;
      }
      return this.resolve(at(`./initial/src/${source.slice(2)}`), importer, { skipSelf: true });
    },
  };
}

export default defineConfig(({ mode }) => {
  const isVersion = mode === 'initial' || mode === 'optimized';
  const isVariant = existsSync(at(`./measure/variants/${mode}`));
  const profiling = process.env.PROFILING === '1';

  return {
    root: isVersion || !isVariant ? at(mode === 'optimized' ? './optimized' : './initial') : at('./initial'),
    publicDir: at('./public'),
    // Separate caches let both versions run in development mode at the same time.
    cacheDir: at(`./node_modules/.vite-${mode}`),
    plugins: [
      react(),
      isVariant && variant(mode),
      process.env.REPORT === '1' && visualizer({ filename: at(`./measure/results/bundle-${mode}.html`), gzipSize: true, title: `Bundle: ${mode}` }),
    ],
    resolve: {
      alias: [
        { find: '@shared', replacement: at('./shared') },
        // The profiling build of React lets React DevTools record a production bundle.
        ...(profiling ? [{ find: /^react-dom\/client$/, replacement: 'react-dom/profiling' }] : []),
      ],
    },
    esbuild: { keepNames: profiling },
    build: {
      outDir: at(`./dist/${mode}${profiling ? '-profiling' : ''}`),
      emptyOutDir: true,
      chunkSizeWarningLimit: 2000,
      ...(profiling ? { minify: false as const } : {}),
    },
    test: {
      root: at('.'),
      environment: 'jsdom',
      setupFiles: [at('./tests/setup.ts')],
      include: ['tests/**/*.test.{ts,tsx}'],
    },
  };
});
