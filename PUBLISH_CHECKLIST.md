# 發佈前檢查清單 · FC Mobile 戰情室 → GitHub

**目標 Repo**: https://github.com/SCH066/FC-Mobile-SquadLens.git  
**檢查日期**: 發佈前最後確認

---

## ✅ 專案結構完整性

| 項目 | 路徑 | 狀態 |
|------|------|------|
| 入口 HTML (Vite) | `index.html` | ✅ |
| Standalone 預覽 | `index-standalone.html` | ✅ |
| 套件設定 | `package.json` | ✅ |
| TypeScript 設定 | `tsconfig.json` | ✅ |
| Vite 設定 | `vite.config.ts` | ✅ |
| Git 忽略檔 | `.gitignore` | ✅ |
| 說明文件 | `README.md` | ✅ |
| 產品需求 | `PRD.md` | ✅ |
| 架構決策 | `ADR.md` | ✅ |
| GitHub 指南 | `GITHUB_GUIDE.md` | ✅ |

---

## ✅ 原始碼完整性 (src/)

| 檔案 | 用途 | 狀態 |
|------|------|------|
| `main.tsx` | React 掛載點 | ✅ |
| `App.tsx` | 主應用（狀態機、Demo、貼 JSON、Pitch/Scout） | ✅ |
| `types.ts` | AnalysisResult / AnalysisStatus 型別 | ✅ |
| `mockAnalysisResult.ts` | Demo 固定 MOCK 資料 | ✅ |
| `index.css` | 全域樣式（含 FC Mobile 配色） | ✅ |

---

## ✅ 發佈時不會上傳的內容 (.gitignore)

- `node_modules/` ✅  
- `dist/`、建置產物 ✅  
- `package-lock.json`（可選，多數會保留；目前有忽略）  
- `.env` 等環境變數 ✅  
- `.DS_Store`、編輯器設定 ✅  

**說明**：別人 clone 後需自行執行 `npm install` 產生 `node_modules`，這是預期行為。

---

## ✅ 功能與文件對齊

- [x] 狀態機：`ready` → `running` → `done` / `error`
- [x] Demo 按鈕使用 `MOCK_ANALYSIS_RESULT`，不進 error
- [x] 貼上 JSON 有結構驗證，失敗進 error 並顯示訊息
- [x] Pitch OVR 來自 `matched_players`，done 前顯示 `--`
- [x] AVG OVR 為 matched_players 平均四捨五入
- [x] README 含啟動方式（Standalone + Vite）與驗證步驟
- [x] PRD / ADR 與目前實作一致

---

## ✅ 結論

**內容完整，可發佈至 GitHub。**

發佈後若有小修正，在**本機此資料夾**直接 `git add` → `git commit` → `git push` 即可，不需重新 clone。  
只有在**換電腦**或**想另開一份專案**時才需要 `git clone`。
