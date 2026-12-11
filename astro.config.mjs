import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
    site: 'https://julianxitoso.github.io',
    // Genera articulo-iot.html (y no /articulo-iot/) para no romper enlaces ya compartidos
    build: { format: 'file' },
    integrations: [sitemap()],
});
