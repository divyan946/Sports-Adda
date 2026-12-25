import React from 'react';
import { 
  LayoutDashboard, 
  Radio, 
  Users, 
  Trophy, 
  CreditCard, 
  Megaphone, 
  FileCode2,
  Calendar,
  Settings,
  ShieldCheck,
  Zap,
  QrCode,
  LogIn,
  UserCheck,
  CheckCircle2,
  Download,
  Brain,
  Cpu,
  GraduationCap
} from 'lucide-react';
import { OrgTier, SportType, UserProfile } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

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

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { 
      id: 'overview', 
      label: 'Command Center', 
      icon: <LayoutDashboard className="w-4 h-4" /> 
    },
    { 
      id: 'live-scores', 
      label: 'Live Match Tracker', 
      icon: <Radio className="w-4 h-4" />,
      badge: liveMatchesCount > 0 ? `${liveMatchesCount} Live` : undefined
    },
    { 
      id: 'rosters', 
      label: 'Rosters & Metrics', 
      icon: <Users className="w-4 h-4" /> 
    },
    { 
      id: 'tournaments', 
      label: 'Tournaments & Brackets', 
      icon: <Trophy className="w-4 h-4" /> 
    },
    { 
      id: 'fintech', 
      label: 'Financials & Stripe', 
      icon: <CreditCard className="w-4 h-4" /> 
    },
    { 
      id: 'news', 
      label: 'News & League Alerts', 
      icon: <Megaphone className="w-4 h-4" />,
      badge: 'Push'
    },
    { 
      id: 'ai-lab', 
      label: 'AI / ML Performance Lab', 
      icon: <Brain className="w-4 h-4" />,
      badge: 'ML'
    },
    { 
      id: 'iot-hub', 
      label: 'IoT & Smart Pitch', 
      icon: <Cpu className="w-4 h-4" />,
      badge: 'IoT'
    },
    { 
      id: 'academic-hub', 
      label: 'College Project Hub', 
      icon: <GraduationCap className="w-4 h-4" />,
      badge: 'Sem 6–7'
    },
    { 
      id: 'blueprint', 
      label: 'Architecture Blueprint', 
      icon: <FileCode2 className="w-4 h-4" />,
      badge: 'Docs'
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#0B0F17] border-r border-[#283548] flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-6">
        
        {/* Tier Info Card */}
        <div className="bg-[#151C28] rounded-xl p-3 border border-[#283548]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>ACTIVE CONTEXT</span>
            <span className="text-[10px] font-mono text-emerald-400">ONLINE</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl">{sportConfig.icon}</span>
            <div>
              <p className="font-bold text-sm text-white capitalize">{sportConfig.name}</p>
              <p className="text-xs text-slate-400 font-medium capitalize">
                {currentTier === 'youth' && '🛡️ Youth League Tier (COPPA)'}
                {currentTier === 'school' && '🎓 Athletic Dept (Eligibility)'}
                {currentTier === 'pro' && '👑 Professional Club (Bio/Perf)'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#151C28] text-white border border-[#283548] shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#151C28]/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    style={{
                      color: isActive ? sportConfig.accentColor : 'inherit',
                    }}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.id === 'live-scores'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-[#1E293B] text-slate-300 border border-[#283548]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Identity & Accreditation Pass Widget */}
      <div className="mt-6 pt-4 border-t border-[#283548]/70 space-y-3">
        {currentUser ? (
          <div className="bg-[#151C28] rounded-xl p-3 border border-[#283548] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ID PASSPORT
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {currentUser.sportsIdNumber}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover border border-slate-600"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 truncate capitalize">
                  {currentUser.role} • {currentUser.organizationName}
                </p>
              </div>
            </div>

            <button
              onClick={onOpenIdentityPass}
              className="w-full py-1.5 px-2 bg-[#1E293B] hover:bg-[#283548] text-cyan-300 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Open Digital Pass</span>
            </button>
          </div>
        ) : (
          <div className="bg-[#151C28] rounded-xl p-3 border border-[#283548] text-center space-y-2">
            <p className="text-xs text-slate-400">Join Apex Pitch Group Network</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => onOpenAuth && onOpenAuth('login')}
                className="py-1.5 px-2 bg-[#1E293B] hover:bg-[#283548] text-white rounded-lg text-xs font-semibold"
              >
                Log In
              </button>
              <button
                onClick={() => onOpenAuth && onOpenAuth('signup')}
                className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}

        {/* Install Native App Card */}
        {onOpenInstallApp && (
          <button
            onClick={onOpenInstallApp}
            className="w-full p-2.5 bg-gradient-to-r from-emerald-950/50 to-teal-950/50 hover:from-emerald-900/50 hover:to-teal-900/50 border border-emerald-500/30 hover:border-emerald-400/60 rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                <Download className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-emerald-300">Install App</p>
                <p className="text-[10px] text-slate-400">iOS • Android • Desktop</p>
              </div>
            </div>
            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
              PWA
            </span>
          </button>
        )}

        {/* Compliance / Security Badge Footer */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>COPPA & FERPA Compliant</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Stripe & UPI Active</span>
            <span className="font-mono text-slate-400">v3.2.0-Ent</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

