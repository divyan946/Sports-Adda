import React from 'react';
import { QrCode, LogIn, Download } from 'lucide-react';
import { OrgTier, SportType, UserProfile, UserRole } from '../types';
import { Avatar } from './Avatar';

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

const SPORTS_LIST: { id: SportType; label: string }[] = [
  { id: 'soccer', label: 'Football' },
  { id: 'basketball', label: 'Basketball' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'football', label: 'Gridiron' },
  { id: 'tennis', label: 'Tennis' },
  { id: 'baseball', label: 'Baseball' },
];

const TIER_LIST: { id: OrgTier; label: string }[] = [
  { id: 'youth', label: 'Youth' },
  { id: 'school', label: 'School' },
  { id: 'pro', label: 'Pro' },
];

export const Header: React.FC<HeaderProps> = ({
  currentSport,
  onSportChange,
  currentTier,
  onTierChange,
  currentRole,
  onRoleChange,
  liveMatchesCount,
  onOpenLiveScores,
  currentUser,
  onOpenAuth,
  onOpenIdentityPass,
  onOpenInstallApp,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E2E1DB]">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-7 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded bg-[#14532D] text-white font-display font-bold text-sm flex items-center justify-center tracking-wide">
              AP
            </div>
            <span className="font-semibold text-[15px] tracking-tight text-[#141413] whitespace-nowrap">
              Apex Pitch Group
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-1 border-l border-[#E2E1DB] pl-5 overflow-x-auto">
            {SPORTS_LIST.map((sport) => {
              const isSelected = currentSport === sport.id;
              return (
                <button
                  key={sport.id}
                  id={`sport-select-${sport.id}`}
                  type="button"
                  onClick={() => onSportChange(sport.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#575652] hover:text-[#141413] hover:bg-[#EFEFE9]'
                  }`}
                >
                  {sport.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center bg-[#F5F5F0] border border-[#E2E1DB] rounded p-0.5">
            {TIER_LIST.map((tier) => (
              <button
                key={tier.id}
                id={`tier-select-${tier.id}`}
                type="button"
                onClick={() => onTierChange(tier.id)}
                className={`px-2 py-1 rounded-sm text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  currentTier === tier.id
                    ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#575652] hover:text-[#141413]'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          <button
            id="header-live-matches-btn"
            type="button"
            onClick={onOpenLiveScores}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#E2E1DB] bg-white hover:bg-[#F5F5F0] text-xs font-medium text-[#141413] whitespace-nowrap shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
            <span>Live</span>
            <span className="font-mono tabular-nums text-[#B91C1C]">{liveMatchesCount}</span>
          </button>

          <select
            id="role-select"
            value={currentRole}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            aria-label="Current User Role"
            className="hidden xl:block bg-white border border-[#E2E1DB] rounded px-2.5 py-1.5 text-xs font-medium text-[#141413] focus:outline-none focus:border-[#14532D]"
          >
            <option value="admin">Admin</option>
            <option value="coach">Coach</option>
            <option value="referee">Official</option>
            <option value="parent">Guardian</option>
            <option value="player">Athlete</option>
          </select>

          <button
            id="install-app-header-btn"
            type="button"
            onClick={onOpenInstallApp}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#E2E1DB] bg-white hover:bg-[#F5F5F0] text-xs font-medium text-[#141413] whitespace-nowrap shrink-0"
            title="Install app on this device"
          >
            <Download className="w-3.5 h-3.5 text-[#575652]" />
            <span className="hidden md:inline">Install</span>
          </button>

          {currentUser ? (
            <button
              id="header-user-identity-pass-btn"
              type="button"
              onClick={onOpenIdentityPass}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded border border-[#E2E1DB] bg-white hover:bg-[#F5F5F0] text-xs whitespace-nowrap shrink-0"
              title="Open Digital Sports ID"
            >
              <Avatar name={currentUser.name} size="xs" />
              <span className="hidden sm:inline font-medium text-[#141413] max-w-[110px] truncate">
                {currentUser.name}
              </span>
              <QrCode className="w-3.5 h-3.5 text-[#575652]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-medium whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile sport switcher strip */}
      <div className="lg:hidden border-t border-[#E2E1DB] bg-[#F5F5F0] px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
        {SPORTS_LIST.map((sport) => {
          const isSelected = currentSport === sport.id;
          return (
            <button
              key={sport.id}
              type="button"
              onClick={() => onSportChange(sport.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 ${
                isSelected ? 'bg-[#14532D] text-white' : 'text-[#575652]'
              }`}
            >
              {sport.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
