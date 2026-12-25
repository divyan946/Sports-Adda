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
    <header className="sticky top-0 z-40 w-full bg-[#171815] border-b border-[#2C2D28]">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-7 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-md bg-white border border-[#2C2D28] overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="./assets/aistudio/image_7d2d49aa_af348960.jpg"
                alt="Apex Pitch Group logo"
                className="w-full h-full object-contain scale-[1.7]"
              />
            </div>
            <span className="font-semibold text-[15px] tracking-tight text-[#F2F1EC] whitespace-nowrap">
              Apex Pitch Group
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-1 border-l border-[#2C2D28] pl-5 overflow-x-auto">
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
                      ? 'bg-[#2F855A] text-white'
                      : 'text-[#A8A79F] hover:text-[#F2F1EC] hover:bg-[#252621]'
                  }`}
                >
                  {sport.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center bg-[#0F100E] border border-[#2C2D28] rounded p-0.5">
            {TIER_LIST.map((tier) => (
              <button
                key={tier.id}
                id={`tier-select-${tier.id}`}
                type="button"
                onClick={() => onTierChange(tier.id)}
                className={`px-2 py-1 rounded-sm text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  currentTier === tier.id
                    ? 'bg-[#171815] text-[#F2F1EC] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#A8A79F] hover:text-[#F2F1EC]'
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
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#2C2D28] bg-[#171815] hover:bg-[#1F201C] text-xs font-medium text-[#F2F1EC] whitespace-nowrap shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
            <span>Live</span>
            <span className="font-mono tabular-nums text-[#FCA5A5]">{liveMatchesCount}</span>
          </button>

          <select
            id="role-select"
            value={currentRole}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            aria-label="Current User Role"
            className="hidden xl:block bg-[#171815] border border-[#2C2D28] rounded px-2.5 py-1.5 text-xs font-medium text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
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
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#2C2D28] bg-[#171815] hover:bg-[#1F201C] text-xs font-medium text-[#F2F1EC] whitespace-nowrap shrink-0"
            title="Install app on this device"
          >
            <Download className="w-3.5 h-3.5 text-[#A8A79F]" />
            <span className="hidden md:inline">Install</span>
          </button>

          {currentUser ? (
            <button
              id="header-user-identity-pass-btn"
              type="button"
              onClick={onOpenIdentityPass}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded border border-[#2C2D28] bg-[#171815] hover:bg-[#1F201C] text-xs whitespace-nowrap shrink-0"
              title="Open Digital Sports ID"
            >
              <Avatar name={currentUser.name} size="xs" />
              <span className="hidden sm:inline font-medium text-[#F2F1EC] max-w-[110px] truncate">
                {currentUser.name}
              </span>
              <QrCode className="w-3.5 h-3.5 text-[#A8A79F]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-medium whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile sport switcher strip */}
      <div className="lg:hidden border-t border-[#2C2D28] bg-[#0F100E] px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
        {SPORTS_LIST.map((sport) => {
          const isSelected = currentSport === sport.id;
          return (
            <button
              key={sport.id}
              type="button"
              onClick={() => onSportChange(sport.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 ${
                isSelected ? 'bg-[#2F855A] text-white' : 'text-[#A8A79F]'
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
