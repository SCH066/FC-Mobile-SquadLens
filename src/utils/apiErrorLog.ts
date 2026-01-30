/**
 * API 錯誤記錄：當呼叫 API 異常時，記錄 API 提供方回傳的錯誤資訊，
 * 供除錯與迭代系統使用（檢查 Console 或未來可上報後端）。
 */

export interface ApiErrorRecord {
  type: 'API_ERROR';
  provider: string;
  /** 例如 Gemini 的模型名稱 */
  model?: string;
  endpoint: string;
  method: string;
  status: number;
  statusText?: string;
  /** API 回傳的錯誤訊息（如 error.message） */
  errorMessage?: string;
  /** 原始回應 body 或 error 物件，便於排查 */
  rawBody?: unknown;
  timestamp: string;
}

const MAX_RECENT = 10;
const recentErrors: ApiErrorRecord[] = [];

/**
 * 記錄 API 錯誤並輸出到 Console，便於迭代時排查與改版。
 * 同時保留最近 N 筆於記憶體（可擴充為上報後端或寫入 localStorage）。
 */
export function logApiError(meta: Omit<ApiErrorRecord, 'type' | 'timestamp'>): void {
  const record: ApiErrorRecord = {
    ...meta,
    type: 'API_ERROR',
    timestamp: new Date().toISOString(),
  };
  recentErrors.unshift(record);
  if (recentErrors.length > MAX_RECENT) recentErrors.pop();

  console.error('[API 錯誤記錄] 供迭代排查用:', JSON.stringify(record, null, 2));
}

/** 取得最近記錄的 API 錯誤（除錯用） */
export function getRecentApiErrors(): ApiErrorRecord[] {
  return [...recentErrors];
}
