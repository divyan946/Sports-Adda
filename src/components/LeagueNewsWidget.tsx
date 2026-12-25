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
    <section className="bg-white border border-[#E2E1DB] rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E1DB] flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#141413]">Announcements &amp; Alerts</h2>
          <p className="text-xs text-[#575652]">Recent league dispatches and pitch safety notices</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSendInstantAlert}
            className="text-xs font-medium text-[#B91C1C] hover:underline whitespace-nowrap"
          >
            Test safety alert
          </button>
          <button
            type="button"
            onClick={onOpenNewsHub}
            className="text-xs font-medium text-[#14532D] hover:underline flex items-center gap-0.5 whitespace-nowrap"
          >
            <span>All posts</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#E2E1DB]">
        {news.slice(0, 4).map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={onOpenNewsHub}
            className={`p-5 text-left hover:bg-[#F5F5F0]/60 transition-colors flex flex-col justify-between gap-3 ${
              idx % 2 === 1 ? 'md:border-l border-[#E2E1DB]' : ''
            } ${idx >= 2 ? 'md:border-t border-[#E2E1DB]' : ''}`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={
                    item.priority === 'urgent'
                      ? 'text-[#B91C1C] font-semibold uppercase tracking-wide text-[11px]'
                      : item.priority === 'high'
                      ? 'text-[#B45309] font-semibold uppercase tracking-wide text-[11px]'
                      : 'text-[#787771] capitalize'
                  }
                >
                  {item.priority === 'urgent' ? 'Urgent' : item.priority === 'high' ? 'Priority' : item.category.replace('_', ' ')}
                </span>
                <span className="text-[#787771] font-mono text-[11px]">{item.publishedAt}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#141413] leading-snug line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-[#575652] line-clamp-2 leading-relaxed">{item.summary}</p>
            </div>
            <div className="text-[11px] text-[#787771] flex items-center justify-between">
              <span>{item.author}</span>
              <span className="font-mono tabular-nums">{item.engagement.views.toLocaleString()} views</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
