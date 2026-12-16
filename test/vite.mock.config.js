import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  build: { outDir: 'test/dist', emptyOutDir: true },
  plugins: [{ name: 'mock-sb', enforce: 'pre', resolveId(id, imp) { if (id === './supabase.js' && imp && imp.endsWith('app.js')) return fileURLToPath(new URL('./mock-supabase.js', import.meta.url)); } }]
});
