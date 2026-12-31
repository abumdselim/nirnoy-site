import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://nirnoy.mishu.dev',
  vite: {
    plugins: [tailwindcss()],
  },
});
