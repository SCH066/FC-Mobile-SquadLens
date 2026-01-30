import type { AIProvider } from '../types';
import { logApiError } from './apiErrorLog';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  info?: string;
}

export async function validateAPIKey(
  provider: AIProvider,
  apiKey: string
): Promise<ValidationResult> {
  if (!apiKey || apiKey.trim() === '') {
    return {
      valid: false,
      error: 'API Key 不能為空',
    };
  }

  try {
    switch (provider) {
      case 'gemini':
        return await validateGeminiKey(apiKey.trim());
      case 'claude':
        return await validateClaudeKey(apiKey.trim());
      case 'openai':
        return await validateOpenAIKey(apiKey.trim());
      default:
        return { valid: false, error: '不支援的供應商' };
    }
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : '驗證失敗',
    };
  }
}

async function validateGeminiKey(apiKey: string): Promise<ValidationResult> {
  if (!apiKey.startsWith('AIza')) {
    return {
      valid: false,
      error: 'Gemini API Key 格式錯誤 (應以 AIza 開頭)',
    };
  }

  if (apiKey.length < 30) {
    return {
      valid: false,
      error: 'API Key 長度不正確',
    };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.ok) {
      const data = (await response.json()) as { models?: unknown[] };
      const count = data.models?.length ?? 0;
      return {
        valid: true,
        info: count > 0
          ? `✓ API Key 有效 (可用模型: ${count} 個，每天 50 次免費)`
          : '✓ API Key 有效 (每天 50 次免費)',
      };
    }

    const errBody = await response.text();
    let errorData: { error?: { message?: string } } = {};
    try {
      errorData = JSON.parse(errBody) as { error?: { message?: string } };
    } catch {
      errorData = { error: { message: errBody.slice(0, 500) } };
    }

    const apiMessage = errorData.error?.message || errBody.slice(0, 300);
    logApiError({
      provider: 'gemini',
      endpoint: 'GET https://generativelanguage.googleapis.com/v1beta/models',
      method: 'GET',
      status: response.status,
      statusText: response.statusText,
      errorMessage: apiMessage,
      rawBody: errorData,
    });

    if (response.status === 400) {
      return {
        valid: false,
        error: `請求格式錯誤: ${apiMessage}`,
      };
    }
    if (response.status === 403) {
      return {
        valid: false,
        error: 'API Key 無效或已被停用',
      };
    }
    if (response.status === 404) {
      return {
        valid: false,
        error: 'API 端點不存在，請聯繫開發者',
      };
    }

    return {
      valid: false,
      error: apiMessage || `驗證失敗 (${response.status})`,
    };
  } catch (error) {
    logApiError({
      provider: 'gemini',
      endpoint: 'GET https://generativelanguage.googleapis.com/v1beta/models',
      method: 'GET',
      status: 0,
      errorMessage: error instanceof Error ? error.message : String(error),
      rawBody: error,
    });
    console.error('Gemini API 驗證錯誤:', error);
    return {
      valid: false,
      error: '無法連接到 Gemini API，請檢查網路連線',
    };
  }
}

async function validateClaudeKey(apiKey: string): Promise<ValidationResult> {
  if (!apiKey.startsWith('sk-ant-')) {
    return {
      valid: false,
      error: 'Claude API Key 格式錯誤 (應以 sk-ant- 開頭)',
    };
  }

  // Claude 無免費的「僅驗證」端點，僅做格式檢查；實際分析時會再回報 401/403
  return {
    valid: true,
    info: '✓ 格式正確（請確認 Key 已開通並有額度）',
  };
}

async function validateOpenAIKey(apiKey: string): Promise<ValidationResult> {
  if (!apiKey.startsWith('sk-')) {
    return {
      valid: false,
      error: 'OpenAI API Key 格式錯誤 (應以 sk- 開頭)',
    };
  }

  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (response.ok) {
      return { valid: true, info: '✓ API Key 有效' };
    }
    if (response.status === 401) {
      return { valid: false, error: 'API Key 無效或已過期' };
    }
    if (response.status === 403) {
      return { valid: false, error: 'API Key 無權限或已被停用' };
    }
    return {
      valid: false,
      error: `驗證失敗 (${response.status})`,
    };
  } catch {
    return {
      valid: false,
      error: '無法連接到 OpenAI API',
    };
  }
}
