/**
 * Parse LLM hybrid response: JSON tactics block + Markdown deep analysis.
 * Input format:
 *   (Optional intro text...)
 *   ```json
 *   { "build_up": {...}, "offence": {...}, "defence": {...} }
 *   ```
 *   (Deep analysis Markdown...)
 */

import type { ParsedTactics, TacticsCategory } from './parseTacticsBlock';

/** Raw JSON shape from LLM (lowercase keys) */
export interface HybridTacticsJson {
  build_up?: Record<string, number>;
  offence?: Record<string, number>;
  defence?: Record<string, number>;
}

/** Map hybrid section keys (snake_case) → our ParsedTactics keys (PascalCase for display) */
const BUILD_UP_KEY_MAP: Record<string, string> = {
  speed: 'Speed',
  distance: 'Distance',
  mentality: 'Mentality',
  positioning: 'Positioning',
  position: 'Positioning',
};
const OFFENCE_KEY_MAP: Record<string, string> = {
  passing: 'Pass',
  cross: 'Cross',
  crossing: 'Cross',
  shooting: 'Shoot',
  shoot: 'Shoot',
  positioning: 'Positioning',
  position: 'Positioning',
};
const DEFENCE_KEY_MAP: Record<string, string> = {
  pressure: 'Pressure',
  press: 'Pressure',
  width: 'Width',
  aggression: 'Aggression',
  aggro: 'Aggression',
  backline: 'Back Line',
  back_line: 'Back Line',
  line: 'Back Line',
};

function mapSection(raw: Record<string, number> | undefined, keyMap: Record<string, string>): TacticsCategory {
  const out: TacticsCategory = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    const mapped = keyMap[k.toLowerCase()];
    if (mapped != null && typeof v === 'number') out[mapped] = v;
  }
  return out;
}

function jsonToParsedTactics(data: HybridTacticsJson): ParsedTactics | null {
  const buildUp = mapSection(data.build_up, BUILD_UP_KEY_MAP);
  const chanceCreation = mapSection(data.offence, OFFENCE_KEY_MAP);
  const defence = mapSection(data.defence, DEFENCE_KEY_MAP);
  if (
    Object.keys(buildUp).length === 0 &&
    Object.keys(chanceCreation).length === 0 &&
    Object.keys(defence).length === 0
  ) {
    return null;
  }
  return {
    buildUp: Object.keys(buildUp).length > 0 ? buildUp : { Speed: 1, Distance: 2, Mentality: 2, Positioning: 1 },
    chanceCreation: Object.keys(chanceCreation).length > 0 ? chanceCreation : { Pass: 2, Cross: 2, Shoot: 2, Positioning: 1 },
    defence: Object.keys(defence).length > 0 ? defence : { Pressure: 2, Width: 2, Aggression: 2, 'Back Line': 1 },
  };
}

/** Split raw response into JSON block and surrounding Markdown */
function splitHybrid(raw: string): { jsonStr: string | null; before: string; after: string } {
  const open = raw.search(/```json\s*/i);
  if (open < 0) return { jsonStr: null, before: raw.trim(), after: '' };
  const afterOpen = raw.slice(open + 7);
  const closeIdx = afterOpen.indexOf('```');
  if (closeIdx < 0) return { jsonStr: null, before: raw.slice(0, open).trim(), after: '' };
  const jsonStr = afterOpen.slice(0, closeIdx).trim();
  const after = afterOpen.slice(closeIdx + 3).trim();
  const before = raw.slice(0, open).trim();
  return { jsonStr, before, after };
}

/**
 * Parse hybrid response. Returns tactics (for VisualTacticsBoard) and deepAnalysisMarkdown (intro + analysis text).
 */
export function parseHybridResponse(rawResponse: string): {
  tactics: ParsedTactics | null;
  deepAnalysisMarkdown: string;
} {
  const { jsonStr, before, after } = splitHybrid(rawResponse);
  let tactics: ParsedTactics | null = null;
  if (jsonStr) {
    try {
      const data = JSON.parse(jsonStr) as HybridTacticsJson;
      tactics = jsonToParsedTactics(data);
    } catch {
      // ignore invalid JSON
    }
  }
  const deepAnalysisMarkdown = [before, after].filter(Boolean).join('\n\n');
  return { tactics, deepAnalysisMarkdown };
}

/** Detect if raw response looks like hybrid (contains ```json and tactics keys) */
export function looksLikeHybridResponse(raw: string): boolean {
  const t = raw.trim();
  return (
    (t.includes('```json') || t.includes('```\n{')) &&
    (t.includes('"build_up"') || t.includes('"offence"') || t.includes('"defence"') || t.includes('"build_up":'))
  );
}
