# FC Mobile SquadLens 🎮⚽

> 你的 FC Mobile 26 專屬 AI 戰術分析師 — 讓 AI 成為你的軍師！

## 專案簡介

將「上傳球員截圖 → AI 分析 → 獲得戰術建議」的手動流程，打造成友善的網頁應用。玩家可以接上自己的 AI API（Claude / OpenAI / Gemini）、上傳遊戲截圖、獲得戰術分析與建議，無需每次都手動複製貼上 prompt。

## 🚀 線上 Demo

👉 **[立即試用 SquadLens](https://fc-mobile-squadlens.zeabur.app)**

完全免費使用！只需要：
1. 申請 Google Gemini API Key（免費，5 分鐘）
2. 上傳你的 FC Mobile 截圖
3. 獲得專業戰術分析！

## 🌐 部署狀態

[![Zeabur Deploy](https://zeabur.com/deployed-on-zeabur-dark.svg)](https://zeabur.com)

部署平台: [Zeabur](https://zeabur.com)

## 功能特色

- **戰術健檢模式**：上傳球隊陣容截圖，取得現狀診斷、戰術板調校與轉會建議
- **視覺化戰術板**：直觀的滑塊式戰術設定介面，模擬遊戲內 UI
- **多 AI 支援**：支援 Google Gemini（免費）、Anthropic Claude、OpenAI GPT-4
- **Demo 模式**：不需 API Key 即可體驗分析結果
- **API Key 本機儲存**：僅存於瀏覽器 localStorage，不上傳伺服器
- **使用量追蹤**：自動追蹤 Gemini 免費配額（每天 50 次）

## 快速開始

### 環境需求

- Node.js 18+
- npm 9+

### 安裝與啟動

```bash
git clone https://github.com/SCH066/FC-Mobile-SquadLens.git
cd FC-Mobile-SquadLens
npm install
npm run dev
```

在瀏覽器開啟 http://localhost:5173

### 建置生產版本

```bash
npm run build
# 輸出到 dist/
```

## 使用方式

1. 設定 AI API：選擇供應商（推薦 **Gemini 免費** / Claude / OpenAI），輸入 API Key，點擊「驗證」確認有效後「儲存至本機」
2. 上傳截圖：拖放或點擊選擇圖片（JPG / PNG / WebP，最大 5MB）
3. 點擊「開始分析」或「使用 Demo 資料」
4. 查看詳細分析結果：
   - **診斷報告**：陣型分析、關鍵隱憂、球員數值問題
   - **戰術板設定**：視覺化滑塊顯示組織、進攻、防守設定
   - **為什麼這樣設定**：每個戰術設定的詳細理由
   - **轉會建議**：建議出售和購買的球員名單
5. 可複製完整分析結果或重新分析

### 方法 2: 使用自己的 AI API (推薦 Gemini 免費版)

#### 🎉 Google Gemini (完全免費，推薦!)

**申請步驟 (約 5 分鐘):**

1. 前往 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 使用 Google 帳號登入
3. 點擊「Get API Key」或「Create API Key」
4. 選擇或創建一個 Google Cloud 專案
5. 複製產生的 API Key (格式: AIza...)
6. 在 SquadLens 中:
   - 選擇「Google Gemini」
   - 貼上 API Key
   - 點擊「驗證」確認有效
   - 點擊「儲存至本機」

**完全免費!**

- ✅ 每天 50 次免費請求
- ✅ 永久有效
- ✅ 不需要信用卡
- ✅ 品質優秀

**使用建議:**

- 輕度使用 (每天 5-10 次): 完全夠用 💯
- 中度使用 (每天 20-30 次): 綽綽有餘 💯
- 重度使用 (每天 40-50 次): 可以滿足 💯

#### 其他選項

**Anthropic Claude** (付費，品質最好)

- 前往 [Anthropic Console](https://console.anthropic.com/)
- 約 $0.02 / 次分析

**OpenAI GPT-4** (付費，通用性好)

- 前往 [OpenAI Platform](https://platform.openai.com/)
- 約 $0.03 / 次分析

### 如何避免大量消耗 API

- **先用 Demo**：點「使用 Demo 資料」可預覽結果，不消耗任何 API 額度。
- **每次分析 = 1 次額度**：點「開始分析」前會先驗證 Key，通過後才送出；完成後有 2 秒冷卻，避免連點多送請求。
- **看今日使用量**：選擇 Gemini 並儲存 Key 後，會顯示「今日使用量 X / 50」，方便控制用量。
- **不同 Key 分開計次**：換一支 API Key 會從 0/50 開始顯示，不會被舊 Key 的用量影響。

## 技術棧

- **前端**：React + TypeScript
- **建置**：Vite
- **樣式**：Tailwind CSS
- **狀態**：React Hooks

## 文檔連結

| 文檔 | 說明 |
|------|------|
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | 開發指示與 Sprint 狀態 |
| [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) | API 整合與資料格式 |
| [docs/TESTING.md](docs/TESTING.md) | 測試指南與檢查表 |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | 部署指南（Netlify / Vercel / GitHub Pages） |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | 貢獻指南與 PR 流程 |

## 開發路線圖

- **Sprint 1 (MVP)** ✅ 截圖上傳、API 設定、Claude 整合、Demo、結果顯示
- **Sprint 2** OpenAI GPT-4V、Google Gemini、錯誤處理優化
- **Sprint 3** 歷史記錄、結果匯出、多語言、主題切換
- **Sprint 4** OCR、球員資料庫、戰術板視覺化、社群分享

## 貢獻指南

歡迎貢獻。請先閱讀 [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)，並遵循 Commit 格式（feat / fix / docs / style / refactor / test / chore）與 PR 流程。

## 授權

MIT License — 見 [LICENSE](LICENSE)。

---

**Let AI be your squad coach! ⚽🤖**
