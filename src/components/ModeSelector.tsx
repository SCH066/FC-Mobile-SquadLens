import React from 'react';

/** 僅保留戰術健檢，資源管理模式已移除以聚焦戰術與陣容調整 */
export interface ModeSelectorProps {
  className?: string;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ className = '' }) => {
  return (
    <div className={`rounded-xl border border-slate-600 bg-slate-900/50 p-4 ${className}`}>
      <h3 className="mb-1 text-sm font-semibold text-slate-200">戰術健檢</h3>
      <p className="text-xs text-slate-500">
        上傳球隊陣容截圖，取得診斷、戰術板調校與陣容調整建議。
      </p>
    </div>
  );
};
