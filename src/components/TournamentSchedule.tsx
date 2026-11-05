import React, { useState } from 'react';
import { 
  Trophy, 
  Calendar, 
  MapPin, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle2, 
  GitBranch, 
  Layers,
  Sparkles,
  Plus
} from 'lucide-react';
import { OrgTier, SportType, Team } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface TournamentScheduleProps {
  teams: Team[];
  currentSport: SportType;
  currentTier: OrgTier;
}

interface BracketMatch {
  id: string;
  roundName: string;
  team1: string;
  team2: string;
  score1?: string | number;
  score2?: string | number;
  winner?: string;
  venue: string;
  referee: string;
  time: string;
}

export const TournamentSchedule: React.FC<TournamentScheduleProps> = ({
  teams,
  currentSport,
  currentTier,
}) => {
  const [activeTab, setActiveTab] = useState<'bracket' | 'roundrobin' | 'venues'>('bracket');
  const sportConfig = SPORT_CONFIGS[currentSport];
  const sportTeams = teams.filter((t) => t.sport === currentSport);

  // Generate dynamic bracket based on current sport
  const isCricket = currentSport === 'cricket';
  const isBasketball = currentSport === 'basketball';
  const isTennis = currentSport === 'tennis';

  const defaultScores = isCricket 
    ? { s1: '184/5', s2: '178/8', s3: '192/4', s4: '186/6', f1: '198/4', f2: '194/7' }
    : isBasketball 
    ? { s1: '88', s2: '82', s3: '94', s4: '91', f1: '102', f2: '98' }
    : isTennis 
    ? { s1: '2 (6-4, 6-3)', s2: '0', s3: '1', s4: '2 (4-6, 7-5, 6-2)', f1: '2 (6-2, 6-4)', f2: '0' }
    : { s1: '3', s2: '1', s3: '2', s4: '4', f1: '2', f2: '1' };

  const defaultVenues = isCricket 
    ? { v1: 'Eden Oval Pitch 1', v2: 'Deccan Ground Pitch 2', vf: 'Wankhede Arena Center Ground' }
    : isTennis
    ? { v1: 'Center Court A', v2: 'Grandstand Court B', vf: 'Colosseum Court 1' }
    : { v1: 'Main Championship Field 1', v2: 'Turf Pitch 2', vf: 'Apex National Colosseum Arena' };

  const defaultOfficials = isCricket 
    ? { o1: 'Nitin Menon (Lead Umpire)', o2: 'Kumar Dharmasena (Elite)', of: 'Richard Kettleborough (ICC Elite)' }
    : isTennis 
    ? { o1: 'Marija Cicak (Gold Badge)', o2: 'Carlos Ramos (Lead Chair)', of: 'Alison Hughes (Grand Slam Chief)' }
    : { o1: 'Arthur Pendelton (Grade 6)', o2: 'Dario Martinez (State Ref)', of: 'Elena Rostova (FIFA / Chief)' };

  const bracketMatches = [
    // Round 1 (Semifinals)
    {
      id: 'semi-1',
      roundName: 'Semifinal A',
      team1: sportTeams[0]?.name || 'Seed 1',
      team2: sportTeams[3]?.name || sportTeams[1]?.name || 'Seed 4',
      score1: defaultScores.s1,
      score2: defaultScores.s2,
      winner: sportTeams[0]?.name || 'Seed 1',
      venue: defaultVenues.v1,
      referee: defaultOfficials.o1,
      time: 'Sat 10:00 AM',
    },
    {
      id: 'semi-2',
      roundName: 'Semifinal B',
      team1: sportTeams[1]?.name || 'Seed 2',
      team2: sportTeams[2]?.name || sportTeams[0]?.name || 'Seed 3',
      score1: defaultScores.s3,
      score2: defaultScores.s4,
      winner: sportTeams[2]?.name || sportTeams[1]?.name || 'Seed 3',
      venue: defaultVenues.v2,
      referee: defaultOfficials.o2,
      time: 'Sat 12:30 PM',
    },
    // Final
    {
      id: 'final-1',
      roundName: 'Grand Championship Final',
      team1: sportTeams[0]?.name || 'Seed 1',
      team2: sportTeams[2]?.name || sportTeams[1]?.name || 'Seed 3',
      score1: defaultScores.f1,
      score2: defaultScores.f2,
      winner: sportTeams[0]?.name || 'Seed 1',
      venue: defaultVenues.vf,
      referee: defaultOfficials.of,
      time: 'Sun 4:00 PM',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5" style={{ color: sportConfig.accentColor }} />
            <h2 className="text-lg font-black text-white capitalize">
              {sportConfig.name} Championship & Tournament Engine
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Algorithmic Single/Double Elimination brackets, spatial conflict detector & automated referee matching
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center bg-[#101622] p-1 rounded-xl border border-[#283548]">
          <button
            onClick={() => setActiveTab('bracket')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'bracket' ? 'bg-[#1E293B] text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Knockout Bracket</span>
          </button>
          <button
            onClick={() => setActiveTab('roundrobin')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'roundrobin' ? 'bg-[#1E293B] text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Round-Robin Table</span>
          </button>
          <button
            onClick={() => setActiveTab('venues')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'venues' ? 'bg-[#1E293B] text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Referee & Venue Allocation</span>
          </button>
        </div>
      </div>

      {/* 1. Knockout Bracket View */}
      {activeTab === 'bracket' && (
        <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-6 shadow-xl space-y-6 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Playoff Knockout Tree</span>
            </h3>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
              Auto-Seeded via Regular Season Points
            </span>
          </div>

          {/* Visual Bracket Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 min-w-[650px] relative py-4">
            
            {/* Round 1: Semifinals */}
            <div className="space-y-6">
              <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">
                Semifinals (Single Elimination)
              </span>

              {bracketMatches.slice(0, 2).map((match) => (
                <div
                  key={match.id}
                  className="bg-[#101622] rounded-xl border border-[#283548] p-4 shadow-md space-y-3 relative"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-[#283548] pb-1.5">
                    <span className="font-bold text-amber-400">{match.roundName}</span>
                    <span>{match.time} • {match.venue}</span>
                  </div>

                  {/* Team 1 */}
                  <div className={`flex items-center justify-between p-2 rounded-lg ${match.winner === match.team1 ? 'bg-emerald-500/15 border border-emerald-500/30' : 'bg-[#151C28]'}`}>
                    <span className={`text-xs font-bold ${match.winner === match.team1 ? 'text-emerald-300' : 'text-slate-300'}`}>
                      {match.team1} {match.winner === match.team1 && '🏆'}
                    </span>
                    <span className="font-mono font-bold text-sm text-white">{match.score1 ?? '-'}</span>
                  </div>

                  {/* Team 2 */}
                  <div className={`flex items-center justify-between p-2 rounded-lg ${match.winner === match.team2 ? 'bg-emerald-500/15 border border-emerald-500/30' : 'bg-[#151C28]'}`}>
                    <span className={`text-xs font-bold ${match.winner === match.team2 ? 'text-emerald-300' : 'text-slate-300'}`}>
                      {match.team2} {match.winner === match.team2 && '🏆'}
                    </span>
                    <span className="font-mono font-bold text-sm text-white">{match.score2 ?? '-'}</span>
                  </div>

                  <div className="text-[10px] text-slate-500">
                    Referee Assigned: {match.referee}
                  </div>
                </div>
              ))}
            </div>

            {/* Round 2: Championship Final */}
            <div className="space-y-6 flex flex-col justify-center">
              <span className="text-xs font-bold text-amber-400 block uppercase tracking-wider">
                👑 Grand Championship Final
              </span>

              <div className="bg-gradient-to-b from-[#1E293B] to-[#101622] rounded-xl border border-amber-500/40 p-5 shadow-xl space-y-3 relative">
                <div className="flex items-center justify-between text-xs text-slate-300 border-b border-[#283548] pb-2">
                  <span className="font-extrabold text-amber-400">CHAMPIONSHIP MATCH</span>
                  <span className="font-mono text-slate-400">{bracketMatches[2].time}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🏆</span>
                    <span className="text-sm font-extrabold text-emerald-300">
                      {bracketMatches[2].team1} (Champion)
                    </span>
                  </div>
                  <span className="font-mono font-black text-base text-white">{bracketMatches[2].score1}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#151C28]">
                  <span className="text-xs font-bold text-slate-400">
                    {bracketMatches[2].team2} (Runner-Up)
                  </span>
                  <span className="font-mono font-bold text-sm text-slate-400">{bracketMatches[2].score2}</span>
                </div>

                <div className="text-[11px] text-slate-400 pt-1">
                  Venue: {bracketMatches[2].venue} • Chief Referee: {bracketMatches[2].referee}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. Round Robin Table */}
      {activeTab === 'roundrobin' && (
        <div className="bg-[#151C28] rounded-2xl border border-[#283548] shadow-lg overflow-hidden">
          <div className="p-4 border-b border-[#283548] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              {currentSport === 'cricket' ? 'T20 League Group Standings & Net Run Rate (NRR)' : 'Regular Season Standings & Tiebreak Index'}
            </h3>
            <span className="text-xs text-slate-400">
              {currentSport === 'cricket' ? '2 Points for Win • NRR Primary Tiebreaker' : '3 Points for Win / 1 for Draw'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#101622] text-slate-400 font-bold uppercase border-b border-[#283548]">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Club / Team</th>
                  <th className="py-3 px-3 text-center">Played</th>
                  <th className="py-3 px-3 text-center">W</th>
                  <th className="py-3 px-3 text-center">{currentSport === 'cricket' ? 'NR' : 'D'}</th>
                  <th className="py-3 px-3 text-center">L</th>
                  {currentSport === 'cricket' && (
                    <th className="py-3 px-3 text-center font-mono font-bold text-cyan-400">NRR</th>
                  )}
                  <th className="py-3 px-3 text-center font-mono font-bold text-white">Points</th>
                  <th className="py-3 px-4 text-right">Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#283548] text-slate-200">
                {sportTeams.map((team, idx) => (
                  <tr key={team.id} className="hover:bg-[#1E293B]/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">
                      {idx === 0 ? <span className="text-amber-400 font-black">#1 👑</span> : `#${idx + 1}`}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{team.logo}</span>
                        <span className="font-bold text-white">{team.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-mono">{team.wins + team.losses + team.draws}</td>
                    <td className="py-3 px-3 text-center font-mono text-emerald-400 font-bold">{team.wins}</td>
                    <td className="py-3 px-3 text-center font-mono text-slate-400">{team.draws}</td>
                    <td className="py-3 px-3 text-center font-mono text-red-400">{team.losses}</td>
                    {currentSport === 'cricket' && (
                      <td className="py-3 px-3 text-center font-mono font-bold text-cyan-300">
                        {team.netRunRate ? (team.netRunRate > 0 ? `+${team.netRunRate.toFixed(3)}` : team.netRunRate.toFixed(3)) : '+0.000'}
                      </td>
                    )}
                    <td className="py-3 px-3 text-center font-mono font-black text-sm text-white bg-[#101622]">
                      {team.points}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 font-mono text-[10px]">
                        <span className="w-5 h-5 rounded bg-emerald-500 text-black font-bold flex items-center justify-center">W</span>
                        <span className="w-5 h-5 rounded bg-emerald-500 text-black font-bold flex items-center justify-center">W</span>
                        <span className="w-5 h-5 rounded bg-emerald-500 text-black font-bold flex items-center justify-center">W</span>
                        <span className="w-5 h-5 rounded bg-red-500 text-white font-bold flex items-center justify-center">L</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Venue & Referee Collision Detector */}
      {activeTab === 'venues' && (
        <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Spatial-Temporal Conflict Matrix & Referee Certs</h3>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
              0 Active Schedule Collisions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#101622] rounded-xl p-4 border border-[#283548] space-y-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span>Apex Regional Complex Pitch 1</span>
              </span>
              <p className="text-xs text-slate-400">
                10:00 AM - 12:00 PM: U17 Premier Semifinal A (Booked)<br />
                12:30 PM - 02:30 PM: Open Turf Slot (Available)<br />
                03:00 PM - 05:00 PM: Varsity State Cup (Booked)
              </p>
            </div>

            <div className="bg-[#101622] rounded-xl p-4 border border-[#283548] space-y-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Match Official Compliance Log</span>
              </span>
              <p className="text-xs text-slate-400">
                • Arthur Pendelton: SafeSport Certified & FIFA Grassroots Badge.<br />
                • Dario Martinez: State Grade 5 Official (No club affiliation conflict).<br />
                • Elena Rostova: Collegiate Crew Chief (Background check passed).
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
