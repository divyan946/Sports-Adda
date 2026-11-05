import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Zap, 
  Shield, 
  Clock, 
  Wifi, 
  WifiOff, 
  Activity, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Volume2
} from 'lucide-react';
import { Match, MatchEvent, SportType } from '../types';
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
  onAddMatchEvent,
}) => {
  const [activeMatchId, setActiveMatchId] = useState<string>(
    selectedMatchId || matches[0]?.id || ''
  );
  const [isApiFeedActive, setIsApiFeedActive] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [scoreAnimationTeam, setScoreAnimationTeam] = useState<'home' | 'away' | null>(null);

  // Sync selected match if prop changes
  useEffect(() => {
    if (selectedMatchId) {
      setActiveMatchId(selectedMatchId);
    }
  }, [selectedMatchId]);

  const activeMatch = matches.find((m) => m.id === activeMatchId) || matches[0];
  if (!activeMatch) return <div className="text-slate-400 p-8">No matches available.</div>;

  const sportConfig = SPORT_CONFIGS[activeMatch.sport];

  // Automated External API Ingestion Simulator (Sportradar/Opta WebSocket simulation)
  useEffect(() => {
    let interval: any;
    if (isApiFeedActive && activeMatch.status === 'live') {
      interval = setInterval(() => {
        // Randomly simulate an external data event every 6 seconds
        const isHome = Math.random() > 0.45;
        const randomEvent = sportConfig.eventTypes[Math.floor(Math.random() * sportConfig.eventTypes.length)];
        
        const newHomeScore = isHome ? activeMatch.homeScore + randomEvent.points : activeMatch.homeScore;
        const newAwayScore = !isHome ? activeMatch.awayScore + randomEvent.points : activeMatch.awayScore;

        const eventDesc = `[API Stream: Sportradar Telemetry] ${randomEvent.label} registered by ${
          isHome ? activeMatch.homeTeam.name : activeMatch.awayTeam.name
        }`;

        const newEvent: MatchEvent = {
          id: `api-evt-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          matchMinute: parseInt(activeMatch.clock.split(':')[0]) || 45,
          period: activeMatch.currentPeriod,
          type: randomEvent.id,
          teamId: isHome ? activeMatch.homeTeam.id : activeMatch.awayTeam.id,
          playerName: isHome ? 'Home Striker' : 'Away Winger',
          description: eventDesc,
          scoreSnapshot: { home: newHomeScore, away: newAwayScore },
        };

        const updated: Match = {
          ...activeMatch,
          homeScore: newHomeScore,
          awayScore: newAwayScore,
          events: [newEvent, ...activeMatch.events],
        };

        onUpdateMatch(updated);
        setScoreAnimationTeam(isHome ? 'home' : 'away');
        setTimeout(() => setScoreAnimationTeam(null), 1200);
      }, 7000);
    }
    return () => clearInterval(interval);
  }, [isApiFeedActive, activeMatch, sportConfig, onUpdateMatch]);

  // Handle Score Adjustments
  const handleScoreChange = (team: 'home' | 'away', delta: number, eventLabel: string) => {
    const newHomeScore = team === 'home' ? Math.max(0, activeMatch.homeScore + delta) : activeMatch.homeScore;
    const newAwayScore = team === 'away' ? Math.max(0, activeMatch.awayScore + delta) : activeMatch.awayScore;

    const newEvent: MatchEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      matchMinute: parseInt(activeMatch.clock.split(':')[0]) || 1,
      period: activeMatch.currentPeriod,
      type: eventLabel.toLowerCase().replace(/\s+/g, '_'),
      teamId: team === 'home' ? activeMatch.homeTeam.id : activeMatch.awayTeam.id,
      playerName: team === 'home' ? `${activeMatch.homeTeam.name} Player` : `${activeMatch.awayTeam.name} Player`,
      description: `Official Score Entry: ${eventLabel} (${delta > 0 ? `+${delta}` : delta}) by ${
        team === 'home' ? activeMatch.homeTeam.name : activeMatch.awayTeam.name
      }`,
      scoreSnapshot: { home: newHomeScore, away: newAwayScore },
    };

    const updated: Match = {
      ...activeMatch,
      status: 'live',
      homeScore: newHomeScore,
      awayScore: newAwayScore,
      events: [newEvent, ...activeMatch.events],
    };

    onUpdateMatch(updated);
    setScoreAnimationTeam(team);
    setTimeout(() => setScoreAnimationTeam(null), 1000);
  };

  // Handle Clock Toggle
  const toggleClock = () => {
    onUpdateMatch({
      ...activeMatch,
      isClockRunning: !activeMatch.isClockRunning,
      status: activeMatch.status === 'scheduled' ? 'live' : activeMatch.status,
    });
  };

  // Handle Period Advance
  const advancePeriod = () => {
    const nextPeriod = activeMatch.currentPeriod < sportConfig.totalPeriods 
      ? activeMatch.currentPeriod + 1 
      : activeMatch.currentPeriod;
    
    onUpdateMatch({
      ...activeMatch,
      currentPeriod: nextPeriod,
      clock: `${sportConfig.periodDurationMinutes * (nextPeriod - 1)}:00`,
      status: nextPeriod === sportConfig.totalPeriods ? 'live' : 'live',
    });
  };

  // Finish Match
  const finishMatch = () => {
    onUpdateMatch({
      ...activeMatch,
      status: 'finished',
      isClockRunning: false,
    });
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Bar with Match Selector and Mode Toggles */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Match Picker */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1 lg:pb-0">
          <span className="text-xs font-bold text-slate-400 whitespace-nowrap">SELECT FIXTURE:</span>
          {matches.map((m) => {
            const isCurrent = m.id === activeMatch.id;
            return (
              <button
                key={m.id}
                id={`match-select-tab-${m.id}`}
                onClick={() => setActiveMatchId(m.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                  isCurrent
                    ? 'bg-[#1E293B] text-white border-[#3B82F6] shadow-md'
                    : 'bg-[#101622] text-slate-400 border-[#283548] hover:text-slate-200'
                }`}
              >
                <span>{m.homeTeam.shortName} {m.homeScore} - {m.awayScore} {m.awayTeam.shortName}</span>
                {m.status === 'live' && (
                  <span className="ml-1.5 inline-block w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* Integration Engine Mode Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Automated Feed Toggle */}
          <button
            onClick={() => setIsApiFeedActive(!isApiFeedActive)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              isApiFeedActive
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                : 'bg-[#101622] text-slate-400 border-[#283548] hover:text-slate-200'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${isApiFeedActive ? 'text-amber-400 animate-bounce' : 'text-slate-500'}`} />
            <span>Auto API Ingestion: {isApiFeedActive ? 'LIVE STREAMING' : 'OFF'}</span>
          </button>

          {/* Offline Sync State for Field Referees */}
          <button
            onClick={() => setIsOfflineMode(!isOfflineMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              isOfflineMode
                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            }`}
          >
            {isOfflineMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            <span>{isOfflineMode ? 'Offline Queue (IndexedDB)' : 'WebSocket Connected'}</span>
          </button>
        </div>
      </div>

      {/* Main Scoreboard Arena Display */}
      <div className="bg-gradient-to-b from-[#151C28] to-[#0E131D] rounded-3xl border border-[#283548] p-6 lg:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Glow Accent */}
        <div 
          className="absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ backgroundColor: sportConfig.accentColor }}
        />

        {/* Top Match Metadata */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border-b border-[#283548] pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-base">{sportConfig.icon}</span>
            <span className="font-bold text-slate-200 capitalize">{activeMatch.sport} Championship</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300 font-semibold">{activeMatch.venue} ({activeMatch.courtPitch})</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-400">Official Referee: <strong className="text-white">{activeMatch.referee}</strong></span>
            {activeMatch.status === 'live' ? (
              <span className="px-2.5 py-1 bg-red-500/20 border border-red-500/40 text-red-400 font-extrabold rounded-full flex items-center gap-1 text-[11px]">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                LIVE IN PLAY
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-slate-800 text-slate-300 font-bold rounded-full text-[11px] capitalize">
                {activeMatch.status}
              </span>
            )}
          </div>
        </div>

        {/* High-Impact Digital Scoreboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center">
          
          {/* Home Team */}
          <div className="space-y-2 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-[#1E293B] border border-[#283548] flex items-center justify-center text-3xl shadow-inner">
              {activeMatch.homeTeam.logo}
            </div>
            <h2 className="text-xl font-black text-white">{activeMatch.homeTeam.name}</h2>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 py-0.5 rounded bg-[#101622]">
              {activeMatch.homeTeam.division}
            </span>
          </div>

          {/* Digital Score & Game Clock Display */}
          <div className="bg-[#0B0F17] rounded-2xl border border-[#283548] p-5 shadow-2xl flex flex-col items-center space-y-3">
            
            {/* Period indicator */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-amber-400 tracking-widest uppercase bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                {sportConfig.periodName} {activeMatch.currentPeriod} of {sportConfig.totalPeriods}
              </span>
            </div>

            {/* Giant Score Numbers */}
            <div className="flex items-center justify-center gap-4 font-mono font-black text-6xl tracking-tight">
              <span className={`transition-all duration-300 ${scoreAnimationTeam === 'home' ? 'text-emerald-400 scale-125' : 'text-white'}`}>
                {activeMatch.homeScore}
              </span>
              <span className="text-slate-600 text-4xl">:</span>
              <span className={`transition-all duration-300 ${scoreAnimationTeam === 'away' ? 'text-emerald-400 scale-125' : 'text-white'}`}>
                {activeMatch.awayScore}
              </span>
            </div>

            {/* Digital Clock */}
            <div className="flex items-center gap-2 font-mono text-sm text-slate-300 bg-[#151C28] px-3 py-1 rounded-lg border border-[#283548]">
              <Clock className={`w-3.5 h-3.5 ${activeMatch.isClockRunning ? 'text-emerald-400 animate-spin' : 'text-slate-500'}`} />
              <span>{activeMatch.clock}</span>
              <span className="text-[10px] text-slate-500">({activeMatch.isClockRunning ? 'RUNNING' : 'STOPPED'})</span>
            </div>
          </div>

          {/* Away Team */}
          <div className="space-y-2 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-[#1E293B] border border-[#283548] flex items-center justify-center text-3xl shadow-inner">
              {activeMatch.awayTeam.logo}
            </div>
            <h2 className="text-xl font-black text-white">{activeMatch.awayTeam.name}</h2>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 py-0.5 rounded bg-[#101622]">
              {activeMatch.awayTeam.division}
            </span>
          </div>
        </div>

        {/* Referee & Official Touch Controls */}
        <div className="mt-8 pt-6 border-t border-[#283548] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Official Referee / Scorekeeper Command Pad
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleClock}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  activeMatch.isClockRunning
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                }`}
              >
                {activeMatch.isClockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{activeMatch.isClockRunning ? 'Pause Clock' : 'Start Clock'}</span>
              </button>

              <button
                onClick={advancePeriod}
                className="px-3 py-1.5 bg-[#1E293B] hover:bg-[#283548] border border-[#283548] text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Next {sportConfig.periodName}</span>
              </button>

              <button
                onClick={finishMatch}
                className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-lg text-xs font-bold"
              >
                Finalize Match
              </button>
            </div>
          </div>

          {/* Fast Scoring Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Home Actions */}
            <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548] space-y-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <span>{activeMatch.homeTeam.logo}</span>
                <span>{activeMatch.homeTeam.shortName} Scoring Actions</span>
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {sportConfig.eventTypes.map((evt) => (
                  <button
                    key={`home-${evt.id}`}
                    onClick={() => handleScoreChange('home', evt.points, evt.label)}
                    className="px-3 py-2 rounded-lg bg-[#1E293B] hover:bg-emerald-600 hover:text-white border border-[#283548] text-xs font-extrabold text-slate-200 transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                  >
                    <span>{evt.icon}</span>
                    <span>{evt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Away Actions */}
            <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548] space-y-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <span>{activeMatch.awayTeam.logo}</span>
                <span>{activeMatch.awayTeam.shortName} Scoring Actions</span>
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {sportConfig.eventTypes.map((evt) => (
                  <button
                    key={`away-${evt.id}`}
                    onClick={() => handleScoreChange('away', evt.points, evt.label)}
                    className="px-3 py-2 rounded-lg bg-[#1E293B] hover:bg-emerald-600 hover:text-white border border-[#283548] text-xs font-extrabold text-slate-200 transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                  >
                    <span>{evt.icon}</span>
                    <span>{evt.label}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Real-Time Live Play-by-Play Event Timeline */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Real-Time Play-by-Play Telemetry Stream
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {activeMatch.events.length} Events Logged
          </span>
        </div>

        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {activeMatch.events.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No match events recorded yet. Start clock and register plays above.
            </div>
          ) : (
            activeMatch.events.map((evt) => (
              <div
                key={evt.id}
                className="bg-[#101622] rounded-xl border border-[#283548] p-3 flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {evt.matchMinute}&apos;
                  </span>
                  <div>
                    <p className="font-bold text-slate-200 text-sm">{evt.description}</p>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">
                      Logged at {evt.timestamp} • Period {evt.period}
                    </span>
                  </div>
                </div>

                <div className="font-mono font-extrabold text-slate-300 bg-[#1E293B] px-2.5 py-1 rounded border border-[#283548]">
                  {evt.scoreSnapshot.home} - {evt.scoreSnapshot.away}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
