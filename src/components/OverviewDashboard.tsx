import React from 'react';
import {
  Activity,
  ArrowRight,
  Brain,
  Cpu,
  GraduationCap,
  MapPin,
  Clock,
} from 'lucide-react';
import { deriveDefaultInputsForPlayer, predictInjuryRisk } from '../utils/mlEngine';
import { FinancialMetric, Match, NewsItem, OrgTier, Player, SportType, Team } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { LiveScoresTicker } from './LiveScoresTicker';
import { FinancialQuickStats } from './FinancialQuickStats';
import { LeagueNewsWidget } from './LeagueNewsWidget';

interface OverviewDashboardProps {
  currentSport: SportType;
  currentTier: OrgTier;
  matches: Match[];
  teams: Team[];
  players: Player[];
  financials: FinancialMetric;
  news: NewsItem[];
  onSelectMatch: (matchId: string) => void;
  onOpenScorekeeper: (matchId: string) => void;
  onOpenTab: (tab: any) => void;
  onOpenStripeCheckout: (type: 'registration' | 'tuition' | 'ticket') => void;
  onOpenWithdrawal: () => void;
  onSendInstantAlert: () => void;
}

const TIER_DESCRIPTION: Record<OrgTier, string> = {
  youth: 'Youth league operating mode with COPPA masking, signed guardian consents, and weather pause rules.',
  school: 'Varsity athletic department mode with automated GPA eligibility audits and venue scheduling.',
  pro: 'Senior club performance mode with wearable GPS load monitoring and live match telemetry.',
};

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  currentSport,
  currentTier,
  matches,
  teams,
  players,
  financials,
  news,
  onSelectMatch,
  onOpenScorekeeper,
  onOpenTab,
  onOpenStripeCheckout,
  onOpenWithdrawal,
  onSendInstantAlert,
}) => {
  const sportConfig = SPORT_CONFIGS[currentSport];
  const filteredTeams = teams.filter((t) => t.sport === currentSport);
  const elevatedRiskCount = players.filter((p) => {
    const res = predictInjuryRisk(p, deriveDefaultInputsForPlayer(p));
    return res.riskPercent >= 50;
  }).length;

  return (
    <div className="space-y-8 pb-8">
      {/* Editorial page header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#8A8982] font-medium">
            {sportConfig.name} · <span className="capitalize">{currentTier} tier</span>
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#F2F1EC] uppercase">
            Matchday Operations
          </h1>
          <p className="text-sm text-[#A8A79F] max-w-2xl leading-relaxed">
            {TIER_DESCRIPTION[currentTier]}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="dash-launch-scorekeeper-btn"
            type="button"
            onClick={() => {
              if (matches.length > 0) onOpenScorekeeper(matches[0].id);
              else onOpenTab('live-scores');
            }}
            className="px-4 py-2 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Open scorekeeper</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTab('blueprint')}
            className="px-3.5 py-2 rounded-md bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] text-xs font-medium whitespace-nowrap transition-colors"
          >
            System blueprint
          </button>
        </div>
      </div>

      {/* Live scores strip */}
      <LiveScoresTicker
        matches={matches}
        onSelectMatch={onSelectMatch}
        onOpenScorekeeper={onOpenScorekeeper}
      />

      {/* Financial summary */}
      <FinancialQuickStats
        financials={financials}
        currentSport={currentSport}
        currentTier={currentTier}
        onOpenFintech={() => onOpenTab('fintech')}
        onOpenStripeCheckout={onOpenStripeCheckout}
        onOpenWithdrawal={onOpenWithdrawal}
      />

      {/* Core research modules (clean single-elevation hairline row) */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A8982]">
          Engineering &amp; Review Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 bg-[#171815] border border-[#2C2D28] rounded-lg divide-y md:divide-y-0 md:divide-x divide-[#2C2D28] overflow-hidden">
          <button
            type="button"
            onClick={() => onOpenTab('ai-lab')}
            className="p-5 text-left hover:bg-[#1F201C]/80 transition-colors flex flex-col justify-between gap-4 group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[#A8A79F]">
                <Brain className="w-4 h-4 text-[#6EE7B7]" />
                <span className="text-[11px] font-mono text-[#8A8982]">ML</span>
              </div>
              <h3 className="text-sm font-semibold text-[#F2F1EC]">AI Injury-Risk &amp; Match Lab</h3>
              <p className="text-xs text-[#A8A79F] leading-relaxed">
                ACWR workload curves, logistic risk attribution, and Elo win forecasts.
              </p>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#2C2D28]">
              <span className={elevatedRiskCount > 0 ? 'text-[#FBBF24] font-medium font-mono tabular-nums' : 'text-[#6EE7B7] font-medium font-mono tabular-nums'}>
                {elevatedRiskCount} of {players.length} elevated risk
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8A8982] group-hover:text-[#F2F1EC] transition-colors" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('iot-hub')}
            className="p-5 text-left hover:bg-[#1F201C]/80 transition-colors flex flex-col justify-between gap-4 group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[#A8A79F]">
                <Cpu className="w-4 h-4 text-[#6EE7B7]" />
                <span className="text-[11px] font-mono text-[#8A8982]">IoT</span>
              </div>
              <h3 className="text-sm font-semibold text-[#F2F1EC]">IoT Telemetry &amp; Smart Pitch</h3>
              <p className="text-xs text-[#A8A79F] leading-relaxed">
                ESP32 biometric stream, z-score anomaly alerts, lightning rules, and RFID gate checks.
              </p>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#2C2D28]">
              <span className="text-[#A8A79F] font-medium">Pinout spec &amp; CSV export</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8A8982] group-hover:text-[#F2F1EC] transition-colors" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('academic-hub')}
            className="p-5 text-left hover:bg-[#1F201C]/80 transition-colors flex flex-col justify-between gap-4 group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[#A8A79F]">
                <GraduationCap className="w-4 h-4 text-[#6EE7B7]" />
                <span className="text-[11px] font-mono text-[#8A8982]">Sem 6–7</span>
              </div>
              <h3 className="text-sm font-semibold text-[#F2F1EC]">College Project Review Hub</h3>
              <p className="text-xs text-[#A8A79F] leading-relaxed">
                Presentation 1–3 checklists, Sem 7 plan, max-4 team sheet, and guide meeting logs.
              </p>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#2C2D28]">
              <span className="text-[#A8A79F] font-medium">CSE guidelines 2026–2027</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#8A8982] group-hover:text-[#F2F1EC] transition-colors" />
            </div>
          </button>
        </div>
      </section>

      {/* Tier compliance, standings, and conflict checks */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-1.5">
          <p className="text-xs font-medium text-[#8A8982]">
            {currentTier === 'youth' && 'COPPA / SafeSport'}
            {currentTier === 'school' && 'Academic Eligibility'}
            {currentTier === 'pro' && 'Squad Availability'}
          </p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#F2F1EC]">
            {currentTier === 'youth' && '99.2%'}
            {currentTier === 'school' && '98.4%'}
            {currentTier === 'pro' && '94.0%'}
          </p>
          <p className="text-xs text-[#A8A79F] leading-relaxed">
            {currentTier === 'youth' && '240 registered youth athletes with signed guardian consent and medical waivers.'}
            {currentTier === 'school' && '2 student-athletes in study hall; zero varsity disqualifications this week.'}
            {currentTier === 'pro' && '22 players active on GPS workload tracking with recovery logs synced.'}
          </p>
        </div>

        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-1.5">
          <p className="text-xs font-medium text-[#8A8982]">Division Leader</p>
          <p className="text-lg font-semibold text-[#F2F1EC] leading-snug pt-0.5">
            {filteredTeams[0]?.name || 'League Division 1'}
          </p>
          <p className="text-xs text-[#A8A79F] font-mono tabular-nums">
            {filteredTeams[0]?.points || 29} pts · {filteredTeams[0]?.wins || 9}W {filteredTeams[0]?.losses || 1}L
          </p>
        </div>

        <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-1.5">
          <p className="text-xs font-medium text-[#8A8982]">Referee &amp; Venue Schedule</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#6EE7B7]">0 conflicts</p>
          <p className="text-xs text-[#A8A79F] leading-relaxed">
            All upcoming fixtures have certified officials assigned without pitch overlap.
          </p>
        </div>
      </section>

      {/* News & alerts */}
      <LeagueNewsWidget
        news={news}
        currentSport={currentSport}
        currentTier={currentTier}
        onOpenNewsHub={() => onOpenTab('news')}
        onSendInstantAlert={onSendInstantAlert}
      />

      {/* Upcoming fixtures table */}
      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#2C2D28] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#F2F1EC]">Fixtures &amp; Assignments</h2>
            <p className="text-xs text-[#A8A79F]">Scheduled venues and assigned match officials</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('tournaments')}
            className="text-xs font-medium text-[#6EE7B7] hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            <span>View brackets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#2C2D28]">
          {matches.map((match) => (
            <div
              key={match.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#1F201C]/70 transition-colors"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F2F1EC]">
                  <span>{match.homeTeam.name}</span>
                  <span className="text-xs font-normal text-[#8A8982]">vs</span>
                  <span>{match.awayTeam.name}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#A8A79F]">
                  <span className="capitalize">{match.sport}</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#8A8982]" /> {match.courtPitch}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3 text-[#8A8982]" /> {match.scheduledTime}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="sm:text-right">
                  <span className="text-[11px] text-[#8A8982] block">Official</span>
                  <span className="text-xs font-medium text-[#F2F1EC]">{match.referee}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenScorekeeper(match.id)}
                  className="px-3 py-1.5 rounded-md bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-xs font-medium text-[#F2F1EC] whitespace-nowrap transition-colors"
                >
                  Open
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
