export type AnalysisStatus = 'idle' | 'ready' | 'running' | 'done' | 'error';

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

export interface AnalysisResult {
  status: 'ok' | 'error';
  processed_count: number;
  matched_players: MatchedPlayer[];
  recommendations: Recommendation[];
  unmatched_players: UnmatchedPlayer[];
  error_message?: string;
}



