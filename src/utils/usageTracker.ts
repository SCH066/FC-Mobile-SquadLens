interface UsageRecord {
  date: string; // YYYY-MM-DD
  count: number;
  provider: string;
  /** 區分不同 API Key，不存完整 Key，只存指紋（前 6 + 後 4 字元） */
  keyFingerprint?: string;
}

const STORAGE_KEY = 'squadlens_usage_v2'; // v2: 清除舊數據，修正配額追蹤邏輯

/** 用於區分不同 API Key 的指紋（不洩漏完整 Key） */
export function getKeyFingerprint(apiKey: string): string {
  const k = apiKey.trim();
  if (k.length < 10) return '';
  return k.slice(0, 6) + k.slice(-4);
}

function getUsageRecords(): UsageRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function sameKey(r: UsageRecord, keyFingerprint: string): boolean {
  return (r.keyFingerprint ?? '') === (keyFingerprint ?? '');
}

export function getTodayUsage(provider: string, keyFingerprint?: string): number {
  const today = new Date().toISOString().split('T')[0];
  const records = getUsageRecords();
  const fp = keyFingerprint ?? '';
  const todayRecord = records.find(
    (r) =>
      r.date === today &&
      r.provider === provider &&
      sameKey(r, fp)
  );
  return todayRecord?.count ?? 0;
}

export function incrementUsage(provider: string, keyFingerprint?: string): void {
  const today = new Date().toISOString().split('T')[0];
  const records = getUsageRecords();
  const fp = keyFingerprint ?? '';
  const todayIndex = records.findIndex(
    (r) =>
      r.date === today &&
      r.provider === provider &&
      sameKey(r, fp)
  );

  if (todayIndex >= 0) {
    records[todayIndex].count += 1;
    records[todayIndex].keyFingerprint = fp || undefined;
  } else {
    records.push({ date: today, count: 1, provider, keyFingerprint: fp || undefined });
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const filtered = records.filter(
    (r) => new Date(r.date) >= sevenDaysAgo
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    const newCount = getTodayUsage(provider, fp);
    console.log('📊 使用量更新:', {
      provider,
      date: today,
      keyFingerprint: fp || '(未指定)',
      newCount,
      limit: provider === 'gemini' ? 50 : '無限',
    });
  } catch {
    // ignore
  }
}

/** 當 API 回報配額已用完時呼叫，讓本機顯示與錯誤訊息一致（例如 50/50） */
export function setTodayUsageToLimit(provider: string, keyFingerprint?: string): void {
  const limit = provider === 'gemini' ? 50 : Infinity;
  if (limit === Infinity) return;

  const today = new Date().toISOString().split('T')[0];
  const records = getUsageRecords();
  const fp = keyFingerprint ?? '';
  const todayIndex = records.findIndex(
    (r) =>
      r.date === today &&
      r.provider === provider &&
      sameKey(r, fp)
  );

  if (todayIndex >= 0) {
    records[todayIndex].count = limit;
    records[todayIndex].keyFingerprint = fp || undefined;
  } else {
    records.push({ date: today, count: limit, provider, keyFingerprint: fp || undefined });
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const filtered = records.filter(
    (r) => new Date(r.date) >= sevenDaysAgo
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // ignore
  }
}

/** 重置今日使用量（用於測試或手動重置） */
export function resetTodayUsage(provider: string, keyFingerprint?: string): void {
  const today = new Date().toISOString().split('T')[0];
  const records = getUsageRecords();
  const fp = keyFingerprint ?? '';
  const filtered = records.filter(
    (r) => !(r.date === today && r.provider === provider && sameKey(r, fp))
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    console.log('🔄 已重置今日使用量:', { provider, date: today, keyFingerprint: fp || '(未指定)' });
  } catch {
    // ignore
  }
}

/** 清除所有使用記錄 */
export function clearAllUsage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    console.log('🗑️ 已清除所有使用記錄');
  } catch {
    // ignore
  }
}

/** 取得下次重置時間 */
function getNextResetTime(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow.toLocaleString('zh-TW', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getUsageStats(
  provider: string,
  keyFingerprint?: string
): {
  today: number;
  limit: number;
  remaining: number | string;
  percentage: number;
  hasLimit: boolean;
  willResetAt: string;
} {
  const today = getTodayUsage(provider, keyFingerprint);
  const limit = provider === 'gemini' ? 50 : Infinity;
  const remaining =
    limit === Infinity ? '無限' : Math.max(0, limit - today);
  const percentage = limit === Infinity ? 0 : Math.min(100, (today / limit) * 100);

  return {
    today,
    limit,
    remaining,
    percentage,
    hasLimit: limit !== Infinity,
    willResetAt: getNextResetTime(),
  };
}
