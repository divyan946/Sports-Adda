import React from 'react';
import { 
  Trophy, 
  Users, 
  Calendar, 
  ShieldCheck, 
  AlertCircle, 
  Activity, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  MapPin,
  CheckCircle,
  Clock,
  Brain,
  Cpu,
  GraduationCap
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
  const filteredPlayers = players.filter((p) => p.sport === currentSport);
  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'scheduled');
  const elevatedRiskCount = players.filter((p) => {
    const res = predictInjuryRisk(p, deriveDefaultInputsForPlayer(p));
    return res.riskPercent >= 50;
  }).length;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Dynamic Tier Context Banner */}
      <div className="bg-gradient-to-r from-[#151C28] via-[#1A2332] to-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{sportConfig.icon}</span>
              <h2 className="text-xl font-black text-white tracking-tight">
                {sportConfig.name} Executive Dashboard
              </h2>
              <span 
                className="text-xs font-extrabold px-2.5 py-0.5 rounded-full border uppercase tracking-wider"
                style={{ 
                  backgroundColor: `${sportConfig.accentColor}15`, 
                  borderColor: `${sportConfig.accentColor}40`,
                  color: sportConfig.accentColor
                }}
              >
                {currentTier} Tier
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              {currentTier === 'youth' && 'Youth League Operating Mode: Strict COPPA data masking, verified parental authorization, SafeSport compliance, and pitch weather sensors.'}
              {currentTier === 'school' && 'Athletic Department Operating Mode: Unified varsity roster management, automated GPA academic eligibility audits, and venue scheduling.'}
              {currentTier === 'pro' && 'Professional Club High Performance Mode: Wearable biometric GPS sensor load tracking, contract analytics, and sub-second live score feeds.'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="dash-launch-scorekeeper-btn"
              onClick={() => {
                if (matches.length > 0) onOpenScorekeeper(matches[0].id);
                else onOpenTab('live-scores');
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#0B0F17] shadow-lg flex items-center gap-1.5 transition-all hover:scale-103"
              style={{ backgroundColor: sportConfig.accentColor }}
            >
              <Activity className="w-4 h-4" />
              <span>Referee Live Console</span>
            </button>
            <button
              onClick={() => onOpenTab('blueprint')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#1E293B] hover:bg-[#283548] text-slate-200 border border-[#283548] flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Full System Blueprint</span>
            </button>
          </div>
        </div>
      </div>

      {/* Innovation & Academic Project Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onOpenTab('ai-lab')}
          className="text-left bg-[#151C28] hover:bg-[#1A2434] border border-[#283548] hover:border-emerald-500/50 rounded-2xl p-4 transition-all group cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Brain className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                AI / ML Core
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                AI Injury-Risk &amp; Match Lab
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Explainable ACWR + logistic regression risk scoring and Elo match win forecaster.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#283548]/80">
            <span className={elevatedRiskCount > 0 ? 'text-amber-300 font-medium' : 'text-emerald-400 font-medium'}>
              {elevatedRiskCount} / {players.length} athletes ≥ 50% risk
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 transition-colors" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('iot-hub')}
          className="text-left bg-[#151C28] hover:bg-[#1A2434] border border-[#283548] hover:border-cyan-500/50 rounded-2xl p-4 transition-all group cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                IoT &amp; Sensors
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                IoT Telemetry &amp; Smart Pitch
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                ESP32 biometric stream, z-score anomaly detection, lightning pause rules, and RFID gate check.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#283548]/80">
            <span className="text-slate-300 font-medium">ESP32 BOM &amp; JSON Parser</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('academic-hub')}
          className="text-left bg-[#151C28] hover:bg-[#1A2434] border border-[#283548] hover:border-amber-500/50 rounded-2xl p-4 transition-all group cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                Sem 6 &amp; Sem 7
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                College Project Review Hub
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Presentation 1–3 docs, Sem 7 Future Work plan, max-4 team tracker, and geotagged guide logs.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#283548]/80">
            <span className="text-slate-300 font-medium">CSE Guidelines 2026–2027</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
          </div>
        </button>
      </div>

      {/* 1. Real-Time Live Scores Ticker Widget */}
      <LiveScoresTicker
        matches={matches}
        onSelectMatch={onSelectMatch}
        onOpenScorekeeper={onOpenScorekeeper}
      />

      {/* 2. Financial Quick-Stats Widget */}
      <FinancialQuickStats
        financials={financials}
        currentSport={currentSport}
        currentTier={currentTier}
        onOpenFintech={() => onOpenTab('fintech')}
        onOpenStripeCheckout={onOpenStripeCheckout}
        onOpenWithdrawal={onOpenWithdrawal}
      />

      {/* Tier & Sport-Specific Operational Health Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Tier Specific Card */}
        {currentTier === 'youth' && (
          <div className="bg-[#151C28] rounded-2xl border border-emerald-500/30 p-4 shadow-md">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-bold text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> COPPA / SafeSport Compliance
              </span>
              <span className="font-mono text-xs text-white">99.2%</span>
            </div>
            <p className="text-lg font-bold text-white">Guardian Consents Signed</p>
            <p className="text-xs text-slate-400 mt-1">
              All 240 registered youth athletes have active digital parent consent records and medical waivers on file.
            </p>
          </div>
        )}

        {currentTier === 'school' && (
          <div className="bg-[#151C28] rounded-2xl border border-amber-500/30 p-4 shadow-md">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-bold text-amber-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> Academic Eligibility Audit
              </span>
              <span className="font-mono text-xs text-white">98.4% Clear</span>
            </div>
            <p className="text-lg font-bold text-white">Varsity Grade Audits</p>
            <p className="text-xs text-slate-400 mt-1">
              2 student-athletes placed in mandatory study hall; 0 varsity game disqualifications this week.
            </p>
          </div>
        )}

        {currentTier === 'pro' && (
          <div className="bg-[#151C28] rounded-2xl border border-blue-500/30 p-4 shadow-md">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-bold text-blue-400 flex items-center gap-1">
                <Activity className="w-4 h-4" /> High Performance Biometrics
              </span>
              <span className="font-mono text-xs text-white">94% Fit</span>
            </div>
            <p className="text-lg font-bold text-white">First Team Squad Availability</p>
            <p className="text-xs text-slate-400 mt-1">
              GPS load tracking active on 22 players with automated recovery protocols synchronized.
            </p>
          </div>
        )}

        {/* Division & Standing KPI */}
        <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-4 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Trophy className="w-4 h-4 text-amber-400" /> Active Division Standings
            </span>
            <span className="text-xs text-slate-400 font-mono">U17 Premier</span>
          </div>
          <p className="text-lg font-bold text-white">
            {filteredTeams[0]?.name || 'League Division 1'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Top seed with {filteredTeams[0]?.points || 29} pts ({filteredTeams[0]?.wins || 9}W - {filteredTeams[0]?.losses || 1}L).
          </p>
        </div>

        {/* Venue & Referee Conflict Checker */}
        <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-4 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Calendar className="w-4 h-4 text-emerald-400" /> Referee & Venue Allocator
            </span>
            <span className="text-xs font-bold text-emerald-400">0 Conflicts</span>
          </div>
          <p className="text-lg font-bold text-white">Automated Schedule Logic</p>
          <p className="text-xs text-slate-400 mt-1">
            100% of upcoming weekend matches have certified match officials assigned without spatial overlap.
          </p>
        </div>
      </div>

      {/* 3. Latest League News & Alerts Feed Widget */}
      <LeagueNewsWidget
        news={news}
        currentSport={currentSport}
        currentTier={currentTier}
        onOpenNewsHub={() => onOpenTab('news')}
        onSendInstantAlert={onSendInstantAlert}
      />

      {/* Upcoming Fixtures & Bracket Highlights */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Upcoming Fixtures & Schedule</h3>
            <p className="text-xs text-slate-400">Next matches with verified venue booking & referee crew assignments</p>
          </div>
          <button
            onClick={() => onOpenTab('tournaments')}
            className="px-3 py-1.5 bg-[#1E293B] hover:bg-[#283548] text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <span>View Full Brackets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {matches.map((match) => (
            <div
              key={match.id}
              className="bg-[#101622] rounded-xl border border-[#283548] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{SPORT_CONFIGS[match.sport].icon}</span>
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm text-white">
                    <span>{match.homeTeam.name}</span>
                    <span className="text-xs text-slate-500 font-normal">vs</span>
                    <span>{match.awayTeam.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500" /> {match.courtPitch}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" /> {match.scheduledTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-between sm:justify-end">
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Officiated By</span>
                  <span className="text-xs font-semibold text-slate-300">{match.referee}</span>
                </div>
                <button
                  onClick={() => onOpenScorekeeper(match.id)}
                  className="px-3 py-1.5 bg-[#1E293B] hover:bg-emerald-600 hover:text-white border border-[#283548] text-slate-300 rounded-lg text-xs font-bold transition-all"
                >
                  Open Match
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
