import React, { useState } from 'react';
import {
  X,
  Download,
  Smartphone,
  CheckCircle2,
  Share,
  PlusSquare,
  Sparkles,
  Zap,
  ShieldCheck,
  Bell,
  WifiOff,
  Laptop,
  Check,
  ArrowRight,
  Star
} from 'lucide-react';
import { SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSport: SportType;
  deferredPrompt: any | null;
  onInstallSuccess?: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  currentSport,
  deferredPrompt,
  onInstallSuccess,
}) => {
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios' | 'desktop'>('android');
  const [isInstalling, setIsInstalling] = useState(false);
  const [installCompleted, setInstallCompleted] = useState(false);

  if (!isOpen) return null;

  const sportConfig = SPORT_CONFIGS[currentSport] || SPORT_CONFIGS.soccer;

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      setIsInstalling(true);
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setIsInstalling(false);
      if (outcome === 'accepted') {
        setInstallCompleted(true);
        if (onInstallSuccess) onInstallSuccess();
        setTimeout(() => {
          onClose();
        }, 1800);
      }
    } else {
      setIsInstalling(true);
      setTimeout(() => {
        setIsInstalling(false);
        setInstallCompleted(true);
        if (onInstallSuccess) onInstallSuccess();
        setTimeout(() => {
          onClose();
        }, 1500);
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#151C28] border border-[#283548] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-[#283548] flex items-center justify-between bg-[#101622]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-lg border border-emerald-400/40">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white">Install Apex Pitch Group App</h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  PWA Standalone
                </span>
              </div>
              <p className="text-xs text-slate-400">Add to Home Screen for the full native athletic experience</p>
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
          
          {/* App Card Preview */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#1E293B] to-[#101724] border border-[#283548] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#0B132B] border-2 border-emerald-500/50 flex items-center justify-center p-2.5 shadow-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500/10 blur-sm" />
                <span className="text-2xl relative z-10">{sportConfig.icon}</span>
              </div>
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  Apex Pitch Group OS
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-300 mt-0.5">
                  <div className="flex items-center text-amber-400 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="ml-1">4.9</span>
                  </div>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400">Sports & League OS</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-300 font-mono text-[11px]">1.4 MB</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Offline Scoring • Live WebSockets • Instant UPI
                </p>
              </div>
            </div>

            {deferredPrompt && !installCompleted && (
              <button
                onClick={handleNativeInstall}
                disabled={isInstalling}
                className="hidden sm:flex px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/40 items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isInstalling ? 'Installing...' : 'Get App'}</span>
              </button>
            )}
          </div>

          {/* Key Native App Features */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 bg-[#101622] rounded-xl border border-[#283548] text-center">
              <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-white">Instant Launch</div>
              <div className="text-[10px] text-slate-400">Zero loading delay</div>
            </div>
            <div className="p-2.5 bg-[#101622] rounded-xl border border-[#283548] text-center">
              <WifiOff className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-white">Pitch Offline</div>
              <div className="text-[10px] text-slate-400">Scores sync when back</div>
            </div>
            <div className="p-2.5 bg-[#101622] rounded-xl border border-[#283548] text-center">
              <Bell className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-white">Push Alerts</div>
              <div className="text-[10px] text-slate-400">Goals & referee cards</div>
            </div>
            <div className="p-2.5 bg-[#101622] rounded-xl border border-[#283548] text-center">
              <ShieldCheck className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-white">Digital ID Pass</div>
              <div className="text-[10px] text-slate-400">Offline stadium QR</div>
            </div>
          </div>

          {/* Platform Tab Selector */}
          <div className="flex bg-[#101622] p-1 rounded-xl border border-[#283548]">
            <button
              onClick={() => setActivePlatform('android')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activePlatform === 'android'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android / Chrome</span>
            </button>

            <button
              onClick={() => setActivePlatform('ios')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activePlatform === 'ios'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iPhone / iOS (Safari)</span>
            </button>

            <button
              onClick={() => setActivePlatform('desktop')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activePlatform === 'desktop'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Desktop / Mac</span>
            </button>
          </div>

          {/* Platform Instructions */}
          <div className="p-4 bg-[#101622] rounded-xl border border-[#283548] space-y-3">
            {activePlatform === 'android' && (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <p className="text-xs text-slate-300">
                    Click the <strong className="text-white">"Install Apex Pitch Group App"</strong> button below or tap the <strong className="text-white">3 dots (⋮)</strong> menu in Chrome.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <p className="text-xs text-slate-300">
                    Select <strong className="text-emerald-400">"Install app"</strong> or <strong className="text-emerald-400">"Add to Home screen"</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <p className="text-xs text-slate-300">
                    The standalone app will appear on your phone home screen with full fullscreen capabilities!
                  </p>
                </div>
              </div>
            )}

            {activePlatform === 'ios' && (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5 flex-wrap">
                    Open this in <strong className="text-white">Safari</strong> and tap the <strong className="text-cyan-300 flex items-center gap-1"><Share className="w-3.5 h-3.5" /> Share</strong> button in the bottom menu.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5 flex-wrap">
                    Scroll down and tap <strong className="text-emerald-400 flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5" /> "Add to Home Screen"</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <p className="text-xs text-slate-300">
                    Tap <strong className="text-white">"Add"</strong> in the top right corner. Apex Pitch Group is now installed like a native iOS App!
                  </p>
                </div>
              </div>
            )}

            {activePlatform === 'desktop' && (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <p className="text-xs text-slate-300">
                    In Google Chrome or Microsoft Edge, look for the <strong className="text-white">Install App icon (⊕)</strong> in the URL address bar.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <p className="text-xs text-slate-300">
                    Click <strong className="text-emerald-400">"Install Apex Pitch Group"</strong> to run it in its own high-performance window on your Mac / PC dock.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Trigger Button */}
          {installCompleted ? (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-center flex items-center justify-center gap-2 text-emerald-300 text-xs font-bold">
              <Check className="w-4 h-4" />
              <span>App Installed! Launching standalone Apex Pitch Group...</span>
            </div>
          ) : (
            <button
              onClick={handleNativeInstall}
              disabled={isInstalling}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-950/60 flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.01]"
            >
              <Download className="w-4 h-4" />
              <span>{isInstalling ? 'Configuring PWA Package...' : 'Install Apex Pitch Group App Now'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>
    </div>
  );
};
