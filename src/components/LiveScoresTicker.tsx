import React from 'react';
import { Radio, ChevronRight, Clock, MapPin, Zap } from 'lucide-react';
import { Match, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface LiveScoresTickerProps {
  matches: Match[];
  onSelectMatch: (matchId: string) => void;
  onOpenScorekeeper: (matchId: string) => void;
}

export const LiveScoresTicker: React.FC<LiveScoresTickerProps> = ({
  matches,
  onSelectMatch,
  onOpenScorekeeper,
}) => {
  const liveMatches = matches.filter((m) => m.status === 'live');
  const otherMatches = matches.filter((m) => m.status !== 'live');

  return (
    <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-4 shadow-lg overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span>MATCHDAY LIVE TICKER</span>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {liveMatches.length} Active in Real-Time
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>WebSocket Stream Connected</span>
        </div>
      </div>

      {/* Horizontal scrolling ticker items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {matches.map((match) => {
          const config = SPORT_CONFIGS[match.sport];
          const isLive = match.status === 'live';

          return (
            <div
              key={match.id}
              className={`rounded-xl p-3.5 border transition-all duration-200 cursor-pointer relative group ${
                isLive
                  ? 'bg-[#1E293B] border-[#3B82F6]/40 hover:border-[#3B82F6] shadow-md'
                  : 'bg-[#101622] border-[#283548] hover:border-slate-600'
              }`}
              onClick={() => onSelectMatch(match.id)}
            >
              {/* Top metadata */}
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <div className="flex items-center gap-1.5 font-medium">
                  <span>{config.icon}</span>
                  <span className="capitalize">{match.sport}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-300 font-semibold">{match.courtPitch}</span>
                </div>
                {isLive ? (
                  <span className="text-red-400 font-bold font-mono flex items-center gap-1 bg-red-500/10 px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3 animate-spin" />
                    {config.periodName} {match.currentPeriod} - {match.clock}
                  </span>
                ) : (
                  <span className="capitalize px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[11px] font-medium">
                    {match.status === 'scheduled' ? match.scheduledTime : 'FT / Final'}
                  </span>
                )}
              </div>

              {/* Teams & Score Grid */}
              <div className="space-y-1.5 py-1">
                {/* Home Team */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{match.homeTeam.logo}</span>
                    <span className={`text-sm font-bold ${isLive && match.homeScore > match.awayScore ? 'text-white' : 'text-slate-300'}`}>
                      {match.homeTeam.name}
                    </span>
                  </div>
                  <span className={`text-lg font-black font-mono px-2 py-0.5 rounded ${
                    isLive ? 'bg-[#0B0F17] text-white border border-[#283548]' : 'text-slate-400'
                  }`}>
                    {match.status === 'scheduled' ? '-' : match.homeScore}
                  </span>
                </div>

                {/* Away Team */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{match.awayTeam.logo}</span>
                    <span className={`text-sm font-bold ${isLive && match.awayScore > match.homeScore ? 'text-white' : 'text-slate-300'}`}>
                      {match.awayTeam.name}
                    </span>
                  </div>
                  <span className={`text-lg font-black font-mono px-2 py-0.5 rounded ${
                    isLive ? 'bg-[#0B0F17] text-white border border-[#283548]' : 'text-slate-400'
                  }`}>
                    {match.status === 'scheduled' ? '-' : match.awayScore}
                  </span>
                </div>
              </div>

              {/* Footer action */}
              <div className="mt-2 pt-2 border-t border-[#283548]/70 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px] flex items-center gap-1 truncate max-w-[140px]">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {match.venue}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenScorekeeper(match.id);
                  }}
                  className="px-2 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 rounded-md font-semibold text-[11px] transition-colors"
                >
                  Scorekeeper & Live Log →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
