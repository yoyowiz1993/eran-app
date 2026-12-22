import { defineConfig } from 'vite';
// stamp each build with its time, shown in the profile so you can see which version the phone runs
export default defineConfig({ define: { __BUILT__: JSON.stringify(new Date().toISOString()) } });
