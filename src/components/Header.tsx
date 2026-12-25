import React from 'react';
import { 
  Bell, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  Layers, 
  UserCheck, 
  ChevronDown,
  Activity,
  Flame,
  User,
  QrCode,
  LogIn,
  CheckCircle2,
  Download,
  Smartphone
} from 'lucide-react';
import { OrgTier, SportType, UserProfile, UserRole } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface HeaderProps {
  currentSport: SportType;
  onSportChange: (sport: SportType) => void;
  currentTier: OrgTier;
  onTierChange: (tier: OrgTier) => void;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  liveMatchesCount: number;
  onOpenLiveScores: () => void;
  onOpenBlueprint: () => void;
  currentUser: UserProfile | null;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenIdentityPass: () => void;
  onOpenInstallApp: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSport,
  onSportChange,
  currentTier,
  onTierChange,
  currentRole,
  onRoleChange,
  liveMatchesCount,
  onOpenLiveScores,
  onOpenBlueprint,
  currentUser,
  onOpenAuth,
  onOpenIdentityPass,
  onOpenInstallApp,
}) => {
  const sportConfig = SPORT_CONFIGS[currentSport];

  const sportsList: SportType[] = ['soccer', 'basketball', 'cricket', 'football', 'tennis', 'baseball'];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0F17]/90 backdrop-blur-md border-b border-[#283548] px-4 lg:px-8 py-3 transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Dynamic Sport Selector */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl shadow-lg transition-transform hover:scale-105"
              style={{ backgroundColor: sportConfig.accentColor, color: '#0B0F17' }}
            >
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white">Apex Pitch Group</span>
                <span 
                  className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border"
                  style={{ 
                    borderColor: `${sportConfig.accentColor}40`, 
                    color: sportConfig.accentColor,
                    backgroundColor: `${sportConfig.accentColor}15`
                  }}
                >
                  Enterprise OS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Multi-Tier Athletics & Fintech</p>
            </div>
          </div>

          {/* Sport Selector Pills */}
          <div className="flex items-center bg-[#151C28] p-1 rounded-xl border border-[#283548] overflow-x-auto max-w-full">
            {sportsList.map((sport) => {
              const config = SPORT_CONFIGS[sport];
              const isSelected = currentSport === sport;
              return (
                <button
                  key={sport}
                  id={`sport-select-${sport}`}
                  onClick={() => onSportChange(sport)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                    isSelected
                      ? 'text-[#0B0F17] shadow-md scale-105'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#1E293B]'
                  }`}
                  style={{
                    backgroundColor: isSelected ? config.accentColor : 'transparent',
                  }}
                >
                  <span className="text-sm">{config.icon}</span>
                  <span className="capitalize">{sport}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center/Right Controls: Tier Switcher, Role Simulator, User Identity Pass, Actions */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-end flex-wrap">
          
          {/* Org Tier Selector */}
          <div className="flex items-center bg-[#151C28] rounded-xl border border-[#283548] p-1">
            <span className="text-[11px] text-slate-400 px-2 font-medium flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" /> Tier:
            </span>
            {(['youth', 'school', 'pro'] as OrgTier[]).map((tier) => (
              <button
                key={tier}
                id={`tier-select-${tier}`}
                onClick={() => onTierChange(tier)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold capitalize transition-all ${
                  currentTier === tier
                    ? 'bg-[#1E293B] text-white border border-[#3B82F6]/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tier === 'youth' ? '🛡️ Youth' : tier === 'school' ? '🎓 School' : '👑 Pro Club'}
              </button>
            ))}
          </div>

          {/* Live In-Play Button with Pulse */}
          <button
            id="header-live-matches-btn"
            onClick={onOpenLiveScores}
            className="flex items-center gap-2 bg-[#151C28] hover:bg-[#1E293B] border border-red-500/40 text-red-400 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors relative"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span>LIVE</span>
            <span className="bg-red-500/20 text-red-400 px-1.5 py-0.2 rounded-full text-[10px]">
              {liveMatchesCount}
            </span>
          </button>

          {/* User Role Simulator Selector */}
          <div className="flex items-center bg-[#151C28] rounded-xl border border-[#283548] px-2.5 py-1 text-xs">
            <UserCheck className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
            <select
              id="role-select"
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              aria-label="Current User Role"
              className="bg-transparent text-slate-300 font-semibold focus:outline-none cursor-pointer capitalize"
            >
              <option value="admin" className="bg-[#151C28] text-white">Role: League Admin</option>
              <option value="coach" className="bg-[#151C28] text-white">Role: Head Coach</option>
              <option value="referee" className="bg-[#151C28] text-white">Role: Match Official</option>
              <option value="parent" className="bg-[#151C28] text-white">Role: Parent / Guardian</option>
              <option value="player" className="bg-[#151C28] text-white">Role: Athlete / Player</option>
            </select>
          </div>

          {/* User Digital ID Pass & Auth Trigger */}
          {currentUser ? (
            <button
              id="header-user-identity-pass-btn"
              onClick={onOpenIdentityPass}
              className="flex items-center gap-2 bg-[#151C28] hover:bg-[#1E293B] border border-cyan-500/40 hover:border-cyan-400 px-2.5 py-1 rounded-xl text-xs transition-all cursor-pointer group"
              title="Click to view Digital Sports ID Pass & Accreditation"
            >
              <div className="relative">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-full object-cover border border-cyan-400/60"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black" />
              </div>
              <div className="text-left hidden xl:block">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-white leading-tight truncate max-w-[90px]">
                    {currentUser.name}
                  </span>
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                </div>
                <span className="text-[9px] font-mono text-cyan-300 leading-none block">
                  {currentUser.sportsIdNumber}
                </span>
              </div>
              <div className="bg-cyan-500/20 text-cyan-300 p-1 rounded-md text-[10px] font-bold flex items-center gap-0.5">
                <QrCode className="w-3 h-3" />
                <span className="hidden sm:inline">Pass</span>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth('login')}
                className="flex items-center gap-1.5 bg-[#151C28] hover:bg-[#1E293B] text-slate-200 border border-[#283548] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span>Log In</span>
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-md shadow-emerald-900/30 transition-colors cursor-pointer"
              >
                <span>Sign Up</span>
              </button>
            </div>
          )}

          {/* Install App Trigger */}
          <button
            id="install-app-header-btn"
            onClick={onOpenInstallApp}
            className="flex items-center gap-1.5 bg-[#151C28] hover:bg-[#1E293B] border border-emerald-500/40 text-emerald-300 font-bold text-xs px-3 py-1.5 rounded-xl shadow-md transition-all hover:border-emerald-400 cursor-pointer"
            title="Install Apex Pitch Group as Native / PWA App"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Install App</span>
          </button>

          {/* Blueprint Document Quick Link */}
          <button
            id="view-blueprint-header-btn"
            onClick={onOpenBlueprint}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-md transition-all hover:scale-102"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Blueprint</span>
          </button>

        </div>
      </div>
    </header>
  );
};

