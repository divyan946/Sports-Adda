import React, { useState } from 'react';
import { UserPlus, Search, Edit2, X } from 'lucide-react';
import { OrgTier, Player, SportType, Team } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { Avatar } from './Avatar';

interface RostersAndMetricsProps {
  players: Player[];
  teams: Team[];
  currentSport: SportType;
  currentTier: OrgTier;
  onAddPlayer: (player: Player) => void;
  onUpdatePlayer: (player: Player) => void;
}

export const RostersAndMetrics: React.FC<RostersAndMetricsProps> = ({
  players,
  teams,
  currentSport,
  currentTier,
  onAddPlayer,
  onUpdatePlayer,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  const sportConfig = SPORT_CONFIGS[currentSport];
  const sportTeams = teams.filter((t) => t.sport === currentSport);

  const filteredPlayers = players.filter((p) => {
    const matchesSport = p.sport === currentSport;
    const matchesTeam = selectedTeamFilter === 'all' || p.teamId === selectedTeamFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.position.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSport && matchesTeam && matchesSearch;
  });

  const [newName, setNewName] = useState('');
  const [newJersey, setNewJersey] = useState(10);
  const [newPosition, setNewPosition] = useState('Midfielder');
  const [newTeamId, setNewTeamId] = useState(sportTeams[0]?.id || '');
  const [newAge, setNewAge] = useState(16);
  const [newGpa, setNewGpa] = useState(3.6);
  const [newParentName, setNewParentName] = useState('Parent Guardian');

  const handleSavePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const initialMetrics: Record<string, number> = {};
    sportConfig.statsKeys.forEach((k) => {
      initialMetrics[k.key] = Math.floor(Math.random() * 20) + 1;
    });

    const playerToSave: Player = {
      id: editingPlayer ? editingPlayer.id : `ply-${Date.now()}`,
      name: newName.trim(),
      jerseyNumber: Number(newJersey),
      position: newPosition,
      sport: currentSport,
      teamId: newTeamId || sportTeams[0]?.id,
      avatarUrl: '',
      age: Number(newAge),
      status: 'active',
      metrics: editingPlayer?.metrics || initialMetrics,
      tierData: {
        parentName: newParentName,
        parentEmail: 'guardian@athlete.org',
        parentPhone: '+1 (555) 019-2834',
        medicalClearance: true,
        coppaConsent: true,
        gpa: Number(newGpa),
        academicEligibility: Number(newGpa) >= 2.5 ? 'eligible' : 'warning',
        contractEnd: '2027-12-31',
        salaryAnnual: 180000,
        injuryRiskScore: 12,
        trainingLoadIndex: 78,
        biometricSyncStatus: 'synced',
      },
    };

    if (editingPlayer) onUpdatePlayer(playerToSave);
    else onAddPlayer(playerToSave);

    setIsAddModalOpen(false);
    setEditingPlayer(null);
    setNewName('');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E1DB] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#787771] font-medium">
            {sportConfig.name} · <span className="capitalize">{currentTier} tier</span>
          </p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#141413]">
            Rosters &amp; Metrics
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#787771]" />
            <input
              type="text"
              placeholder="Search athlete..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border border-[#E2E1DB] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#141413] placeholder-[#787771] focus:outline-none focus:border-[#14532D] w-44"
            />
          </div>
          <select
            value={selectedTeamFilter}
            onChange={(e) => setSelectedTeamFilter(e.target.value)}
            className="bg-white border border-[#E2E1DB] rounded-md px-2.5 py-1.5 text-xs text-[#141413] focus:outline-none focus:border-[#14532D]"
          >
            <option value="all">All teams ({sportTeams.length})</option>
            {sportTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setEditingPlayer(null);
              setIsAddModalOpen(true);
            }}
            className="px-3.5 py-1.5 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add athlete</span>
          </button>
        </div>
      </div>

      <section className="bg-white border border-[#E2E1DB] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F5F0] border-b border-[#E2E1DB] text-[#575652]">
                <th className="py-3 px-4 font-semibold">Athlete</th>
                <th className="py-3 px-3 font-semibold">No. &amp; Role</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                {sportConfig.statsKeys.slice(0, 4).map((k) => (
                  <th key={k.key} className="py-3 px-3 font-semibold text-right">
                    {k.label}
                  </th>
                ))}
                <th className="py-3 px-4 font-semibold text-right">
                  {currentTier === 'youth' && 'Guardian'}
                  {currentTier === 'school' && 'Eligibility'}
                  {currentTier === 'pro' && 'Load / Risk'}
                </th>
                <th className="py-3 px-4 font-semibold text-right w-14">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E1DB]">
              {filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#787771]">
                    No athletes match your filters.
                  </td>
                </tr>
              ) : (
                filteredPlayers.map((player) => {
                  const playerTeam = teams.find((t) => t.id === player.teamId);
                  return (
                    <tr key={player.id} className="hover:bg-[#F5F5F0]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={player.name} size="sm" />
                          <div>
                            <p className="font-semibold text-[#141413]">{player.name}</p>
                            <p className="text-[11px] text-[#787771]">
                              {playerTeam?.name || 'Unassigned'} · Age {player.age}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono font-medium text-[#141413]">#{player.jerseyNumber}</span>
                        <span className="block text-[11px] text-[#787771]">{player.position}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="capitalize font-medium text-[#15803D]">{player.status}</span>
                      </td>
                      {sportConfig.statsKeys.slice(0, 4).map((k) => {
                        const val = player.metrics[k.key] ?? '–';
                        return (
                          <td key={k.key} className="py-3 px-3 text-right font-mono tabular-nums text-[#141413]">
                            {val}
                            {k.type === 'percentage' && typeof val === 'number' ? '%' : ''}
                          </td>
                        );
                      })}
                      <td className="py-3 px-4 text-right">
                        {currentTier === 'youth' && (
                          <div>
                            <span className="font-medium text-[#141413] block">
                              {player.tierData.parentName || 'On file'}
                            </span>
                            <span className="text-[11px] text-[#15803D]">COPPA verified</span>
                          </div>
                        )}
                        {currentTier === 'school' && (
                          <div>
                            <span className="font-mono font-semibold tabular-nums text-[#141413] block">
                              {(player.tierData.gpa ?? 3.5).toFixed(2)} GPA
                            </span>
                            <span className="text-[11px] capitalize text-[#15803D]">
                              {player.tierData.academicEligibility || 'Eligible'}
                            </span>
                          </div>
                        )}
                        {currentTier === 'pro' && (
                          <div className="font-mono tabular-nums">
                            <span className="text-[#141413] font-medium block">
                              Load {player.tierData.trainingLoadIndex ?? 85}
                            </span>
                            <span className="text-[11px] text-[#787771]">
                              Risk {player.tierData.injuryRiskScore ?? 15}%
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlayer(player);
                            setNewName(player.name);
                            setNewJersey(player.jerseyNumber);
                            setNewPosition(player.position);
                            setNewTeamId(player.teamId);
                            setNewAge(player.age);
                            setIsAddModalOpen(true);
                          }}
                          className="p-1.5 rounded hover:bg-[#EFEFE9] text-[#575652] hover:text-[#141413]"
                          aria-label={`Edit ${player.name}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#141413]/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E1DB] rounded-lg w-full max-w-lg p-6 space-y-4 shadow-[0_16px_48px_rgba(20,20,19,0.16)]">
            <div className="flex items-center justify-between border-b border-[#E2E1DB] pb-3">
              <h3 className="text-sm font-semibold text-[#141413]">
                {editingPlayer ? 'Edit athlete profile' : `Add ${sportConfig.name} athlete`}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#787771] hover:text-[#141413] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePlayer} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#575652] font-medium block">Full name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Leo Hernandez"
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 text-[#141413] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#575652] font-medium block">Jersey number</label>
                  <input
                    type="number"
                    value={newJersey}
                    onChange={(e) => setNewJersey(Number(e.target.value))}
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 font-mono text-[#141413] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#575652] font-medium block">Position</label>
                  <input
                    type="text"
                    value={newPosition}
                    onChange={(e) => setNewPosition(e.target.value)}
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 text-[#141413] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#575652] font-medium block">Team</label>
                  <select
                    value={newTeamId}
                    onChange={(e) => setNewTeamId(e.target.value)}
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 text-[#141413] focus:outline-none focus:border-[#14532D]"
                  >
                    {sportTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {currentTier === 'youth' && (
                <div className="space-y-1">
                  <label className="text-[#575652] font-medium block">Guardian name</label>
                  <input
                    type="text"
                    value={newParentName}
                    onChange={(e) => setNewParentName(e.target.value)}
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 text-[#141413] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              )}

              {currentTier === 'school' && (
                <div className="space-y-1">
                  <label className="text-[#575652] font-medium block">Academic GPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                    value={newGpa}
                    onChange={(e) => setNewGpa(Number(e.target.value))}
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 font-mono text-[#141413] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-[#E2E1DB] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-[#E2E1DB] text-[#575652] hover:text-[#141413] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white font-medium"
                >
                  Save athlete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
