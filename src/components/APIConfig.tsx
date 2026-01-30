import React, { useState, useEffect, useCallback } from 'react';
import type { AIProvider } from '../types';
import { validateAPIKey } from '../utils/apiValidator';
import { getUsageStats, getKeyFingerprint, resetTodayUsage } from '../utils/usageTracker';

const STORAGE_KEY = 'squadlens_api_config';

export interface APIConfigState {
  provider: AIProvider;
  apiKey: string;
}

const PROVIDER_LABELS: Record<AIProvider, string> = {
  gemini: 'Google Gemini',
  claude: 'Anthropic Claude',
  openai: 'OpenAI GPT-4',
};

const PROVIDER_DESCRIPTIONS: Record<AIProvider, string> = {
  gemini: '每天 50 次免費',
  claude: '品質最好 · 付費',
  openai: '通用性好 · 付費',
};

const PROVIDER_HINTS: Record<AIProvider, string> = {
  claude: '通常以 sk-ant- 開頭',
  openai: '通常以 sk- 開頭',
  gemini: '通常以 AIza 開頭',
};

function validateApiKeyFormat(provider: AIProvider, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null; // 空值不擋，由呼叫端決定是否必填
  switch (provider) {
    case 'claude':
      if (!/^sk-ant-[a-zA-Z0-9-]+$/i.test(trimmed))
        return 'Claude API Key 格式不正確（例：sk-ant-...）';
      break;
    case 'openai':
      if (!/^sk-[a-zA-Z0-9-]+$/i.test(trimmed))
        return 'OpenAI API Key 格式不正確（例：sk-...）';
      break;
    case 'gemini':
      if (!/^AIza[ a-zA-Z0-9_-]+$/i.test(trimmed))
        return 'Gemini API Key 格式不正確（例：AIza...）';
      break;
  }
  return null;
}

/** 供 aiService 等讀取已儲存的 API 設定 */
export function loadFromStorage(): APIConfigState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as APIConfigState;
      if (parsed?.provider && ['claude', 'openai', 'gemini'].includes(parsed.provider)) {
        return {
          provider: parsed.provider as AIProvider,
          apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
        };
      }
    }
  } catch {
    // ignore
  }
  return { provider: 'gemini', apiKey: '' };
}

function persistToStorage(state: APIConfigState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export interface APIConfigProps {
  onConfigChange?: (config: APIConfigState) => void;
  className?: string;
}

export const APIConfig: React.FC<APIConfigProps> = ({ onConfigChange, className = '' }) => {
  const [provider, setProvider] = useState<AIProvider>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [formatError, setFormatError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true); // 預設展開
  const [validationStatus, setValidationStatus] = useState<{
    checking: boolean;
    result?: { valid: boolean; error?: string; info?: string };
  }>({ checking: false });

  useEffect(() => {
    const loaded = loadFromStorage();
    setProvider(loaded.provider);
    setApiKey(loaded.apiKey);
    // 如果有 API Key，預設收起
    if (loaded.apiKey?.trim()) {
      setIsExpanded(false);
    }
  }, []);

  const notify = useCallback(
    (p: AIProvider, key: string) => {
      onConfigChange?.({ provider: p, apiKey: key.trim() });
    },
    [onConfigChange]
  );

  useEffect(() => {
    notify(provider, apiKey);
  }, [provider, apiKey, notify]);

  const handleProviderSelect = (next: AIProvider) => {
    setProvider(next);
    setFormatError(null);
    setSaved(false);
    setValidationStatus({ checking: false });
  };

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setApiKey(value);
    setSaved(false);
    setValidationStatus({ checking: false });
    const err = validateApiKeyFormat(provider, value);
    setFormatError(err);
  };

  const handleValidate = async () => {
    if (!apiKey?.trim()) return;
    setValidationStatus({ checking: true });
    const result = await validateAPIKey(provider, apiKey);
    setValidationStatus({ checking: false, result });
  };

  const handleSave = () => {
    const err = validateApiKeyFormat(provider, apiKey);
    if (err) {
      setFormatError(err);
      return;
    }
    setFormatError(null);
    persistToStorage({ provider, apiKey: apiKey.trim() });
    setSaved(true);
  };

  const handleClear = () => {
    setApiKey('');
    setFormatError(null);
    setSaved(false);
    persistToStorage({ provider, apiKey: '' });
  };

  const usageStats = apiKey?.trim() && provider === 'gemini' 
    ? getUsageStats(provider, getKeyFingerprint(apiKey))
    : null;

  return (
    <div className={`rounded-xl border border-slate-600 bg-slate-900/50 overflow-hidden ${className}`}>
      {/* 可點擊的 Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-lg" aria-hidden>🤖</span>
          <div className="text-left">
            <h3 className="text-sm font-semibold text-slate-200">AI API 設定</h3>
            {apiKey?.trim() && !isExpanded && (
              <p className="text-xs text-slate-400 mt-0.5">
                {provider === 'gemini' && '✓ Google Gemini'}
                {provider === 'claude' && '✓ Anthropic Claude'}
                {provider === 'openai' && '✓ OpenAI GPT-4'}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {apiKey?.trim() ? (
            <span className="text-xs text-green-400">● 已設定</span>
          ) : (
            <span className="text-xs text-yellow-400">○ 未設定</span>
          )}
          <svg
            className={`w-5 h-5 text-slate-400 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* 可收合的內容 */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-700">
          <p className="pt-4 text-xs text-slate-500">
            API Key 僅儲存在你的瀏覽器，不會上傳至任何伺服器。
          </p>

          <div className="space-y-4">
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-400">
            供應商
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Gemini - 推薦卡片 */}
            <button
              type="button"
              onClick={() => handleProviderSelect('gemini')}
              className={`relative p-6 rounded-xl border-2 transition-all text-left ${
                provider === 'gemini'
                  ? 'border-blue-500 bg-blue-900/30 shadow-lg shadow-blue-500/20'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
            >
              <div className="absolute -top-3 -right-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                <span>⭐</span>
                <span>推薦</span>
              </div>
              <div className="absolute -top-3 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                免費
              </div>
              <div className="mt-2">
                <div className="text-xl font-bold text-white mb-2">
                  {PROVIDER_LABELS.gemini}
                </div>
                <div className="text-sm text-slate-300 mb-3">
                  每天 50 次免費 🎉
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>永久免費使用</span>
                </div>
              </div>
            </button>

            {/* Claude */}
            <button
              type="button"
              onClick={() => handleProviderSelect('claude')}
              className={`relative p-6 rounded-xl border-2 transition-all text-left ${
                provider === 'claude'
                  ? 'border-purple-500 bg-purple-900/30'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
            >
              <div className="text-xl font-bold text-white mb-2">
                {PROVIDER_LABELS.claude}
              </div>
              <div className="text-sm text-slate-300 mb-3">品質最好 ⚡</div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>付費</span>
                <span>•</span>
                <span>~$0.02/次</span>
              </div>
            </button>

            {/* OpenAI */}
            <button
              type="button"
              onClick={() => handleProviderSelect('openai')}
              className={`relative p-6 rounded-xl border-2 transition-all text-left ${
                provider === 'openai'
                  ? 'border-green-500 bg-green-900/30'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
            >
              <div className="text-xl font-bold text-white mb-2">
                {PROVIDER_LABELS.openai}
              </div>
              <div className="text-sm text-slate-300 mb-3">通用性好 🌐</div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>付費</span>
                <span>•</span>
                <span>~$0.03/次</span>
              </div>
            </button>
          </div>
        </div>

        {/* Gemini 申請教學卡片 */}
        {provider === 'gemini' && !apiKey?.trim() && (
          <div className="mt-6 rounded-lg border-2 border-blue-500 bg-gradient-to-r from-blue-900/40 to-blue-800/40 p-6 animate-pulse-slow">
            <div className="flex items-start gap-4">
              <div className="text-4xl">🎉</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-3">
                  免費取得 Gemini API Key (只需 5 分鐘!)
                </h3>
                <ol className="space-y-3 text-sm text-slate-200 mb-4">
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">
                      1
                    </span>
                    <div>
                      前往 Google AI Studio
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            window.open(
                              'https://makersuite.google.com/app/apikey',
                              '_blank'
                            );
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium transition-colors"
                        >
                          🚀 開啟 Google AI Studio
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">
                      2
                    </span>
                    <span>點擊「Get API Key」或「Create API Key」按鈕</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">
                      3
                    </span>
                    <span>選擇或創建一個 Google Cloud 專案</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">
                      4
                    </span>
                    <span>複製產生的 API Key (格式: AIza...)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">
                      5
                    </span>
                    <span>貼到下方的輸入框，點擊「儲存至本機」</span>
                  </li>
                </ol>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-blue-500/30">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-green-400">✓</span>
                    <span>完全免費</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-green-400">✓</span>
                    <span>每天 50 次</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-green-400">✓</span>
                    <span>不需信用卡</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gemini 免費配額說明 */}
        {provider === 'gemini' && (
          <div className="mt-4 rounded-lg border border-slate-700 bg-slate-800/50 p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-3">
              💡 免費配額說明
            </h4>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex justify-between items-center">
                <span>每日免費額度:</span>
                <span className="font-mono text-green-400">50 次</span>
              </div>
              <div className="border-t border-slate-700 pt-2 mt-2">
                <div className="text-xs text-slate-500 mb-2">預估使用情境:</div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>輕度使用 (5-10次/天): 完全免費 💯</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>中度使用 (20-30次/天): 完全免費 💯</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>重度使用 (40-50次/天): 完全免費 💯</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="api-key" className="mb-1 block text-xs font-medium text-slate-400">
            API Key
          </label>
          <div className="flex gap-2">
            <input
              id="api-key"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={handleKeyChange}
              placeholder={PROVIDER_HINTS[provider]}
              autoComplete="off"
              className="flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-ea-blue focus:outline-none focus:ring-1 focus:ring-ea-blue"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-xs text-slate-400 hover:text-slate-200"
              title={showKey ? '隱藏' : '顯示'}
            >
              {showKey ? '隱藏' : '顯示'}
            </button>
          </div>
          {formatError && (
            <p className="mt-1 text-xs text-red-400" role="alert">
              {formatError}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={!!formatError}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            儲存至本機
          </button>
          <button
            type="button"
            onClick={handleValidate}
            disabled={!apiKey?.trim() || validationStatus.checking}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            {validationStatus.checking ? '驗證中...' : '驗證'}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
          >
            清除
          </button>
        </div>
        {saved && (
          <span className="flex items-center text-xs text-emerald-400">已儲存</span>
        )}

        {/* 驗證結果 */}
        {validationStatus.result && (
          <div
            className={`mt-3 rounded-lg border p-3 ${
              validationStatus.result.valid
                ? 'bg-green-900/30 border-green-500'
                : 'bg-red-900/30 border-red-500'
            }`}
          >
            <div className="flex items-start gap-2">
              <span className="text-lg">
                {validationStatus.result.valid ? '✓' : '✗'}
              </span>
              <div className="flex-1 text-sm">
                {validationStatus.result.valid ? (
                  <div className="text-green-300">
                    {validationStatus.result.info}
                  </div>
                ) : (
                  <div className="text-red-300">
                    {validationStatus.result.error}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

            {/* 只在剩餘≤10次時顯示警告 */}
            {usageStats && typeof usageStats.remaining === 'number' && usageStats.remaining <= 10 && (
              <div
                className={`mt-4 p-4 rounded-lg border-2 ${
                  usageStats.remaining === 0
                    ? 'bg-red-900/30 border-red-500'
                    : 'bg-yellow-900/30 border-yellow-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">
                    {usageStats.remaining === 0 ? '⚠️' : '⏰'}
                  </span>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-200 mb-1">
                      {usageStats.remaining === 0
                        ? '今日免費額度已用完'
                        : `剩餘 ${usageStats.remaining} 次分析`}
                    </div>
                    <div className="text-sm text-slate-300">
                      {usageStats.remaining === 0 ? (
                        <>明天 00:00 重置，或使用其他 AI 選項</>
                      ) : (
                        <>注意配額即將用完 ({usageStats.today}/{usageStats.limit})</>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 開發模式才顯示完整使用量統計 */}
            {(import.meta.env?.DEV || import.meta.env?.MODE === 'development') && usageStats && (
              <details className="mt-4">
                <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-300">
                  開發者資訊
                </summary>
                <div className="mt-2 p-3 bg-slate-800/50 rounded text-xs space-y-2">
                  <div className="flex justify-between">
                    <span>今日使用:</span>
                    <span className="font-mono text-slate-300">
                      {usageStats.today} / {usageStats.limit}
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-1">
                    <div
                      className={`h-full transition-all ${
                        usageStats.percentage > 80
                          ? 'bg-red-500'
                          : usageStats.percentage > 50
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(100, usageStats.percentage)}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('確定要重置今日使用量？(僅測試用)')) {
                        resetTodayUsage(provider, getKeyFingerprint(apiKey));
                        window.location.reload();
                      }
                    }}
                    className="text-xs text-blue-400 hover:text-blue-300 underline"
                  >
                    重置計數器
                  </button>
                </div>
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
