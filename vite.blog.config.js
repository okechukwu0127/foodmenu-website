import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// blog/_template.html: the page template the admin API fills for every
// liberq.co.uk/blog page. It has its own small CSS and JS (no React).
//
// Built on its own, after the main site, so everything it loads lands in
// assets/blog/ and shares nothing with the main site's files. Pages published
// by the admin keep pointing at these files, so a deploy uploads new ones and
// never deletes old ones (infra/main.tf, blog_assets); the admin API notices
// the new template and rebuilds its pages within a few minutes.
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    assetsDir: 'assets/blog',
    rollupOptions: { input: { blog: resolve(import.meta.dirname, 'blog/_template.html') } },
  },
});
