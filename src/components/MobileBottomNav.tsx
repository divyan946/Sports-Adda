import React from 'react';
import {
  LayoutDashboard,
  Activity,
  Users,
  Trophy,
  CreditCard,
  QrCode,
  Download,
} from 'lucide-react';
import { ActiveTab } from './Sidebar';
import { SportType, UserProfile } from '../types';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentSport: SportType;
  liveMatchesCount: number;
  currentUser: UserProfile | null;
  onOpenIdentityPass: () => void;
  onOpenInstallModal: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  liveMatchesCount,
  currentUser,
  onOpenIdentityPass,
  onOpenInstallModal,
}) => {
  const navBtn = (tab: ActiveTab, label: string, icon: React.ReactNode) => {
    const active = activeTab === tab;
    return (
      <button
        type="button"
        onClick={() => onTabChange(tab)}
        className={`flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-md transition-colors ${
          active ? 'text-[#6EE7B7] font-semibold' : 'text-[#A8A79F]'
        }`}
      >
        {icon}
        <span className="text-[10px] leading-tight">{label}</span>
      </button>
    );
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#171815] border-t border-[#2C2D28] px-2 py-1 flex items-center justify-around safe-area-bottom">
      {navBtn('overview', 'Home', <LayoutDashboard className="w-4 h-4" />)}
      <button
        type="button"
        onClick={() => onTabChange('live-scores')}
        className={`relative flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-md ${
          activeTab === 'live-scores' ? 'text-[#6EE7B7] font-semibold' : 'text-[#A8A79F]'
        }`}
      >
        <div className="relative">
          <Activity className="w-4 h-4" />
          {liveMatchesCount > 0 && (
            <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#B91C1C]" />
          )}
        </div>
        <span className="text-[10px] leading-tight">Live</span>
      </button>
      {navBtn('rosters', 'Teams', <Users className="w-4 h-4" />)}
      {navBtn('tournaments', 'Brackets', <Trophy className="w-4 h-4" />)}
      {navBtn('fintech', 'Ledger', <CreditCard className="w-4 h-4" />)}

      {currentUser ? (
        <button
          type="button"
          onClick={onOpenIdentityPass}
          className="flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-md text-[#A8A79F]"
        >
          <QrCode className="w-4 h-4" />
          <span className="text-[10px] leading-tight">Pass</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenInstallModal}
          className="flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-md text-[#6EE7B7]"
        >
          <Download className="w-4 h-4" />
          <span className="text-[10px] leading-tight">Install</span>
        </button>
      )}
    </nav>
  );
};
