import React from 'react';
import { Match } from '../types';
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
  const liveCount = matches.filter((m) => m.status === 'live').length;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A8982]">
            Scoreboard
          </h2>
          <span className="text-xs text-[#A8A79F]">
            · <span className="font-mono tabular-nums text-[#FCA5A5] font-medium">{liveCount}</span> in play
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((match) => {
          const config = SPORT_CONFIGS[match.sport];
          const isLive = match.status === 'live';

          return (
            <div
              key={match.id}
              onClick={() => onSelectMatch(match.id)}
              className="bg-[#171815] border border-[#2C2D28] hover:border-[#3E4039] rounded-lg p-4 cursor-pointer transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#A8A79F] capitalize truncate">
                  {match.sport} · {match.courtPitch}
                </span>
                {isLive ? (
                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#FCA5A5] shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
                    {config.periodName.slice(0, 1)}{match.currentPeriod} {match.clock}
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-[#8A8982] shrink-0">
                    {match.status === 'scheduled' ? match.scheduledTime : 'FT'}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm truncate ${isLive && match.homeScore >= match.awayScore ? 'font-semibold text-[#F2F1EC]' : 'text-[#A8A79F]'}`}>
                    {match.homeTeam.name}
                  </span>
                  <span className="font-display text-2xl font-bold tabular-nums leading-none text-[#F2F1EC]">
                    {match.status === 'scheduled' ? '–' : match.homeScore}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm truncate ${isLive && match.awayScore > match.homeScore ? 'font-semibold text-[#F2F1EC]' : 'text-[#A8A79F]'}`}>
                    {match.awayTeam.name}
                  </span>
                  <span className="font-display text-2xl font-bold tabular-nums leading-none text-[#F2F1EC]">
                    {match.status === 'scheduled' ? '–' : match.awayScore}
                  </span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#2C2D28] flex items-center justify-between text-xs">
                <span className="text-[#8A8982] truncate">{match.venue}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenScorekeeper(match.id);
                  }}
                  className="text-[#6EE7B7] hover:underline font-medium shrink-0 ml-2"
                >
                  Scorekeeper
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
