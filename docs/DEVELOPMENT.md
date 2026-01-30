# 開發指示

## 專案目標

打造 FC Mobile 戰術分析網頁應用，讓使用者上傳遊戲截圖，透過 AI API 獲得戰術建議。

## Sprint 1 MVP 狀態

- [x] 基礎架構（React + TypeScript + Vite、Tailwind、型別）
- [x] 截圖上傳（ImageUpload）
- [x] API 設定（APIConfig）
- [x] 分析模式選擇（ModeSelector）
- [x] AI API 整合（aiService，Claude）
- [x] 結果顯示（AnalysisView）
- [x] Demo 模式（mockData）

## 技術規格

- API：Anthropic Claude messages API，見 `src/services/aiService.ts`
- 型別：`src/types.ts`
- UI：Tailwind，深色主題，主色 #0066FF

## 開發注意事項

1. API Key 僅存 localStorage，不上傳 GitHub
2. API 失敗需有清楚提示，可重試
3. Demo 模式要明顯，結果可複製

## 下一步

- 部署（Netlify/Vercel）
- Sprint 2：OpenAI / Gemini 支援

---

## 故障排除：`vite: command not found` / Node 版本過舊

若執行 `npm run dev` 出現 **`sh: vite: command not found`**，多半是：

1. **Node.js 版本過舊**  
   本專案需要 **Node 18 以上**。若你使用 Anaconda，終端可能吃到 Anaconda 內建的 Node（例如 v6），會無法執行 Vite。

**建議做法：**

1. **安裝新版 Node.js（建議 20 LTS）**
   - 官網：https://nodejs.org/  
   - 或使用 **nvm**（不影響 Anaconda）：
     ```bash
     # 安裝 nvm 後
     nvm install 20
     nvm use 20
     ```

2. **確認終端用的是正確的 Node**
   ```bash
   node -v   # 應為 v18.x 或 v20.x
   npm -v    # 應為 9.x 或 10.x
   ```
   若仍是 v6 / v3，請開**新終端**或關閉 Anaconda 的 `base` 環境後再試，或改用 nvm 的 shell。

3. **在專案目錄重新安裝並啟動**
   ```bash
   cd "/path/to/FC-Mobile-SquadLens"
   rm -rf node_modules package-lock.json
   npm install
   npm run dev
   ```

4. **若暫時無法安裝 Node 18+**  
   可用專案內的 **`index-standalone.html`** 用瀏覽器直接開啟預覽（不需 Node）。
