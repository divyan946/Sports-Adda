import React, { useState } from 'react';
import { X, Lock, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { OrgTier, SportType, UserProfile, UserRole } from '../types';
import { MOCK_USER_PROFILES } from '../data/mockUsers';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { Avatar } from './Avatar';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup';
  currentUser: UserProfile | null;
  onLoginSuccess: (user: UserProfile) => void;
  onSignUpSuccess: (user: UserProfile) => void;
}

const ROLE_OPTIONS: { role: UserRole; title: string; desc: string }[] = [
  { role: 'player', title: 'Athlete', desc: 'Player pass, stats, and clearance' },
  { role: 'coach', title: 'Head Coach', desc: 'Rosters, workloads, and tactics' },
  { role: 'referee', title: 'Match Official', desc: 'Live match sheet and score entry' },
  { role: 'parent', title: 'Guardian', desc: 'Youth waivers, tuition, and alerts' },
  { role: 'admin', title: 'League Admin', desc: 'Operations, payouts, and governance' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  currentUser,
  onLoginSuccess,
  onSignUpSuccess,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [loginIdentifier, setLoginIdentifier] = useState('jaindivyan68@gmail.com');
  const [loginPassword, setLoginPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);

  const [signupRole, setSignupRole] = useState<UserRole>('player');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupSport, setSignupSport] = useState<SportType>('soccer');
  const [signupTier, setSignupTier] = useState<OrgTier>('pro');
  const [signupOrg, setSignupOrg] = useState('');
  const [signupUpi, setSignupUpi] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickDemoLogin = (roleKey: string) => {
    const demoUser = MOCK_USER_PROFILES[roleKey] || MOCK_USER_PROFILES.admin;
    onLoginSuccess(demoUser);
    onClose();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      setErrorMsg('Enter your email address or Sports ID.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    setTimeout(() => {
      setIsSubmitting(false);
      const matched = Object.values(MOCK_USER_PROFILES).find(
        (u) =>
          u.email.toLowerCase() === loginIdentifier.toLowerCase() ||
          u.sportsIdNumber.toLowerCase() === loginIdentifier.toLowerCase()
      );

      const resolvedUser: UserProfile = matched || {
        id: `usr-${Date.now()}`,
        name: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : 'Apex Pitch Member',
        email: loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@apexpitchgroup.io`,
        role: 'admin',
        sport: 'cricket',
        tier: 'pro',
        organizationName: 'Apex Pitch Group',
        avatarUrl: '',
        verified: true,
        sportsIdNumber: `APG-USR-${Math.floor(1000 + Math.random() * 9000)}`,
        kycStatus: 'verified',
        twoFactorEnabled: true,
        memberSince: 'Today',
        upiVpa: `${loginIdentifier.split('@')[0]}@okhdfcbank`,
      };

      onLoginSuccess(resolvedUser);
      onClose();
    }, 450);
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim()) {
      setErrorMsg('Please provide both your full name and email.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    setTimeout(() => {
      setIsSubmitting(false);
      const newSportsId = `APG-${signupRole.toUpperCase().substring(0, 3)}-${Math.floor(10000 + Math.random() * 90000)}`;
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        name: signupName.trim(),
        email: signupEmail.trim(),
        phone: signupPhone.trim() || undefined,
        role: signupRole,
        sport: signupSport,
        tier: signupTier,
        organizationName: signupOrg.trim() || 'Apex Pitch Group',
        avatarUrl: '',
        verified: true,
        sportsIdNumber: newSportsId,
        kycStatus: 'verified',
        twoFactorEnabled: true,
        memberSince: 'Today',
        upiVpa: signupUpi.trim() || `${signupName.toLowerCase().replace(/\s+/g, '')}@okaxis`,
      };
      onSignUpSuccess(newUser);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#171815] border border-[#2C2D28] w-full max-w-xl rounded-lg shadow-[0_16px_48px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 border-b border-[#2C2D28] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-white border border-[#2C2D28] overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="./assets/aistudio/image_7d2d49aa_af348960.jpg"
                alt="Apex Pitch Group logo"
                className="w-full h-full object-contain scale-[1.7]"
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#F2F1EC]">
                {authMode === 'login' ? 'Sign in to Apex Pitch Group' : 'Create Digital Sports ID'}
              </h2>
              <p className="text-xs text-[#8A8982]">Local session switcher for demonstration</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#8A8982] hover:text-[#F2F1EC]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-3 border-b border-[#2C2D28] flex gap-4 text-xs">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setErrorMsg(null);
            }}
            className={`pb-2.5 font-medium border-b-2 transition-colors ${
              authMode === 'login'
                ? 'border-[#2F855A] text-[#F2F1EC]'
                : 'border-transparent text-[#8A8982] hover:text-[#F2F1EC]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setErrorMsg(null);
            }}
            className={`pb-2.5 font-medium border-b-2 transition-colors ${
              authMode === 'signup'
                ? 'border-[#2F855A] text-[#F2F1EC]'
                : 'border-transparent text-[#8A8982] hover:text-[#F2F1EC]'
            }`}
          >
            Create account
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {errorMsg && (
            <div className="p-3 bg-[#2D1616] border border-[#7F1D1D] rounded-md text-[#FCA5A5]">
              {errorMsg}
            </div>
          )}

          {authMode === 'login' ? (
            <>
              <div className="space-y-2">
                <p className="font-medium text-[#A8A79F]">Quick switch account</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(MOCK_USER_PROFILES).map(([key, profile]) => {
                    const isCurrent = currentUser?.role === profile.role;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleQuickDemoLogin(key)}
                        className={`p-2.5 rounded-md border text-left flex items-center gap-2.5 transition-colors ${
                          isCurrent
                            ? 'bg-[#13251C] border-[#2F855A]'
                            : 'bg-[#171815] border-[#2C2D28] hover:bg-[#1F201C]'
                        }`}
                      >
                        <Avatar name={profile.name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#F2F1EC] truncate">{profile.name}</p>
                          <p className="text-[11px] text-[#8A8982] capitalize">
                            {profile.role} · {profile.tier}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5 pt-3 border-t border-[#2C2D28]">
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Email or Sports ID</label>
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Password</label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-[#8A8982] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-[#171815] border border-[#2C2D28] rounded-md pl-8 pr-9 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8982] hover:text-[#F2F1EC]"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-[#2F855A] hover:bg-[#276E4B] text-white font-medium rounded-md flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div className="space-y-2">
                <p className="font-medium text-[#A8A79F]">Select role</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => setSignupRole(r.role)}
                      className={`p-2.5 rounded-md border text-left transition-colors ${
                        signupRole === r.role
                          ? 'bg-[#13251C] border-[#2F855A]'
                          : 'bg-[#171815] border-[#2C2D28] hover:bg-[#1F201C]'
                      }`}
                    >
                      <p className="font-semibold text-[#F2F1EC]">{r.title}</p>
                      <p className="text-[11px] text-[#8A8982] mt-0.5 leading-snug">{r.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Full name</label>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Email</label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Phone</label>
                  <input
                    type="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Club or school</label>
                  <input
                    type="text"
                    value={signupOrg}
                    onChange={(e) => setSignupOrg(e.target.value)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Primary sport</label>
                  <select
                    value={signupSport}
                    onChange={(e) => setSignupSport(e.target.value as SportType)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    {Object.entries(SPORT_CONFIGS).map(([key, cfg]) => (
                      <option key={key} value={key}>
                        {cfg.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[#A8A79F] block">Tier</label>
                  <select
                    value={signupTier}
                    onChange={(e) => setSignupTier(e.target.value as OrgTier)}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    <option value="youth">Youth league</option>
                    <option value="school">School athletics</option>
                    <option value="pro">Pro club</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-medium text-[#A8A79F] block">UPI handle (optional)</label>
                <input
                  type="text"
                  value={signupUpi}
                  onChange={(e) => setSignupUpi(e.target.value)}
                  placeholder="name@okhdfcbank"
                  className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 font-mono text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-[#2F855A] hover:bg-[#276E4B] text-white font-medium rounded-md flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Creating pass...' : 'Issue Sports ID'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
