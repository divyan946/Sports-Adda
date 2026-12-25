import { Player, SportType, Team } from '../types';

export interface LoadDayPoint {
  dayLabel: string;
  dailyLoad: number;
  acuteAvg: number;
  chronicAvg: number;
  acwr: number;
}

export interface RiskFactorContribution {
  key: string;
  label: string;
  valueLabel: string;
  logitContribution: number;
  direction: 'risk' | 'protective' | 'neutral';
  detail: string;
}

export interface InjuryPredictionInput {
  sessionRpe: number; // 1–10 Rating of Perceived Exertion
  minutesPlayed: number; // 0–140 min
  sleepHours: number; // 3–10 hrs
  ambientTempC: number; // 10–45 C
  restDaysLastWeek: number; // 0–5 days
  hrDriftBpm: number; // 0–25 bpm above baseline
}

export interface InjuryPredictionResult {
  riskPercent: number; // 0–100%
  riskTier: 'low' | 'moderate' | 'elevated' | 'critical';
  acwr: number;
  acuteLoad: number;
  chronicLoad: number;
  sessionLoad: number;
  recommendedAction: string;
  factors: RiskFactorContribution[];
  trend: LoadDayPoint[];
}

export interface MatchForecast {
  homeWinPct: number;
  drawPct: number;
  awayWinPct: number;
  homeElo: number;
  awayElo: number;
  expectedScoreLine: string;
  confidenceLabel: string;
  edgeSummary: string;
}

/** Standard sigmoid activation σ(z) = 1 / (1 + e^-z) */
export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

/** Deterministic PRNG so player baselines are reproducible across reloads */
function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/** Derive realistic default ML inputs from an athlete's existing profile */
export function deriveDefaultInputsForPlayer(player: Player): InjuryPredictionInput {
  const seed = hashString(player.id);
  const rawLoad = typeof player.tierData.trainingLoadIndex === 'number'
    ? player.tierData.trainingLoadIndex
    : 64 + (seed % 26);

  const sessionRpe = Math.min(10, Math.max(3, Math.round((rawLoad / 100) * 8 + (seed % 2))));
  const minutesPlayed = Math.min(115, Math.max(40, 55 + Math.round((rawLoad - 50) * 0.85)));
  const sleepHours = Number((6.2 + ((seed % 22) / 10)).toFixed(1));
  const ambientTempC = 22 + (seed % 12);
  const restDaysLastWeek = player.tierData.injuryRiskScore && player.tierData.injuryRiskScore > 20 ? 1 : 2;
  const hrDriftBpm = Math.max(2, Math.round(((player.tierData.injuryRiskScore ?? 16) / 3.2) + (seed % 4)));

  return {
    sessionRpe,
    minutesPlayed,
    sleepHours,
    ambientTempC,
    restDaysLastWeek,
    hrDriftBpm,
  };
}

/** Build a 14-day synthetic workload history ending with the simulated session */
export function generateWorkloadSeries(
  player: Player,
  input: InjuryPredictionInput
): LoadDayPoint[] {
  const seed = hashString(player.id);
  const baseChronic = 420 + (seed % 160); // typical sRPE arbitrary units (AU)
  const history: number[] = [];

  for (let i = 0; i < 27; i++) {
    const wave = Math.sin((i + (seed % 7)) * 0.85) * 90;
    const micro = ((seed + i * 37) % 110) - 55;
    const dayLoad = Math.max(120, Math.round(baseChronic + wave + micro));
    history.push(dayLoad);
  }

  const todaySessionLoad = Math.round(input.sessionRpe * input.minutesPlayed);
  history.push(todaySessionLoad);

  const points: LoadDayPoint[] = [];
  for (let d = 14; d < 28; d++) {
    const acuteSlice = history.slice(Math.max(0, d - 6), d + 1);
    const chronicSlice = history.slice(Math.max(0, d - 27), d + 1);
    const acuteAvg = acuteSlice.reduce((a, b) => a + b, 0) / acuteSlice.length;
    const chronicAvg = Math.max(1, chronicSlice.reduce((a, b) => a + b, 0) / chronicSlice.length);
    const acwr = Number((acuteAvg / chronicAvg).toFixed(2));
    const daysAgo = 27 - d;

    points.push({
      dayLabel: daysAgo === 0 ? 'Today' : `D-${daysAgo}`,
      dailyLoad: history[d],
      acuteAvg: Math.round(acuteAvg),
      chronicAvg: Math.round(chronicAvg),
      acwr,
    });
  }

  return points;
}

/**
 * Explainable Logistic Regression Injury-Risk Model
 * Features: ACWR sweet-spot deviation, sleep deficit, cardiac drift, thermal stress, recovery days
 */
export function predictInjuryRisk(
  player: Player,
  input: InjuryPredictionInput
): InjuryPredictionResult {
  const trend = generateWorkloadSeries(player, input);
  const latest = trend[trend.length - 1];
  const sessionLoad = Math.round(input.sessionRpe * input.minutesPlayed);

  const intercept = -1.65;

  // ACWR penalty above 1.25 (Gabbett workload threshold) and slight under-loading > 0 below 0.7
  const acwrExcess = latest.acwr > 1.2 ? (latest.acwr - 1.2) * 3.1 : (latest.acwr < 0.75 ? (0.75 - latest.acwr) * 1.1 : -0.35);
  const sleepContribution = (7.8 - input.sleepHours) * 0.42;
  const hrDriftContribution = (input.hrDriftBpm - 6) * 0.11;
  const thermalContribution = input.ambientTempC > 28 ? (input.ambientTempC - 28) * 0.12 : -0.15;
  const recoveryContribution = (2 - input.restDaysLastWeek) * 0.38;
  const statusBias = player.status === 'injured' ? 1.15 : player.status === 'probation' ? 0.4 : 0;

  const totalLogit =
    intercept +
    acwrExcess +
    sleepContribution +
    hrDriftContribution +
    thermalContribution +
    recoveryContribution +
    statusBias;

  const riskPercent = Math.min(98, Math.max(3, Math.round(sigmoid(totalLogit) * 100)));

  let riskTier: InjuryPredictionResult['riskTier'] = 'low';
  let recommendedAction = 'Cleared for full high-intensity session and match selection.';

  if (riskPercent >= 70) {
    riskTier = 'critical';
    recommendedAction = 'Hold from contact drills; prescribe active recovery, hydration protocol, and medical screen.';
  } else if (riskPercent >= 50) {
    riskTier = 'elevated';
    recommendedAction = 'Cap session volume by 30%, eliminate repeated sprint sets, and re-check HR recovery.';
  } else if (riskPercent >= 30) {
    riskTier = 'moderate';
    recommendedAction = 'Proceed with tactical drills; monitor RPE after each block and extend cool-down.';
  }

  const makeDirection = (v: number): RiskFactorContribution['direction'] =>
    v > 0.12 ? 'risk' : v < -0.12 ? 'protective' : 'neutral';

  const factors: RiskFactorContribution[] = [
    {
      key: 'acwr',
      label: 'Acute:Chronic Load Ratio',
      valueLabel: `${latest.acwr.toFixed(2)}`,
      logitContribution: Number(acwrExcess.toFixed(2)),
      direction: makeDirection(acwrExcess),
      detail:
        latest.acwr > 1.5
          ? 'Above 1.50 danger threshold'
          : latest.acwr > 1.25
          ? 'Upper loading band (monitor spike)'
          : latest.acwr >= 0.8
          ? 'Inside 0.80–1.25 optimal zone'
          : 'Under-loaded relative to 28-day base',
    },
    {
      key: 'sleep',
      label: 'Sleep Recovery Balance',
      valueLabel: `${input.sleepHours.toFixed(1)} h`,
      logitContribution: Number(sleepContribution.toFixed(2)),
      direction: makeDirection(sleepContribution),
      detail: input.sleepHours < 7 ? 'Deficit slows neuromuscular repair' : 'Adequate overnight tissue recovery',
    },
    {
      key: 'hrDrift',
      label: 'Cardiac HR Drift',
      valueLabel: `+${input.hrDriftBpm} bpm`,
      logitContribution: Number(hrDriftContribution.toFixed(2)),
      direction: makeDirection(hrDriftContribution),
      detail: input.hrDriftBpm > 10 ? 'Elevated cardiovascular strain' : 'Within normal baseline drift',
    },
    {
      key: 'thermal',
      label: 'Ambient Heat Load',
      valueLabel: `${input.ambientTempC} °C`,
      logitContribution: Number(thermalContribution.toFixed(2)),
      direction: makeDirection(thermalContribution),
      detail: input.ambientTempC >= 32 ? 'High thermal fatigue stress' : 'Manageable pitch temperature',
    },
    {
      key: 'rest',
      label: 'Rest Days (Last 7 Days)',
      valueLabel: `${input.restDaysLastWeek} d`,
      logitContribution: Number(recoveryContribution.toFixed(2)),
      direction: makeDirection(recoveryContribution),
      detail: input.restDaysLastWeek <= 1 ? 'Insufficient weekly taper' : 'Balanced micro-cycle spacing',
    },
  ];

  return {
    riskPercent,
    riskTier,
    acwr: latest.acwr,
    acuteLoad: latest.acuteAvg,
    chronicLoad: latest.chronicAvg,
    sessionLoad,
    recommendedAction,
    factors,
    trend,
  };
}

/** Z-Score anomaly detection across a sliding numeric series */
export function computeZScoreAnomaly(values: number[], latestValue: number): {
  zScore: number;
  mean: number;
  stdDev: number;
  isAnomaly: boolean;
} {
  if (values.length < 3) {
    return { zScore: 0, mean: latestValue, stdDev: 0, isAnomaly: false };
  }
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const zScore = stdDev > 0.001 ? (latestValue - mean) / stdDev : 0;
  return {
    zScore: Number(zScore.toFixed(2)),
    mean: Number(mean.toFixed(1)),
    stdDev: Number(stdDev.toFixed(2)),
    isAnomaly: Math.abs(zScore) >= 2.0,
  };
}

/** Estimate Elo rating from real team record, standing, and net run rate */
export function computeTeamElo(team: Team): number {
  const played = Math.max(1, team.wins + team.losses + team.draws);
  const winRate = (team.wins + team.draws * 0.5) / played;
  const standingBonus = Math.max(0, (5 - team.standing) * 28);
  const nrrBonus = typeof team.netRunRate === 'number' ? team.netRunRate * 32 : 0;
  const tierBaseline = team.tier === 'pro' ? 1620 : team.tier === 'school' ? 1480 : 1400;
  return Math.round(tierBaseline + (winRate - 0.5) * 340 + standingBonus + nrrBonus);
}

/** Forecast match outcome probabilities using Elo logistic expectation */
export function forecastMatchOutcome(
  homeTeam: Team,
  awayTeam: Team,
  sport: SportType,
  includeHomeAdvantage: boolean
): MatchForecast {
  const homeElo = computeTeamElo(homeTeam);
  const awayElo = computeTeamElo(awayTeam);
  const homeAdvPoints = includeHomeAdvantage ? 55 : 0;
  const diff = homeElo + homeAdvPoints - awayElo;

  const expectedHome = 1 / (1 + Math.pow(10, -diff / 400));
  const supportsDraw = sport === 'soccer';
  const drawPct = supportsDraw ? Math.round(Math.max(10, 27 - Math.abs(diff) / 28)) : 0;
  const remaining = 100 - drawPct;
  const homeWinPct = Math.round(expectedHome * remaining);
  const awayWinPct = remaining - homeWinPct;

  let expectedScoreLine = '';
  if (sport === 'soccer') {
    const hG = Math.max(0, Math.round(1.4 + diff / 280));
    const aG = Math.max(0, Math.round(1.1 - diff / 320));
    expectedScoreLine = `${hG} – ${aG}`;
  } else if (sport === 'basketball') {
    const hP = Math.round(88 + diff / 18);
    const aP = Math.round(84 - diff / 18);
    expectedScoreLine = `${hP} – ${aP}`;
  } else if (sport === 'cricket') {
    const hR = Math.round(168 + diff / 12);
    const aR = Math.round(162 - diff / 12);
    expectedScoreLine = `${hR} – ${aR}`;
  } else if (sport === 'football') {
    const hF = Math.round(24 + diff / 26);
    const aF = Math.round(20 - diff / 26);
    expectedScoreLine = `${hF} – ${aF}`;
  } else {
    expectedScoreLine = expectedHome >= 0.5 ? '2 – 1 sets' : '1 – 2 sets';
  }

  const gap = Math.abs(homeWinPct - awayWinPct);
  const confidenceLabel = gap >= 30 ? 'High separation' : gap >= 14 ? 'Moderate edge' : 'Close matchup';
  const leader = homeWinPct >= awayWinPct ? homeTeam.name : awayTeam.name;
  const edgeSummary = gap <= 4
    ? 'Evenly matched teams with minimal rating separation.'
    : `${leader} holds a ${gap}% model win-probability advantage.`;

  return {
    homeWinPct,
    drawPct,
    awayWinPct,
    homeElo,
    awayElo,
    expectedScoreLine,
    confidenceLabel,
    edgeSummary,
  };
}
