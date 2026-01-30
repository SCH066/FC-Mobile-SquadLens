import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true, // 執行 npm run dev 時自動開啟瀏覽器
    strictPort: false, // 若 5173 被佔用則嘗試下一 port
  },
});



