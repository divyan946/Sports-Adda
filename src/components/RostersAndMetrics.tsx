import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  GraduationCap, 
  Activity, 
  Search, 
  Filter, 
  SlidersHorizontal,
  Edit2,
  Trash2,
  HeartPulse,
  Award
} from 'lucide-react';
import { OrgTier, Player, SportType, Team } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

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

  // Filter players by sport, team, search
  const filteredPlayers = players.filter((p) => {
    const matchesSport = p.sport === currentSport;
    const matchesTeam = selectedTeamFilter === 'all' || p.teamId === selectedTeamFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.position.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSport && matchesTeam && matchesSearch;
  });

  // State for new player form
  const [newName, setNewName] = useState('');
  const [newJersey, setNewJersey] = useState(10);
  const [newPosition, setNewPosition] = useState('Midfielder');
  const [newTeamId, setNewTeamId] = useState(sportTeams[0]?.id || '');
  const [newAge, setNewAge] = useState(16);
  const [newGpa, setNewGpa] = useState(3.6);
  const [newParentName, setNewParentName] = useState('Parent Guardian');

  const handleSavePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    // Build initial dynamic metrics JSONB based on sport config
    const initialMetrics: Record<string, number> = {};
    sportConfig.statsKeys.forEach((k) => {
      initialMetrics[k.key] = Math.floor(Math.random() * 20) + 1;
    });

    const playerToSave: Player = {
      id: editingPlayer ? editingPlayer.id : `ply-${Date.now()}`,
      name: newName,
      jerseyNumber: Number(newJersey),
      position: newPosition,
      sport: currentSport,
      teamId: newTeamId || sportTeams[0]?.id,
      avatarUrl: editingPlayer?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      age: Number(newAge),
      status: 'active',
      metrics: initialMetrics,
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

    if (editingPlayer) {
      onUpdatePlayer(playerToSave);
    } else {
      onAddPlayer(playerToSave);
    }

    setIsAddModalOpen(false);
    setEditingPlayer(null);
    setNewName('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header with Search and Add Player CTA */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5" style={{ color: sportConfig.accentColor }} />
            <h2 className="text-lg font-black text-white capitalize">
              {sportConfig.name} Athlete Roster & Metrics Hub
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Polymorphic PostgreSQL JSONB performance stats & multi-tenant tier records
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search athlete or position..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#101622] border border-[#283548] text-xs text-slate-200 pl-8 pr-3 py-2 rounded-xl focus:outline-none focus:border-blue-500 w-52"
            />
          </div>

          {/* Team Filter */}
          <select
            value={selectedTeamFilter}
            onChange={(e) => setSelectedTeamFilter(e.target.value)}
            className="bg-[#101622] border border-[#283548] text-xs text-slate-200 px-3 py-2 rounded-xl focus:outline-none"
          >
            <option value="all">All Teams ({sportTeams.length})</option>
            {sportTeams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          {/* Add Athlete Button */}
          <button
            onClick={() => {
              setEditingPlayer(null);
              setIsAddModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#0B0F17] flex items-center gap-1.5 shadow-md transition-transform hover:scale-102"
            style={{ backgroundColor: sportConfig.accentColor }}
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Athlete</span>
          </button>
        </div>
      </div>

      {/* Athletes Dynamic Table */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#101622] border-b border-[#283548] text-xs text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Athlete / Team</th>
                <th className="py-3.5 px-3">Position & #</th>
                <th className="py-3.5 px-3">Status</th>
                
                {/* Dynamic Sport Metrics Headers */}
                {sportConfig.statsKeys.slice(0, 4).map((k) => (
                  <th key={k.key} className="py-3.5 px-3 font-mono text-slate-300">
                    {k.label}
                  </th>
                ))}

                {/* Tier Specific Header */}
                <th className="py-3.5 px-4 text-right">
                  {currentTier === 'youth' && '🛡️ Guardian & COPPA'}
                  {currentTier === 'school' && '🎓 GPA & Eligibility'}
                  {currentTier === 'pro' && '👑 Biometrics & Contract'}
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#283548] text-xs text-slate-300">
              {filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No athletes found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredPlayers.map((player) => {
                  const playerTeam = teams.find((t) => t.id === player.teamId);

                  return (
                    <tr key={player.id} className="hover:bg-[#1E293B]/60 transition-colors">
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={player.avatarUrl}
                            alt={player.name}
                            className="w-9 h-9 rounded-xl object-cover border border-[#283548]"
                          />
                          <div>
                            <p className="font-bold text-sm text-white">{player.name}</p>
                            <p className="text-slate-400 text-[11px]">
                              {playerTeam?.name || 'Unassigned'} • Age {player.age}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Position & Jersey */}
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-slate-200">#{player.jerseyNumber}</span>
                        <span className="text-slate-400 block text-[11px]">{player.position}</span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                          {player.status}
                        </span>
                      </td>

                      {/* Dynamic Sport Metrics (from JSONB) */}
                      {sportConfig.statsKeys.slice(0, 4).map((k) => {
                        const val = player.metrics[k.key] ?? '-';
                        return (
                          <td key={k.key} className="py-3.5 px-3 font-mono font-bold text-slate-200">
                            {val}
                            {k.type === 'percentage' && typeof val === 'number' ? '%' : ''}
                          </td>
                        );
                      })}

                      {/* Tier Specific Column */}
                      <td className="py-3.5 px-4 text-right">
                        {currentTier === 'youth' && (
                          <div>
                            <span className="font-bold text-slate-200 block text-xs">
                              {player.tierData.parentName || 'Parent On File'}
                            </span>
                            <span className="text-emerald-400 text-[10px] font-semibold flex items-center justify-end gap-1">
                              <ShieldCheck className="w-3 h-3" /> COPPA Verified
                            </span>
                          </div>
                        )}

                        {currentTier === 'school' && (
                          <div>
                            <span className="font-mono font-black text-amber-400 text-xs block">
                              {player.tierData.gpa?.toFixed(2) || '3.50'} GPA
                            </span>
                            <span className="text-emerald-400 text-[10px] font-bold uppercase">
                              {player.tierData.academicEligibility || 'Eligible'}
                            </span>
                          </div>
                        )}

                        {currentTier === 'pro' && (
                          <div>
                            <span className="font-mono text-xs font-bold text-blue-400 block">
                              Load: {player.tierData.trainingLoadIndex || 85} / 100
                            </span>
                            <span className="text-slate-400 text-[10px]">
                              Risk: {player.tierData.injuryRiskScore || 15}%
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setEditingPlayer(player);
                            setNewName(player.name);
                            setNewJersey(player.jerseyNumber);
                            setNewPosition(player.position);
                            setNewTeamId(player.teamId);
                            setNewAge(player.age);
                            setIsAddModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-[#283548] rounded-lg text-slate-400 hover:text-white transition-colors"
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
      </div>

      {/* Add / Edit Athlete Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151C28] border border-[#283548] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#283548] pb-3">
              <h3 className="text-base font-bold text-white">
                {editingPlayer ? 'Edit Athlete Profile' : `Add New ${sportConfig.name} Athlete`}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlayer} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Full Athlete Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Leo Hernandez"
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Jersey Number</label>
                  <input
                    type="number"
                    value={newJersey}
                    onChange={(e) => setNewJersey(Number(e.target.value))}
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Position</label>
                  <input
                    type="text"
                    value={newPosition}
                    onChange={(e) => setNewPosition(e.target.value)}
                    placeholder="e.g. Point Guard / Striker"
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Assign Team</label>
                  <select
                    value={newTeamId}
                    onChange={(e) => setNewTeamId(e.target.value)}
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  >
                    {sportTeams.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tier Specific Fields */}
              {currentTier === 'youth' && (
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Parent / Guardian Full Name</label>
                  <input
                    type="text"
                    value={newParentName}
                    onChange={(e) => setNewParentName(e.target.value)}
                    placeholder="Parent Name for COPPA authorization"
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
              )}

              {currentTier === 'school' && (
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Academic Grade Point Average (GPA)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                    value={newGpa}
                    onChange={(e) => setNewGpa(Number(e.target.value))}
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-[#283548] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Save Athlete Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
