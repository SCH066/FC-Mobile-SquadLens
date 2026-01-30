# 貢獻指南

感謝你對 FC Mobile SquadLens 的興趣。

## 如何貢獻

1. Fork 本專案
2. 建立分支：`git checkout -b feat/your-feature` 或 `fix/your-fix`
3. 進行變更並撰寫/更新測試（若適用）
4. 確認通過本地建置：`npm run build`、`npx tsc --noEmit`
5. Commit 並遵循下方 Commit 訊息格式
6. Push 到你的 Fork
7. 在 GitHub 建立 Pull Request，並填寫 PR 模板

## 代碼規範

- **TypeScript**：不使用 `any`，props 與函數回傳值需有明確型別
- **React**：函數元件 + hooks，props 使用 interface 定義
- **樣式**：使用 Tailwind CSS，主色 `ea-blue` (#0066FF)，深色主題
- **錯誤處理**：async 函數需 try-catch，錯誤訊息需對使用者友善
- **安全**：不 log 或上傳 API Key，不將敏感資訊寫入程式碼

## Commit 訊息格式

使用 Conventional Commits：

```
<type>: <short description>

[optional body]
```

**type**：

- `feat`: 新功能
- `fix`: Bug 修復
- `docs`: 文檔更新
- `style`: 程式碼格式（不影響行為）
- `refactor`: 重構
- `test`: 測試相關
- `chore`: 建置/工具/依賴

範例：`feat: 新增資源管理模式 Demo 按鈕`、`fix: 修正圖片上傳 5MB 驗證`

## PR 流程

1. 填寫 PR 模板（變更說明、變更類型、測試檢查）
2. 確保 CI / 建置通過（若有設定）
3. 至少一位維護者 review 後合併
4. 若有關聯 Issue，在描述中寫入 `Closes #編號`

## 測試要求

- 新功能需確保：Demo 模式可跑、相關流程手動測試通過
- 若有改動 API 或型別，需更新 `docs/API_INTEGRATION.md` 或 `src/types.ts` 說明
- 提交前請執行：`npx tsc --noEmit`、`npm run build`
