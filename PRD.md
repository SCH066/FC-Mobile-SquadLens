# PRD: FC Mobile 戰情室 · Sprint 1 MVP

## 1. 產品概述

### 1.1 產品名稱
FC Mobile 戰情室（FC Mobile War Room）

### 1.2 產品定位
一個用於分析 FC Mobile 遊戲陣容的 Web 工具，協助玩家快速檢視陣容 OVR、觸發的規則警示，以及未匹配的球員資訊。

### 1.3 Sprint 1 目標
驗證核心 pipeline：**UI 操作 → JSON 分析結果 → 視覺化渲染**，不追求戰術建議品質、不做真影像辨識、不串外部球員資料庫。

---

## 2. 目標使用者

- **主要使用者**：FC Mobile 玩家
- **使用情境**：玩家想要快速檢視陣容的整體 OVR、特定位置警示（如 GK 身高不足）、以及無法匹配到資料庫的球員

---

## 3. 功能需求

### 3.1 核心功能（P0）

#### F1: 分析狀態管理
- **需求**：系統必須維護明確的分析狀態機
- **狀態定義**：
  - `idle`: 初始狀態（未使用）
  - `ready`: 準備就緒，等待使用者操作
  - `running`: 分析進行中
  - `done`: 分析完成，可顯示結果
  - `error`: 發生錯誤（僅用於貼上 JSON 解析失敗或未來 upload 失敗）

#### F2: UI Gating 規則
- **需求**：根據 `analysisStatus` 控制 UI 顯示
- **規則**：
  - `analysisStatus !== 'done'`：禁止顯示任何 recommendations、Scout Report、警示結果；只顯示提示「請按開始分析」
  - `running`: 顯示 loading 文字，所有按鈕 disabled
  - `done`: 顯示完整結果（Pitch OVR、AVG OVR、GK_HEIGHT 警示、unmatched_players）
  - `error`: 只顯示錯誤面板，不顯示結果

#### F3: Demo 分析入口
- **需求**：提供「開始分析 Demo」按鈕
- **行為**：
  - 永遠可按（除非 `running`）
  - 點擊後：`analysisStatus` 變為 `running` → 取得本地 MOCK 結果 → `done`
  - **關鍵要求**：Demo 路徑 99% 必定成功，任何錯誤都 fallback 到本地 MOCK，不進 `error` 狀態

#### F4: 貼上 JSON 入口（LLM 模式）
- **需求**：提供 Textarea 讓使用者貼上 LLM 產生的固定 JSON
- **行為**：
  - 使用者貼上 JSON 後按「套用 JSON」
  - 系統進行最小結構驗證（檢查必要欄位存在）
  - 成功：進入 `done` 狀態並渲染結果
  - 失敗：進入 `error` 狀態，顯示可定位的錯誤訊息

#### F5: Pitch 視圖 OVR 顯示
- **需求**：在球場圓圈中顯示球員 OVR
- **優先順序**（最重要）：
  1. 若 `analysisResult.matched_players` 存在且 `done`：使用 `matched_players[].ovr`（根據 `base_card_id` 匹配）
  2. 分析前或未 `done`：顯示 `--`（**不使用 metaPlayers 的 ovr，避免誤導**）

#### F6: AVG OVR 計算與顯示
- **需求**：顯示陣容平均 OVR
- **規則**：
  - `done` 前：顯示 `--`
  - `done` 後：使用 `matched_players[].ovr` 計算平均，四捨五入顯示

#### F7: GK_HEIGHT 警示顯示
- **需求**：顯示守門員身高不足的警示
- **來源**：`analysisResult.recommendations` 中 `rule_type === 'GK_HEIGHT'` 的項目
- **顯示**：紅色背景框（`severity: 'red'`）或黃色（`severity: 'yellow'`），包含 message、rule_type、severity、confidence、target_base_card_id

#### F8: Unmatched Players 清單
- **需求**：顯示無法匹配到資料庫的球員
- **來源**：`analysisResult.unmatched_players`
- **顯示**：表格形式，欄位：Raw Name、Position、Current OVR

### 3.2 非功能需求

#### NF1: Debug 可觀測性
- **需求**：前端 console 必須輸出以下資訊
  - `requestType`: `'demo' | 'pasted_json' | 'upload'`
  - `function/endpoint` 名稱
  - `content-type`
  - `hasImage`
  - `analysisStatus` 狀態轉換記錄
  - 解析後的 JSON keys（不印整包）

#### NF2: 錯誤處理
- **需求**：錯誤時 UI 必須顯示
  - `error.message`
  - （若有）`status` / `error_message` 從 JSON payload 中提取

#### NF3: 無後端依賴
- **需求**：Demo 路徑必須能在「沒有任何後端環境變數」時正常跑完（使用本地 MOCK）

---

## 4. 資料 Contract

### 4.1 固定 API Contract

不論 Demo、貼上 JSON、或未來後端 API，都必須回傳以下格式：

```typescript
interface AnalysisResult {
  status: 'ok' | 'error';
  processed_count: number;
  matched_players: MatchedPlayer[];
  recommendations: Recommendation[];
  unmatched_players: UnmatchedPlayer[];
  error_message?: string;
}

interface MatchedPlayer {
  name: string;
  position: string;
  ovr: number;
  base_card_id: string;
}

interface Recommendation {
  rule_type: 'GK_HEIGHT' | 'LOW_OVR';
  severity: 'red' | 'yellow';
  confidence: number;
  message: string;
  target_base_card_id?: string;
}

interface UnmatchedPlayer {
  raw_name: string;
  position: string;
  current_ovr: number;
}
```

### 4.2 Demo 固定資料

Demo 使用內建的 `MOCK_ANALYSIS_RESULT`，包含：
- 11 個 matched players（11 個位置，OVR 多為 120，Mbappé 和 Jairzinho 為 118）
- 1 個 GK_HEIGHT 紅色警示（Oliver Kahn 188cm < 190cm）
- 2 個 unmatched players

---

## 5. 使用者故事

### US1: 作為玩家，我想要快速檢視陣容平均 OVR
- **Given**：我打開戰情室頁面
- **When**：我點擊「開始分析 Demo」
- **Then**：我應該看到 AVG OVR 顯示為 120（四捨五入）

### US2: 作為玩家，我想要知道哪些位置有警示
- **Given**：我已經完成分析（`done` 狀態）
- **When**：系統檢測到 GK 身高不足
- **Then**：我應該在 Scout Report 區塊看到紅色 GK_HEIGHT 警示，包含明確的訊息

### US3: 作為玩家，我想要看到無法匹配的球員
- **Given**：我已經完成分析
- **When**：系統發現無法匹配到資料庫的球員
- **Then**：我應該在 Unmatched Players 表格中看到這些球員的 raw_name、position、current_ovr

### US4: 作為玩家，我想要使用 LLM 產生的 JSON 結果
- **Given**：我有一份 LLM 產生的符合 contract 的 JSON
- **When**：我貼上 JSON 並按「套用 JSON」
- **Then**：系統應該解析並顯示結果，與 Demo 路徑一致

---

## 6. 驗收條件

### AC1: 初始狀態驗收
- [ ] Reload 後：`analysisStatus = 'ready'`
- [ ] AVG OVR 顯示 `--`
- [ ] Pitch 上所有圓圈 OVR 顯示 `--`
- [ ] 不顯示任何 recommendations、Scout Report、警示結果
- [ ] 只顯示提示：「請按開始分析 Demo 或貼上 JSON 後按 套用 JSON。」

### AC2: Demo 路徑驗收
- [ ] 點「開始分析 Demo」後：
  - [ ] `analysisStatus` 短暫變為 `running`，顯示「分析中…」，按鈕 disabled
  - [ ] 完成後 `analysisStatus = 'done'`
  - [ ] AVG OVR = 120（四捨五入）
  - [ ] Mbappé 圓圈 OVR = 118
  - [ ] Jairzinho 圓圈 OVR = 118
  - [ ] 其餘 matched players 圓圈 OVR = 120
  - [ ] GK_HEIGHT 紅色警示出現（Oliver Kahn 188cm < 190cm）
  - [ ] Unmatched Players 表格顯示 2 筆
- [ ] **關鍵**：即使 API 壞掉 / endpoint 不存在，Demo 仍要 fallback 到本地 MOCK，不能進 `error`

### AC3: 貼上 JSON 路徑驗收
- [ ] 貼上正確的 JSON 後按「套用 JSON」：
  - [ ] 能正確解析並顯示結果（與 Demo 一致）
- [ ] 貼上錯誤的 JSON（例如缺 `matched_players`）後按「套用 JSON」：
  - [ ] `analysisStatus = 'error'`
  - [ ] 顯示錯誤面板，包含 `error.message`
  - [ ] 若 JSON 中有 `status` 或 `error_message` 也一併顯示

### AC4: Console 觀測驗收
- [ ] 點 Demo 時 console 有：
  - [ ] `[request] { requestType: 'demo', function: 'handleRunDemo', ... }`
  - [ ] `[analysisStatus] transition { from: 'ready', to: 'running', ... }`
  - [ ] `[analysisStatus] transition { from: 'running', to: 'done', ... }`
  - [ ] `[debug] parsed JSON keys [...]`

---

## 7. 排除項目（Out of Scope）

### 7.1 Sprint 1 明確不做
- ❌ 真 OCR / 影像辨識
- ❌ Vision API（GPT-4 Vision、Claude Vision 等）
- ❌ 外部球員資料庫串接
- ❌ RAG（Retrieval-Augmented Generation）
- ❌ 戰術建議品質優化
- ❌ 後端 API 實作（Sprint 1 只做前端）
- ❌ 使用者認證 / API Key 管理
- ❌ 資料持久化（localStorage、資料庫）

### 7.2 未來考量（記錄但不實作）
- 🔮 若未來要串 LLM / Vision API：
  - API Key 必須由使用者提供並保存在使用者端或使用者自己的後端
  - 本專案不會內建、儲存或代理任何雲端 API Key

---

## 8. 技術限制

### 8.1 技術選型
- 前端：React + TypeScript
- 開發工具：Vite（可選，也提供 standalone HTML 版本）
- 樣式：純 CSS（內嵌在 HTML 或獨立 CSS 檔案）

### 8.2 部署要求
- 必須能在本機直接開啟 `index-standalone.html` 運行（無需 Node.js）
- 若使用 Vite，需支援 `npm run dev` 啟動開發伺服器

---

## 9. 成功指標

### 9.1 功能指標
- ✅ 所有驗收條件（AC1-AC4）通過
- ✅ Demo 路徑 100% 成功率（不進 error）
- ✅ 貼上 JSON 路徑能正確處理正確與錯誤的 JSON

### 9.2 使用者體驗指標
- ✅ 狀態轉換流暢（`ready` → `running` → `done`）
- ✅ 錯誤訊息可定位（使用者能知道哪裡出錯）
- ✅ Console 輸出完整（開發者能追蹤問題）

---

## 10. 文件與交付

### 10.1 必須提供的文件
- [x] PRD（本文件）
- [x] ADR（架構決策記錄）
- [x] README.md（啟動指令、驗證步驟）
- [x] 專案結構說明

### 10.2 交付格式
- [x] 專案結構（檔案樹）
- [x] 新增/修改的檔案清單
- [x] 本機啟動指令（最多 2 條 command）
- [x] 最短驗證步驟（3~5 步）

---

**文件版本**：v1.0  
**最後更新**：Sprint 1 MVP 完成時  
**維護者**：開發團隊

