# ADR: FC Mobile 戰情室 · Sprint 1 MVP 架構決策記錄

## ADR-001: 前端技術選型 - React + TypeScript + Vite

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要建立一個可在本機運行的 Web App，支援狀態管理、UI 條件渲染、JSON 解析與驗證。

### 決策
採用 **React + TypeScript + Vite** 作為前端技術棧。

### 理由
1. **React**：
   - 適合狀態驅動的 UI（`analysisStatus` 狀態機）
   - 豐富的 hooks（`useState`, `useCallback`, `useMemo`）支援複雜邏輯
   - 生態系統成熟，未來擴展容易

2. **TypeScript**：
   - 強型別確保 `AnalysisResult` contract 一致性
   - 編譯時檢查減少 runtime 錯誤
   - 提升可維護性（特別是 `types.ts` 作為單一來源真相）

3. **Vite**：
   - 快速開發體驗（HMR）
   - 輕量，適合 MVP
   - 可選：也提供 standalone HTML 版本（無需建置）

### 後果
- ✅ 開發體驗良好，型別安全
- ✅ 可同時提供 Vite 版本與 standalone HTML 版本
- ⚠️ 需要 Node.js 環境（但 standalone HTML 版本不需要）

---

## ADR-002: 狀態管理 - 使用 React useState（不使用 Redux/Zustand）

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要管理 `analysisStatus`、`analysisResult`、`errorState`、`jsonInput` 等狀態。

### 決策
使用 **React `useState` hooks**，不引入外部狀態管理庫（Redux、Zustand、Jotai 等）。

### 理由
1. **Sprint 1 範圍小**：只有單一頁面、單一元件，狀態不複雜
2. **減少依賴**：MVP 階段不需要額外的狀態管理庫
3. **未來可擴展**：若未來需要多頁面、複雜狀態，再考慮引入 Zustand 或 Redux

### 後果
- ✅ 簡單直接，無額外學習成本
- ✅ 減少 bundle size
- ⚠️ 若未來狀態變複雜，可能需要重構

---

## ADR-003: 資料來源 - 固定 Contract + 本地 MOCK（不串外部 API）

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要驗證「UI → JSON → 渲染」的 pipeline，但不做真 OCR、不串外部球員資料庫。

### 決策
1. **定義固定 Contract**：`AnalysisResult` 型別作為單一來源真相
2. **Demo 路徑**：使用本地 `MOCK_ANALYSIS_RESULT`（`src/mockAnalysisResult.ts`）
3. **貼上 JSON 路徑**：使用者貼上符合 contract 的 JSON，前端直接解析
4. **不串外部 API**：Sprint 1 不做後端、不串 Vision API、不串球員資料庫

### 理由
1. **MVP 目標明確**：只驗證 pipeline，不追求資料來源的真實性
2. **降低複雜度**：不需要處理 API 錯誤、網路延遲、認證等問題
3. **未來可擴展**：只要後端回傳符合 `AnalysisResult` contract 的 JSON，前端無需修改

### 後果
- ✅ Demo 路徑 100% 穩定（不依賴外部服務）
- ✅ 貼上 JSON 路徑支援 LLM 產生的結果
- ⚠️ 未來需要實作後端 API 時，需確保回傳格式符合 contract

---

## ADR-004: UI Gating 規則 - 基於 analysisStatus 的條件渲染

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要確保「分析完成前不顯示結果」，避免誤導使用者。

### 決策
實作明確的 **UI Gating 規則**：
- `analysisStatus !== 'done'`：不顯示任何 results（recommendations、Scout Report、警示）
- `analysisStatus === 'running'`：顯示 loading，按鈕 disabled
- `analysisStatus === 'done'`：顯示完整結果
- `analysisStatus === 'error'`：只顯示錯誤面板

### 理由
1. **使用者體驗**：避免在分析前顯示錯誤或過時的資料
2. **資料一致性**：確保 UI 顯示的資料來自 `analysisResult`，不是 metaPlayers 或其他來源
3. **可維護性**：明確的狀態機讓邏輯清晰

### 後果
- ✅ 使用者不會看到混淆的資料
- ✅ 狀態轉換清晰可追蹤
- ⚠️ 需要確保所有 UI 元件都遵守 gating 規則

---

## ADR-005: OVR 顯示優先順序 - matched_players 優先於 metaPlayers

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
Pitch 視圖需要顯示球員 OVR，但資料來源有兩種可能：
1. `analysisResult.matched_players[].ovr`（來自分析結果）
2. `metaPlayers[base_card_id].ovr`（來自本地球員資料庫）

### 決策
**優先順序**：
1. 若 `analysisStatus === 'done'` 且 `analysisResult.matched_players` 存在：使用 `matched_players[].ovr`
2. 否則：顯示 `--`（**不使用 metaPlayers 的 ovr，避免誤導**）

### 理由
1. **資料來源一致性**：分析結果應該優先於靜態資料庫
2. **避免誤導**：metaPlayers 的 OVR 可能過時或不準確，不應在分析前顯示
3. **明確性**：`--` 明確表示「尚未分析」，比顯示可能錯誤的數字更好

### 後果
- ✅ 使用者看到的 OVR 來自分析結果，不是過時的資料庫
- ✅ 分析前顯示 `--` 清楚表示狀態
- ⚠️ 若未來需要 fallback 到 metaPlayers，需要明確標示資料來源

---

## ADR-006: Demo 路徑錯誤處理 - 強制 Fallback 到本地 MOCK

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
Demo 路徑必須「99% 必定成功」，不應進入 `error` 狀態。

### 決策
實作 **雙重 fallback 機制**：
```typescript
try {
  applyAnalysisResult(MOCK_ANALYSIS_RESULT, requestType);
} catch (err) {
  // 即使真的出錯，也強制 fallback 到本地 MOCK，保持 done
  console.error('[demo] unexpected error, falling back to MOCK', err);
  applyAnalysisResult(MOCK_ANALYSIS_RESULT, requestType);
}
```

### 理由
1. **使用者體驗**：Demo 是展示功能，不應該失敗
2. **穩定性**：即使程式碼有 bug，Demo 仍能正常運作
3. **驗收要求**：符合「Demo 路徑 99% 必定成功」的需求

### 後果
- ✅ Demo 路徑極度穩定
- ✅ 即使有 bug 也能 fallback
- ⚠️ 可能隱藏真正的錯誤（但這是 Demo 路徑的設計意圖）

---

## ADR-007: JSON 驗證策略 - 最小結構驗證（不驗證真偽）

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
貼上 JSON 路徑需要驗證使用者輸入，但驗證範圍需要明確。

### 決策
實作 **最小結構驗證**：
- ✅ 檢查 JSON 可解析
- ✅ 檢查必要欄位存在（`status`, `matched_players`, `recommendations`, `unmatched_players`）
- ✅ 檢查必要欄位為正確型別（array）
- ❌ **不驗證**：資料真偽、OVR 合理性、球員名稱正確性、戰術建議品質

### 理由
1. **Sprint 1 範圍**：只驗證 pipeline，不追求資料品質
2. **使用者責任**：LLM 或後端負責產生正確的 JSON，前端只負責結構驗證
3. **未來可擴展**：若未來需要更嚴格的驗證，可以在後端或 LLM 層面處理

### 後果
- ✅ 快速驗證，不阻塞使用者
- ✅ 前端邏輯簡單
- ⚠️ 可能接受不合理的資料（但這是 Sprint 1 的權衡）

---

## ADR-008: 部署方式 - 雙版本（Standalone HTML + Vite）

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要支援兩種使用情境：
1. 使用者沒有 Node.js，只想快速預覽
2. 開發者需要 HMR、型別檢查等開發體驗

### 決策
提供 **雙版本**：
1. **Standalone HTML** (`index-standalone.html`)：
   - 使用 CDN 載入 React、ReactDOM、Babel
   - 所有邏輯內嵌在單一 HTML 檔案
   - 可直接用瀏覽器開啟，無需任何安裝

2. **Vite 版本** (`src/App.tsx` + `vite.config.ts`)：
   - 標準 React + TypeScript 專案
   - 支援 HMR、型別檢查、ESLint
   - 需要 `npm install` 和 `npm run dev`

### 理由
1. **使用者友善**：Standalone HTML 讓任何人都能快速預覽
2. **開發體驗**：Vite 版本提供完整的開發工具
3. **維護性**：兩個版本共享相同的邏輯，只是打包方式不同

### 後果
- ✅ 最大相容性（支援有/無 Node.js 的使用者）
- ✅ 開發體驗良好（Vite HMR）
- ⚠️ 需要維護兩份檔案（但邏輯相同，只是格式不同）

---

## ADR-009: 配色方案 - 參考 FC Mobile 官方風格

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要讓 UI 視覺風格接近 FC Mobile 官方網站。

### 決策
採用 **FC Mobile 官方配色**：
- 背景：深黑藍 `#050b0f`（接近官方深色背景）
- 主色（CTA）：螢光綠 `#22c55e` / `#16a34a`（接近官方下載按鈕）
- 文字：白色 `#e5e7eb`（高對比，易讀）
- 卡片：深色背景 + 半透明邊框

### 理由
1. **品牌一致性**：讓使用者感覺這是 FC Mobile 生態系統的一部分
2. **視覺識別**：螢光綠 CTA 是 FC Mobile 的標誌性顏色
3. **使用者體驗**：熟悉的配色降低學習成本

### 後果
- ✅ 視覺風格接近官方
- ✅ 使用者認同度高
- ⚠️ 若未來需要支援 light mode，需要重新設計配色

---

## ADR-010: Debug 觀測點 - Console.log 策略

**狀態**：已採用  
**日期**：Sprint 1  
**決策者**：開發團隊

### 背景
需要提供足夠的 debug 資訊，但不過度輸出。

### 決策
實作 **結構化 console.log**：
- `[request]`: 記錄 requestType、function 名稱、content-type、hasImage
- `[analysisStatus] transition`: 記錄狀態轉換（from → to, requestType）
- `[analysis] applyAnalysisResult`: 記錄分析結果的 status、processed_count
- `[debug] parsed JSON keys`: 只輸出 keys，不輸出整包 JSON

### 理由
1. **可追蹤性**：開發者能追蹤整個 pipeline
2. **隱私保護**：不輸出完整的 JSON payload（可能包含敏感資料）
3. **效能**：只輸出必要的資訊，不影響效能

### 後果
- ✅ 開發者能快速定位問題
- ✅ 不洩露敏感資料
- ⚠️ 若未來需要更詳細的 log，需要擴展格式

---

## 總結

### 核心架構原則
1. **MVP 優先**：只做必要功能，不追求完美
2. **Contract 驅動**：`AnalysisResult` 作為單一來源真相
3. **狀態機明確**：`analysisStatus` 控制所有 UI 顯示
4. **錯誤處理分層**：Demo 路徑永遠成功，貼上 JSON 路徑允許錯誤
5. **雙版本部署**：Standalone HTML + Vite，支援不同使用情境

### 未來擴展考量
- 若需要後端 API：確保回傳格式符合 `AnalysisResult` contract
- 若需要狀態管理：考慮引入 Zustand 或 Redux
- 若需要真 OCR：在後端或 LLM 層面處理，前端只負責顯示結果
- 若需要 API Key：必須由使用者提供，不內建在專案中

---

**文件版本**：v1.0  
**最後更新**：Sprint 1 MVP 完成時  
**維護者**：開發團隊

