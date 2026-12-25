import React, { useState } from 'react';
import { X, QrCode, Download, Copy, Check, RefreshCw, LogOut } from 'lucide-react';
import { UserProfile } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';
import { Avatar } from './Avatar';

interface IdentityCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onSwitchUser: () => void;
  onSignOut: () => void;
}

const TIER_TEXT: Record<UserProfile['tier'], string> = {
  youth: 'Youth League',
  school: 'School Dept',
  pro: 'Pro Club',
};

export const IdentityCardModal: React.FC<IdentityCardModalProps> = ({
  isOpen,
  onClose,
  user,
  onSwitchUser,
  onSignOut,
}) => {
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const sportConfig = SPORT_CONFIGS[user.sport] || SPORT_CONFIGS.soccer;

  const handleCopyId = () => {
    navigator.clipboard?.writeText(user.sportsIdNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleCopyVpa = () => {
    if (!user.upiVpa) return;
    navigator.clipboard?.writeText(user.upiVpa);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 1800);
  };

  const handleDownloadPass = () => {
    setIsDownloading(true);
    setTimeout(() => setIsDownloading(false), 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#171815] border border-[#2C2D28] w-full max-w-md rounded-lg shadow-[0_16px_48px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-3.5 border-b border-[#2C2D28] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#F2F1EC]">Digital Sports ID</h2>
            <p className="text-[11px] text-[#8A8982]">Venue accreditation and gate pass</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#8A8982] hover:text-[#F2F1EC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Clean printed-pass card */}
          <div className="rounded-lg border border-[#3E4039] bg-[#0B0C0A] text-white p-5 space-y-4">
            <div className="flex items-start justify-between border-b border-[#2C2D28] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-white border border-[#2C2D28] overflow-hidden shrink-0 flex items-center justify-center">
                  <img
                    src="./assets/aistudio/image_7d2d49aa_af348960.jpg"
                    alt="Apex Pitch Group logo"
                    className="w-full h-full object-contain scale-[1.7]"
                  />
                </div>
                <div>
                  <p className="font-display text-lg font-bold tracking-wider uppercase leading-none">
                    Apex Pitch Group
                  </p>
                  <p className="text-[11px] text-[#A8A7A0] mt-1">Official Credential</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="flex items-center gap-1.5 text-[11px] font-mono text-[#E7E5DF] hover:text-white"
              >
                <span>{user.sportsIdNumber}</span>
                {copiedId ? <Check className="w-3 h-3 text-[#86EFAC]" /> : <Copy className="w-3 h-3 text-[#A8A7A0]" />}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar name={user.name} size="lg" tone="pitch" className="border-white/20" />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-white truncate">{user.name}</h3>
                  <p className="text-xs text-[#A8A7A0] capitalize">
                    {user.role} · {TIER_TEXT[user.tier]}
                  </p>
                  <p className="text-[11px] text-[#A8A7A0] truncate mt-0.5">{sportConfig.name}</p>
                </div>
              </div>
              <div className="bg-[#171815] p-1.5 rounded shrink-0">
                <QrCode className="w-11 h-11 text-[#F2F1EC]" />
              </div>
            </div>

            <div className="pt-3 border-t border-[#2C2D28] space-y-1.5 text-[11px]">
              <div className="flex justify-between gap-3">
                <span className="text-[#A8A7A0]">Organization</span>
                <span className="text-white text-right truncate">{user.organizationName}</span>
              </div>
              {user.upiVpa && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#A8A7A0]">UPI handle</span>
                  <button
                    type="button"
                    onClick={handleCopyVpa}
                    className="font-mono text-[#E7E5DF] hover:text-white flex items-center gap-1"
                  >
                    <span>{user.upiVpa}</span>
                    {copiedVpa && <Check className="w-3 h-3 text-[#86EFAC]" />}
                  </button>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-[#A8A7A0]">Member since</span>
                <span className="font-mono text-[#E7E5DF]">{user.memberSince}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadPass}
              className="py-2 px-3 rounded-md bg-[#171815] hover:bg-[#1F201C] border border-[#2C2D28] text-xs font-medium text-[#F2F1EC] flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#A8A79F]" />
              <span>{isDownloading ? 'Exporting...' : 'Save pass'}</span>
            </button>
            <button
              type="button"
              onClick={onSwitchUser}
              className="py-2 px-3 rounded-md bg-[#171815] hover:bg-[#1F201C] border border-[#2C2D28] text-xs font-medium text-[#F2F1EC] flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#A8A79F]" />
              <span>Switch account</span>
            </button>
          </div>

          {user.bio && (
            <p className="text-xs text-[#A8A79F] leading-relaxed border-t border-[#2C2D28] pt-3">
              {user.bio}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="w-full py-2 rounded-md border border-[#2C2D28] hover:bg-[#2D1616] hover:border-[#7F1D1D] text-xs font-medium text-[#FCA5A5] flex items-center justify-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
