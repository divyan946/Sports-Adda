import React from 'react';
import {
  LayoutDashboard,
  Activity,
  Users,
  Trophy,
  CreditCard,
  QrCode,
  Sparkles,
  Download
} from 'lucide-react';
import { ActiveTab } from './Sidebar';
import { SportType, UserProfile } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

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
  currentSport,
  liveMatchesCount,
  currentUser,
  onOpenIdentityPass,
  onOpenInstallModal,
}) => {
  const sportConfig = SPORT_CONFIGS[currentSport] || SPORT_CONFIGS.soccer;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#101622]/95 backdrop-blur-lg border-t border-[#283548] px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-bottom">
      
      {/* Overview */}
      <button
        onClick={() => onTabChange('overview')}
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'overview'
            ? 'text-emerald-400 font-bold scale-105'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <LayoutDashboard className="w-4 h-4" />
        <span className="text-[10px] leading-tight">Home</span>
      </button>

      {/* Live Matches */}
      <button
        onClick={() => onTabChange('live-scores')}
        className={`relative flex flex-col items-center gap-0.5 p-1.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'live-scores'
            ? 'text-emerald-400 font-bold scale-105'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <div className="relative">
          <Activity className="w-4 h-4" />
          {liveMatchesCount > 0 && (
            <span className="absolute -top-1 -right-1.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
          )}
        </div>
        <span className="text-[10px] leading-tight">Live</span>
      </button>

      {/* Rosters */}
      <button
        onClick={() => onTabChange('rosters')}
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'rosters'
            ? 'text-emerald-400 font-bold scale-105'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Users className="w-4 h-4" />
        <span className="text-[10px] leading-tight">Teams</span>
      </button>

      {/* Tournaments */}
      <button
        onClick={() => onTabChange('tournaments')}
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'tournaments'
            ? 'text-emerald-400 font-bold scale-105'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Trophy className="w-4 h-4" />
        <span className="text-[10px] leading-tight">Tourneys</span>
      </button>

      {/* Fintech & UPI */}
      <button
        onClick={() => onTabChange('fintech')}
        className={`flex flex-col items-center gap-0.5 p-1.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'fintech'
            ? 'text-emerald-400 font-bold scale-105'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <CreditCard className="w-4 h-4" />
        <span className="text-[10px] leading-tight">Wallet</span>
      </button>

      {/* Digital ID Pass / Install Trigger */}
      {currentUser ? (
        <button
          onClick={onOpenIdentityPass}
          className="flex flex-col items-center gap-0.5 p-1.5 rounded-xl text-cyan-300 hover:text-cyan-200 transition-all cursor-pointer relative"
        >
          <div className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center">
            <QrCode className="w-3 h-3 text-cyan-300" />
          </div>
          <span className="text-[10px] font-bold text-cyan-300 leading-tight">Pass</span>
        </button>
      ) : (
        <button
          onClick={onOpenInstallModal}
          className="flex flex-col items-center gap-0.5 p-1.5 rounded-xl text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span className="text-[10px] font-bold text-emerald-400 leading-tight">Install</span>
        </button>
      )}
    </nav>
  );
};
