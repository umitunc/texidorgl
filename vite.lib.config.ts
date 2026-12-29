import fs from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pkg = JSON.parse(
  fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')
) as { version: string };

export default defineConfig({
  plugins: [react()],
  define: {
    __TEXIDORGL_VERSION__: JSON.stringify(pkg.version),
  },
  publicDir: false,
  build: {
    outDir: 'dist/lib',
    emptyOutDir: false,
    sourcemap: true,
    lib: {
      entry: resolve(import.meta.dirname, 'src/editor/index.ts'),
      name: 'TexidorGL',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'texidorgl.js' : 'texidorgl.cjs'),
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'mermaid', 'yjs', 'lucide-react'],
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'texidorgl.css';
          }
          return assetInfo.name || '[name][extname]';
        },
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
        },
      },
    },
  },
});
