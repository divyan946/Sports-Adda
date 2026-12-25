import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  QrCode, 
  Download, 
  Share2, 
  CheckCircle2, 
  Award, 
  Building2, 
  Calendar, 
  Zap, 
  Sparkles, 
  UserCheck, 
  Smartphone, 
  Layers, 
  Copy, 
  Check, 
  Edit3, 
  RefreshCw,
  LogOut
} from 'lucide-react';
import { UserProfile, UserRole } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface IdentityCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onSwitchUser: () => void;
  onSignOut: () => void;
}

export const IdentityCardModal: React.FC<IdentityCardModalProps> = ({
  isOpen,
  onClose,
  user,
  onSwitchUser,
  onSignOut,
}) => {
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [activeCardTab, setActiveCardTab] = useState<'card' | 'security'>('card');
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const sportConfig = SPORT_CONFIGS[user.sport] || SPORT_CONFIGS.soccer;

  const handleCopyId = () => {
    navigator.clipboard?.writeText(user.sportsIdNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyVpa = () => {
    if (user.upiVpa) {
      navigator.clipboard?.writeText(user.upiVpa);
      setCopiedVpa(true);
      setTimeout(() => setCopiedVpa(false), 2000);
    }
  };

  const handleDownloadPass = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#151C28] border border-[#283548] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-[#283548] flex items-center justify-between bg-[#101622]">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-black shadow-md"
              style={{ backgroundColor: sportConfig.accentColor, color: '#0B0F17' }}
            >
              {sportConfig.icon}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-black text-white">Digital Sports Accreditation & ID Pass</h2>
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Official tournament credential for stadium, pitch & sideline access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          
          {/* Holographic ID Pass Card */}
          <div className="relative rounded-2xl border-2 border-[#384964] p-5 overflow-hidden shadow-2xl bg-gradient-to-br from-[#182333] via-[#101724] to-[#0A0E17]">
            
            {/* Hologram Accent Glow */}
            <div 
              className="absolute -right-16 -top-16 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
              style={{ backgroundColor: sportConfig.accentColor }}
            />

            {/* Card Top Row: Brand & ID Number */}
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">⚡</span>
                <div>
                  <span className="text-xs font-black tracking-wider text-white uppercase block">
                    Apex Pitch Group Federation
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Global Athletics & Tournament Passport
                  </span>
                </div>
              </div>

              <div className="text-right">
                <button
                  onClick={handleCopyId}
                  className="flex items-center gap-1 text-[11px] font-mono font-bold text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/40 hover:bg-cyan-900/60 transition-colors cursor-pointer"
                >
                  <span>{user.sportsIdNumber}</span>
                  {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-cyan-400" />}
                </button>
                <span className="text-[9px] text-emerald-400 font-semibold block mt-0.5">● KYC VERIFIED</span>
              </div>
            </div>

            {/* Card Middle Row: Avatar, Identity Info & Dynamic QR */}
            <div className="py-4 flex flex-col sm:flex-row items-center sm:items-start gap-4">
              
              {/* Photo */}
              <div className="relative shrink-0">
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-white/20 shadow-lg"
                />
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-black p-1 rounded-full shadow-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Identity Details */}
              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
                  <h3 className="text-base font-black text-white">{user.name}</h3>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {user.role}
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-medium mt-0.5 flex items-center justify-center sm:justify-start gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{user.organizationName}</span>
                </p>

                <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 flex-wrap text-[11px]">
                  <span className="bg-[#151C28] px-2 py-0.5 rounded border border-[#283548] text-slate-300 font-semibold capitalize flex items-center gap-1">
                    {sportConfig.icon} {user.sport}
                  </span>
                  <span className="bg-[#151C28] px-2 py-0.5 rounded border border-[#283548] text-slate-300 font-semibold capitalize">
                    {user.tier === 'youth' ? '🛡️ Youth' : user.tier === 'school' ? '🎓 School' : '👑 Pro League'}
                  </span>
                  <span className="text-slate-400 font-mono text-[10px]">
                    Member since {user.memberSince}
                  </span>
                </div>
              </div>

              {/* Live Matchday Access QR Code */}
              <div className="shrink-0 bg-white p-2 rounded-xl text-center shadow-lg border border-slate-300">
                <div className="w-16 h-16 bg-slate-900 rounded-lg flex items-center justify-center text-cyan-400 font-mono text-[8px] p-1 text-center font-bold">
                  <QrCode className="w-12 h-12 text-white" />
                </div>
                <span className="text-[9px] font-bold text-slate-900 font-mono block mt-1">
                  PITCH PASS
                </span>
              </div>
            </div>

            {/* Card Bottom Row: Accreditation & Instant UPI Payout Handle */}
            <div className="pt-3 border-t border-slate-700/60 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between items-center text-slate-300 text-[11px]">
                <span className="text-slate-400">License / Credential:</span>
                <span className="text-emerald-300 truncate max-w-[240px] text-right font-medium">
                  {user.licenseOrCertificate || 'Apex Pitch Group Global Verified'}
                </span>
              </div>

              {user.upiVpa && (
                <div className="flex justify-between items-center text-slate-300 text-[11px]">
                  <span className="text-slate-400">Instant UPI VPA:</span>
                  <button
                    onClick={handleCopyVpa}
                    className="text-cyan-300 flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Zap className="w-3 h-3 fill-cyan-400 text-cyan-400" />
                    <span>{user.upiVpa}</span>
                    {copiedVpa && <Check className="w-3 h-3 text-emerald-400" />}
                  </button>
                </div>
              )}

              {user.emergencyContact && (
                <div className="flex justify-between items-center text-slate-400 text-[10px]">
                  <span>Emergency Clearance:</span>
                  <span className="text-slate-300">{user.emergencyContact}</span>
                </div>
              )}
            </div>

            {/* Barcode Strip */}
            <div className="mt-3 pt-2 border-t border-dashed border-slate-700/60 flex items-center justify-between text-slate-400 text-[10px] font-mono">
              <div className="tracking-widest opacity-60 font-bold">
                ||| | |||| | ||| ||||| || | |||| ||
              </div>
              <span className="text-[9px]">GATE RFID / NFC ACTIVE</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleDownloadPass}
              className="py-2.5 px-3 bg-[#101622] hover:bg-[#1E293B] border border-[#283548] rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isDownloading ? 'Exporting Pass...' : 'Save to Apple/Google Wallet'}</span>
            </button>

            <button
              onClick={onSwitchUser}
              className="py-2.5 px-3 bg-[#101622] hover:bg-[#1E293B] border border-[#283548] rounded-xl text-xs font-bold text-cyan-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Switch Identity / Role</span>
            </button>
          </div>

          {/* Bio & Role Privileges */}
          <div className="p-3 bg-[#101622] rounded-xl border border-[#283548] text-xs space-y-1.5">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              Identity Summary & Permissions:
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              {user.bio || 'Authorized member of Apex Pitch Group athletic network. Verified for match day rosters, digital scorekeeping, and instant financial transactions.'}
            </p>
          </div>

          {/* Sign Out Button */}
          <button
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out of this Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
