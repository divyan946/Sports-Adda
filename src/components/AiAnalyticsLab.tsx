import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Download,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { Player, SportType, Team } from '../types';
import {
  InjuryPredictionInput,
  deriveDefaultInputsForPlayer,
  forecastMatchOutcome,
  predictInjuryRisk,
} from '../utils/mlEngine';

interface AiAnalyticsLabProps {
  players: Player[];
  teams: Team[];
  currentSport: SportType;
}

const RISK_LABEL: Record<string, string> = {
  low: 'Low risk',
  moderate: 'Moderate risk',
  elevated: 'Elevated risk',
  critical: 'Critical risk',
};

const RISK_TEXT_COLOR: Record<string, string> = {
  low: 'text-[#6EE7B7]',
  moderate: 'text-[#FBBF24]',
  elevated: 'text-[#FDBA74]',
  critical: 'text-[#FCA5A5]',
};

const RISK_BAR_COLOR: Record<string, string> = {
  low: 'bg-[#2F855A]',
  moderate: 'bg-[#D97706]',
  elevated: 'bg-orange-500',
  critical: 'bg-[#B91C1C]',
};

export const AiAnalyticsLab: React.FC<AiAnalyticsLabProps> = ({
  players,
  teams,
  currentSport,
}) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    players.find((p) => p.sport === currentSport)?.id || players[0]?.id || ''
  );
  const [sportFilter, setSportFilter] = useState<'all' | SportType>('all');
  const [customInputs, setCustomInputs] = useState<Record<string, InjuryPredictionInput>>({});
  const [includeHomeAdvantage, setIncludeHomeAdvantage] = useState<boolean>(true);

  const selectedPlayer = useMemo(
    () => players.find((p) => p.id === selectedPlayerId) || players[0],
    [players, selectedPlayerId]
  );

  const activeInput = useMemo(() => {
    if (!selectedPlayer) {
      return {
        sessionRpe: 6,
        minutesPlayed: 75,
        sleepHours: 7.5,
        ambientTempC: 24,
        restDaysLastWeek: 2,
        hrDriftBpm: 6,
      };
    }
    return customInputs[selectedPlayer.id] || deriveDefaultInputsForPlayer(selectedPlayer);
  }, [selectedPlayer, customInputs]);

  const prediction = useMemo(() => {
    if (!selectedPlayer) return null;
    return predictInjuryRisk(selectedPlayer, activeInput);
  }, [selectedPlayer, activeInput]);

  // Compute squad-wide triage across all players
  const squadTriage = useMemo(() => {
    const scoped = sportFilter === 'all' ? players : players.filter((p) => p.sport === sportFilter);
    return scoped
      .map((player) => {
        const inp = customInputs[player.id] || deriveDefaultInputsForPlayer(player);
        const result = predictInjuryRisk(player, inp);
        const team = teams.find((t) => t.id === player.teamId);
        return { player, team, result };
      })
      .sort((a, b) => b.result.riskPercent - a.result.riskPercent);
  }, [players, teams, sportFilter, customInputs]);

  // Match forecaster state
  const sportTeams = useMemo(() => {
    const matching = teams.filter((t) => t.sport === currentSport);
    return matching.length >= 2 ? matching : teams.slice(0, 4);
  }, [teams, currentSport]);

  const [homeTeamId, setHomeTeamId] = useState<string>(sportTeams[0]?.id || teams[0]?.id || '');
  const [awayTeamId, setAwayTeamId] = useState<string>(sportTeams[1]?.id || teams[1]?.id || '');

  useEffect(() => {
    const first = sportTeams[0];
    const second = sportTeams[1] || teams.find((t) => t.id !== first?.id);
    if (first) setHomeTeamId(first.id);
    if (second) setAwayTeamId(second.id);
  }, [currentSport, sportTeams, teams]);

  const homeTeam = teams.find((t) => t.id === homeTeamId) || sportTeams[0] || teams[0];
  const awayTeam =
    teams.find((t) => t.id === awayTeamId && t.id !== homeTeam?.id) ||
    sportTeams.find((t) => t.id !== homeTeam?.id) ||
    teams[1] ||
    teams[0];

  const matchForecast = useMemo(() => {
    if (!homeTeam || !awayTeam) return null;
    return forecastMatchOutcome(homeTeam, awayTeam, homeTeam.sport, includeHomeAdvantage);
  }, [homeTeam, awayTeam, includeHomeAdvantage]);

  const updateSlider = (field: keyof InjuryPredictionInput, value: number) => {
    if (!selectedPlayer) return;
    setCustomInputs((prev) => ({
      ...prev,
      [selectedPlayer.id]: {
        ...activeInput,
        [field]: value,
      },
    }));
  };

  const resetPlayerModel = () => {
    if (!selectedPlayer) return;
    setCustomInputs((prev) => {
      const next = { ...prev };
      delete next[selectedPlayer.id];
      return next;
    });
  };

  const exportTriageCsv = () => {
    const headers = ['Athlete', 'Sport', 'Team', 'ACWR', 'RiskPercent', 'RiskTier', 'SessionLoadAU', 'Guidance'];
    const rows = squadTriage.map(({ player, team, result }) => [
      `"${player.name.replace(/"/g, '""')}"`,
      player.sport,
      `"${(team?.name || 'Unassigned').replace(/"/g, '""')}"`,
      result.acwr.toFixed(2),
      String(result.riskPercent),
      result.riskTier,
      String(result.sessionLoad),
      `"${result.recommendedAction.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apex-pitch-injury-risk-${sportFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Summary counts for triage header
  const highRiskCount = squadTriage.filter((r) => r.result.riskPercent >= 50).length;
  const avgAcwr =
    squadTriage.length > 0
      ? (squadTriage.reduce((acc, r) => acc + r.result.acwr, 0) / squadTriage.length).toFixed(2)
      : '0.00';

  if (!selectedPlayer || !prediction) {
    return (
      <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-8 text-center text-sm text-[#A8A79F]">
        No athlete profiles are available yet. Add a player under Rosters &amp; Metrics to run workload predictions.
      </div>
    );
  }

  // SVG ACWR chart coordinates
  const chartW = 620;
  const chartH = 210;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const minY = 0.4;
  const maxY = 1.9;
  const yScale = (val: number) => {
    const clamped = Math.min(maxY, Math.max(minY, val));
    return padT + ((maxY - clamped) / (maxY - minY)) * plotH;
  };
  const xScale = (idx: number) =>
    padL + (idx / Math.max(1, prediction.trend.length - 1)) * plotW;

  const polylinePts = prediction.trend
    .map((pt, i) => `${xScale(i).toFixed(1)},${yScale(pt.acwr).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6 pb-12">
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[#A8A79F]">
            <span>AI &amp; Machine Learning</span>
            <span aria-hidden="true">·</span>
            <span>Explainable Logistic Regression</span>
            <span aria-hidden="true">·</span>
            <span>Elo Outcome Forecaster</span>
          </div>
          <h2 className="text-2xl font-bold text-[#F2F1EC] tracking-tight">
            Athlete Injury-Risk &amp; Match Prediction Lab
          </h2>
          <p className="text-sm text-[#A8A79F] max-w-2xl">
            Computes Acute:Chronic Workload Ratio (ACWR) and feature-attributed logistic risk directly from athlete load profiles, plus Elo win-probability forecasts for upcoming matchups.
          </p>
        </div>

        <div className="flex items-center gap-6 text-right shrink-0">
          <div>
            <p className="text-xs text-[#A8A79F]">Average squad ACWR</p>
            <p className="text-xl font-bold font-mono tabular-nums text-[#F2F1EC]">{avgAcwr}</p>
          </div>
          <div className="h-8 w-px bg-[#2C2D28]" aria-hidden="true" />
          <div>
            <p className="text-xs text-[#A8A79F]">Athletes ≥ 50% risk</p>
            <p className={`text-xl font-bold font-mono tabular-nums ${highRiskCount > 0 ? 'text-[#FBBF24]' : 'text-[#6EE7B7]'}`}>
              {highRiskCount} / {squadTriage.length}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: What-If ML Simulator + Chart & Explainability */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Control Panel */}
        <section className="xl:col-span-4 bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#6EE7B7]" />
              <h3 className="text-sm font-semibold text-[#F2F1EC]">What-If Session Simulator</h3>
            </div>
            <button
              type="button"
              onClick={resetPlayerModel}
              className="flex items-center gap-1.5 text-xs text-[#A8A79F] hover:text-[#F2F1EC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-athlete-select" className="text-xs font-medium text-[#A8A79F] block">
              Selected athlete
            </label>
            <select
              id="ai-athlete-select"
              value={selectedPlayer.id}
              onChange={(e) => setSelectedPlayerId(e.target.value)}
              className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-sm text-[#F2F1EC] focus:outline-none focus:border-[#2F855A] cursor-pointer"
            >
              {players.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#171815] text-[#F2F1EC]">
                  {p.name} — {p.sport} (#{p.jerseyNumber})
                </option>
              ))}
            </select>
            <p className="text-xs text-[#A8A79F]">
              {selectedPlayer.position} · Age {selectedPlayer.age} · Status: {selectedPlayer.status}
            </p>
          </div>

          <div className="space-y-4 pt-2 border-t border-[#2C2D28]">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-rpe" className="text-[#A8A79F]">Session exertion (RPE 1–10)</label>
                <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">{activeInput.sessionRpe} / 10</span>
              </div>
              <input
                id="slider-rpe"
                type="range"
                min={1}
                max={10}
                step={1}
                value={activeInput.sessionRpe}
                onChange={(e) => updateSlider('sessionRpe', Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-minutes" className="text-[#A8A79F]">Session duration</label>
                <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">{activeInput.minutesPlayed} min</span>
              </div>
              <input
                id="slider-minutes"
                type="range"
                min={20}
                max={140}
                step={5}
                value={activeInput.minutesPlayed}
                onChange={(e) => updateSlider('minutesPlayed', Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-sleep" className="text-[#A8A79F]">Last night sleep</label>
                <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">{activeInput.sleepHours.toFixed(1)} h</span>
              </div>
              <input
                id="slider-sleep"
                type="range"
                min={3.5}
                max={10}
                step={0.5}
                value={activeInput.sleepHours}
                onChange={(e) => updateSlider('sleepHours', Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-hr-drift" className="text-[#A8A79F]">Cardiac HR drift</label>
                <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">+{activeInput.hrDriftBpm} bpm</span>
              </div>
              <input
                id="slider-hr-drift"
                type="range"
                min={0}
                max={25}
                step={1}
                value={activeInput.hrDriftBpm}
                onChange={(e) => updateSlider('hrDriftBpm', Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-temp" className="text-[#A8A79F]">Ambient pitch temperature</label>
                <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">{activeInput.ambientTempC} °C</span>
              </div>
              <input
                id="slider-temp"
                type="range"
                min={10}
                max={44}
                step={1}
                value={activeInput.ambientTempC}
                onChange={(e) => updateSlider('ambientTempC', Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-rest" className="text-[#A8A79F]">Rest days in last 7 days</label>
                <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">{activeInput.restDaysLastWeek} d</span>
              </div>
              <input
                id="slider-rest"
                type="range"
                min={0}
                max={5}
                step={1}
                value={activeInput.restDaysLastWeek}
                onChange={(e) => updateSlider('restDaysLastWeek', Number(e.target.value))}
                className="w-full accent-[#34D399] cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#2C2D28] flex items-center justify-between text-xs">
            <span className="text-[#A8A79F]">Projected session load (sRPE)</span>
            <span className="font-mono tabular-nums text-[#F2F1EC] font-semibold">
              {prediction.sessionLoad} AU
            </span>
          </div>
        </section>

        {/* Right Model Output, Trend Chart & Feature Attribution */}
        <section className="xl:col-span-8 space-y-6">
          {/* Primary Output Strip */}
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#A8A79F]">
                  <Brain className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Logistic injury-risk output for {selectedPlayer.name}</span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className={`text-4xl font-bold font-mono tabular-nums ${RISK_TEXT_COLOR[prediction.riskTier]}`}>
                    {prediction.riskPercent}%
                  </span>
                  <span className={`text-sm font-semibold ${RISK_TEXT_COLOR[prediction.riskTier]}`}>
                    {RISK_LABEL[prediction.riskTier]}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-5 text-left sm:text-right">
                <div>
                  <p className="text-xs text-[#A8A79F]">ACWR</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#F2F1EC]">
                    {prediction.acwr.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A8A79F]">7-day load</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#F2F1EC]">
                    {prediction.acuteLoad} AU
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A8A79F]">28-day base</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#F2F1EC]">
                    {prediction.chronicLoad} AU
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full h-2.5 bg-[#0F100E] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${RISK_BAR_COLOR[prediction.riskTier]}`}
                style={{ width: `${prediction.riskPercent}%` }}
              />
            </div>

            <div className="flex items-start gap-2.5 text-sm text-[#A8A79F] pt-1">
              {prediction.riskPercent >= 50 ? (
                <AlertTriangle className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
              )}
              <p>
                <span className="font-semibold text-[#F2F1EC]">Recommended action: </span>
                {prediction.recommendedAction}
              </p>
            </div>
          </div>

          {/* 14-Day ACWR Workload Chart */}
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#6EE7B7]" />
                <h3 className="text-sm font-semibold text-[#F2F1EC]">14-Day ACWR Trajectory</h3>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#A8A79F]">
                <span>Optimal band: 0.80–1.25</span>
                <span aria-hidden="true">·</span>
                <span>Danger line: 1.50</span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full min-w-[480px] h-52"
                role="img"
                aria-label="14-day ACWR workload trend chart"
              >
                {/* Optimal band */}
                <rect
                  x={padL}
                  y={yScale(1.25)}
                  width={plotW}
                  height={yScale(0.8) - yScale(1.25)}
                  fill="#22C55E"
                  fillOpacity="0.10"
                />
                {/* Danger zone */}
                <rect
                  x={padL}
                  y={yScale(maxY)}
                  width={plotW}
                  height={yScale(1.5) - yScale(maxY)}
                  fill="#EF4444"
                  fillOpacity="0.12"
                />

                {/* Gridlines */}
                {[0.5, 0.8, 1.0, 1.25, 1.5, 1.8].map((tick) => (
                  <g key={tick}>
                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={yScale(tick)}
                      y2={yScale(tick)}
                      stroke={tick === 1.5 ? '#EF4444' : '#2C2D28'}
                      strokeOpacity={tick === 1.5 ? 0.75 : 0.9}
                      strokeDasharray={tick === 1.5 || tick === 1.25 || tick === 0.8 ? '4 4' : undefined}
                    />
                    <text
                      x={padL - 8}
                      y={yScale(tick) + 4}
                      textAnchor="end"
                      fill="#8A8982"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {tick.toFixed(2)}
                    </text>
                  </g>
                ))}

                {/* Trend line */}
                <polyline
                  points={polylinePts}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {/* Data nodes */}
                {prediction.trend.map((pt, i) => {
                  const isToday = i === prediction.trend.length - 1;
                  const dotColor = pt.acwr >= 1.5 ? '#EF4444' : pt.acwr >= 1.25 ? '#F59E0B' : '#34D399';
                  return (
                    <g key={pt.dayLabel}>
                      <circle
                        cx={xScale(i)}
                        cy={yScale(pt.acwr)}
                        r={isToday ? 5 : 3}
                        fill={dotColor}
                        stroke="#171815"
                        strokeWidth="1.5"
                      />
                      {(i % 2 === 0 || isToday) && (
                        <text
                          x={xScale(i)}
                          y={chartH - 10}
                          textAnchor="middle"
                          fill={isToday ? '#F2F1EC' : '#8A8982'}
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {pt.dayLabel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Explainable Feature Contribution Breakdown */}
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">Model Feature Contributions (Logit Space)</h3>
              <span className="text-xs text-[#A8A79F]">Positive increases risk · Negative protects</span>
            </div>

            <div className="space-y-3">
              {prediction.factors.map((f) => {
                const magnitude = Math.min(100, Math.round((Math.abs(f.logitContribution) / 2.2) * 100));
                return (
                  <div key={f.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[#F2F1EC] font-medium">{f.label}</span>
                      <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                        <span className="text-[#A8A79F]">{f.valueLabel}</span>
                        <span
                          className={
                            f.direction === 'risk'
                              ? 'text-[#FCA5A5] font-semibold w-14 text-right'
                              : f.direction === 'protective'
                              ? 'text-[#6EE7B7] font-semibold w-14 text-right'
                              : 'text-[#A8A79F] font-semibold w-14 text-right'
                          }
                        >
                          {f.logitContribution >= 0 ? `+${f.logitContribution.toFixed(2)}` : f.logitContribution.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-[#0F100E] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          f.direction === 'risk'
                            ? 'bg-[#B91C1C]'
                            : f.direction === 'protective'
                            ? 'bg-[#2F855A]'
                            : 'bg-[#575652]'
                        }`}
                        style={{ width: `${Math.max(4, magnitude)}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#A8A79F]">{f.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Match Outcome Elo Forecaster */}
      {matchForecast && homeTeam && awayTeam && (
        <section className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6EE7B7]" />
                <h3 className="text-sm font-semibold text-[#F2F1EC]">Match Outcome Forecaster (Elo Logistic Model)</h3>
              </div>
              <p className="text-xs text-[#A8A79F]">
                Estimates win probabilities from team win-loss record, league standing, tier baseline, and net run rate.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#A8A79F] cursor-pointer whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={includeHomeAdvantage}
                onChange={(e) => setIncludeHomeAdvantage(e.target.checked)}
                className="accent-[#34D399] cursor-pointer"
              />
              <span>Include home advantage (+55 Elo)</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="space-y-1.5">
              <label htmlFor="elo-home-select" className="text-xs text-[#A8A79F] block">Home team</label>
              <select
                id="elo-home-select"
                value={homeTeam.id}
                onChange={(e) => setHomeTeamId(e.target.value)}
                className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-sm text-[#F2F1EC] focus:outline-none focus:border-[#2F855A] cursor-pointer"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id} className="bg-[#171815] text-[#F2F1EC]">
                    {t.name} ({t.sport})
                  </option>
                ))}
              </select>
              <p className="text-xs font-mono tabular-nums text-[#A8A79F]">
                Elo {matchForecast.homeElo} · Record {homeTeam.wins}-{homeTeam.losses}-{homeTeam.draws}
              </p>
            </div>

            <div className="text-center py-2 space-y-1">
              <p className="text-xs text-[#A8A79F]">Projected scoreline</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#F2F1EC]">
                {matchForecast.expectedScoreLine}
              </p>
              <p className="text-xs text-[#6EE7B7] font-medium">{matchForecast.confidenceLabel}</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="elo-away-select" className="text-xs text-[#A8A79F] block">Away team</label>
              <select
                id="elo-away-select"
                value={awayTeam.id}
                onChange={(e) => setAwayTeamId(e.target.value)}
                className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-lg px-3 py-2 text-sm text-[#F2F1EC] focus:outline-none focus:border-[#2F855A] cursor-pointer"
              >
                {teams
                  .filter((t) => t.id !== homeTeam.id)
                  .map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#171815] text-[#F2F1EC]">
                      {t.name} ({t.sport})
                    </option>
                  ))}
              </select>
              <p className="text-xs font-mono tabular-nums text-[#A8A79F]">
                Elo {matchForecast.awayElo} · Record {awayTeam.wins}-{awayTeam.losses}-{awayTeam.draws}
              </p>
            </div>
          </div>

          {/* Probability Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono tabular-nums">
              <span className="text-[#6EE7B7] font-semibold">
                {homeTeam.shortName} {matchForecast.homeWinPct}%
              </span>
              {matchForecast.drawPct > 0 && (
                <span className="text-[#A8A79F]">Draw {matchForecast.drawPct}%</span>
              )}
              <span className="text-[#93C5FD] font-semibold">
                {awayTeam.shortName} {matchForecast.awayWinPct}%
              </span>
            </div>
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-[#0F100E]">
              <div className="bg-[#2F855A] h-full transition-all duration-200" style={{ width: `${matchForecast.homeWinPct}%` }} />
              {matchForecast.drawPct > 0 && (
                <div className="bg-[#575652] h-full transition-all duration-200" style={{ width: `${matchForecast.drawPct}%` }} />
              )}
              <div className="bg-[#3B82F6] h-full transition-all duration-200" style={{ width: `${matchForecast.awayWinPct}%` }} />
            </div>
            <p className="text-xs text-[#A8A79F]">{matchForecast.edgeSummary}</p>
          </div>
        </section>
      )}

      {/* Squad Risk Triage Table */}
      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2C2D28]">
          <div>
            <h3 className="text-sm font-semibold text-[#F2F1EC]">Squad Injury-Risk Triage</h3>
            <p className="text-xs text-[#A8A79F]">Select any row to inspect or simulate that athlete's workload curve.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-[#0F100E] p-1 rounded-lg overflow-x-auto">
              {(['all', 'soccer', 'cricket', 'basketball', 'football', 'tennis'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSportFilter(s)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    sportFilter === s
                      ? 'bg-[#1F201C] text-[#F2F1EC]'
                      : 'text-[#A8A79F] hover:text-[#F2F1EC]'
                  }`}
                >
                  {s === 'all' ? 'All sports' : s}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={exportTriageCsv}
              className="px-3 py-1.5 bg-[#0F100E] hover:bg-[#252621] border border-[#2C2D28] rounded-lg text-xs font-medium text-[#6EE7B7] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0F100E] text-[#A8A79F] border-b border-[#2C2D28]">
                <th className="py-3 px-4 font-medium">Athlete</th>
                <th className="py-3 px-3 font-medium">Sport</th>
                <th className="py-3 px-3 font-medium">Team</th>
                <th className="py-3 px-3 font-medium text-right">ACWR</th>
                <th className="py-3 px-3 font-medium text-right">Risk %</th>
                <th className="py-3 px-3 font-medium">Classification</th>
                <th className="py-3 px-4 font-medium">Session guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C2D28]">
              {squadTriage.map(({ player, team, result }) => {
                const isSelected = player.id === selectedPlayer.id;
                return (
                  <tr
                    key={player.id}
                    onClick={() => setSelectedPlayerId(player.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#1F201C]' : 'hover:bg-[#1F201C]'
                    }`}
                  >
                    <td className="py-3 px-4 font-medium text-[#F2F1EC] whitespace-nowrap">
                      {player.name}
                    </td>
                    <td className="py-3 px-3 text-[#A8A79F] capitalize">{player.sport}</td>
                    <td className="py-3 px-3 text-[#A8A79F] whitespace-nowrap">{team?.name || 'Unassigned'}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#F2F1EC]">
                      {result.acwr.toFixed(2)}
                    </td>
                    <td className={`py-3 px-3 text-right font-mono tabular-nums font-semibold ${RISK_TEXT_COLOR[result.riskTier]}`}>
                      {result.riskPercent}%
                    </td>
                    <td className={`py-3 px-3 font-medium whitespace-nowrap ${RISK_TEXT_COLOR[result.riskTier]}`}>
                      {RISK_LABEL[result.riskTier]}
                    </td>
                    <td className="py-3 px-4 text-[#A8A79F] max-w-xs truncate">
                      {result.recommendedAction}
                    </td>
                  </tr>
                );
              })}
              {squadTriage.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#A8A79F]">
                    No athletes match this sport filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Model Equations & Academic Methodology Reference */}
      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-[#F2F1EC]">Mathematical Formulation &amp; Viva Reference</h3>
          <p className="text-xs text-[#A8A79F]">
            Explicit model equations used in this Semester 6 prototype. In Semester 7, weights will be fitted via scikit-learn on labeled historical workload datasets with cross-validation (ROC-AUC, precision, recall).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3.5 space-y-1.5">
            <p className="font-semibold text-[#6EE7B7]">1. Acute:Chronic Workload Ratio</p>
            <p className="font-mono text-[#F2F1EC]">sRPE = RPE × Duration (min)</p>
            <p className="font-mono text-[#F2F1EC]">ACWR = Mean(7-day) / Mean(28-day)</p>
            <p className="text-[#A8A79F] leading-relaxed">
              Sweet spot 0.80–1.25; spikes &gt; 1.50 trigger elevated injury risk penalties (Gabbett workload threshold).
            </p>
          </div>

          <div className="bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3.5 space-y-1.5">
            <p className="font-semibold text-[#6EE7B7]">2. Logistic Injury-Risk Model</p>
            <p className="font-mono text-[#F2F1EC]">P(risk) = 1 / (1 + e⁻ᶻ)</p>
            <p className="font-mono text-[#A8A79F] text-[11px]">z = −1.65 + w₁·ACWR + w₂·Sleep + w₃·HR + w₄·Temp + w₅·Rest</p>
            <p className="text-[#A8A79F] leading-relaxed">
              Every feature contribution is displayed in logit space above for full coach explainability.
            </p>
          </div>

          <div className="bg-[#0F100E] border border-[#2C2D28] rounded-lg p-3.5 space-y-1.5">
            <p className="font-semibold text-[#6EE7B7]">3. Elo Win-Probability Model</p>
            <p className="font-mono text-[#F2F1EC]">E_home = 1 / (1 + 10^−Δ/400)</p>
            <p className="font-mono text-[#A8A79F] text-[11px]">Δ = Elo_home + 55(home) − Elo_away</p>
            <p className="text-[#A8A79F] leading-relaxed">
              Soccer reserves a draw band that narrows as rating separation grows; other sports distribute 100% between win/loss.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
