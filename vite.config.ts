import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// api/ stays a Vercel serverless folder; Vite only builds the client.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    target: 'es2019',
    rollupOptions: {
      output: {
        /* تقسيم الحزم: React لوحده، Firebase لوحده، وباقي التطبيق.
           الفايدة: تحميل متوازي + كاش أطول (تغيير كود التطبيق مش بيبطّل كاش React/Firebase). */
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('firebase') || id.includes('@firebase')) return 'firebase';
            if (id.includes('react') || id.includes('scheduler')) return 'react';
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
});
