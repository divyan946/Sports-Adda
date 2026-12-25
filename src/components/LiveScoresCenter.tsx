import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Wifi, WifiOff, Plus, X } from 'lucide-react';
import { Match, MatchEvent, OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { SaveResult } from '../utils/mongoClient';

interface LiveScoresCenterProps {
  matches: Match[];
  selectedMatchId?: string;
  currentSport: SportType;
  currentTier: OrgTier;
  mongoConnected: boolean;
  onUpdateMatch: (updatedMatch: Match) => Promise<SaveResult>;
  onAddMatch: (newMatch: Match) => Promise<SaveResult>;
  onAddMatchEvent: (matchId: string, event: Omit<MatchEvent, 'id' | 'timestamp'>) => void;
}

export const LiveScoresCenter: React.FC<LiveScoresCenterProps> = ({
  matches,
  selectedMatchId,
  currentSport,
  currentTier,
  mongoConnected,
  onUpdateMatch,
  onAddMatch,
}) => {
  const [activeMatchId, setActiveMatchId] = useState<string>(
    selectedMatchId || matches[0]?.id || ''
  );
  const [isApiFeedActive, setIsApiFeedActive] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [scoreFlash, setScoreFlash] = useState<'home' | 'away' | null>(null);
  const [isAddMatchOpen, setIsAddMatchOpen] = useState<boolean>(false);
  const [newHomeName, setNewHomeName] = useState<string>('');
  const [newAwayName, setNewAwayName] = useState<string>('');
  const [newVenue, setNewVenue] = useState<string>('Main Stadium');
  const [newPitch, setNewPitch] = useState<string>('Field 1');
  const [newReferee, setNewReferee] = useState<string>('Elena Rostova');
  const [newMatchStatus, setNewMatchStatus] = useState<Match['status']>('live');
  const [isSavingMatch, setIsSavingMatch] = useState<boolean>(false);
  const [matchSaveError, setMatchSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedMatchId) setActiveMatchId(selectedMatchId);
  }, [selectedMatchId]);

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHomeName.trim() || !newAwayName.trim() || isSavingMatch) return;
    setIsSavingMatch(true);
    setMatchSaveError(null);

    const ts = Date.now();
    const homeShort = newHomeName.trim().slice(0, 3).toUpperCase();
    const awayShort = newAwayName.trim().slice(0, 3).toUpperCase();
    const created: Match = {
      id: `match-${ts}`,
      sport: currentSport,
      tier: currentTier,
      homeTeam: {
        id: `team-h-${ts}`,
        name: newHomeName.trim(),
        shortName: homeShort,
        sport: currentSport,
        tier: currentTier,
        logo: '',
        division: `${currentTier.toUpperCase()} Division`,
        primaryColor: '#2F855A',
        wins: 0,
        losses: 0,
        draws: 0,
        points: 0,
        standing: 1,
        coachName: 'TBD',
        homeVenue: newVenue.trim() || 'Main Stadium',
      },
      awayTeam: {
        id: `team-a-${ts}`,
        name: newAwayName.trim(),
        shortName: awayShort,
        sport: currentSport,
        tier: currentTier,
        logo: '',
        division: `${currentTier.toUpperCase()} Division`,
        primaryColor: '#3B82F6',
        wins: 0,
        losses: 0,
        draws: 0,
        points: 0,
        standing: 2,
        coachName: 'TBD',
        homeVenue: newVenue.trim() || 'Main Stadium',
      },
      homeScore: 0,
      awayScore: 0,
      status: newMatchStatus,
      currentPeriod: 1,
      clock: '00:00',
      isClockRunning: false,
      scheduledTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      venue: newVenue.trim() || 'Main Stadium',
      courtPitch: newPitch.trim() || 'Field 1',
      referee: newReferee.trim() || 'Official',
      refereeAssignedStatus: 'confirmed',
      events: [],
      isSimulatedApiFeed: false,
    };

    const result = await onAddMatch(created);
    setIsSavingMatch(false);
    if (!result.ok) {
      setMatchSaveError(result.error || 'Could not save match to MongoDB.');
      return;
    }

    setActiveMatchId(created.id);
    setNewHomeName('');
    setNewAwayName('');
    setIsAddMatchOpen(false);
  };

  const activeMatch = matches.find((m) => m.id === activeMatchId) || matches[0];
  if (!activeMatch) {
    return (
      <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-8 text-center text-sm text-[#A8A79F]">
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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#8A8982] font-medium">
            {sportConfig.name} · Official Scorekeeper
          </p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#F2F1EC]">
            Live Match Console
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setMatchSaveError(null);
              setIsAddMatchOpen(true);
            }}
            className="px-3 py-1.5 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add match</span>
          </button>

          <button
            type="button"
            onClick={() => setIsApiFeedActive(!isApiFeedActive)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              isApiFeedActive
                ? 'bg-[#241B0B] text-[#FCD34D] border-[#785517]'
                : 'bg-[#171815] text-[#A8A79F] border-[#2C2D28] hover:text-[#F2F1EC]'
            }`}
          >
            {isApiFeedActive ? 'Stop simulated feed' : 'Simulate live feed'}
          </button>

          <button
            type="button"
            onClick={() => setIsOfflineMode(!isOfflineMode)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors ${
              isOfflineMode
                ? 'bg-[#2D1616] text-[#FCA5A5] border-[#7F1D1D]'
                : 'bg-[#171815] text-[#6EE7B7] border-[#2C2D28]'
            }`}
          >
            {isOfflineMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            <span>
              {isOfflineMode
                ? 'Offline queue'
                : mongoConnected
                ? 'Synced to MongoDB'
                : 'Synced locally'}
            </span>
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
                  ? 'bg-[#F2F1EC] text-[#11120F] border-[#F2F1EC]'
                  : 'bg-[#171815] text-[#A8A79F] border-[#2C2D28] hover:text-[#F2F1EC]'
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
      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="px-6 py-3.5 border-b border-[#2C2D28] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#A8A79F]">
          <span>
            {activeMatch.venue} · {activeMatch.courtPitch} · Official: <strong className="text-[#F2F1EC]">{activeMatch.referee}</strong>
          </span>
          <span className={activeMatch.status === 'live' ? 'text-[#FCA5A5] font-semibold font-mono uppercase' : 'capitalize font-medium'}>
            {activeMatch.status === 'live' ? 'In Play' : activeMatch.status}
          </span>
        </div>

        <div className="bg-[#11120F] text-white px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center">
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
              <span className="text-[#A8A79F] text-5xl">:</span>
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
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A8982]">
              Scorekeeper Controls
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={toggleClock}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 border transition-colors ${
                  activeMatch.isClockRunning
                    ? 'bg-[#241B0B] text-[#FCD34D] border-[#785517]'
                    : 'bg-[#2F855A] hover:bg-[#276E4B] text-white border-[#2F855A]'
                }`}
              >
                {activeMatch.isClockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{activeMatch.isClockRunning ? 'Pause clock' : 'Start clock'}</span>
              </button>
              <button
                type="button"
                onClick={advancePeriod}
                className="px-3 py-1.5 rounded-md bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-xs font-medium text-[#F2F1EC] flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Next {sportConfig.periodName.toLowerCase()}</span>
              </button>
              <button
                type="button"
                onClick={finishMatch}
                className="px-3 py-1.5 rounded-md bg-[#171815] hover:bg-[#2D1616] border border-[#2C2D28] hover:border-[#7F1D1D] text-xs font-medium text-[#FCA5A5]"
              >
                End match
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#2C2D28]">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#F2F1EC]">{activeMatch.homeTeam.shortName} Events</p>
              <div className="flex flex-wrap gap-1.5">
                {sportConfig.eventTypes.map((evt) => (
                  <button
                    key={`home-${evt.id}`}
                    type="button"
                    onClick={() => handleScoreChange('home', evt.points, evt.label)}
                    className="px-3 py-1.5 rounded-md bg-[#0F100E] hover:bg-[#2F855A] hover:text-white border border-[#2C2D28] text-xs font-medium text-[#F2F1EC] transition-colors"
                  >
                    {evt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#F2F1EC]">{activeMatch.awayTeam.shortName} Events</p>
              <div className="flex flex-wrap gap-1.5">
                {sportConfig.eventTypes.map((evt) => (
                  <button
                    key={`away-${evt.id}`}
                    type="button"
                    onClick={() => handleScoreChange('away', evt.points, evt.label)}
                    className="px-3 py-1.5 rounded-md bg-[#0F100E] hover:bg-[#2F855A] hover:text-white border border-[#2C2D28] text-xs font-medium text-[#F2F1EC] transition-colors"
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
      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#2C2D28] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F2F1EC]">Play-by-Play Log</h3>
          <span className="text-xs font-mono tabular-nums text-[#8A8982]">
            {activeMatch.events.length} events
          </span>
        </div>

        <div className="divide-y divide-[#2C2D28] max-h-80 overflow-y-auto">
          {activeMatch.events.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8A8982]">
              No events recorded yet. Use the scoring controls above to log plays.
            </div>
          ) : (
            activeMatch.events.map((evt) => (
              <div key={evt.id} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-3">
                  <span className="font-mono font-semibold tabular-nums text-[#6EE7B7] w-8 shrink-0">
                    {evt.matchMinute}&apos;
                  </span>
                  <div>
                    <p className="font-medium text-[#F2F1EC]">{evt.description}</p>
                    <p className="text-[11px] text-[#8A8982] mt-0.5 font-mono">
                      {evt.timestamp} · P{evt.period}
                    </p>
                  </div>
                </div>
                <span className="font-mono font-semibold tabular-nums text-[#F2F1EC] shrink-0">
                  {evt.scoreSnapshot.home}–{evt.scoreSnapshot.away}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {isAddMatchOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#2C2D28] pb-3">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">
                Add {SPORT_CONFIGS[currentSport].name} Match
              </h3>
              <button
                type="button"
                onClick={() => setIsAddMatchOpen(false)}
                className="text-[#8A8982] hover:text-[#F2F1EC] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMatch} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Home team</label>
                  <input
                    type="text"
                    required
                    value={newHomeName}
                    onChange={(e) => setNewHomeName(e.target.value)}
                    placeholder="e.g. Apex FC"
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Away team</label>
                  <input
                    type="text"
                    required
                    value={newAwayName}
                    onChange={(e) => setNewAwayName(e.target.value)}
                    placeholder="e.g. Northside Utd"
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Venue</label>
                  <input
                    type="text"
                    value={newVenue}
                    onChange={(e) => setNewVenue(e.target.value)}
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Pitch / Court</label>
                  <input
                    type="text"
                    value={newPitch}
                    onChange={(e) => setNewPitch(e.target.value)}
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Referee / Official</label>
                  <input
                    type="text"
                    value={newReferee}
                    onChange={(e) => setNewReferee(e.target.value)}
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Initial status</label>
                  <select
                    value={newMatchStatus}
                    onChange={(e) => setNewMatchStatus(e.target.value as Match['status'])}
                    className="w-full bg-[#0F100E] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    <option value="live">Live</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="finished">Finished</option>
                  </select>
                </div>
              </div>

              {matchSaveError && (
                <p className="text-[#FCA5A5] bg-[#2D1616] border border-[#7F1D1D] rounded-md px-3 py-2">
                  {matchSaveError}
                </p>
              )}

              <div className="pt-3 border-t border-[#2C2D28] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddMatchOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-[#2C2D28] text-[#A8A79F] hover:text-[#F2F1EC] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingMatch}
                  className="px-4 py-2 rounded-md bg-[#2F855A] hover:bg-[#276E4B] disabled:opacity-60 text-white font-medium"
                >
                  {isSavingMatch ? 'Saving...' : 'Save match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
