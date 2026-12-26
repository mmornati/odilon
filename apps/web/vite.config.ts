import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // le dossier dist se pose n'importe où, même dans un sous-répertoire
  build: { target: ['chrome94', 'firefox93', 'safari15.4', 'edge94'], assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
