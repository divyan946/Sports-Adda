import React from 'react';
import { Bell, X } from 'lucide-react';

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
    <div className="fixed top-16 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-white border border-[#CECCC4] rounded-lg p-3.5 shadow-[0_8px_24px_rgba(20,20,19,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Bell className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-semibold text-[#141413]">{title}</h4>
            <p className="text-xs text-[#575652] mt-0.5 leading-relaxed">{message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-[#787771] hover:text-[#141413] p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
