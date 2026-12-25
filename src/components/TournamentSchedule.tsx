import React, { useState } from 'react';
import { OrgTier, SportType, Team } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface TournamentScheduleProps {
  teams: Team[];
  currentSport: SportType;
  currentTier: OrgTier;
}

export const TournamentSchedule: React.FC<TournamentScheduleProps> = ({
  teams,
  currentSport,
}) => {
  const [activeTab, setActiveTab] = useState<'bracket' | 'roundrobin' | 'venues'>('bracket');
  const sportConfig = SPORT_CONFIGS[currentSport];
  const sportTeams = teams.filter((t) => t.sport === currentSport);

  const isCricket = currentSport === 'cricket';
  const isBasketball = currentSport === 'basketball';
  const isTennis = currentSport === 'tennis';

  const scores = isCricket
    ? { s1: '184/5', s2: '178/8', s3: '192/4', s4: '186/6', f1: '198/4', f2: '194/7' }
    : isBasketball
    ? { s1: '88', s2: '82', s3: '94', s4: '91', f1: '102', f2: '98' }
    : isTennis
    ? { s1: '6-4, 6-3', s2: '0-2', s3: '1-2', s4: '4-6, 7-5, 6-2', f1: '6-2, 6-4', f2: '0-2' }
    : { s1: '3', s2: '1', s3: '2', s4: '4', f1: '2', f2: '1' };

  const venues = isCricket
    ? { v1: 'Eden Oval Pitch 1', v2: 'Deccan Ground Pitch 2', vf: 'Wankhede Center Ground' }
    : isTennis
    ? { v1: 'Center Court A', v2: 'Grandstand Court B', vf: 'Stadium Court 1' }
    : { v1: 'Main Field 1', v2: 'Turf Pitch 2', vf: 'National Arena Pitch 1' };

  const officials = isCricket
    ? { o1: 'Nitin Menon', o2: 'Kumar Dharmasena', of: 'Richard Kettleborough' }
    : isTennis
    ? { o1: 'Marija Cicak', o2: 'Carlos Ramos', of: 'Alison Hughes' }
    : { o1: 'Arthur Pendelton', o2: 'Dario Martinez', of: 'Elena Rostova' };

  const bracketMatches = [
    {
      id: 'semi-1',
      roundName: 'Semifinal A',
      team1: sportTeams[0]?.name || 'Seed 1',
      team2: sportTeams[3]?.name || sportTeams[1]?.name || 'Seed 4',
      score1: scores.s1,
      score2: scores.s2,
      winner: sportTeams[0]?.name || 'Seed 1',
      venue: venues.v1,
      referee: officials.o1,
      time: 'Sat 10:00 AM',
    },
    {
      id: 'semi-2',
      roundName: 'Semifinal B',
      team1: sportTeams[1]?.name || 'Seed 2',
      team2: sportTeams[2]?.name || sportTeams[0]?.name || 'Seed 3',
      score1: scores.s3,
      score2: scores.s4,
      winner: sportTeams[2]?.name || sportTeams[1]?.name || 'Seed 3',
      venue: venues.v2,
      referee: officials.o2,
      time: 'Sat 12:30 PM',
    },
    {
      id: 'final-1',
      roundName: 'Championship Final',
      team1: sportTeams[0]?.name || 'Seed 1',
      team2: sportTeams[2]?.name || sportTeams[1]?.name || 'Seed 3',
      score1: scores.f1,
      score2: scores.f2,
      winner: sportTeams[0]?.name || 'Seed 1',
      venue: venues.vf,
      referee: officials.of,
      time: 'Sun 4:00 PM',
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#8A8982] font-medium">{sportConfig.name} · Competition</p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#F2F1EC]">
            Tournaments &amp; Standings
          </h1>
        </div>

        <div className="flex items-center bg-[#1F201C] border border-[#2C2D28] p-0.5 rounded-md w-fit">
          {([
            { id: 'bracket', label: 'Knockout' },
            { id: 'roundrobin', label: 'Standings' },
            { id: 'venues', label: 'Venues' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#171815] text-[#F2F1EC] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#A8A79F] hover:text-[#F2F1EC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'bracket' && (
        <section className="bg-[#171815] border border-[#2C2D28] rounded-lg p-6 overflow-x-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 min-w-[600px]">
            <div className="space-y-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A8982]">
                Semifinals
              </h2>
              {bracketMatches.slice(0, 2).map((match) => (
                <div key={match.id} className="border border-[#2C2D28] rounded-md overflow-hidden">
                  <div className="px-3.5 py-2 bg-[#0F100E] border-b border-[#2C2D28] flex justify-between text-[11px] text-[#A8A79F]">
                    <span className="font-semibold text-[#F2F1EC]">{match.roundName}</span>
                    <span className="font-mono">{match.time}</span>
                  </div>
                  <div className="divide-y divide-[#2C2D28] text-xs">
                    <div className={`px-3.5 py-2.5 flex justify-between items-center ${match.winner === match.team1 ? 'bg-[#13251C] font-semibold text-[#F2F1EC]' : 'text-[#A8A79F]'}`}>
                      <span>{match.team1}</span>
                      <span className="font-mono tabular-nums">{match.score1}</span>
                    </div>
                    <div className={`px-3.5 py-2.5 flex justify-between items-center ${match.winner === match.team2 ? 'bg-[#13251C] font-semibold text-[#F2F1EC]' : 'text-[#A8A79F]'}`}>
                      <span>{match.team2}</span>
                      <span className="font-mono tabular-nums">{match.score2}</span>
                    </div>
                  </div>
                  <div className="px-3.5 py-1.5 border-t border-[#2C2D28] text-[11px] text-[#8A8982]">
                    {match.venue} · {match.referee}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-5 flex flex-col justify-center">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A8982]">
                Final
              </h2>
              <div className="border border-[#2F855A] rounded-md overflow-hidden">
                <div className="px-4 py-2 bg-[#2F855A] text-white flex justify-between text-[11px] font-medium">
                  <span className="uppercase tracking-wider">Championship Match</span>
                  <span className="font-mono">{bracketMatches[2].time}</span>
                </div>
                <div className="divide-y divide-[#2C2D28] text-sm">
                  <div className="px-4 py-3 flex justify-between items-center bg-[#13251C] font-semibold text-[#F2F1EC]">
                    <span>{bracketMatches[2].team1}</span>
                    <span className="font-display text-2xl font-bold tabular-nums">{bracketMatches[2].score1}</span>
                  </div>
                  <div className="px-4 py-3 flex justify-between items-center text-[#A8A79F]">
                    <span>{bracketMatches[2].team2}</span>
                    <span className="font-display text-2xl font-bold tabular-nums">{bracketMatches[2].score2}</span>
                  </div>
                </div>
                <div className="px-4 py-2 border-t border-[#2C2D28] bg-[#0F100E] text-[11px] text-[#A8A79F]">
                  {bracketMatches[2].venue} · Chief Official: {bracketMatches[2].referee}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'roundrobin' && (
        <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#0F100E] border-b border-[#2C2D28] text-[#A8A79F]">
                  <th className="py-3 px-4 font-semibold w-14">Pos</th>
                  <th className="py-3 px-4 font-semibold">Team</th>
                  <th className="py-3 px-3 font-semibold text-right">P</th>
                  <th className="py-3 px-3 font-semibold text-right">W</th>
                  <th className="py-3 px-3 font-semibold text-right">{isCricket ? 'NR' : 'D'}</th>
                  <th className="py-3 px-3 font-semibold text-right">L</th>
                  {isCricket && <th className="py-3 px-3 font-semibold text-right">NRR</th>}
                  <th className="py-3 px-4 font-semibold text-right">Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2C2D28]">
                {sportTeams.map((team, idx) => (
                  <tr key={team.id} className="hover:bg-[#1F201C]/70 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums text-[#8A8982]">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-[#F2F1EC]">{team.name}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#A8A79F]">
                      {team.wins + team.losses + team.draws}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#6EE7B7] font-medium">
                      {team.wins}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#A8A79F]">
                      {team.draws}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#FCA5A5]">
                      {team.losses}
                    </td>
                    {isCricket && (
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#A8A79F]">
                        {team.netRunRate
                          ? `${team.netRunRate > 0 ? '+' : ''}${team.netRunRate.toFixed(3)}`
                          : '+0.000'}
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#F2F1EC]">
                      {team.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'venues' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#F2F1EC]">Apex Regional Complex — Pitch 1</h2>
            <div className="divide-y divide-[#2C2D28] text-xs">
              <div className="py-2 flex justify-between">
                <span className="font-mono text-[#8A8982]">10:00 – 12:00</span>
                <span className="text-[#F2F1EC]">U17 Premier Semifinal A</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-mono text-[#8A8982]">12:30 – 14:30</span>
                <span className="text-[#6EE7B7]">Open turf slot</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="font-mono text-[#8A8982]">15:00 – 17:00</span>
                <span className="text-[#F2F1EC]">Varsity State Cup</span>
              </div>
            </div>
          </div>

          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#F2F1EC]">Officials Clearance Log</h2>
            <div className="divide-y divide-[#2C2D28] text-xs text-[#A8A79F]">
              <div className="py-2">
                <span className="font-medium text-[#F2F1EC]">Arthur Pendelton</span> · SafeSport &amp; Grassroots Badge
              </div>
              <div className="py-2">
                <span className="font-medium text-[#F2F1EC]">Dario Martinez</span> · Grade 5 Official · No club conflict
              </div>
              <div className="py-2">
                <span className="font-medium text-[#F2F1EC]">Elena Rostova</span> · Chief Official · Background cleared
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
