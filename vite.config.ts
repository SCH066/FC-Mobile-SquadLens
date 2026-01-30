import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false, // 生產環境不需要 sourcemap
    minify: 'esbuild', // 使用 esbuild（Vite 默認，無需額外安裝）
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'markdown-vendor': ['react-markdown', 'remark-gfm'],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    host: true,
    open: true, // 執行 npm run dev 時自動開啟瀏覽器
  },
});



