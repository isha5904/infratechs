import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'inject-gsc-verification',
        transformIndexHtml(html) {
          const token = (env.VITE_GSC_VERIFICATION || '').trim();
          if (!token) return html;
          return html.replace(
            '</head>',
            `  <meta name="google-site-verification" content="${token.replace(/"/g, '&quot;')}" />\n  </head>`
          );
        }
      }
    ],
    resolve: {
      preserveSymlinks: true
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'lucide-icons': ['lucide-react']
          }
        }
      }
    },
    server: {
      port: 3000,
      open: false
    }
  };
});
