import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// «demo»: genera un único index.html autocontenido (fuentes e iconos incluidos)
// para publicarlo como demo online. El modo normal genera la build habitual.
export default defineConfig(({ mode }) => ({
  plugins: mode === 'demo' ? [react(), viteSingleFile()] : [react()],
  build: mode === 'demo'
    ? { outDir: 'dist-demo', assetsInlineLimit: 100_000_000, cssCodeSplit: false }
    : { outDir: 'dist' },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
}));
