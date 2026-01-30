import React from 'react';
import { getTodayUsage, clearAllUsage } from '../utils/usageTracker';

/** 使用量除錯工具（僅開發模式顯示） */
export const UsageDebug: React.FC = () => {
  // 只在開發模式顯示
  if (!(import.meta.env?.DEV || import.meta.env?.MODE === 'development')) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-slate-900 border border-slate-700 rounded-lg p-4 text-xs shadow-xl z-50">
      <div className="font-bold mb-2 text-slate-200">🔧 使用量除錯</div>
      <div className="space-y-1 text-slate-400 mb-3">
        <div>
          Gemini: <span className="font-mono text-blue-400">{getTodayUsage('gemini')}</span> / 50
        </div>
        <div>
          Claude: <span className="font-mono text-purple-400">{getTodayUsage('claude')}</span>
        </div>
        <div>
          OpenAI: <span className="font-mono text-green-400">{getTodayUsage('openai')}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (confirm('確定要清除所有使用記錄？')) {
            clearAllUsage();
            alert('已清除所有使用記錄');
            window.location.reload();
          }
        }}
        className="w-full px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-xs transition-colors"
      >
        清除所有記錄
      </button>
    </div>
  );
};
