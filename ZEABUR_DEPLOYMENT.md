# Zeabur 部署指南

## ✅ 部署設定已完成

### 1. package.json 優化
- ✅ 添加 `"type": "module"` 支援 ES 模組
- ✅ 添加 `npm` engines 要求
- ✅ 簡化 scripts（移除 `npx`，使用本地安裝的依賴）
- ✅ 版本更新為 `0.1.0`

### 2. vite.config.ts 優化
- ✅ 生產建置優化：
  - 禁用 sourcemap（減少檔案大小）
  - 使用 `esbuild` minifier（快速且無需額外依賴）
  - 代碼分割（Code Splitting）：
    - `react-vendor`: React 和 React-DOM
    - `markdown-vendor`: react-markdown 和 remark-gfm
- ✅ 伺服器設定優化

### 3. Zeabur 配置
- ✅ 創建 `.zeabur/config.json`：
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Install Command: `npm install`

### 4. .gitignore
- ✅ 已正確配置，不會上傳不必要的檔案

## 📦 構建結果

```
dist/index.html                            0.59 kB │ gzip:  0.35 kB
dist/assets/index-BOkrcQ6A.js             61.43 kB │ gzip: 21.26 kB
dist/assets/react-vendor-Coj5pgC-.js     133.94 kB │ gzip: 43.13 kB
dist/assets/markdown-vendor-BtwptmdP.js  164.42 kB │ gzip: 49.97 kB
```

**總大小**: ~387 KB（未壓縮），~121 KB（gzip 壓縮）

## 🚀 Zeabur 部署步驟

### 1. 連接 GitHub 倉庫
1. 登入 [Zeabur](https://zeabur.com)
2. 點擊 "New Project"
3. 選擇 "Import from GitHub"
4. 選擇 `SCH066/FC-Mobile-SquadLens` 倉庫

### 2. 配置部署設定
Zeabur 會自動偵測設定：
- **Framework**: Vite
- **Build Command**: `npm run build`（自動偵測）
- **Output Directory**: `dist`（自動偵測）
- **Install Command**: `npm install`（自動偵測）

如果自動偵測失敗，手動設定：
- Build Command: `npm run build`
- Output Directory: `dist`

### 3. 環境變數（如果需要）
目前應用不需要環境變數（API Keys 由用戶在瀏覽器中輸入）。

### 4. 部署
點擊 "Deploy" 按鈕，等待構建完成。

## ✅ 部署後檢查清單

### 1. 基本功能測試
- [ ] 開啟部署連結，確認頁面正常載入
- [ ] 檢查 Console（F12），確認沒有錯誤
- [ ] 確認頁面標題和描述正確顯示

### 2. Demo 模式測試
- [ ] 點擊「使用 Demo 資料」按鈕
- [ ] 確認能看到完整的分析結果
- [ ] 確認戰術板視覺化正常顯示
- [ ] 確認「為什麼這樣設定」區塊正常顯示
- [ ] 確認轉會建議正常顯示

### 3. 圖片上傳測試
- [ ] 點擊上傳區域或拖放圖片
- [ ] 確認圖片預覽正常顯示
- [ ] 確認可以清除已上傳的圖片

### 4. API 設定測試
- [ ] 展開 API 設定區域
- [ ] 選擇 Google Gemini
- [ ] 輸入有效的 API Key
- [ ] 點擊「驗證」按鈕
- [ ] 確認驗證成功訊息
- [ ] 確認使用量顯示正常（Gemini）

### 5. 響應式設計測試
- [ ] 在桌面瀏覽器測試（1920x1080）
- [ ] 在平板測試（768x1024）
- [ ] 在手機測試（375x667）
- [ ] 確認所有元素正常顯示
- [ ] 確認沒有水平滾動條

### 6. 性能測試
- [ ] 檢查頁面載入時間
- [ ] 檢查資源載入（Network tab）
- [ ] 確認代碼分割正常工作（應該看到多個 JS 檔案）

### 7. 錯誤處理測試
- [ ] 測試無效的 API Key
- [ ] 測試過大的圖片
- [ ] 測試不支援的圖片格式
- [ ] 確認錯誤訊息正常顯示

## 🔧 常見問題排查

### 構建失敗
- 檢查 Node.js 版本（需要 >= 18.0.0）
- 檢查 `package.json` 中的依賴是否正確
- 查看 Zeabur 構建日誌

### 頁面空白
- 檢查 Console 是否有錯誤
- 確認 `dist/index.html` 路徑正確
- 確認所有資源檔案都正確載入

### API 請求失敗
- 確認 CORS 設定正確（API 請求是從瀏覽器發出的，不應該有 CORS 問題）
- 檢查 API Key 是否正確
- 檢查網路連線

### 樣式問題
- 確認 Tailwind CSS 正確編譯
- 檢查 `dist/assets/index-*.css` 是否載入

## 📝 部署後優化建議

1. **CDN 加速**：考慮使用 CDN 加速靜態資源
2. **緩存策略**：設定適當的緩存標頭
3. **監控**：添加錯誤監控（如 Sentry）
4. **分析**：添加使用分析（如 Google Analytics）

## 🎉 完成！

部署完成後，你的應用應該可以正常運行。如果遇到任何問題，請檢查 Zeabur 的構建日誌和瀏覽器 Console。
