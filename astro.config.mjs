import { defineConfig } from 'astro/config';

//build.format 'file' emits pricing.html instead of pricing/index.html
//so every existing live URL keeps working after cutover (GitHub Pages has no redirects)
export default defineConfig({
  site: 'https://services.codejuan.com',
  build: {
    format: 'file',
  },
});
