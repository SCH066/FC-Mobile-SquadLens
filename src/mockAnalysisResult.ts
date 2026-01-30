import type { PitchAnalysisResult } from './types';

// 固定 Demo 用 MOCK，符合 Pitch 視圖 contract
export const MOCK_ANALYSIS_RESULT: PitchAnalysisResult = {
  status: 'ok',
  processed_count: 11,
  matched_players: [
    { name: 'Oliver Kahn', position: 'GK', ovr: 120, base_card_id: 'gk_kahn' },
    { name: 'Roberto Carlos', position: 'LB', ovr: 120, base_card_id: 'lb_carlos' },
    { name: 'Lilian Thuram', position: 'CB', ovr: 120, base_card_id: 'cb_Thuram' },
    { name: 'Lúcio', position: 'CB', ovr: 120, base_card_id: 'cb_lucio' },
    { name: 'Zambrotta', position: 'RB', ovr: 120, base_card_id: 'rb_zambrotta' },
    { name: 'Declan Rice', position: 'CDM', ovr: 120, base_card_id: 'cdm_rice' },
    { name: 'Veira', position: 'CM', ovr: 120, base_card_id: 'cm_vieira' },
    { name: 'Gerrard', position: 'CM', ovr: 120, base_card_id: 'cm_gerrard' },
    { name: 'Mbappe', position: 'LW', ovr: 118, base_card_id: 'lw_mbappe' },
    { name: 'Ronaldo (R9)', position: 'ST', ovr: 120, base_card_id: 'st_r9' },
    { name: 'Jairzinho', position: 'RW', ovr: 118, base_card_id: 'rw_jairzinho' }
  ],
  recommendations: [
    {
      rule_type: 'GK_HEIGHT',
      severity: 'red',
      confidence: 1.0,
      message: '守門員 Oliver Kahn 身高 188cm，低於建議的 190cm。',
      target_base_card_id: 'gk_kahn'
    }
  ],
  unmatched_players: [
    { raw_name: 'Unrecognized Player A', position: 'CAM', current_ovr: 115 },
    { raw_name: 'New Card Player B', position: 'RB', current_ovr: 118 }
  ]
};



