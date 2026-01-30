import type { AnalysisResult, AIProvider, AnalysisMode } from '../types';
import {
  TACTICAL_ANALYSIS_PROMPT,
  TACTICAL_SYSTEM_PROMPT,
  RESOURCE_MANAGEMENT_PROMPT,
} from '../prompts';
import { logApiError } from '../utils/apiErrorLog';

export interface AnalyzeOptions {
  image: File;
  apiKey: string;
  provider: AIProvider;
  mode: AnalysisMode;
}

const ANTHROPIC_VERSION = '2023-06-01';
const CLAUDE_MODEL = 'claude-3-5-sonnet-20241022';
// v1beta 支援的模型：gemini-2.0-flash / gemini-2.5-flash / gemini-2.5-pro（gemini-1.5-flash-latest 已不在 v1beta）
const GEMINI_MODEL = 'gemini-2.0-flash';

/** 戰術模式使用專家 System Prompt 時，User 只需簡短指令；否則用完整 prompt（含 JSON 要求） */
function getUserPrompt(mode: AnalysisMode, useExpertSystem: boolean): string {
  if (mode === 'tactical' && useExpertSystem) {
    return '請分析這張陣容';
  }
  const base = mode === 'tactical' ? TACTICAL_ANALYSIS_PROMPT : RESOURCE_MANAGEMENT_PROMPT;
  return `${base}\n\n請將分析結果以 JSON 格式回覆，包含 mode、diagnosis（戰術模式）、tacticalSettings、transferAdvice、resourceInventory（資源模式）、roiAnalysis 等欄位，並加上 rawResponse 與 timestamp。`;
}

function getSystemPrompt(mode: AnalysisMode): string | undefined {
  return mode === 'tactical' ? TACTICAL_SYSTEM_PROMPT : undefined;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64 ?? '');
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getMediaType(file: File): string {
  if (file.type === 'image/png') return 'image/png';
  if (file.type === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

/** 判斷是否為專家級 Markdown 報告（診斷報告 / 戰術板 / 轉會建議） */
function looksLikeExpertMarkdown(text: string): boolean {
  const t = text.trim();
  return (
    t.includes('## ') ||
    t.includes('診斷報告') ||
    t.includes('戰術板推薦') ||
    t.includes('轉會建議') ||
    t.includes('🩺') ||
    t.includes('🛠️') ||
    t.includes('🔄')
  );
}

function parseAnalysisResult(rawText: string, mode: AnalysisMode): AnalysisResult {
  const trimmed = rawText.trim();
  if (mode === 'tactical' && looksLikeExpertMarkdown(trimmed)) {
    return {
      mode: 'tactical',
      rawResponse: rawText,
      timestamp: Date.now(),
    };
  }
  let parsed: unknown;
  try {
    const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : trimmed;
    parsed = JSON.parse(jsonStr);
  } catch {
    return {
      mode,
      rawResponse: rawText,
      timestamp: Date.now(),
    };
  }
  const obj = parsed as Record<string, unknown>;
  return {
    mode: (obj.mode as AnalysisMode) ?? mode,
    diagnosis: obj.diagnosis as AnalysisResult['diagnosis'],
    tacticalSettings: obj.tacticalSettings as AnalysisResult['tacticalSettings'],
    transferAdvice: obj.transferAdvice as AnalysisResult['transferAdvice'],
    resourceInventory: obj.resourceInventory as AnalysisResult['resourceInventory'],
    roiAnalysis: obj.roiAnalysis as AnalysisResult['roiAnalysis'],
    rawResponse: rawText,
    timestamp: typeof obj.timestamp === 'number' ? obj.timestamp : Date.now(),
  };
}

async function callClaude(
  apiKey: string,
  base64Image: string,
  mediaType: string,
  prompt: string,
  systemPrompt?: string
): Promise<string> {
  const body: {
    model: string;
    max_tokens: number;
    system?: string;
    messages: unknown[];
  } = {
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user' as const,
        content: [
          {
            type: 'image' as const,
            source: {
              type: 'base64' as const,
              media_type: mediaType as 'image/png' | 'image/jpeg' | 'image/webp',
              data: base64Image,
            },
          },
          { type: 'text' as const, text: prompt },
        ],
      },
    ],
  };
  if (systemPrompt?.trim()) body.system = systemPrompt.trim();

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errBody = await response.text();
    let message = `API 錯誤 ${response.status}`;
    try {
      const j = JSON.parse(errBody) as { error?: { message?: string } };
      if (j.error?.message) message = j.error.message;
    } catch {
      if (errBody) message = errBody.slice(0, 200);
    }
    throw new Error(message);
  }

  const data = (await response.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  const textBlock = data.content?.find((c) => c.type === 'text');
  return textBlock?.text ?? '';
}

async function callGemini(
  apiKey: string,
  base64Image: string,
  mimeType: string,
  prompt: string,
  systemPrompt?: string
): Promise<string> {
  const fullPrompt = systemPrompt?.trim()
    ? prompt
    : prompt + '\n\n請以 JSON 格式回覆。';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  console.log('🔍 Gemini API 請求:', {
    model: GEMINI_MODEL,
    url: url.replace(apiKey, 'API_KEY_HIDDEN'),
    mimeType,
    promptLength: fullPrompt.length,
    imageDataLength: base64Image.length,
    hasSystemPrompt: !!systemPrompt?.trim(),
  });

  const requestBody: {
    contents: unknown[];
    systemInstruction?: { parts: Array<{ text: string }> };
    generationConfig: unknown;
    safetySettings: unknown[];
  } = {
    contents: [
      {
        parts: [
          { inline_data: { mime_type: mimeType, data: base64Image } },
          { text: fullPrompt },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 4096,
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    ],
  };
  if (systemPrompt?.trim()) {
    requestBody.systemInstruction = { parts: [{ text: systemPrompt.trim() }] };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    console.log('📡 Gemini API 回應狀態:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      let errorData: { error?: { message?: string } } = {};
      try {
        errorData = JSON.parse(errorText) as { error?: { message?: string } };
      } catch {
        errorData = { error: { message: errorText } };
      }
      const apiMessage =
        errorData.error?.message ||
        `Gemini API 錯誤 (${response.status}): ${response.statusText}`;
      logApiError({
        provider: 'gemini',
        model: GEMINI_MODEL,
        endpoint: `POST .../v1beta/models/${GEMINI_MODEL}:generateContent`,
        method: 'POST',
        status: response.status,
        statusText: response.statusText,
        errorMessage: apiMessage,
        rawBody: errorData,
      });
      console.error('❌ Gemini API 錯誤:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });
      throw new Error(apiMessage);
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        finishReason?: string;
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    if (!data.candidates || !data.candidates[0]) {
      console.error('❌ Gemini API 回應格式異常:', data);
      throw new Error('Gemini API 回應格式異常');
    }

    const candidate = data.candidates[0];
    if (candidate.finishReason === 'SAFETY') {
      console.warn('⚠️ 回應被安全過濾器阻擋');
      throw new Error('內容被安全過濾器阻擋，請嘗試調整提示詞');
    }

    const text = candidate.content?.parts?.[0]?.text?.trim() ?? '';
    if (!text) {
      console.error('❌ 無法取得回應文字:', candidate);
      throw new Error('無法從 Gemini 取得有效回應');
    }

    console.log('✅ Gemini API 成功回應');
    return text;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    logApiError({
      provider: 'gemini',
      model: GEMINI_MODEL,
      endpoint: `POST .../v1beta/models/${GEMINI_MODEL}:generateContent`,
      method: 'POST',
      status: 0,
      errorMessage: msg,
      rawBody: error,
    });
    console.error('💥 Gemini API 調用失敗:', error);
    throw error;
  }
}

function toFriendlyGeminiError(errorMessage: string): Error | null {
  const lower = errorMessage.toLowerCase();
  if (
    lower.includes('quota') ||
    lower.includes('429') ||
    lower.includes('resource_exhausted')
  ) {
    return new Error(
      '😢 今天的免費配額已用完 (50次)\n\n' +
        '不用擔心!你可以:\n' +
        '1. 明天繼續使用 (00:00 重置)\n' +
        '2. 使用其他 Google 帳號申請新的 Key\n' +
        '3. 使用付費的 Claude API (品質更好)'
    );
  }
  if (
    lower.includes('invalid') ||
    lower.includes('403') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key')
  ) {
    return new Error(
      '❌ API Key 無效\n\n' +
        '請檢查:\n' +
        '1. Key 是否完整複製 (以 AIza 開頭)\n' +
        '2. Key 是否已被停用\n' +
        '3. 是否從正確的位置取得 Key\n\n' +
        '👉 重新申請: https://makersuite.google.com/app/apikey'
    );
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return new Error('⏱️ 請求太頻繁\n\n請稍等 1-2 分鐘後再試');
  }
  return null;
}

export async function analyzeScreenshot(options: AnalyzeOptions): Promise<AnalysisResult> {
  const { image, apiKey, provider, mode } = options;

  console.log('🚀 開始分析:', {
    provider,
    mode,
    imageSize: image.size,
    imageType: image.type,
  });

  try {
    const systemPrompt = getSystemPrompt(mode);
    const userPrompt = getUserPrompt(mode, !!systemPrompt?.trim());
    const base64Image = await fileToBase64(image);
    const mediaType = getMediaType(image);

    let rawText: string;
    if (provider === 'gemini') {
      console.log('📞 調用 Gemini API...', systemPrompt ? '(使用專家級 System Prompt)' : '');
      rawText = await callGemini(apiKey, base64Image, mediaType, userPrompt, systemPrompt);
    } else if (provider === 'claude') {
      console.log('📞 調用 Claude API...', systemPrompt ? '(使用專家級 System Prompt)' : '');
      rawText = await callClaude(apiKey, base64Image, mediaType, userPrompt, systemPrompt);
    } else {
      throw new Error(
        '目前僅支援 Google Gemini 與 Anthropic Claude，請在 API 設定中選擇其一。'
      );
    }

    if (!rawText.trim()) throw new Error('API 未回傳內容');
    console.log('✅ AI 回應成功，開始解析...');
    return parseAnalysisResult(rawText, mode);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : '未知錯誤';

    console.error('❌ 分析失敗:', {
      error: errorMessage,
      provider,
      timestamp: new Date().toISOString(),
    });

    if (provider === 'gemini') {
      const friendly = toFriendlyGeminiError(errorMessage);
      if (friendly) throw friendly;

      if (errorMessage.includes('404') || errorMessage.includes('NotFound')) {
        throw new Error(
          '❌ API 端點錯誤\n\n' +
            '模型名稱可能已更新，請聯繫開發者更新。'
        );
      }
      if (errorMessage.includes('400') || errorMessage.includes('BadRequest')) {
        throw new Error(
          '❌ 請求格式錯誤\n\n' +
            '請確認:\n' +
            '1. 圖片格式正確 (JPG/PNG/WebP)\n' +
            '2. 圖片大小 < 5MB\n' +
            '3. 若問題持續，請聯繫開發者'
        );
      }
      if (errorMessage.includes('403') || errorMessage.includes('Forbidden')) {
        throw new Error(
          '❌ API Key 無效\n\n請檢查 API Key 是否正確。'
        );
      }
      if (errorMessage.includes('429') || errorMessage.includes('TooManyRequests')) {
        throw new Error('⏱️ 請求太頻繁\n\n請稍等 1-2 分鐘後再試');
      }
    }

    throw error;
  }
}
