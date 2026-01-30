/**
 * FC Mobile 戰術板繁體中文對照（與遊戲內在地化一致）
 * LLM 回傳英文 key（如 Speed, Pass）時，用此對照顯示中文標籤與選項文字。
 */

export type TacticsSectionKey = 'buildUp' | 'chanceCreation' | 'defence';

/** 單一參數：中文標籤 + 數值 1/2/3 對應的選項文字 */
export interface ParamLabelConfig {
  label: string;
  options: Record<number, string>;
}

/** 區塊內參數的英文 key（含別名）→ 中文設定 */
export type SectionParamMap = Record<string, ParamLabelConfig>;

/** 組織 (BUILD UP) */
export const BUILD_UP_LABELS: SectionParamMap = {
  Speed: { label: '速度', options: { 1: '慢', 2: '均衡', 3: '快' } },
  Distance: { label: '傳球距離', options: { 1: '短', 2: '混合', 3: '長' } },
  Mentality: { label: '戰術思路', options: { 1: '防守', 2: '均衡', 3: '進攻' } },
  Positioning: { label: '跑位', options: { 1: '保持陣型', 2: '自由跑位' } },
  Position: { label: '跑位', options: { 1: '保持陣型', 2: '自由跑位' } },
};

/** 進攻 (OFFENCE) */
export const OFFENCE_LABELS: SectionParamMap = {
  Passing: { label: '傳球傾向', options: { 1: '安全', 2: '混合', 3: '冒險' } },
  Pass: { label: '傳球傾向', options: { 1: '安全', 2: '混合', 3: '冒險' } },
  Crossing: { label: '傳中傾向', options: { 1: '低', 2: '中', 3: '高' } },
  Cross: { label: '傳中傾向', options: { 1: '低', 2: '中', 3: '高' } },
  Shooting: { label: '射門傾向', options: { 1: '慎重', 2: '中', 3: '頻繁' } },
  Shoot: { label: '射門傾向', options: { 1: '慎重', 2: '中', 3: '頻繁' } },
  Positioning: { label: '跑位', options: { 1: '保持陣型', 2: '自由跑位' } },
  Position: { label: '跑位', options: { 1: '保持陣型', 2: '自由跑位' } },
};

/** 防守 (DEFENCE) */
export const DEFENCE_LABELS: SectionParamMap = {
  Pressure: { label: '施壓', options: { 1: '低', 2: '均衡', 3: '高' } },
  Press: { label: '施壓', options: { 1: '低', 2: '均衡', 3: '高' } },
  Width: { label: '寬度', options: { 1: '窄', 2: '均衡', 3: '寬' } },
  Aggression: { label: '侵略性', options: { 1: '低', 2: '均衡', 3: '高' } },
  Aggro: { label: '侵略性', options: { 1: '低', 2: '均衡', 3: '高' } },
  'Back Line': { label: '後防線', options: { 1: '自由', 2: '造越位' } },
  Line: { label: '後防線', options: { 1: '自由', 2: '造越位' } },
};

/** 依區塊取得參數對照 */
export const TACTICS_LABELS: Record<TacticsSectionKey, SectionParamMap> = {
  buildUp: BUILD_UP_LABELS,
  chanceCreation: OFFENCE_LABELS,
  defence: DEFENCE_LABELS,
};

/** 取得顯示用中文標籤；若無對照則回傳英文 key */
export function getParamLabel(section: TacticsSectionKey, englishKey: string): string {
  const map = TACTICS_LABELS[section];
  const config = map[englishKey];
  return config?.label ?? englishKey;
}

/** 取得數值對應的選項文字；若無對照則回傳數字 */
export function getValueLabel(section: TacticsSectionKey, englishKey: string, value: number): string {
  const map = TACTICS_LABELS[section];
  const config = map[englishKey];
  const options = config?.options;
  if (options && value in options) return options[value as keyof typeof options];
  return String(value);
}

/** 取得該參數的最大選項數（用於滑桿/圓點） */
export function getParamMax(section: TacticsSectionKey, englishKey: string): number {
  const map = TACTICS_LABELS[section];
  const config = map[englishKey];
  const keys = config?.options ? Object.keys(config.options).map(Number) : [];
  return keys.length > 0 ? Math.max(...keys) : 3;
}
