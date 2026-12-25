import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  Mail, 
  Smartphone, 
  User, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Award, 
  Eye, 
  EyeOff, 
  Fingerprint, 
  Key, 
  QrCode, 
  Zap, 
  UserPlus, 
  LogIn, 
  Check, 
  Layers, 
  Users, 
  FileCheck,
  RefreshCw
} from 'lucide-react';
import { OrgTier, SportType, UserProfile, UserRole } from '../types';
import { MOCK_USER_PROFILES } from '../data/mockUsers';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup';
  currentUser: UserProfile | null;
  onLoginSuccess: (user: UserProfile) => void;
  onSignUpSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  currentUser,
  onLoginSuccess,
  onSignUpSuccess,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp' | 'passkey'>('password');
  
  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('jaindivyan68@gmail.com');
  const [loginPassword, setLoginPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState(['4', '9', '2', '8', '1', '7']);
  const [otpSent, setOtpSent] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up Form State
  const [signupRole, setSignupRole] = useState<UserRole>('player');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupSport, setSignupSport] = useState<SportType>('soccer');
  const [signupTier, setSignupTier] = useState<OrgTier>('pro');
  const [signupOrg, setSignupOrg] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupLicense, setSignupLicense] = useState('');
  const [signupUpi, setSignupUpi] = useState('');

  // Processing & Feedback state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle One-Click Demo Role Switch / Login
  const handleQuickDemoLogin = (roleKey: string) => {
    const demoUser = MOCK_USER_PROFILES[roleKey] || MOCK_USER_PROFILES.admin;
    setIsSubmitting(true);
    setErrorMsg(null);

    setTimeout(() => {
      setIsSubmitting(false);
      onLoginSuccess(demoUser);
      onClose();
    }, 600);
  };

  // Handle Standard Login Submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      setErrorMsg('Please enter your Email, Phone Number, or Sports ID');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    setTimeout(() => {
      setIsSubmitting(false);
      // Find matching or create authenticated session
      const matched = Object.values(MOCK_USER_PROFILES).find(
        (u) =>
          u.email.toLowerCase() === loginIdentifier.toLowerCase() ||
          u.sportsIdNumber.toLowerCase() === loginIdentifier.toLowerCase()
      );

      const resolvedUser: UserProfile = matched || {
        id: `usr-${Date.now()}`,
        name: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : 'Apex Pitch Group Member',
        email: loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@apexpitchgroup.io`,
        role: 'admin',
        sport: 'cricket',
        tier: 'pro',
        organizationName: 'Apex Pitch Group Global Federation',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        sportsIdNumber: `APG-USR-${Math.floor(1000 + Math.random() * 9000)}`,
        kycStatus: 'verified',
        twoFactorEnabled: true,
        memberSince: 'Today',
        upiVpa: `${loginIdentifier.split('@')[0]}@okhdfcbank`,
      };

      onLoginSuccess(resolvedUser);
      onClose();
    }, 800);
  };

  // Handle Sign Up Submission
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim()) {
      setErrorMsg('Please provide your Full Legal Name and Email Address');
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
        phone: signupPhone.trim() || '+1 (555) 019-2831',
        role: signupRole,
        sport: signupSport,
        tier: signupTier,
        organizationName: signupOrg.trim() || 'Apex Pitch Group Premier Athletics',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        verified: true,
        sportsIdNumber: newSportsId,
        kycStatus: 'verified',
        licenseOrCertificate: signupLicense.trim() || 'Official Apex Pitch Group Digital Accreditation',
        twoFactorEnabled: true,
        memberSince: 'Aug 2026',
        bio: `Registered ${signupRole} for ${signupOrg || 'Athletics Club'}. Verified digital identity pass.`,
        upiVpa: signupUpi.trim() || `${signupName.toLowerCase().replace(/\s+/g, '')}@okaxis`,
      };

      onSignUpSuccess(newUser);
      onClose();
    }, 900);
  };

  const rolesCatalog: { role: UserRole; title: string; desc: string; icon: string; badge: string }[] = [
    {
      role: 'player',
      title: 'Athlete / Player',
      desc: 'Player pass, squad stats, injury clearance & live player card',
      icon: '⚡',
      badge: 'Athlete ID',
    },
    {
      role: 'coach',
      title: 'Head / Assistant Coach',
      desc: 'Tactical whiteboard, squad roster, substitutions & drill notes',
      icon: '📋',
      badge: 'Coaching Staff',
    },
    {
      role: 'referee',
      title: 'Match Official / Referee',
      desc: 'Digital match sheet, VAR decisions, disciplinary cards & score authority',
      icon: '⚖️',
      badge: 'Official Badge',
    },
    {
      role: 'parent',
      title: 'Parent / Guardian',
      desc: 'Youth COPPA consent, carpools, tuition payments & match alerts',
      icon: '🛡️',
      badge: 'Guardian',
    },
    {
      role: 'admin',
      title: 'League Director / Admin',
      desc: 'Multi-tier league oversight, Stripe/UPI payouts, schedules & governance',
      icon: '👑',
      badge: 'Executive',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#151C28] border border-[#283548] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="p-5 border-b border-[#283548] flex items-center justify-between bg-[#101622]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-950/40">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white tracking-tight">
                  {authMode === 'login' ? 'Apex Pitch Group Identity Sign In' : 'Create Apex Pitch Group Digital Identity'}
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Verified Pass
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {authMode === 'login' 
                  ? 'Access multi-tier tournament controls, rosters, payouts & official accreditation' 
                  : 'Register as Athlete, Coach, Match Official, Guardian, or League Director'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Mode Toggle Bar */}
        <div className="px-5 pt-4 pb-1 bg-[#101622]/60 border-b border-[#283548] flex items-center justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMsg(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                authMode === 'login'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                  : 'bg-[#151C28] text-slate-400 hover:text-white border border-[#283548]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Log In</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setErrorMsg(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                  : 'bg-[#151C28] text-slate-400 hover:text-white border border-[#283548]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create New Identity (Sign Up)</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-400 font-mono hidden sm:inline-block">
            256-bit AES SSO Shield
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-center gap-2 animate-in fade-in duration-150">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {authMode === 'login' ? (
            /* ─────────────────────────────────────────────────────────────
               LOGIN VIEW
            ───────────────────────────────────────────────────────────── */
            <div className="space-y-5">
              
              {/* Fast 1-Click Persona Simulator */}
              <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Fast 1-Click Demo Login (Select Persona)
                  </span>
                  <span className="text-[10px] text-slate-400 bg-[#151C28] px-2 py-0.5 rounded border border-[#283548]">
                    Pre-Verified Profiles
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {Object.entries(MOCK_USER_PROFILES).map(([key, profile]) => {
                    const isCurrent = currentUser?.role === profile.role;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleQuickDemoLogin(key)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                          isCurrent
                            ? 'bg-emerald-950/40 border-emerald-500 ring-1 ring-emerald-500/50 shadow-md'
                            : 'bg-[#151C28] border-[#283548] hover:border-slate-500 hover:bg-[#1A2332]'
                        }`}
                      >
                        <img
                          src={profile.avatarUrl}
                          alt={profile.name}
                          className="w-9 h-9 rounded-full object-cover border border-[#283548] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-white truncate">{profile.name}</span>
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                          </div>
                          <span className="text-[10px] text-slate-400 uppercase font-semibold block capitalize">
                            {profile.role} • {profile.tier}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Login Method Pills */}
              <div className="flex items-center justify-between border-b border-[#283548] pb-2">
                <span className="text-xs font-bold text-slate-300">Or Sign In with Credentials</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLoginMethod('password')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      loginMethod === 'password' ? 'bg-[#1E293B] text-white border border-[#283548]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod('otp');
                      setOtpSent(true);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                      loginMethod === 'otp' ? 'bg-[#1E293B] text-white border border-[#283548]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3 h-3 text-cyan-400" />
                    <span>Instant OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('admin')}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Fingerprint className="w-3 h-3 text-emerald-400" />
                    <span>Biometric / Passkey</span>
                  </button>
                </div>
              </div>

              {/* Standard Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                    <span>Email Address, Phone, or Sports ID Number</span>
                    <span className="text-[11px] text-slate-400 font-mono">e.g. APG-DIR-2026-001</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="jaindivyan68@gmail.com or APG-DIR-001"
                      className="w-full bg-[#101622] border border-[#283548] rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                    />
                  </div>
                </div>

                {loginMethod === 'password' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-300">Security Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginMethod('otp');
                          setOtpSent(true);
                        }}
                        className="text-[11px] text-emerald-400 hover:underline cursor-pointer"
                      >
                        Forgot password? Sign in with OTP
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-[#101622] border border-[#283548] rounded-xl pl-9 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* OTP Input */
                  <div className="space-y-2 p-3 bg-[#101622] rounded-xl border border-cyan-500/30">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-cyan-400" />
                        Enter 6-Digit SMS / WhatsApp OTP
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono">Code Sent to +1 (415) •••• 490</span>
                    </div>

                    <div className="flex gap-2 justify-center py-2">
                      {otpCode.map((digit, i) => (
                        <input
                          key={i}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => {
                            const newArr = [...otpCode];
                            newArr[i] = e.target.value;
                            setOtpCode(newArr);
                          }}
                          className="w-10 h-11 text-center bg-[#151C28] border border-[#283548] focus:border-cyan-400 rounded-lg text-base font-bold font-mono text-white focus:outline-none"
                        />
                      ))}
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                      <span>Didn't receive code?</span>
                      <button type="button" className="text-cyan-400 font-bold hover:underline cursor-pointer">
                        Resend Code in 24s
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#283548] text-emerald-500 focus:ring-0 bg-[#101622]"
                    />
                    <span>Remember this device for 30 days</span>
                  </label>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Encrypted Session
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying Apex Pitch Group Accreditation...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Authenticate & Enter Hub</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            /* ─────────────────────────────────────────────────────────────
               SIGN UP VIEW
            ───────────────────────────────────────────────────────────── */
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              
              {/* Step 1: Role Archetype Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Step 1: Select Your Apex Pitch Group Identity Role</span>
                  <span className="text-[11px] text-emerald-400 font-medium">Determines Workspace & Privileges</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {rolesCatalog.map((r) => {
                    const isSelected = signupRole === r.role;
                    return (
                      <div
                        key={r.role}
                        onClick={() => setSignupRole(r.role)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-emerald-950/40 border-emerald-500 ring-1 ring-emerald-500/50 shadow-md'
                            : 'bg-[#101622] border-[#283548] hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">{r.icon}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isSelected ? 'bg-emerald-500 text-black' : 'bg-[#151C28] text-slate-400'
                          }`}>
                            {r.badge}
                          </span>
                        </div>
                        <div className="mt-2">
                          <div className="text-xs font-bold text-white">{r.title}</div>
                          <p className="text-[10px] text-slate-400 leading-tight mt-0.5 line-clamp-2">{r.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Personal Profile Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Divyan Jain or Alex Mercer"
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Official Email</label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Phone / WhatsApp for OTP</label>
                  <input
                    type="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    placeholder="+1 (555) 019-2831"
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Club / Organization / School</label>
                  <input
                    type="text"
                    value={signupOrg}
                    onChange={(e) => setSignupOrg(e.target.value)}
                    placeholder="e.g. Royal Strikers FC or West High"
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Step 3: Sport & Tier Mapping */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Primary Sport</label>
                  <select
                    value={signupSport}
                    onChange={(e) => setSignupSport(e.target.value as SportType)}
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 capitalize cursor-pointer"
                  >
                    {Object.entries(SPORT_CONFIGS).map(([key, cfg]) => (
                      <option key={key} value={key} className="bg-[#151C28]">
                        {cfg.icon} {cfg.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Competitive Tier</label>
                  <select
                    value={signupTier}
                    onChange={(e) => setSignupTier(e.target.value as OrgTier)}
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 capitalize cursor-pointer"
                  >
                    <option value="youth" className="bg-[#151C28]">🛡️ Youth / Grassroots Academy</option>
                    <option value="school" className="bg-[#151C28]">🎓 Interscholastic / High School</option>
                    <option value="pro" className="bg-[#151C28]">👑 Professional / Semi-Pro League</option>
                  </select>
                </div>
              </div>

              {/* Step 4: Role-Specific Accreditation / License & UPI Handle */}
              <div className="p-3.5 bg-[#101622] rounded-xl border border-[#283548] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-400" />
                    Identity Accreditation & Instant UPI Payout Setup
                  </span>
                  <span className="text-[10px] text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                    KYC Ready
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-300">
                      {signupRole === 'referee'
                        ? 'Federation License / Badge #'
                        : signupRole === 'coach'
                        ? 'Coaching License / Badge Level'
                        : signupRole === 'player'
                        ? 'National Athlete ID / Jersey #'
                        : 'Tax ID / Federation Reg #'}
                    </label>
                    <input
                      type="text"
                      value={signupLicense}
                      onChange={(e) => setSignupLicense(e.target.value)}
                      placeholder="e.g. USSF-A-9821 or NFHS-OFF-01"
                      className="w-full bg-[#151C28] border border-[#283548] rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-300">Instant UPI VPA (For Fast Payouts)</label>
                    <input
                      type="text"
                      value={signupUpi}
                      onChange={(e) => setSignupUpi(e.target.value)}
                      placeholder="yourname@okhdfcbank or @okaxis"
                      className="w-full bg-[#151C28] border border-[#283548] rounded-lg px-3 py-1.5 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Minting Digital Sports ID Card & Verification Pass...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Issue Digital Sports ID & Complete Sign Up</span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-slate-400">
                By creating an identity, you agree to Apex Pitch Group's Fair Play, COPPA Youth Privacy, and Tournament Governance policies.
              </p>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#101622] border-t border-[#283548] flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Apex Pitch Group Digital ID Protocol v3.2</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-slate-500">Live Auth: Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
