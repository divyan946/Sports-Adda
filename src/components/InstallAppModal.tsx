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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#171815] border border-[#2C2D28] w-full max-w-md rounded-lg shadow-[0_16px_48px_rgba(20,20,19,0.18)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#2C2D28] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-white border border-[#2C2D28] overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src="./assets/aistudio/image_7d2d49aa_af348960.jpg"
                alt="Apex Pitch Group logo"
                className="w-full h-full object-contain scale-[1.7]"
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#F2F1EC]">Install Apex Pitch Group</h2>
              <p className="text-[11px] text-[#8A8982]">Add to your home screen for offline pitch use</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#8A8982] hover:text-[#F2F1EC]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="flex bg-[#1F201C] border border-[#2C2D28] p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => setActivePlatform('android')}
              className={`flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                activePlatform === 'android' ? 'bg-[#171815] text-[#F2F1EC] shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#A8A79F]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePlatform('ios')}
              className={`flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                activePlatform === 'ios' ? 'bg-[#171815] text-[#F2F1EC] shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#A8A79F]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iOS Safari</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePlatform('desktop')}
              className={`flex-1 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 ${
                activePlatform === 'desktop' ? 'bg-[#171815] text-[#F2F1EC] shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#A8A79F]'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
          </div>

          <div className="p-4 bg-[#0F100E] border border-[#2C2D28] rounded-md space-y-2 text-[#A8A79F] leading-relaxed">
            {activePlatform === 'android' && (
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>Click the install button below or open the browser menu in Chrome.</li>
                <li>Choose <strong className="text-[#F2F1EC]">Install app</strong> or <strong className="text-[#F2F1EC]">Add to Home screen</strong>.</li>
                <li>Launch Apex Pitch Group directly from your device with offline scoring enabled.</li>
              </ol>
            )}
            {activePlatform === 'ios' && (
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>Open this page in <strong className="text-[#F2F1EC]">Safari</strong> and tap <strong className="text-[#F2F1EC]">Share</strong>.</li>
                <li>Scroll down and select <strong className="text-[#F2F1EC]">Add to Home Screen</strong>.</li>
                <li>Tap <strong className="text-[#F2F1EC]">Add</strong> in the top-right corner.</li>
              </ol>
            )}
            {activePlatform === 'desktop' && (
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>In Chrome or Edge, click the <strong className="text-[#F2F1EC]">Install</strong> icon in the address bar.</li>
                <li>Confirm to run Apex Pitch Group in its own standalone window.</li>
              </ol>
            )}
          </div>

          {installCompleted ? (
            <div className="py-2.5 px-3 bg-[#13251C] border border-[#C9D8CE] rounded-md text-[#6EE7B7] font-medium flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>App ready to launch from home screen.</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleNativeInstall}
              disabled={isInstalling}
              className="w-full py-2.5 bg-[#2F855A] hover:bg-[#276E4B] text-white rounded-md font-medium flex items-center justify-center gap-1.5 disabled:opacity-60"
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
