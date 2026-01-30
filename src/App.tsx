import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { AnalysisResult } from './types';
import { MOCK_TACTICAL_ANALYSIS } from './mockData';
import { ImageUpload } from './components/ImageUpload';
import { APIConfig, loadFromStorage } from './components/APIConfig';
import type { APIConfigState } from './components/APIConfig';
import { ModeSelector } from './components/ModeSelector';
import { AnalysisView } from './components/AnalysisView';
import { LoadingState } from './components/LoadingState';
import { UsageDebug } from './components/UsageDebug';
import { analyzeScreenshot } from './services/aiService';
import {
  incrementUsage,
  setTodayUsageToLimit,
  getKeyFingerprint,
} from './utils/usageTracker';
import { validateAPIKey } from './utils/apiValidator';

const App: React.FC = () => {
  const [squadLensStatus, setSquadLensStatus] = useState<'idle' | 'ready' | 'running' | 'done' | 'error'>('idle');
  const [squadLensResult, setSquadLensResult] = useState<AnalysisResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [squadLensError, setSquadLensError] = useState<string | null>(null);
  /** 畫面上目前的 API 設定（含未儲存的輸入），避免「貼新 Key 未儲存卻仍用舊 Key」 */
  const [apiConfigState, setApiConfigState] = useState<APIConfigState | null>(null);
  /** 分析完成後短暫冷卻，避免連點燒 API */
  const [analysisCooldownUntil, setAnalysisCooldownUntil] = useState(0);
  /** 是否顯示 API 設定（分析成功後自動隱藏） */
  const [showAPIConfig, setShowAPIConfig] = useState(true);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setApiConfigState(loadFromStorage());
  }, []);

  const handleStartAnalysisSquadLens = useCallback(async () => {
    // 優先使用畫面上的設定（含剛貼上未儲存的 Key），否則用 localStorage
    const config = (apiConfigState?.apiKey?.trim() ? apiConfigState : loadFromStorage()) as APIConfigState;
    if (!selectedFile) {
      setSquadLensError('請先上傳截圖');
      return;
    }
    if (!config.apiKey?.trim()) {
      setSquadLensError('請先在 API 設定中輸入 API Key');
      return;
    }
    setSquadLensError(null);
    setSquadLensStatus('running');

    // 1. 先驗證 API Key 是否正確／已開通，通過才往下分析
    const validation = await validateAPIKey(config.provider, config.apiKey.trim());
    if (!validation.valid) {
      setSquadLensError(
        validation.error ||
          'API Key 驗證未通過，請在 API 設定中重新輸入並點擊「驗證」'
      );
      setSquadLensStatus('error');
      return;
    }

    try {
      console.log('🚀 開始分析...');
      const result = await analyzeScreenshot({
        image: selectedFile,
        apiKey: config.apiKey.trim(),
        provider: config.provider,
        mode: 'tactical',
      });
      // ✅ 只有在成功後才計數!
      incrementUsage(config.provider, getKeyFingerprint(config.apiKey));
      console.log('✅ 分析成功，使用量 +1');
      setSquadLensResult(result);
      setSquadLensStatus('done');
      // ✅ 分析成功後自動隱藏 API 設定
      setShowAPIConfig(false);
      // 完成後 2 秒內禁止再按，避免連點燒 API
      const until = Date.now() + 2000;
      setAnalysisCooldownUntil(until);
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = setTimeout(() => setAnalysisCooldownUntil(0), 2000);
    } catch (err) {
      const message = err instanceof Error ? err.message : '分析失敗';
      console.error('❌ 分析失敗:', {
        error: err,
        message,
        provider: config.provider,
        timestamp: new Date().toISOString(),
      });
      // ❌ 失敗不計數!
      
      // 更精確的配額錯誤判斷：只有明確提到配額/額度用完才視為配額錯誤
      const isQuotaError =
        config.provider === 'gemini' &&
        (message.includes('免費配額已用完') ||
          message.includes('配額已用完') ||
          message.includes('quota') ||
          message.includes('resource_exhausted'));

      if (isQuotaError) {
        console.warn('⚠️ 檢測到配額錯誤，同步計數器至上限');
        setTodayUsageToLimit(config.provider, getKeyFingerprint(config.apiKey));
        setSquadLensError(
          '今日免費額度已用完，以下為 Demo 資料供參考。明天 00:00 重置或可換其他 Key。'
        );
        setSquadLensResult({ ...MOCK_TACTICAL_ANALYSIS, timestamp: Date.now() });
        setSquadLensStatus('done');
        const until = Date.now() + 2000;
        setAnalysisCooldownUntil(until);
        if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = setTimeout(() => setAnalysisCooldownUntil(0), 2000);
      } else {
        // 其他錯誤（網路、格式等）不影響配額計數
        console.log('ℹ️ 非配額錯誤，配額計數不受影響');
        setSquadLensError(message);
        setSquadLensStatus('error');
      }
    }
  }, [selectedFile, apiConfigState]);

  const handleDemoSquadLens = useCallback(() => {
    console.log('🎬 使用 Demo 資料 (不計入使用量)');
    setSquadLensError(null);
    setSquadLensStatus('running');
    setSquadLensResult({ ...MOCK_TACTICAL_ANALYSIS, timestamp: Date.now() });
    setSquadLensStatus('done');
    console.log('✅ Demo 完成 (未消耗配額)');
    // ❌ Demo 模式不調用 incrementUsage!
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <div className="app-title">FC Mobile SquadLens</div>
          <div className="app-subtitle">
            上傳截圖 → AI 分析 → 戰術建議與陣容調整
          </div>
        </div>
      </header>

      {/* SquadLens 流程：上傳、API、模式、分析結果 */}
      <section className="card">
        <div className="card-header">
          <div className="card-title">SquadLens 分析</div>
          <span className={`badge-status badge-status-${squadLensStatus}`}>
            {squadLensStatus}
          </span>
        </div>
        <div
          className={`grid gap-4 transition-all duration-300 ${
            squadLensStatus === 'done'
              ? 'grid-cols-1 lg:grid-cols-[400px_1fr]'
              : 'grid-cols-1 lg:grid-cols-2'
          }`}
        >
          <div className="space-y-4">
            <ImageUpload
              onFileSelect={(file) => {
                setSelectedFile(file);
                setSquadLensError(null);
                if (squadLensStatus === 'idle') setSquadLensStatus('ready');
              }}
              onClear={() => {
                setSelectedFile(null);
                setSquadLensError(null);
              }}
            />
            {/* API 設定 - 可選擇性顯示 */}
            {(showAPIConfig || !apiConfigState?.apiKey?.trim()) && (
              <APIConfig onConfigChange={setApiConfigState} />
            )}
            {/* 如果已隱藏，提供小按鈕重新打開 */}
            {!showAPIConfig && apiConfigState?.apiKey?.trim() && (
              <button
                type="button"
                onClick={() => setShowAPIConfig(true)}
                className="w-full py-2 px-4 text-sm text-slate-400 hover:text-slate-300 border border-slate-600 hover:border-slate-500 rounded-lg transition-colors"
              >
                ⚙️ 變更 AI 設定
              </button>
            )}
            <ModeSelector />
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                className="rounded-lg bg-ea-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-ea-blue/90 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleStartAnalysisSquadLens}
                disabled={
                  squadLensStatus === 'running' || Date.now() < analysisCooldownUntil
                }
              >
                {Date.now() < analysisCooldownUntil ? '冷卻中…' : '開始分析'}
              </button>
              <span className="text-xs text-slate-500">
                每次分析消耗 1 次額度 · 建議先用「使用 Demo 資料」試跑
              </span>
              <button
                type="button"
                className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
                onClick={handleDemoSquadLens}
                disabled={squadLensStatus === 'running'}
              >
                使用 Demo 資料
              </button>
            </div>
            {squadLensError && (
              <div className="rounded-lg border border-red-500/50 bg-red-950/30 px-3 py-2 text-sm text-red-200" role="alert">
                {squadLensError}
              </div>
            )}
          </div>
          <div>
            {squadLensStatus === 'running' && <LoadingState />}
            {squadLensStatus === 'done' && squadLensResult && (
              <AnalysisView result={squadLensResult} />
            )}
            {squadLensStatus === 'idle' && (
              <p className="text-sm text-slate-500">上傳陣容截圖後點擊「開始分析」或「使用 Demo 資料」。</p>
            )}
            {squadLensStatus === 'ready' && !squadLensResult && (
              <p className="text-sm text-slate-500">已選擇截圖，請點擊「開始分析」或「使用 Demo 資料」。</p>
            )}
            {squadLensStatus === 'error' && !squadLensResult && (
              <p className="text-sm text-slate-500">分析失敗，請檢查 API Key 或重試。</p>
            )}
          </div>
        </div>
      </section>
      <UsageDebug />
    </div>
  );
};

export default App;



