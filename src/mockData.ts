import type { AnalysisResult } from './types';

/**
 * Demo 模式用 Mock 資料 (Sprint 1)
 * 對應 README 中的 AnalysisResult 格式
 */
const MOCK_EXPERT_RAW = `## 🩺 診斷報告 (Diagnosis)
* **陣型分析:** 4-3-3 Attack 中場缺乏防守覆蓋，容易被反擊打穿。
* **關鍵隱憂:** Gerrard + Zico + Gullit 均為進攻心態，無專職防守中場。

## 🛠️ 戰術板推薦 (Tactical Setup)
組織: Speed: 3, Distance: 2, Mentality: 2, Position: 1
進攻: Pass: 2, Cross: 3, Shoot: 2, Position: 1
防守: Press: 3, Width: 2, Aggro: 2, Line: 2

## 🔄 轉會建議 (Market Moves)
* **❌ 出售 (Sell):** Gerrard (120 CM) - 防守心態不足，無法單獨覆蓋後場
* **✅ 買入 (Buy):** Vieira (120 CM) 或 Rodri (120 CDM) - 補強中場掃蕩
`;

export const MOCK_TACTICAL_ANALYSIS: AnalysisResult = {
  mode: 'tactical',
  rawResponse: MOCK_EXPERT_RAW,
  timestamp: Date.now(),
  diagnosis: {
    modelChecks: [
      '門將 (GK) 身高 187cm，建議更換為 190cm+ 的門將',
      '左中衛速度僅 75，建議提升至 85+',
    ],
    hiddenAttributes: [
      '中場 Rice 工作效率為 High/Low，會導致防守空虛',
      '右邊鋒缺乏「精準射門」特質',
    ],
    metaStatus: '整體陣容偏向 24 賽季 Meta，需要更新部分位置',
  },
  tacticalSettings: {
    formation: '2131',
    attack: '1132',
    defense: '3131',
    explanation: '單後腰陣型需要短傳配合，避免 Rice 被孤立',
  },
  transferAdvice: {
    sellList: [{ name: '範例球員 A', position: 'CB', ovr: 82, reason: '速度不足' }],
    buyList: [{ name: '範例球員 B', position: 'GK', ovr: 88, reason: '身高 192cm' }],
  },
};

export const MOCK_RESOURCE_ANALYSIS: AnalysisResult = {
  mode: 'resource',
  rawResponse: '',
  timestamp: Date.now(),
  resourceInventory: {
    coins: 500000,
    gems: 1200,
    fragments: 45,
  },
  roiAnalysis: {
    currentEvent: '傳奇抽卡',
    shouldPull: false,
    reasoning: '當前 Meta 下，建議保留資源給下波活動',
    alternatives: ['存鑽等 TOTY', '先補強後防'],
  },
};
