# 發布說明

## 版本 0.0.1

### ✨ 新功能

- **戰術健檢模式**：上傳球隊陣容截圖，獲得專業級 AI 戰術分析
- **視覺化戰術板**：直觀的滑塊式介面，模擬遊戲內戰術設定 UI
- **多 AI 支援**：
  - Google Gemini（免費，每天 50 次）
  - Anthropic Claude（付費，品質最佳）
  - OpenAI GPT-4（付費）
- **使用量追蹤**：自動追蹤 Gemini 免費配額，避免超額使用
- **Demo 模式**：無需 API Key 即可體驗完整功能

### 🔒 安全性

- ✅ 所有 API Keys 僅存儲在用戶瀏覽器本地（localStorage）
- ✅ 沒有硬編碼的 API Keys 或敏感信息
- ✅ 圖片和數據不會上傳到任何第三方服務器
- ✅ 完整的錯誤處理和用戶提示

### 🎨 UI/UX 改進

- 響應式設計，適配各種螢幕尺寸
- 清晰的視覺層級和留白設計
- 卡片式佈局，易於閱讀
- 圖示系統和顏色編碼
- 分析完成後自動隱藏 API 設定，專注於結果

### 📝 技術細節

- **前端框架**：React 18 + TypeScript
- **建置工具**：Vite 5
- **樣式**：Tailwind CSS
- **Markdown 渲染**：react-markdown + remark-gfm

### 🐛 已知問題

- 無

### 📋 待辦事項

- [ ] 歷史記錄功能
- [ ] 結果匯出（PDF/圖片）
- [ ] 多語言支援
- [ ] 主題切換（深色/淺色）
- [ ] OCR 自動識別球員

### 🔗 相關連結

- GitHub: https://github.com/SCH066/FC-Mobile-SquadLens
- 文檔: 見 `docs/` 目錄
