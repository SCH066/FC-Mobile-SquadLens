/**
 * FC Mobile SquadLens - TypeScript 型別定義
 * 對應 README.md 與 DEVELOPMENT.md 規格
 */

// ========== 通用 / 狀態 ==========

export type AIProvider = 'claude' | 'openai' | 'gemini';

export type AnalysisMode = 'tactical' | 'resource';

export type AnalysisStatus = 'idle' | 'ready' | 'running' | 'done' | 'error';

// ========== SquadLens 分析結果 (README - AI 回應格式) ==========

export interface Player {
  name: string;
  position: string;
  ovr: number;
  reason: string;
}

export interface Diagnosis {
  modelChecks: string[];
  hiddenAttributes: string[];
  metaStatus: string;
}

export interface TacticalSettings {
  formation: string;
  attack: string;
  defense: string;
  explanation: string;
}

export interface TransferAdvice {
  sellList: Player[];
  buyList: Player[];
}

export interface ResourceInventory {
  coins: number;
  gems: number;
  fragments: number;
}

export interface ROIAnalysis {
  currentEvent: string;
  shouldPull: boolean;
  reasoning: string;
  alternatives: string[];
}

/** AI 回應格式 (戰術健檢 / 資源管理) */
export interface AnalysisResult {
  mode: AnalysisMode;
  diagnosis?: Diagnosis;
  tacticalSettings?: TacticalSettings;
  transferAdvice?: TransferAdvice;
  resourceInventory?: ResourceInventory;
  roiAnalysis?: ROIAnalysis;
  rawResponse: string;
  timestamp: number;
}

// ========== Pitch 戰情室格式 (既有 UI：陣容 OVR / 警示 / unmatched) ==========

export type RuleType = 'GK_HEIGHT' | 'LOW_OVR';
export type Severity = 'red' | 'yellow';

export interface MatchedPlayer {
  name: string;
  position: string;
  ovr: number;
  base_card_id: string;
}

export interface Recommendation {
  rule_type: RuleType;
  severity: Severity;
  confidence: number;
  message: string;
  target_base_card_id?: string;
}

export interface UnmatchedPlayer {
  raw_name: string;
  position: string;
  current_ovr: number;
}

/** 陣容分析 API 回傳格式 (Pitch 視圖 / Scout Report 用) */
export interface PitchAnalysisResult {
  status: 'ok' | 'error';
  processed_count: number;
  matched_players: MatchedPlayer[];
  recommendations: Recommendation[];
  unmatched_players: UnmatchedPlayer[];
  error_message?: string;
}
