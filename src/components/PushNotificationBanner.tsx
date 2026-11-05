import React from 'react';
import { Bell, AlertTriangle, X } from 'lucide-react';

interface PushNotificationBannerProps {
  title: string;
  message: string;
  onDismiss: () => void;
}

export const PushNotificationBanner: React.FC<PushNotificationBannerProps> = ({
  title,
  message,
  onDismiss,
}) => {
  return (
    <div className="fixed top-16 right-4 z-50 max-w-sm w-full bg-[#151C28]/95 backdrop-blur-md border border-amber-500/50 rounded-2xl p-4 shadow-2xl animate-in slide-in-from-top-4 duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                LEAGUE BROADCAST
              </span>
              <span className="text-[10px] text-slate-500">• Just now</span>
            </div>
            <h4 className="text-xs font-bold text-white mt-0.5">{title}</h4>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
