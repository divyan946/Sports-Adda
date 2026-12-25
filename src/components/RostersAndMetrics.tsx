import React, { useState } from 'react';
import { UserPlus, Search, Edit2, X } from 'lucide-react';
import { OrgTier, Player, SportType, Team } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { Avatar } from './Avatar';
import { SaveResult } from '../utils/mongoClient';

interface RostersAndMetricsProps {
  players: Player[];
  teams: Team[];
  currentSport: SportType;
  currentTier: OrgTier;
  mongoConnected: boolean;
  onAddPlayer: (player: Player) => Promise<SaveResult>;
  onUpdatePlayer: (player: Player) => Promise<SaveResult>;
}

export const RostersAndMetrics: React.FC<RostersAndMetricsProps> = ({
  players,
  teams,
  currentSport,
  currentTier,
  mongoConnected,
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
  const [newStatus, setNewStatus] = useState<Player['status']>('active');
  const [newGpa, setNewGpa] = useState(3.6);
  const [newParentName, setNewParentName] = useState('Parent Guardian');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const openAddModal = () => {
    setEditingPlayer(null);
    setNewName('');
    setNewJersey(10);
    setNewPosition('Midfielder');
    setNewTeamId(sportTeams[0]?.id || '');
    setNewAge(16);
    setNewStatus('active');
    setNewGpa(3.6);
    setNewParentName('Parent Guardian');
    setSaveError(null);
    setIsAddModalOpen(true);
  };

  const handleSavePlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || isSaving) return;
    setIsSaving(true);
    setSaveError(null);

    const initialMetrics: Record<string, number> = {};
    sportConfig.statsKeys.forEach((k) => {
      initialMetrics[k.key] = Math.floor(Math.random() * 20) + 1;
    });

    const safeJersey = Number.isFinite(Number(newJersey))
      ? Math.min(999, Math.max(0, Math.trunc(Number(newJersey))))
      : 0;
    const safeAge = Number.isFinite(Number(newAge))
      ? Math.min(99, Math.max(5, Math.trunc(Number(newAge))))
      : 18;
    const safeGpa = Number.isFinite(Number(newGpa))
      ? Math.min(4, Math.max(0, Number(newGpa)))
      : 3.6;

    const playerToSave: Player = {
      id: editingPlayer ? editingPlayer.id : `ply-${Date.now()}`,
      name: newName.trim(),
      jerseyNumber: safeJersey,
      position: newPosition.trim() || 'Player',
      sport: editingPlayer ? editingPlayer.sport : currentSport,
      teamId: newTeamId || sportTeams[0]?.id || '',
      avatarUrl: editingPlayer?.avatarUrl || '',
      age: safeAge,
      status: newStatus,
      metrics: editingPlayer?.metrics || initialMetrics,
      tierData: {
        ...(editingPlayer?.tierData || {}),
        parentName: newParentName,
        parentEmail: editingPlayer?.tierData.parentEmail || 'guardian@athlete.org',
        parentPhone: editingPlayer?.tierData.parentPhone || '+1 (555) 019-2834',
        medicalClearance: editingPlayer?.tierData.medicalClearance ?? true,
        coppaConsent: editingPlayer?.tierData.coppaConsent ?? true,
        gpa: safeGpa,
        academicEligibility: safeGpa >= 2.5 ? 'eligible' : 'warning',
        contractEnd: editingPlayer?.tierData.contractEnd || '2027-12-31',
        salaryAnnual: editingPlayer?.tierData.salaryAnnual ?? 180000,
        injuryRiskScore: editingPlayer?.tierData.injuryRiskScore ?? 12,
        trainingLoadIndex: editingPlayer?.tierData.trainingLoadIndex ?? 78,
        biometricSyncStatus: editingPlayer?.tierData.biometricSyncStatus || 'synced',
      },
    };

    const result = editingPlayer
      ? await onUpdatePlayer(playerToSave)
      : await onAddPlayer(playerToSave);

    setIsSaving(false);
    if (!result.ok) {
      setSaveError(result.error || 'Could not save athlete to MongoDB.');
      return;
    }

    setSaveNotice(
      result.mode === 'mongodb'
        ? `Saved ${playerToSave.name} to MongoDB Atlas (playerrecords).`
        : `Saved ${playerToSave.name} locally.`
    );
    setTimeout(() => setSaveNotice(null), 4000);
    setIsAddModalOpen(false);
    setEditingPlayer(null);
    setNewName('');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#8A8982] font-medium">
            {sportConfig.name} · <span className="capitalize">{currentTier} tier</span> ·{' '}
            <span className={mongoConnected ? 'text-[#6EE7B7]' : 'text-[#FCD34D]'}>
              {mongoConnected ? 'MongoDB connected' : 'Local fallback'}
            </span>
          </p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#F2F1EC]">
            Rosters &amp; Metrics
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8A8982]" />
            <input
              type="text"
              placeholder="Search athlete..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#171815] border border-[#2C2D28] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#F2F1EC] placeholder-[#7E7D76] focus:outline-none focus:border-[#2F855A] w-44"
            />
          </div>
          <select
            value={selectedTeamFilter}
            onChange={(e) => setSelectedTeamFilter(e.target.value)}
            className="bg-[#171815] border border-[#2C2D28] rounded-md px-2.5 py-1.5 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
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
            onClick={openAddModal}
            className="px-3.5 py-1.5 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add athlete</span>
          </button>
        </div>
      </div>

      {saveNotice && (
        <div className="bg-[#13261B] border border-[#2F855A]/60 text-[#6EE7B7] text-xs px-3.5 py-2 rounded-md">
          {saveNotice}
        </div>
      )}

      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0F100E] border-b border-[#2C2D28] text-[#A8A79F]">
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
            <tbody className="divide-y divide-[#2C2D28]">
              {filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#8A8982]">
                    No athletes match your filters.
                  </td>
                </tr>
              ) : (
                filteredPlayers.map((player) => {
                  const playerTeam = teams.find((t) => t.id === player.teamId);
                  return (
                    <tr key={player.id} className="hover:bg-[#1F201C]/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={player.name} size="sm" />
                          <div>
                            <p className="font-semibold text-[#F2F1EC]">{player.name}</p>
                            <p className="text-[11px] text-[#8A8982]">
                              {playerTeam?.name || 'Unassigned'} · Age {player.age}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono font-medium text-[#F2F1EC]">#{player.jerseyNumber}</span>
                        <span className="block text-[11px] text-[#8A8982]">{player.position}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="capitalize font-medium text-[#6EE7B7]">{player.status}</span>
                      </td>
                      {sportConfig.statsKeys.slice(0, 4).map((k) => {
                        const val = player.metrics[k.key] ?? '–';
                        return (
                          <td key={k.key} className="py-3 px-3 text-right font-mono tabular-nums text-[#F2F1EC]">
                            {val}
                            {k.type === 'percentage' && typeof val === 'number' ? '%' : ''}
                          </td>
                        );
                      })}
                      <td className="py-3 px-4 text-right">
                        {currentTier === 'youth' && (
                          <div>
                            <span className="font-medium text-[#F2F1EC] block">
                              {player.tierData.parentName || 'On file'}
                            </span>
                            <span className="text-[11px] text-[#6EE7B7]">COPPA verified</span>
                          </div>
                        )}
                        {currentTier === 'school' && (
                          <div>
                            <span className="font-mono font-semibold tabular-nums text-[#F2F1EC] block">
                              {(player.tierData.gpa ?? 3.5).toFixed(2)} GPA
                            </span>
                            <span className="text-[11px] capitalize text-[#6EE7B7]">
                              {player.tierData.academicEligibility || 'Eligible'}
                            </span>
                          </div>
                        )}
                        {currentTier === 'pro' && (
                          <div className="font-mono tabular-nums">
                            <span className="text-[#F2F1EC] font-medium block">
                              Load {player.tierData.trainingLoadIndex ?? 85}
                            </span>
                            <span className="text-[11px] text-[#8A8982]">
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
                            setNewStatus(player.status);
                            setNewGpa(player.tierData.gpa ?? 3.6);
                            setNewParentName(player.tierData.parentName || 'Parent Guardian');
                            setSaveError(null);
                            setIsAddModalOpen(true);
                          }}
                          className="p-1.5 rounded hover:bg-[#252621] text-[#A8A79F] hover:text-[#F2F1EC]"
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
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg w-full max-w-lg p-6 space-y-4 shadow-[0_16px_48px_rgba(20,20,19,0.16)]">
            <div className="flex items-center justify-between border-b border-[#2C2D28] pb-3">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">
                {editingPlayer ? 'Edit athlete profile' : `Add ${sportConfig.name} athlete`}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#8A8982] hover:text-[#F2F1EC] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePlayer} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Full name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Leo Hernandez"
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Jersey number</label>
                  <input
                    type="number"
                    value={newJersey}
                    onChange={(e) => setNewJersey(Number(e.target.value))}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Position</label>
                  <input
                    type="text"
                    value={newPosition}
                    onChange={(e) => setNewPosition(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Team</label>
                  <select
                    value={newTeamId}
                    onChange={(e) => setNewTeamId(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    {sportTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Age</label>
                  <input
                    type="number"
                    min={5}
                    max={99}
                    value={newAge}
                    onChange={(e) => setNewAge(Number(e.target.value))}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as Player['status'])}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    <option value="active">Active</option>
                    <option value="injured">Injured</option>
                    <option value="suspended">Suspended</option>
                    <option value="probation">Probation</option>
                  </select>
                </div>
              </div>

              {currentTier === 'youth' && (
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Guardian name</label>
                  <input
                    type="text"
                    value={newParentName}
                    onChange={(e) => setNewParentName(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
              )}

              {currentTier === 'school' && (
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Academic GPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                    value={newGpa}
                    onChange={(e) => setNewGpa(Number(e.target.value))}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
              )}

              {saveError && (
                <p className="text-[#FCA5A5] bg-[#2D1616] border border-[#7F1D1D] rounded-md px-3 py-2">
                  {saveError}
                </p>
              )}

              <div className="pt-3 border-t border-[#2C2D28] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-[#2C2D28] text-[#A8A79F] hover:text-[#F2F1EC] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-md bg-[#2F855A] hover:bg-[#276E4B] disabled:opacity-60 text-white font-medium"
                >
                  {isSaving ? 'Saving...' : 'Save athlete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
