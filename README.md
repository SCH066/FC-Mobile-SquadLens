## FC Mobile 戰情室 · Sprint 1 MVP

最小可行版本，只驗證：

- **UI → JSON → Pitch OVR / AVG / GK_HEIGHT / unmatched** 的 pipeline
- 不做：真 OCR、Vision API、外部球員資料庫、RAG 或戰術建議品質優化

### 技術棧

- 前端：React + TypeScript
- 開發工具：Vite

### 分析狀態機

- `analysisStatus`: `'idle' | 'ready' | 'running' | 'done' | 'error'`
- **done 前**：不顯示任何 recommendations / 警示 / Scout Report，只顯示「請按開始分析」提示
- **running**：顯示 loading，按鈕 disabled
- **done**：渲染 Pitch OVR / AVG OVR / GK_HEIGHT 警示 / unmatched 清單
- **error**：只給「貼上 JSON 解析錯誤」或未來 upload 錯誤使用；Demo 永遠不進 error（使用本地 MOCK）

### 固定 contract

前端僅認以下 JSON（不論 Demo / LLM / 後端）：

```json
{
  "status": "ok",
  "processed_count": 0,
  "matched_players": [],
  "recommendations": [],
  "unmatched_players": [],
  "error_message": ""
}
```

實際型別定義請見 `src/types.ts`。

### Demo 資料來源

- `src/mockAnalysisResult.ts`：內建固定 MOCK，Demo 路徑永遠使用該結果，不打 API、不進 error。

### 未來 LLM / API Key 原則（本 Sprint 不實作）

- 若未來要串 LLM / Vision API：
  - **API Key 必須由使用者提供並保存在使用者端或使用者自己的後端**
  - 本專案不會內建、儲存或代理任何雲端 API Key
- 目前僅支援使用者貼上 LLM 產生的 JSON 結果。

### 本機啟動

#### 方式 1：Standalone HTML（不需要 Node.js，推薦）

直接雙擊開啟 `index-standalone.html` 檔案，或用瀏覽器打開：

```bash
open index-standalone.html
```

此檔案包含所有功能，使用 CDN 載入 React，無需任何安裝或建置步驟。

#### 方式 2：Vite 開發伺服器（需要 Node.js）

1. 安裝依賴：

```bash
npm install
```

2. 啟動開發伺服器：

```bash
npm run dev
```

瀏覽器會自動開啟 `http://localhost:5173`


