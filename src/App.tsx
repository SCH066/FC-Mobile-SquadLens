import React, { useCallback, useMemo, useState } from 'react';
import type { AnalysisResult, AnalysisStatus, MatchedPlayer, Recommendation, UnmatchedPlayer } from './types';
import { MOCK_ANALYSIS_RESULT } from './mockAnalysisResult';

type RequestType = 'demo' | 'pasted_json' | 'upload';

interface AnalysisErrorState {
  message: string;
  statusFromPayload?: string;
  errorMessageFromPayload?: string;
}

const INITIAL_STATUS: AnalysisStatus = 'ready';

function computeAverageOvr(players: MatchedPlayer[]): string {
  if (!players.length) return '--';
  const sum = players.reduce((acc, p) => acc + p.ovr, 0);
  return Math.round(sum / players.length).toString();
}

function groupPlayersByBaseCardId(players: MatchedPlayer[]): Record<string, MatchedPlayer> {
  return players.reduce<Record<string, MatchedPlayer>>((acc, p) => {
    acc[p.base_card_id] = p;
    return acc;
  }, {});
}

const App: React.FC = () => {
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(INITIAL_STATUS);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorState, setErrorState] = useState<AnalysisErrorState | null>(null);
  const [jsonInput, setJsonInput] = useState('');

  const logStatusTransition = useCallback((from: AnalysisStatus, to: AnalysisStatus, requestType: RequestType) => {
    // Debug: analysisStatus transitions
    console.log('[analysisStatus] transition', { from, to, requestType });
  }, []);

  const applyAnalysisResult = useCallback(
    (result: AnalysisResult, requestType: RequestType) => {
      console.log('[analysis] applyAnalysisResult', {
        requestType,
        status: result.status,
        processed_count: result.processed_count
      });
      console.log('[debug] parsed JSON keys', Object.keys(result));

      setErrorState(null);
      setAnalysisResult(result);
      setAnalysisStatus((prev) => {
        const next: AnalysisStatus = 'done';
        logStatusTransition(prev, next, requestType);
        return next;
      });
    },
    [logStatusTransition]
  );

  const handleRunDemo = () => {
    const requestType: RequestType = 'demo';
    console.log('[request]', {
      requestType,
      function: 'handleRunDemo',
      contentType: 'application/json',
      hasImage: false
    });

    setErrorState(null);
    setAnalysisStatus((prev) => {
      const next: AnalysisStatus = 'running';
      logStatusTransition(prev, next, requestType);
      return next;
    });

    // Demo 路徑：永遠使用本地 MOCK，不打 API，不進 error
    try {
      applyAnalysisResult(MOCK_ANALYSIS_RESULT, requestType);
    } catch (err) {
      // 即使真的出錯，也強制 fallback 到本地 MOCK，保持 done
      console.error('[demo] unexpected error, falling back to MOCK', err);
      applyAnalysisResult(MOCK_ANALYSIS_RESULT, requestType);
    }
  };

  const handleApplyJson = () => {
    const requestType: RequestType = 'pasted_json';
    console.log('[request]', {
      requestType,
      function: 'handleApplyJson',
      contentType: 'application/json',
      hasImage: false
    });

    setErrorState(null);
    setAnalysisStatus((prev) => {
      const next: AnalysisStatus = 'running';
      logStatusTransition(prev, next, requestType);
      return next;
    });

    try {
      const parsedUnknown = JSON.parse(jsonInput);
      console.log('[debug] parsed JSON keys', Object.keys(parsedUnknown as Record<string, unknown>));

      const parsed = parsedUnknown as AnalysisResult;

      // 結構驗證（最小）
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON: not an object');
      }
      if (!('status' in parsed)) {
        throw new Error('Invalid structure: missing "status"');
      }
      if (!Array.isArray(parsed.matched_players)) {
        throw new Error('Invalid structure: "matched_players" must be an array');
      }
      if (!Array.isArray(parsed.recommendations)) {
        throw new Error('Invalid structure: "recommendations" must be an array');
      }
      if (!Array.isArray(parsed.unmatched_players)) {
        throw new Error('Invalid structure: "unmatched_players" must be an array');
      }

      applyAnalysisResult(parsed, requestType);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : typeof err === 'string' ? err : 'Unknown parse error';

      console.error('[pasted_json] error', err);

      const statusFromPayload =
        ((): string | undefined => {
          try {
            const maybe = JSON.parse(jsonInput) as { status?: string };
            return typeof maybe.status === 'string' ? maybe.status : undefined;
          } catch {
            return undefined;
          }
        })();

      const errorMessageFromPayload =
        ((): string | undefined => {
          try {
            const maybe = JSON.parse(jsonInput) as { error_message?: string };
            return typeof maybe.error_message === 'string' ? maybe.error_message : undefined;
          } catch {
            return undefined;
          }
        })();

      setErrorState({
        message,
        statusFromPayload,
        errorMessageFromPayload
      });

      setAnalysisStatus((prev) => {
        const next: AnalysisStatus = 'error';
        logStatusTransition(prev, next, requestType);
        return next;
      });
    }
  };

  const avgOvrDisplay = useMemo(() => {
    if (analysisStatus !== 'done' || !analysisResult) return '--';
    return computeAverageOvr(analysisResult.matched_players);
  }, [analysisStatus, analysisResult]);

  const playersByBaseCardId = useMemo(
    () => (analysisResult ? groupPlayersByBaseCardId(analysisResult.matched_players) : {}),
    [analysisResult]
  );

  const isRunning = analysisStatus === 'running';
  const isDone = analysisStatus === 'done';

  const renderPitchCircle = (label: string, baseCardId?: string, fallbackPosition?: string) => {
    let displayName = label;
    let displayPosition = fallbackPosition ?? '';
    let displayOvr: string | number = '--';

    if (isDone && baseCardId && playersByBaseCardId[baseCardId]) {
      const p = playersByBaseCardId[baseCardId];
      displayName = p.name;
      displayPosition = p.position;
      displayOvr = p.ovr;
    }

    return (
      <div className="pitch-circle" key={label}>
        <div className="pitch-circle-name">{displayName}</div>
        <div className="pitch-circle-pos">{displayPosition}</div>
        <div className="pitch-circle-ovr">{displayOvr}</div>
      </div>
    );
  };

  const recommendationsToShow: Recommendation[] =
    analysisStatus === 'done' && analysisResult ? analysisResult.recommendations : [];

  const unmatchedToShow: UnmatchedPlayer[] =
    analysisStatus === 'done' && analysisResult ? analysisResult.unmatched_players : [];

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <div className="app-title">FC Mobile 戰情室 · Sprint 1 MVP</div>
          <div className="app-subtitle">
            Pipeline: UI → JSON → Pitch OVR / AVG / GK_HEIGHT / Unmatched（無 OCR、無外部球員庫）
          </div>
        </div>
      </header>

      <section className="card">
        <div className="card-header">
          <div className="card-title">控制面板</div>
          <span className={`badge-status badge-status-${analysisStatus}`}>status: {analysisStatus}</span>
        </div>
        <div className="controls-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRunDemo}
            disabled={isRunning}
          >
            開始分析 Demo
          </button>
        </div>
        <div style={{ marginTop: 12 }} className="section-stack">
          <div className="card-title" style={{ fontSize: '0.85rem' }}>
            LLM JSON（貼上固定 analysis JSON）
          </div>
          <textarea
            className="textarea"
            placeholder="貼上符合 contract 的 JSON（status/matched_players/recommendations/unmatched_players）"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
          />
          <div className="controls-row" style={{ justifyContent: 'space-between' }}>
            <div className="helper-text">
              結構驗證：只檢查欄位存在，不檢查戰術品質。錯誤時會進入 error 狀態並顯示錯誤訊息。
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleApplyJson}
              disabled={isRunning || !jsonInput.trim()}
            >
              套用 JSON
            </button>
          </div>
        </div>
        {isRunning && <div className="loading-text">分析中…</div>}
      </section>

      {errorState && (
        <section className="error-panel">
          <div className="error-title">發生錯誤（analysisStatus = error）</div>
          <div>error.message: {errorState.message}</div>
          {errorState.statusFromPayload && <div>status: {errorState.statusFromPayload}</div>}
          {errorState.errorMessageFromPayload && (
            <div>error_message: {errorState.errorMessageFromPayload}</div>
          )}
        </section>
      )}

      <main className="layout-main">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Pitch 視圖 · OVR</div>
          </div>
          <div className="pitch">
            <div className="pitch-grid">
              {renderPitchCircle('GK', 'gk_kahn', 'GK')}
              {renderPitchCircle('LB', 'lb_carlos', 'LB')}
              {renderPitchCircle('CB L', 'cb_Thuram', 'CB')}
              {renderPitchCircle('CB R', 'cb_lucio', 'CB')}
              {renderPitchCircle('RB', 'rb_zambrotta', 'RB')}
              {renderPitchCircle('CDM', 'cdm_rice', 'CDM')}
              {renderPitchCircle('CM L', 'cm_vieira', 'CM')}
              {renderPitchCircle('CM R', 'cm_gerrard', 'CM')}
              {renderPitchCircle('LW', 'lw_mbappe', 'LW')}
              {renderPitchCircle('ST', 'st_r9', 'ST')}
              {renderPitchCircle('RW', 'rw_jairzinho', 'RW')}
            </div>
            <div className="metrics-row">
              <div className="metric-pill">
                <span className="metric-pill-label">AVG OVR</span>
                <span className="metric-pill-value">{avgOvrDisplay}</span>
              </div>
              <div className="metric-pill">
                <span className="metric-pill-label">Players</span>
                <span className="metric-pill-value">
                  {isDone && analysisResult ? analysisResult.matched_players.length : '--'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Scout Report / 分析結果</div>
          </div>
          {analysisStatus !== 'done' && (
            <div className="empty-state">請按「開始分析 Demo」或貼上 JSON 後按「套用 JSON」。</div>
          )}

          {analysisStatus === 'done' && analysisResult && (
            <div className="section-stack">
              <div>
                <div className="card-title" style={{ fontSize: '0.85rem', marginBottom: 6 }}>
                  Recommendations
                </div>
                {recommendationsToShow.length === 0 ? (
                  <div className="empty-state">此陣容目前沒有觸發任何規則。</div>
                ) : (
                  <div className="section-stack">
                    {recommendationsToShow.map((rec) => (
                      <div
                        key={`${rec.rule_type}-${rec.message}`}
                        className="recommendation-item"
                        style={{
                          background:
                            rec.severity === 'red'
                              ? 'rgba(127, 29, 29, 0.9)'
                              : 'rgba(161, 98, 7, 0.8)',
                          border:
                            rec.severity === 'red'
                              ? '1px solid rgba(248, 113, 113, 0.9)'
                              : '1px solid rgba(234, 179, 8, 0.9)'
                        }}
                      >
                        <div>{rec.message}</div>
                        <div className="recommendation-tag-row">
                          <span className={`chip ${rec.severity === 'red' ? 'chip-red' : 'chip-yellow'}`}>
                            {rec.rule_type}
                          </span>
                          <span className="chip">severity: {rec.severity}</span>
                          <span className="chip">confidence: {rec.confidence}</span>
                          {rec.target_base_card_id && (
                            <span className="chip">target: {rec.target_base_card_id}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="card-title" style={{ fontSize: '0.85rem', marginBottom: 6 }}>
                  Unmatched Players
                </div>
                {unmatchedToShow.length === 0 ? (
                  <div className="empty-state">沒有 unmatched players。</div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Raw Name</th>
                          <th>Position</th>
                          <th>Current OVR</th>
                        </tr>
                      </thead>
                      <tbody>
                        {unmatchedToShow.map((p) => (
                          <tr key={`${p.raw_name}-${p.position}`}>
                            <td>{p.raw_name}</td>
                            <td>{p.position}</td>
                            <td>{p.current_ovr}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;



