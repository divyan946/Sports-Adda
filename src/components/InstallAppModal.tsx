import React, { useState } from 'react';
import { X, Download, Smartphone, Laptop, Check } from 'lucide-react';
import { SportType } from '../types';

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
  deferredPrompt,
  onInstallSuccess,
}) => {
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios' | 'desktop'>('android');
  const [isInstalling, setIsInstalling] = useState(false);
  const [installCompleted, setInstallCompleted] = useState(false);

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      setIsInstalling(true);
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setIsInstalling(false);
      if (outcome === 'accepted') {
        setInstallCompleted(true);
        if (onInstallSuccess) onInstallSuccess();
        setTimeout(() => onClose(), 1400);
      }
    } else {
      setIsInstalling(true);
      setTimeout(() => {
        setIsInstalling(false);
        setInstallCompleted(true);
        if (onInstallSuccess) onInstallSuccess();
        setTimeout(() => onClose(), 1200);
      }, 800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/45">
      <div className="bg-white border border-[#E2E1DB] w-full max-w-md rounded-lg shadow-[0_16px_48px_rgba(20,20,19,0.18)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E1DB] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#141413]">Install Apex Pitch Group</h2>
            <p className="text-[11px] text-[#787771]">Add to your home screen for offline pitch use</p>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#787771] hover:text-[#141413]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="flex bg-[#EFEFE9] border border-[#E2E1DB] p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => setActivePlatform('android')}
              className={`flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                activePlatform === 'android' ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#575652]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePlatform('ios')}
              className={`flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                activePlatform === 'ios' ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#575652]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iOS Safari</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePlatform('desktop')}
              className={`flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                activePlatform === 'desktop' ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#575652]'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
          </div>

          <div className="p-4 bg-[#F5F5F0] border border-[#E2E1DB] rounded-md space-y-2 text-[#575652] leading-relaxed">
            {activePlatform === 'android' && (
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>Click the install button below or open the browser menu in Chrome.</li>
                <li>Choose <strong className="text-[#141413]">Install app</strong> or <strong className="text-[#141413]">Add to Home screen</strong>.</li>
                <li>Launch Apex Pitch Group directly from your device with offline scoring enabled.</li>
              </ol>
            )}
            {activePlatform === 'ios' && (
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>Open this page in <strong className="text-[#141413]">Safari</strong> and tap <strong className="text-[#141413]">Share</strong>.</li>
                <li>Scroll down and select <strong className="text-[#141413]">Add to Home Screen</strong>.</li>
                <li>Tap <strong className="text-[#141413]">Add</strong> in the top-right corner.</li>
              </ol>
            )}
            {activePlatform === 'desktop' && (
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>In Chrome or Edge, click the <strong className="text-[#141413]">Install</strong> icon in the address bar.</li>
                <li>Confirm to run Apex Pitch Group in its own standalone window.</li>
              </ol>
            )}
          </div>

          {installCompleted ? (
            <div className="py-2.5 px-3 bg-[#EEF5F0] border border-[#C9D8CE] rounded-md text-[#14532D] font-medium flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>App ready to launch from home screen.</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleNativeInstall}
              disabled={isInstalling}
              className="w-full py-2.5 bg-[#14532D] hover:bg-[#166534] text-white rounded-md font-medium flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{isInstalling ? 'Preparing...' : 'Install app'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
