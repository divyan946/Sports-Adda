import React from 'react';
import { ChevronRight } from 'lucide-react';
import { NewsItem, OrgTier, SportType } from '../types';

interface LeagueNewsWidgetProps {
  news: NewsItem[];
  currentSport: SportType;
  currentTier: OrgTier;
  onOpenNewsHub: () => void;
  onSendInstantAlert: () => void;
}

export const LeagueNewsWidget: React.FC<LeagueNewsWidgetProps> = ({
  news,
  onOpenNewsHub,
  onSendInstantAlert,
}) => {
  return (
    <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-[#2C2D28] flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#F2F1EC]">Announcements &amp; Alerts</h2>
          <p className="text-xs text-[#A8A79F]">Recent league dispatches and pitch safety notices</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSendInstantAlert}
            className="text-xs font-medium text-[#FCA5A5] hover:underline whitespace-nowrap"
          >
            Test safety alert
          </button>
          <button
            type="button"
            onClick={onOpenNewsHub}
            className="text-xs font-medium text-[#6EE7B7] hover:underline flex items-center gap-0.5 whitespace-nowrap"
          >
            <span>All posts</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#2C2D28]">
        {news.slice(0, 4).map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={onOpenNewsHub}
            className={`p-5 text-left hover:bg-[#1F201C]/70 transition-colors flex flex-col justify-between gap-3 ${
              idx % 2 === 1 ? 'md:border-l border-[#2C2D28]' : ''
            } ${idx >= 2 ? 'md:border-t border-[#2C2D28]' : ''}`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={
                    item.priority === 'urgent'
                      ? 'text-[#FCA5A5] font-semibold uppercase tracking-wide text-[11px]'
                      : item.priority === 'high'
                      ? 'text-[#FBBF24] font-semibold uppercase tracking-wide text-[11px]'
                      : 'text-[#8A8982] capitalize'
                  }
                >
                  {item.priority === 'urgent' ? 'Urgent' : item.priority === 'high' ? 'Priority' : item.category.replace('_', ' ')}
                </span>
                <span className="text-[#8A8982] font-mono text-[11px]">{item.publishedAt}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#F2F1EC] leading-snug line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-[#A8A79F] line-clamp-2 leading-relaxed">{item.summary}</p>
            </div>
            <div className="text-[11px] text-[#8A8982] flex items-center justify-between">
              <span>{item.author}</span>
              <span className="font-mono tabular-nums">{item.engagement.views.toLocaleString()} views</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
