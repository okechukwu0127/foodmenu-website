import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import seo from './seo.plugin.js';

// `vite preview` serves /blog/x from blog/x/index.html, like CloudFront does
// (infra/main.tf, clean_urls), so published blog pages open locally too.
const cleanUrls = {
  name: 'liberq-clean-urls',
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [p, q] = (req.url ?? '').split('?');
      if (p.startsWith('/blog') && !p.split('/').pop().includes('.')) req.url = `${p.replace(/\/$/, '')}/index.html${q ? `?${q}` : ''}`;
      next();
    });
  },
};

// The blog's page template is built separately: vite.blog.config.js.
export default defineConfig({
  plugins: [react(), seo(), cleanUrls],
  server: { port: 5173 },
});
