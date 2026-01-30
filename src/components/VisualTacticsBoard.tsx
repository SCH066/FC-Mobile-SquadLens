import React from 'react';
import type { ParsedTactics, TacticsCategory } from '../utils/parseTacticsBlock';
import {
  getParamLabel,
  getValueLabel,
  getParamMax,
  type TacticsSectionKey,
} from '../utils/tacticsLabels';

interface VisualTacticsBoardProps {
  data: ParsedTactics;
  className?: string;
}

function SliderRow({
  section,
  englishKey,
  value,
}: {
  section: TacticsSectionKey;
  englishKey: string;
  value: number;
}) {
  const v = Math.max(1, Number(value));
  const max = getParamMax(section, englishKey);
  const clamped = Math.min(max, v);
  const labelZh = getParamLabel(section, englishKey);
  const valueZh = getValueLabel(section, englishKey, clamped);
  const segments = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-0.5 py-1.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400 tabular-nums shrink-0">{labelZh}</span>
        <div
          className="flex rounded-md bg-slate-800/80 p-0.5 shrink-0"
          role="slider"
          aria-valuenow={clamped}
          aria-valuemin={1}
          aria-valuemax={max}
          aria-label={labelZh}
        >
          {segments.map((n) => (
            <span
              key={n}
              className={`min-w-[28px] rounded px-2 py-0.5 text-center text-xs font-semibold transition-colors ${
                n === clamped ? 'bg-ea-blue text-white' : 'text-slate-500'
              }`}
            >
              {n}
            </span>
          ))}
        </div>
      </div>
      <p className="text-[10px] text-slate-500 text-right truncate" title={valueZh}>
        {valueZh}
      </p>
    </div>
  );
}

function TacticsCard({
  section,
  title,
  subtitle,
  settings,
  accent,
}: {
  section: TacticsSectionKey;
  title: string;
  subtitle: string;
  settings: TacticsCategory;
  accent: 'blue' | 'green' | 'amber';
}) {
  const entries = Object.entries(settings).filter(
    (e): e is [string, number] => typeof e[1] === 'number'
  );
  const borderColor =
    accent === 'blue'
      ? 'border-[#0066FF]/40'
      : accent === 'green'
        ? 'border-[#00FF41]/30'
        : 'border-amber-500/30';

  return (
    <div
      className={`min-w-0 rounded-xl border-2 bg-slate-900/90 p-4 shadow-lg backdrop-blur-sm ${borderColor}`}
    >
      <div className="mb-4 flex items-baseline justify-between border-b border-slate-700/60 pb-2">
        <h4 className="text-base font-bold tracking-wide text-slate-100">{title}</h4>
        <span className="text-[10px] uppercase tracking-wider text-slate-500">{subtitle}</span>
      </div>
      <div className="space-y-1">
        {entries.map(([englishKey, value]) => (
          <SliderRow key={englishKey} section={section} englishKey={englishKey} value={value} />
        ))}
      </div>
    </div>
  );
}

export const VisualTacticsBoard: React.FC<VisualTacticsBoardProps> = ({ data, className = '' }) => {
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl" aria-hidden>🛠️</span>
        <h3 className="text-base font-bold text-slate-100">戰術板推薦 (Tactical Setup)</h3>
      </div>
      <div className="grid gap-4 sm:grid-cols-3 min-w-0">
        <TacticsCard
          section="buildUp"
          title="組織"
          subtitle="Build Up"
          settings={data.buildUp}
          accent="blue"
        />
        <TacticsCard
          section="chanceCreation"
          title="進攻"
          subtitle="Offence"
          settings={data.chanceCreation}
          accent="green"
        />
        <TacticsCard
          section="defence"
          title="防守"
          subtitle="Defence"
          settings={data.defence}
          accent="amber"
        />
      </div>
    </div>
  );
};
