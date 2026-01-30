/**
 * Parse LLM tactics block from expert markdown.
 * Handles formats like:
 *   組織: Speed: 3, Distance: 2, Mentality: 2, Position: 1
 *   進攻: Pass: 2, Cross: 3, Shoot: 2, Position: 1
 *   防守: Press: 3, Width: 2, Aggro: 2, Line: 2
 * Also supports "組 織", "進 攻", "防 守" (with space) and markdown table rows.
 */

export interface TacticsCategory {
  /** Label keys and numeric values (1–3), e.g. { Speed: 3, Distance: 2 } */
  [key: string]: number | string;
}

export interface ParsedTactics {
  /** 組織 / Build Up */
  buildUp: TacticsCategory;
  /** 進攻 / Chance Creation */
  chanceCreation: TacticsCategory;
  /** 防守 / Defence */
  defence: TacticsCategory;
}

const CATEGORY_KEYS = [
  { patterns: ['組織', '組 織', 'Build Up', '組織 (Build Up)'], key: 'buildUp' as const },
  { patterns: ['進攻', '進 攻', 'Chance Creation', '進攻 (Chance Creation)'], key: 'chanceCreation' as const },
  { patterns: ['防守', '防 守', 'Defence', '防守 (Defence)'], key: 'defence' as const },
];

/** 表格「N-N-N-N」格式對應的英文 key 順序 */
const DASH_KEYS: Record<keyof ParsedTactics, string[]> = {
  buildUp: ['Speed', 'Distance', 'Mentality', 'Positioning'],
  chanceCreation: ['Pass', 'Cross', 'Shoot', 'Positioning'],
  defence: ['Pressure', 'Width', 'Aggression', 'Back Line'],
};

/** Parse "Key: 1, Key2: 2" into { Key: 1, Key2: 2 } */
function parseKeyValues(part: string): TacticsCategory {
  const out: TacticsCategory = {};
  // Match "Name: N" or "Name：N" (fullwidth colon)
  const pairs = part.split(/\s*,\s*/);
  for (const p of pairs) {
    const m = p.trim().match(/^([^:：]+)[:：]\s*(\d+)$/);
    if (m) {
      const label = m[1].trim();
      const num = parseInt(m[2], 10);
      if (label && !Number.isNaN(num)) out[label] = num;
    }
  }
  return out;
}

/** Extract tactics block from full markdown (between 戰術板 and next ## or 轉會) */
function extractTacticsBlock(raw: string): string {
  const tacticsStart = raw.search(/戰術板|🛠️|Tactical Setup|組織\s*[:：]|組\s*織\s*[:：]/i);
  if (tacticsStart < 0) return '';
  let slice = raw.slice(tacticsStart);
  // End at next ## or 轉會建議 / 診斷
  const nextSection = slice.search(/\n##\s|轉會建議|🔄|診斷報告|🩺/);
  if (nextSection > 0) slice = slice.slice(0, nextSection);
  return slice;
}

/**
 * Parse raw expert markdown and return structured tactics if found.
 * Returns null if the tactics block doesn't match expected format.
 */
export function parseTacticsBlock(rawResponse: string): ParsedTactics | null {
  const block = extractTacticsBlock(rawResponse);
  return block ? parseTacticsBlockFromBlock(block) : null;
}

function parseTacticsBlockFromBlock(block: string): ParsedTactics | null {
  if (!block.trim()) return null;
  const result: Partial<ParsedTactics> = {};
  const lines = block.split(/\n/).map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    // Skip markdown table header/separator
    if (/^[\s|:-]+$/.test(line) || line.startsWith('|') && line.includes('---')) continue;
    for (const { patterns, key } of CATEGORY_KEYS) {
      for (const pattern of patterns) {
        const regex = new RegExp(`(?:^|\\|)\\s*${escapeRegex(pattern)}\\s*[:：]\\s*(.+?)(?:\\s*\\||$)`, 'i');
        const m = line.match(regex);
        if (m) {
          const valuePart = m[1].replace(/\|/g, '').trim();
          const parsed = parseKeyValues(valuePart);
          if (Object.keys(parsed).length > 0) result[key] = parsed;
          break;
        }
      }
    }
  }

  // Also try line-based format: "組織: Speed: 3, Distance: 2, ..."
  for (const line of lines) {
    for (const { patterns, key } of CATEGORY_KEYS) {
      if (result[key]) continue;
      for (const pattern of patterns) {
        const regex = new RegExp(`^\\s*${escapeRegex(pattern)}\\s*[:：]\\s*(.+)`, 'i');
        const m = line.match(regex);
        if (m) {
          const parsed = parseKeyValues(m[1].trim());
          if (Object.keys(parsed).length > 0) result[key] = parsed;
          break;
        }
      }
    }
  }

  // Table format: | **組織** | 3-2-2-1 | or | 組織 | 3-2-2-1 | ... (dash-separated numbers)
  for (const line of lines) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').map((c) => c.trim()).filter(Boolean);
    if (cells.length < 2) continue;
    const firstCell = cells[0].replace(/\*+/g, '').trim();
    const valueCell = cells[1].trim();
    const dashMatch = valueCell.match(/^(\d)[-\s]*(\d)[-\s]*(\d)[-\s]*(\d)$/);
    if (!dashMatch) continue;
    const nums = [parseInt(dashMatch[1], 10), parseInt(dashMatch[2], 10), parseInt(dashMatch[3], 10), parseInt(dashMatch[4], 10)];
    for (const { patterns, key } of CATEGORY_KEYS) {
      if (result[key]) continue;
      const matched = patterns.some((p) => firstCell === p || firstCell.includes(p));
      if (matched) {
        const keys = DASH_KEYS[key];
        const parsed: TacticsCategory = {};
        keys.forEach((k, i) => { parsed[k] = nums[i]; });
        result[key] = parsed;
        break;
      }
    }
  }

  if (result.buildUp && result.chanceCreation && result.defence) {
    return result as ParsedTactics;
  }
  return null;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
}

/** Split expert markdown into before-tactics, tactics (parsed), raw tactics block, and after-tactics */
export function splitExpertMarkdown(rawResponse: string): {
  before: string;
  tactics: ParsedTactics | null;
  /** 戰術板區塊原始文字；解析失敗時可用來以 Markdown 顯示 */
  tacticsBlockRaw: string;
  after: string;
} {
  const tacticsStart = rawResponse.search(/戰術板|🛠️|Tactical Setup|組織\s*[:：]|組\s*織\s*[:：]/i);
  if (tacticsStart < 0) {
    return { before: rawResponse, tactics: null, tacticsBlockRaw: '', after: '' };
  }
  const afterStart = rawResponse.slice(tacticsStart).search(/\n##\s|轉會建議|🔄/);
  const tacticsEnd = afterStart > 0 ? tacticsStart + afterStart : rawResponse.length;
  const before = rawResponse.slice(0, tacticsStart).trim();
  const tacticsBlockRaw = rawResponse.slice(tacticsStart, tacticsEnd).trim();
  const after = rawResponse.slice(tacticsEnd).trim();
  const tactics = parseTacticsBlockFromBlock(tacticsBlockRaw);
  return { before, tactics, tacticsBlockRaw, after };
}
