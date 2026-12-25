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
    <div className="fixed top-16 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-[#171815] border border-[#3E4039] rounded-lg p-3.5 shadow-[0_8px_24px_rgba(20,20,19,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Bell className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-semibold text-[#F2F1EC]">{title}</h4>
            <p className="text-xs text-[#A8A79F] mt-0.5 leading-relaxed">{message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-[#8A8982] hover:text-[#F2F1EC] p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
