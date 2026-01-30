import React, { useCallback, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { AnalysisResult, Player } from '../types';
import { splitExpertMarkdown } from '../utils/parseTacticsBlock';
import { parseHybridResponse, looksLikeHybridResponse } from '../utils/parseHybridResponse';
import { VisualTacticsBoard } from './VisualTacticsBoard';

/** 是否為專家級 Markdown 報告（診斷報告 / 戰術板 / 轉會建議） */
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

/** 從深度分析 Markdown 中抽出「戰術板調校」區塊（含理由），其餘為前後文 */
function splitTacticsReasons(deepAnalysisMarkdown: string): { tacticsReasons: string; restBefore: string; restAfter: string; rest: string } {
  const start = deepAnalysisMarkdown.search(/戰術板調校|🛠️\s*戰術|##\s*🛠️/i);
  if (start < 0) return { tacticsReasons: '', restBefore: deepAnalysisMarkdown, restAfter: '', rest: deepAnalysisMarkdown };
  const slice = deepAnalysisMarkdown.slice(start);
  const end = slice.search(/\n##\s*🔄|陣容外科手術|Squad Surgery/i);
  const tacticsReasons = end > 0 ? slice.slice(0, end).trim() : slice.trim();
  const restBefore = deepAnalysisMarkdown.slice(0, start).trim();
  const restAfter = end > 0 ? slice.slice(end).trim() : '';
  const rest = [restBefore, restAfter].filter(Boolean).join('\n\n');
  return { tacticsReasons, restBefore, restAfter, rest };
}

/** 是否為混合回應（```json 戰術 + Markdown 深度分析） */
function useParsedResponse(rawResponse: string | undefined) {
  return useMemo(() => {
    if (!rawResponse) {
      return { isHybrid: false, tactics: null, tacticsBlockRaw: '', before: '', after: '', deepAnalysisMarkdown: '' };
    }
    if (looksLikeHybridResponse(rawResponse)) {
      const { tactics, deepAnalysisMarkdown } = parseHybridResponse(rawResponse);
      return {
        isHybrid: true,
        tactics,
        tacticsBlockRaw: '',
        before: '',
        after: '',
        deepAnalysisMarkdown,
      };
    }
    const { before, tactics, tacticsBlockRaw, after } = splitExpertMarkdown(rawResponse);
    return {
      isHybrid: false,
      tactics,
      tacticsBlockRaw,
      before,
      after,
      deepAnalysisMarkdown: '',
    };
  }, [rawResponse]);
}

interface AnalysisViewProps {
  result: AnalysisResult | null;
  className?: string;
}

function PlayerTable({
  title,
  players,
  emptyText,
}: {
  title: string;
  players: Player[];
  emptyText: string;
}) {
  if (!players?.length) {
    return (
      <div className="rounded-lg border border-slate-600 bg-slate-800/50 p-3">
        <h4 className="mb-2 text-xs font-semibold text-slate-400">{title}</h4>
        <p className="text-xs text-slate-500">{emptyText}</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-slate-600 bg-slate-800/50 p-3">
      <h4 className="mb-2 text-xs font-semibold text-slate-400">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-600 text-left text-slate-500">
              <th className="py-1.5 pr-2">姓名</th>
              <th className="py-1.5 pr-2">位置</th>
              <th className="py-1.5 pr-2">OVR</th>
              <th className="py-1.5">原因</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p, i) => (
              <tr key={`${p.name}-${i}`} className="border-b border-slate-700/50 text-slate-300">
                <td className="py-1.5 pr-2">{p.name}</td>
                <td className="py-1.5 pr-2">{p.position}</td>
                <td className="py-1.5 pr-2">{p.ovr}</td>
                <td className="py-1.5">{p.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    if (!result) return;
    const text =
      result.rawResponse ||
      JSON.stringify(
        {
          mode: result.mode,
          diagnosis: result.diagnosis,
          tacticalSettings: result.tacticalSettings,
          transferAdvice: result.transferAdvice,
          resourceInventory: result.resourceInventory,
          roiAnalysis: result.roiAnalysis,
        },
        null,
        2
      );
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [result]);

  if (!result) return null;

  const isTactical = result.mode === 'tactical';
  const showExpertMarkdown =
    isTactical &&
    result.rawResponse &&
    (looksLikeExpertMarkdown(result.rawResponse) || looksLikeHybridResponse(result.rawResponse));

  const parsed = useParsedResponse(result.rawResponse);
  const {
    isHybrid,
    tactics,
    tacticsBlockRaw,
    before,
    after,
    deepAnalysisMarkdown,
  } = parsed;

  const proseClass =
    'rounded-xl border border-slate-600 bg-slate-800/50 p-6 prose prose-invert prose-base max-w-none prose-headings:text-slate-100 prose-headings:font-bold prose-h1:text-2xl prose-h1:mb-4 prose-h2:text-xl prose-h2:mb-3 prose-h3:text-lg prose-h3:mb-2 prose-h4:text-base prose-p:text-slate-200 prose-p:leading-relaxed prose-p:mb-4 prose-li:text-slate-200 prose-li:leading-relaxed prose-li:mb-2 prose-strong:text-slate-100 prose-strong:font-semibold prose-table:text-slate-300 prose-td:text-slate-300 prose-th:text-slate-200 prose-ul:space-y-2 prose-ol:space-y-2 prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-4 prose-blockquote:italic';

  return (
    <div className={`space-y-8 ${className}`}>
      {/* 標題與操作 */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-700">
        <h2 className="text-2xl font-bold text-slate-100">
          {isTactical ? '戰術健檢結果' : '資源管理結果'}
        </h2>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
        >
          {copied ? '✓ 已複製' : '📋 複製結果'}
        </button>
      </div>

      {showExpertMarkdown && (
        <div className="space-y-8">
          {isHybrid ? (
            <>
              {(() => {
                const { tacticsReasons, restBefore, restAfter } = splitTacticsReasons(deepAnalysisMarkdown);
                return (
                  <>
                    {/* 診斷報告 - 如果有，顯示在最前面 */}
                    {restBefore && restBefore.trim() && (
                      <div className={`${proseClass} rounded-2xl shadow-lg`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{restBefore}</ReactMarkdown>
                      </div>
                    )}
                    {/* 戰術板 - 突出顯示 */}
                    {tactics && (
                      <div className="rounded-2xl border-2 border-blue-500/30 bg-gradient-to-br from-blue-900/30 to-slate-900/90 p-8 shadow-xl">
                        <VisualTacticsBoard data={tactics} />
                      </div>
                    )}
                    {/* 為什麼這樣設定 - 重點區塊 */}
                    {tacticsReasons && tacticsReasons.trim() && (
                      <div className="rounded-2xl border-2 border-blue-500/50 bg-gradient-to-br from-blue-900/40 to-blue-800/20 p-8 shadow-xl">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                            <span className="text-2xl">💡</span>
                          </div>
                          <h3 className="text-2xl font-bold text-slate-100">為什麼這樣設定</h3>
                        </div>
                        <div className="prose prose-invert prose-base max-w-none prose-headings:text-slate-100 prose-headings:font-bold prose-h1:text-2xl prose-h1:mb-4 prose-h2:text-xl prose-h2:mb-3 prose-h3:text-lg prose-h3:mb-2 prose-h4:text-base prose-p:text-slate-200 prose-p:leading-relaxed prose-p:mb-4 prose-li:text-slate-200 prose-li:leading-relaxed prose-li:mb-2 prose-strong:text-slate-100 prose-strong:font-semibold prose-ul:space-y-3 prose-ol:space-y-3">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{tacticsReasons}</ReactMarkdown>
                        </div>
                      </div>
                    )}
                    {/* 轉會建議等其他內容 - 必須顯示 */}
                    {restAfter && restAfter.trim() && (
                      <div className={`${proseClass} rounded-2xl shadow-lg`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{restAfter}</ReactMarkdown>
                      </div>
                    )}
                    {/* 如果沒有提取到任何內容，顯示完整的 deepAnalysisMarkdown */}
                    {!tacticsReasons && !restBefore && !restAfter && deepAnalysisMarkdown.trim() && (
                      <div className={`${proseClass} rounded-2xl shadow-lg`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{deepAnalysisMarkdown}</ReactMarkdown>
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          ) : (
            <>
              {/* 診斷報告 */}
              {before && (
                <div className={`${proseClass} rounded-2xl shadow-lg`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{before}</ReactMarkdown>
                </div>
              )}
              {/* 戰術板 - 突出顯示 */}
              {tactics ? (
                <div className="rounded-2xl border-2 border-blue-500/30 bg-gradient-to-br from-blue-900/30 to-slate-900/90 p-8 shadow-xl">
                  <VisualTacticsBoard data={tactics} />
                </div>
              ) : tacticsBlockRaw ? (
                <div className={`${proseClass} rounded-2xl shadow-lg`}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{tacticsBlockRaw}</ReactMarkdown>
                </div>
              ) : null}
              {/* 為什麼這樣設定 + 轉會建議等其他內容 - 從 tacticsBlockRaw 和 after 中提取 */}
              {(() => {
                // 合併 tacticsBlockRaw 和 after，從中提取「戰術板調校」區塊
                // 注意：如果 tactics 存在，tacticsBlockRaw 已經被視覺化顯示，所以這裡只從 after 提取
                // 如果 tactics 不存在，則從 tacticsBlockRaw + after 中提取
                const contentToParse = tactics ? after : [tacticsBlockRaw, after].filter(Boolean).join('\n\n');
                if (!contentToParse || !contentToParse.trim()) {
                  // 如果沒有內容可解析，但 after 存在，直接顯示
                  if (after && after.trim()) {
                    return (
                      <div className={`${proseClass} rounded-2xl shadow-lg`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{after}</ReactMarkdown>
                      </div>
                    );
                  }
                  return null;
                }
                
                const { tacticsReasons, restBefore, restAfter } = splitTacticsReasons(contentToParse);
                return (
                  <>
                    {/* 為什麼這樣設定 - 重點區塊 */}
                    {tacticsReasons && tacticsReasons.trim() && (
                      <div className="rounded-2xl border-2 border-blue-500/50 bg-gradient-to-br from-blue-900/40 to-blue-800/20 p-8 shadow-xl">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                            <span className="text-2xl">💡</span>
                          </div>
                          <h3 className="text-2xl font-bold text-slate-100">為什麼這樣設定</h3>
                        </div>
                        <div className="prose prose-invert prose-base max-w-none prose-headings:text-slate-100 prose-headings:font-bold prose-h1:text-2xl prose-h1:mb-4 prose-h2:text-xl prose-h2:mb-3 prose-h3:text-lg prose-h3:mb-2 prose-h4:text-base prose-p:text-slate-200 prose-p:leading-relaxed prose-p:mb-4 prose-li:text-slate-200 prose-li:leading-relaxed prose-li:mb-2 prose-strong:text-slate-100 prose-strong:font-semibold prose-ul:space-y-3 prose-ol:space-y-3">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{tacticsReasons}</ReactMarkdown>
                        </div>
                      </div>
                    )}
                    {/* 其餘內容（包含轉會建議等）- 必須顯示 */}
                    {restAfter && restAfter.trim() && (
                      <div className={`${proseClass} rounded-2xl shadow-lg`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{restAfter}</ReactMarkdown>
                      </div>
                    )}
                    {/* 如果沒有提取到理由，但 restBefore 存在，顯示它（可能是額外的說明） */}
                    {!tacticsReasons && restBefore && restBefore.trim() && (
                      <div className={`${proseClass} rounded-2xl shadow-lg`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{restBefore}</ReactMarkdown>
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          )}
          {!isHybrid && !before && !tactics && !tacticsBlockRaw && !after && result.rawResponse && (
            <div className={`${proseClass} rounded-2xl shadow-lg`}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.rawResponse}</ReactMarkdown>
            </div>
          )}
        </div>
      )}

      {isTactical && !showExpertMarkdown && result.diagnosis && (
        <div className="rounded-2xl border-2 border-yellow-500/30 bg-slate-900/80 overflow-hidden shadow-lg">
          {/* Header */}
          <div className="bg-yellow-900/20 px-6 py-4 border-b border-yellow-500/20">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⚠️</span>
              </div>
              <span>現狀診斷</span>
            </h3>
          </div>

          <div className="p-6 space-y-6">
            {/* 球員數值問題 */}
            {result.diagnosis.modelChecks && result.diagnosis.modelChecks.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📊</span>
                  </div>
                  <h4 className="text-lg font-semibold text-red-300">球員數值問題</h4>
                </div>
                <div className="space-y-3">
                  {result.diagnosis.modelChecks.map((check, i) => (
                    <div
                      key={`mc-${i}`}
                      className="flex items-start gap-4 p-4 bg-red-900/10 border border-red-500/20 rounded-xl hover:bg-red-900/20 transition-colors"
                    >
                      <div className="flex-shrink-0 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {i + 1}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed flex-1">{check}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 隱藏屬性問題 */}
            {result.diagnosis.hiddenAttributes && result.diagnosis.hiddenAttributes.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-xl">🔮</span>
                  </div>
                  <h4 className="text-lg font-semibold text-purple-300">隱藏屬性問題</h4>
                </div>
                <div className="space-y-3">
                  {result.diagnosis.hiddenAttributes.map((attr, i) => (
                    <div
                      key={`ha-${i}`}
                      className="flex items-start gap-4 p-4 bg-purple-900/10 border border-purple-500/20 rounded-xl hover:bg-purple-900/20 transition-colors"
                    >
                      <div className="flex-shrink-0 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {i + 1}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed flex-1">{attr}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meta 狀態 - 標籤樣式 */}
            {result.diagnosis.metaStatus && (
              <div className="pt-4 border-t border-slate-700">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📈</span>
                  <span className="text-sm text-slate-400">版本適性:</span>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      result.diagnosis.metaStatus.includes('Meta') ||
                      result.diagnosis.metaStatus.includes('強勢')
                        ? 'bg-green-500/20 text-green-300 border border-green-500/50'
                        : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50'
                    }`}
                  >
                    {result.diagnosis.metaStatus}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {isTactical && !showExpertMarkdown && result.tacticalSettings && (
        <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border-2 border-blue-500/50 rounded-2xl overflow-hidden shadow-xl">
          {/* Header */}
          <div className="bg-blue-900/60 px-6 py-4 border-b border-blue-500/30">
            <h3 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="text-3xl">⚽</span>
              <span>戰術板設定</span>
            </h3>
          </div>

          {/* 戰術代碼 - 大字體突出 */}
          <div className="px-8 py-6">
            <div className="grid grid-cols-3 gap-6 mb-6">
              {/* 組織 */}
              <div className="text-center group">
                <div className="mb-3">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500/20 rounded-full mb-2">
                    <span className="text-2xl">🏗️</span>
                  </div>
                  <div className="text-sm text-slate-400 font-medium">組織 BUILD UP</div>
                </div>
                <div className="text-5xl font-bold text-blue-400 font-mono tracking-wider group-hover:scale-110 transition-transform">
                  {result.tacticalSettings.formation}
                </div>
              </div>

              {/* 進攻 */}
              <div className="text-center group">
                <div className="mb-3">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500/20 rounded-full mb-2">
                    <span className="text-2xl">⚔️</span>
                  </div>
                  <div className="text-sm text-slate-400 font-medium">進攻 OFFENCE</div>
                </div>
                <div className="text-5xl font-bold text-green-400 font-mono tracking-wider group-hover:scale-110 transition-transform">
                  {result.tacticalSettings.attack}
                </div>
              </div>

              {/* 防守 */}
              <div className="text-center group">
                <div className="mb-3">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-red-500/20 rounded-full mb-2">
                    <span className="text-2xl">🛡️</span>
                  </div>
                  <div className="text-sm text-slate-400 font-medium">防守 DEFENCE</div>
                </div>
                <div className="text-5xl font-bold text-red-400 font-mono tracking-wider group-hover:scale-110 transition-transform">
                  {result.tacticalSettings.defense}
                </div>
              </div>
            </div>

            {/* 說明文字 - 加大行距 */}
            {result.tacticalSettings.explanation && (
              <div className="p-6 bg-slate-900/50 rounded-xl border border-slate-700">
                <div className="flex items-start gap-3">
                  <span className="text-2xl flex-shrink-0 mt-1">💡</span>
                  <p className="text-base text-slate-200 leading-relaxed">
                    {result.tacticalSettings.explanation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {isTactical && !showExpertMarkdown && result.transferAdvice && (
        <div className="bg-slate-900/80 border-2 border-slate-700 rounded-2xl overflow-hidden shadow-lg">
          {/* Header */}
          <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-700/50 rounded-lg flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
              <span>轉會市場</span>
            </h3>
          </div>

          <div className="p-6 space-y-6">
            {/* 建議出售 */}
            {result.transferAdvice.sellList && result.transferAdvice.sellList.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📉</span>
                  </div>
                  <h4 className="text-lg font-semibold text-red-300">建議出售</h4>
                </div>
                <div className="grid gap-3">
                  {result.transferAdvice.sellList.map((player, i) => (
                    <div
                      key={`sell-${i}`}
                      className="group p-5 bg-red-900/10 border-2 border-red-500/30 rounded-xl hover:bg-red-900/20 hover:border-red-500/50 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center text-2xl">
                            👤
                          </div>
                          <div>
                            <div className="font-bold text-white text-lg">{player.name}</div>
                            <div className="flex items-center gap-2 text-sm text-slate-400">
                              <span className="px-2 py-0.5 bg-slate-700 rounded">{player.position}</span>
                              <span>•</span>
                              <span className="font-mono">OVR {player.ovr}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 pl-16">
                        <span className="text-red-400 text-lg flex-shrink-0">→</span>
                        <p className="text-sm text-slate-300 leading-relaxed">{player.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 建議購買 */}
            {result.transferAdvice.buyList && result.transferAdvice.buyList.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📈</span>
                  </div>
                  <h4 className="text-lg font-semibold text-green-300">建議購買</h4>
                </div>
                <div className="grid gap-3">
                  {result.transferAdvice.buyList.map((player, i) => (
                    <div
                      key={`buy-${i}`}
                      className="group p-5 bg-green-900/10 border-2 border-green-500/30 rounded-xl hover:bg-green-900/20 hover:border-green-500/50 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center text-2xl">
                            ⭐
                          </div>
                          <div>
                            <div className="font-bold text-white text-lg">{player.name}</div>
                            <div className="flex items-center gap-2 text-sm text-slate-400">
                              <span className="px-2 py-0.5 bg-slate-700 rounded">{player.position}</span>
                              <span>•</span>
                              <span className="font-mono">OVR {player.ovr}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 pl-16">
                        <span className="text-green-400 text-lg flex-shrink-0">→</span>
                        <p className="text-sm text-slate-300 leading-relaxed">{player.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {result.rawResponse && !showExpertMarkdown && (
        <details className="rounded-lg border border-slate-600 bg-slate-900/50">
          <summary className="cursor-pointer px-3 py-2 text-xs text-slate-500">
            檢視原始回應
          </summary>
          <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words px-3 py-2 text-xs text-slate-400">
            {result.rawResponse}
          </pre>
        </details>
      )}
    </div>
  );
};
