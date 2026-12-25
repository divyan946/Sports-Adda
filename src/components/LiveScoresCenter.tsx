import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Wifi, WifiOff } from 'lucide-react';
import { Match, MatchEvent } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface LiveScoresCenterProps {
  matches: Match[];
  selectedMatchId?: string;
  onUpdateMatch: (updatedMatch: Match) => void;
  onAddMatchEvent: (matchId: string, event: Omit<MatchEvent, 'id' | 'timestamp'>) => void;
}

export const LiveScoresCenter: React.FC<LiveScoresCenterProps> = ({
  matches,
  selectedMatchId,
  onUpdateMatch,
}) => {
  const [activeMatchId, setActiveMatchId] = useState<string>(
    selectedMatchId || matches[0]?.id || ''
  );
  const [isApiFeedActive, setIsApiFeedActive] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [scoreFlash, setScoreFlash] = useState<'home' | 'away' | null>(null);

  useEffect(() => {
    if (selectedMatchId) setActiveMatchId(selectedMatchId);
  }, [selectedMatchId]);

  const activeMatch = matches.find((m) => m.id === activeMatchId) || matches[0];
  if (!activeMatch) {
    return (
      <div className="bg-white border border-[#E2E1DB] rounded-lg p-8 text-center text-sm text-[#575652]">
        No matches available.
      </div>
    );
  }

  const sportConfig = SPORT_CONFIGS[activeMatch.sport];

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isApiFeedActive && activeMatch.status === 'live') {
      interval = setInterval(() => {
        const isHome = Math.random() > 0.45;
        const randomEvent = sportConfig.eventTypes[Math.floor(Math.random() * sportConfig.eventTypes.length)];
        const newHomeScore = isHome ? activeMatch.homeScore + randomEvent.points : activeMatch.homeScore;
        const newAwayScore = !isHome ? activeMatch.awayScore + randomEvent.points : activeMatch.awayScore;

        const newEvent: MatchEvent = {
          id: `api-evt-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          matchMinute: parseInt(activeMatch.clock.split(':')[0], 10) || 45,
          period: activeMatch.currentPeriod,
          type: randomEvent.id,
          teamId: isHome ? activeMatch.homeTeam.id : activeMatch.awayTeam.id,
          playerName: isHome ? 'Home Player' : 'Away Player',
          description: `${randomEvent.label} — ${isHome ? activeMatch.homeTeam.name : activeMatch.awayTeam.name} (simulated feed)`,
          scoreSnapshot: { home: newHomeScore, away: newAwayScore },
        };

        onUpdateMatch({
          ...activeMatch,
          homeScore: newHomeScore,
          awayScore: newAwayScore,
          events: [newEvent, ...activeMatch.events],
        });
        setScoreFlash(isHome ? 'home' : 'away');
        setTimeout(() => setScoreFlash(null), 900);
      }, 7000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isApiFeedActive, activeMatch, sportConfig, onUpdateMatch]);

  const handleScoreChange = (team: 'home' | 'away', delta: number, eventLabel: string) => {
    const newHomeScore = team === 'home' ? Math.max(0, activeMatch.homeScore + delta) : activeMatch.homeScore;
    const newAwayScore = team === 'away' ? Math.max(0, activeMatch.awayScore + delta) : activeMatch.awayScore;

    const newEvent: MatchEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      matchMinute: parseInt(activeMatch.clock.split(':')[0], 10) || 1,
      period: activeMatch.currentPeriod,
      type: eventLabel.toLowerCase().replace(/\s+/g, '_'),
      teamId: team === 'home' ? activeMatch.homeTeam.id : activeMatch.awayTeam.id,
      playerName: team === 'home' ? `${activeMatch.homeTeam.name} Player` : `${activeMatch.awayTeam.name} Player`,
      description: `${eventLabel} (${delta > 0 ? `+${delta}` : delta}) — ${team === 'home' ? activeMatch.homeTeam.name : activeMatch.awayTeam.name}`,
      scoreSnapshot: { home: newHomeScore, away: newAwayScore },
    };

    onUpdateMatch({
      ...activeMatch,
      status: 'live',
      homeScore: newHomeScore,
      awayScore: newAwayScore,
      events: [newEvent, ...activeMatch.events],
    });
    setScoreFlash(team);
    setTimeout(() => setScoreFlash(null), 700);
  };

  const toggleClock = () => {
    onUpdateMatch({
      ...activeMatch,
      isClockRunning: !activeMatch.isClockRunning,
      status: activeMatch.status === 'scheduled' ? 'live' : activeMatch.status,
    });
  };

  const advancePeriod = () => {
    const nextPeriod =
      activeMatch.currentPeriod < sportConfig.totalPeriods
        ? activeMatch.currentPeriod + 1
        : activeMatch.currentPeriod;

    onUpdateMatch({
      ...activeMatch,
      currentPeriod: nextPeriod,
      clock: `${sportConfig.periodDurationMinutes * (nextPeriod - 1)}:00`,
      status: 'live',
    });
  };

  const finishMatch = () => {
    onUpdateMatch({
      ...activeMatch,
      status: 'finished',
      isClockRunning: false,
    });
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2E1DB] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#787771] font-medium">
            {sportConfig.name} · Official Scorekeeper
          </p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#141413]">
            Live Match Console
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsApiFeedActive(!isApiFeedActive)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              isApiFeedActive
                ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                : 'bg-white text-[#575652] border-[#E2E1DB] hover:text-[#141413]'
            }`}
          >
            {isApiFeedActive ? 'Stop simulated feed' : 'Simulate live feed'}
          </button>

          <button
            type="button"
            onClick={() => setIsOfflineMode(!isOfflineMode)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
              isOfflineMode
                ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                : 'bg-white text-[#15803D] border-[#E2E1DB]'
            }`}
          >
            {isOfflineMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            <span>{isOfflineMode ? 'Offline queue' : 'Synced locally'}</span>
          </button>
        </div>
      </div>

      {/* Match selector tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {matches.map((m) => {
          const isCurrent = m.id === activeMatch.id;
          return (
            <button
              key={m.id}
              id={`match-select-tab-${m.id}`}
              type="button"
              onClick={() => setActiveMatchId(m.id)}
              className={`px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap border flex items-center gap-2 transition-colors ${
                isCurrent
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-white text-[#575652] border-[#E2E1DB] hover:text-[#141413]'
              }`}
            >
              <span className="font-mono tabular-nums">
                {m.homeTeam.shortName} {m.homeScore}–{m.awayScore} {m.awayTeam.shortName}
              </span>
              {m.status === 'live' && (
                <span className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-[#F87171]' : 'bg-[#B91C1C]'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Main scoreboard — high-contrast dark stadium board anchored in the light page */}
      <section className="bg-white border border-[#E2E1DB] rounded-lg overflow-hidden">
        <div className="px-6 py-3.5 border-b border-[#E2E1DB] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#575652]">
          <span>
            {activeMatch.venue} · {activeMatch.courtPitch} · Official: <strong className="text-[#141413]">{activeMatch.referee}</strong>
          </span>
          <span className={activeMatch.status === 'live' ? 'text-[#B91C1C] font-semibold font-mono uppercase' : 'capitalize font-medium'}>
            {activeMatch.status === 'live' ? 'In Play' : activeMatch.status}
          </span>
        </div>

        <div className="bg-[#141413] text-white px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-[#A8A7A0]">Home</p>
            <h2 className="font-display text-3xl font-bold tracking-wide uppercase">{activeMatch.homeTeam.name}</h2>
            <p className="text-xs text-[#A8A7A0]">{activeMatch.homeTeam.division}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-widest text-[#A8A7A0]">
              {sportConfig.periodName} {activeMatch.currentPeriod} of {sportConfig.totalPeriods} · {activeMatch.clock}
            </p>
            <div className="flex items-center justify-center gap-5 font-display font-bold text-7xl tabular-nums leading-none">
              <span className={scoreFlash === 'home' ? 'text-[#86EFAC]' : 'text-white'}>
                {activeMatch.homeScore}
              </span>
              <span className="text-[#575652] text-5xl">:</span>
              <span className={scoreFlash === 'away' ? 'text-[#86EFAC]' : 'text-white'}>
                {activeMatch.awayScore}
              </span>
            </div>
            <p className="text-[11px] font-mono text-[#A8A7A0]">
              Clock {activeMatch.isClockRunning ? 'running' : 'stopped'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-[#A8A7A0]">Away</p>
            <h2 className="font-display text-3xl font-bold tracking-wide uppercase">{activeMatch.awayTeam.name}</h2>
            <p className="text-xs text-[#A8A7A0]">{activeMatch.awayTeam.division}</p>
          </div>
        </div>

        {/* Official controls */}
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#787771]">
              Scorekeeper Controls
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={toggleClock}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 border transition-colors ${
                  activeMatch.isClockRunning
                    ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                    : 'bg-[#14532D] hover:bg-[#166534] text-white border-[#14532D]'
                }`}
              >
                {activeMatch.isClockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{activeMatch.isClockRunning ? 'Pause clock' : 'Start clock'}</span>
              </button>
              <button
                type="button"
                onClick={advancePeriod}
                className="px-3 py-1.5 rounded-md bg-white hover:bg-[#EFEFE9] border border-[#E2E1DB] text-xs font-medium text-[#141413] flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Next {sportConfig.periodName.toLowerCase()}</span>
              </button>
              <button
                type="button"
                onClick={finishMatch}
                className="px-3 py-1.5 rounded-md bg-white hover:bg-[#FEF2F2] border border-[#E2E1DB] hover:border-[#FECACA] text-xs font-medium text-[#B91C1C]"
              >
                End match
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#E2E1DB]">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#141413]">{activeMatch.homeTeam.shortName} Events</p>
              <div className="flex flex-wrap gap-1.5">
                {sportConfig.eventTypes.map((evt) => (
                  <button
                    key={`home-${evt.id}`}
                    type="button"
                    onClick={() => handleScoreChange('home', evt.points, evt.label)}
                    className="px-3 py-1.5 rounded-md bg-[#F5F5F0] hover:bg-[#14532D] hover:text-white border border-[#E2E1DB] text-xs font-medium text-[#141413] transition-colors"
                  >
                    {evt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#141413]">{activeMatch.awayTeam.shortName} Events</p>
              <div className="flex flex-wrap gap-1.5">
                {sportConfig.eventTypes.map((evt) => (
                  <button
                    key={`away-${evt.id}`}
                    type="button"
                    onClick={() => handleScoreChange('away', evt.points, evt.label)}
                    className="px-3 py-1.5 rounded-md bg-[#F5F5F0] hover:bg-[#14532D] hover:text-white border border-[#E2E1DB] text-xs font-medium text-[#141413] transition-colors"
                  >
                    {evt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Play-by-play log */}
      <section className="bg-white border border-[#E2E1DB] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E1DB] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#141413]">Play-by-Play Log</h3>
          <span className="text-xs font-mono tabular-nums text-[#787771]">
            {activeMatch.events.length} events
          </span>
        </div>

        <div className="divide-y divide-[#E2E1DB] max-h-80 overflow-y-auto">
          {activeMatch.events.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#787771]">
              No events recorded yet. Use the scoring controls above to log plays.
            </div>
          ) : (
            activeMatch.events.map((evt) => (
              <div key={evt.id} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-3">
                  <span className="font-mono font-semibold tabular-nums text-[#14532D] w-8 shrink-0">
                    {evt.matchMinute}&apos;
                  </span>
                  <div>
                    <p className="font-medium text-[#141413]">{evt.description}</p>
                    <p className="text-[11px] text-[#787771] mt-0.5 font-mono">
                      {evt.timestamp} · P{evt.period}
                    </p>
                  </div>
                </div>
                <span className="font-mono font-semibold tabular-nums text-[#141413] shrink-0">
                  {evt.scoreSnapshot.home}–{evt.scoreSnapshot.away}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
