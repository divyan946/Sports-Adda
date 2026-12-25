import React from 'react';
import {
  LayoutDashboard,
  Radio,
  Users,
  Trophy,
  CreditCard,
  Megaphone,
  FileCode2,
  QrCode,
  Download,
  Brain,
  Cpu,
  GraduationCap,
} from 'lucide-react';
import { OrgTier, SportType, UserProfile } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { Avatar } from './Avatar';

export type ActiveTab =
  | 'overview'
  | 'live-scores'
  | 'rosters'
  | 'tournaments'
  | 'fintech'
  | 'news'
  | 'ai-lab'
  | 'iot-hub'
  | 'academic-hub'
  | 'blueprint';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentSport: SportType;
  currentTier: OrgTier;
  liveMatchesCount: number;
  currentUser?: UserProfile | null;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenIdentityPass?: () => void;
  onOpenInstallApp?: () => void;
}

const TIER_LABELS: Record<OrgTier, string> = {
  youth: 'Youth League · COPPA',
  school: 'School Dept · Eligibility',
  pro: 'Pro Club · Performance',
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  currentSport,
  currentTier,
  liveMatchesCount,
  currentUser,
  onOpenAuth,
  onOpenIdentityPass,
  onOpenInstallApp,
}) => {
  const sportConfig = SPORT_CONFIGS[currentSport];

  const groups: {
    heading: string;
    items: { id: ActiveTab; label: string; icon: React.ReactNode; count?: number }[];
  }[] = [
    {
      heading: 'Operations',
      items: [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
        {
          id: 'live-scores',
          label: 'Live Scores',
          icon: <Radio className="w-4 h-4" />,
          count: liveMatchesCount > 0 ? liveMatchesCount : undefined,
        },
        { id: 'rosters', label: 'Rosters & Metrics', icon: <Users className="w-4 h-4" /> },
        { id: 'tournaments', label: 'Tournaments', icon: <Trophy className="w-4 h-4" /> },
        { id: 'fintech', label: 'Financials', icon: <CreditCard className="w-4 h-4" /> },
        { id: 'news', label: 'News & Alerts', icon: <Megaphone className="w-4 h-4" /> },
      ],
    },
    {
      heading: 'Research & Docs',
      items: [
        { id: 'ai-lab', label: 'AI Injury-Risk Lab', icon: <Brain className="w-4 h-4" /> },
        { id: 'iot-hub', label: 'IoT Telemetry Hub', icon: <Cpu className="w-4 h-4" /> },
        { id: 'academic-hub', label: 'Project Review Hub', icon: <GraduationCap className="w-4 h-4" /> },
        { id: 'blueprint', label: 'System Blueprint', icon: <FileCode2 className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <aside className="hidden md:flex w-60 bg-[#0F100E] border-r border-[#2C2D28] flex-col justify-between p-4 shrink-0">
      <div className="space-y-6">
        <div className="px-2.5 pb-3 border-b border-[#2C2D28]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#8A8982]">
            Active Workspace
          </p>
          <p className="text-sm font-semibold text-[#F2F1EC] mt-0.5">{sportConfig.name}</p>
          <p className="text-xs text-[#A8A79F] mt-0.5">{TIER_LABELS[currentTier]}</p>
        </div>

        <nav className="space-y-5">
          {groups.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-[#8A8982]">
                {group.heading}
              </p>
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-tab-${item.id}`}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-[13px] transition-colors ${
                      isActive
                        ? 'bg-[#171815] text-[#F2F1EC] font-semibold border border-[#2C2D28]'
                        : 'text-[#A8A79F] hover:text-[#F2F1EC] hover:bg-[#252621] border border-transparent font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className={isActive ? 'text-[#6EE7B7]' : 'text-[#8A8982]'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="text-xs font-mono tabular-nums text-[#FCA5A5] font-medium">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-[#2C2D28] space-y-3">
        {currentUser ? (
          <div className="space-y-2.5 px-1">
            <div className="flex items-center gap-2.5">
              <Avatar name={currentUser.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#F2F1EC] truncate">{currentUser.name}</p>
                <p className="text-[11px] font-mono text-[#8A8982] truncate">
                  {currentUser.sportsIdNumber}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenIdentityPass}
              className="w-full py-1.5 px-2.5 bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5 text-[#A8A79F]" />
              <span>Digital ID Pass</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onOpenAuth && onOpenAuth('login')}
              className="py-1.5 px-2 bg-[#171815] border border-[#2C2D28] text-[#F2F1EC] rounded-md text-xs font-medium hover:bg-[#252621]"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth && onOpenAuth('signup')}
              className="py-1.5 px-2 bg-[#2F855A] hover:bg-[#276E4B] text-white rounded-md text-xs font-medium"
            >
              Join
            </button>
          </div>
        )}

        {onOpenInstallApp && (
          <button
            type="button"
            onClick={onOpenInstallApp}
            className="w-full py-1.5 px-2.5 text-left text-xs font-medium text-[#A8A79F] hover:text-[#F2F1EC] flex items-center gap-2 rounded-md hover:bg-[#252621] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#8A8982]" />
            <span>Install app offline</span>
          </button>
        )}
      </div>
    </aside>
  );
};
