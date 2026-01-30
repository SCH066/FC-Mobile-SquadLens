# API 整合說明

## 支援的 AI 供應商

1. **Google Gemini**（推薦，免費）
   - gemini-1.5-pro / gemini-1.5-pro-vision
   - 每天 50 次免費，不需信用卡

2. **Anthropic Claude**（付費，品質最好）
   - claude-3-5-sonnet-20241022
   - claude-3-opus-20240229

3. **OpenAI ChatGPT**（付費）
   - gpt-4-vision-preview
   - gpt-4o

> Sprint 1 實作 Claude；Gemini 申請教學與驗證、配額顯示已整合於 APIConfig。OpenAI 選項保留。

---

## Google Gemini 申請教學（詳細步驟）

### 取得 API Key（約 5 分鐘）

1. **開啟 Google AI Studio**
   - 連結: [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
   - 使用 Google 帳號登入

2. **建立 API Key**
   - 點擊「Get API Key」或「Create API Key」
   - 選擇既有 Google Cloud 專案，或「建立新專案」
   - 建立完成後，畫面上會顯示 API Key（格式為 `AIza...`）

3. **複製並貼到 SquadLens**
   - 在 SquadLens 的「AI API 設定」中選擇「Google Gemini」
   - 將 Key 貼到 API Key 輸入框
   - 點擊「驗證」確認 Key 有效
   - 點擊「儲存至本機」

### 免費配額說明

- **每日額度**: 50 次請求
- **重置時間**: 每天 00:00（依 Google 伺服器時區）
- **使用量顯示**: 選擇 Gemini 並儲存 Key 後，APIConfig 會顯示「今日使用量」與剩餘次數

### 常見錯誤與處理

| 錯誤 | 可能原因 | 建議 |
|------|----------|------|
| API Key 無效 / 403 | Key 不完整、已停用或從錯誤頁面複製 | 重新至 AI Studio 複製 Key，或以新專案建立新 Key |
| 配額已用完 / 429 | 當日已使用 50 次 | 明天再試，或使用其他 Google 帳號申請新 Key |
| 請求太頻繁 | 短時間內多次請求 | 等待 1–2 分鐘後再試 |

## API Key 管理原則

- API Key 由使用者提供
- 儲存在瀏覽器 localStorage（僅使用者端）
- 不上傳到任何伺服器
- 不內建任何 API Key

使用者可以：設定自己的 API Key、隨時修改或刪除、選擇不同的 AI 供應商。

## API 呼叫流程

```typescript
async function analyzeScreenshot(
  image: File,
  apiKey: string,
  provider: 'claude' | 'openai' | 'gemini',
  mode: 'tactical' | 'resource'
): Promise<AnalysisResult> {
  const prompt = mode === 'tactical'
    ? TACTICAL_ANALYSIS_PROMPT
    : RESOURCE_MANAGEMENT_PROMPT;
  const response = await callAIAPI({ provider, apiKey, image, prompt });
  return parseAnalysisResult(response);
}
```

實作請見 `src/services/aiService.ts`。

## 資料格式

### AI 回應格式 (AnalysisResult)

```typescript
interface AnalysisResult {
  mode: 'tactical' | 'resource';

  diagnosis?: {
    modelChecks: string[];
    hiddenAttributes: string[];
    metaStatus: string;
  };

  tacticalSettings?: {
    formation: string;
    attack: string;
    defense: string;
    explanation: string;
  };

  transferAdvice?: {
    sellList: Player[];
    buyList: Player[];
  };

  resourceInventory?: {
    coins: number;
    gems: number;
    fragments: number;
  };

  roiAnalysis?: {
    currentEvent: string;
    shouldPull: boolean;
    reasoning: string;
    alternatives: string[];
  };

  rawResponse: string;
  timestamp: number;
}

interface Player {
  name: string;
  position: string;
  ovr: number;
  reason: string;
}
```

型別定義請見 `src/types.ts`。

### Mock 資料

Demo 模式使用 `src/mockData.ts` 的 `MOCK_TACTICAL_ANALYSIS` 與 `MOCK_RESOURCE_ANALYSIS`。
