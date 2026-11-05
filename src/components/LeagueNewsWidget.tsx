import React from 'react';
import { Megaphone, AlertTriangle, Bell, Clock, Eye, ChevronRight, Send } from 'lucide-react';
import { NewsItem, OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface LeagueNewsWidgetProps {
  news: NewsItem[];
  currentSport: SportType;
  currentTier: OrgTier;
  onOpenNewsHub: () => void;
  onSendInstantAlert: () => void;
}

export const LeagueNewsWidget: React.FC<LeagueNewsWidgetProps> = ({
  news,
  currentSport,
  currentTier,
  onOpenNewsHub,
  onSendInstantAlert,
}) => {
  const sportConfig = SPORT_CONFIGS[currentSport];

  return (
    <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Megaphone className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Real-Time News & League Feed</h3>
            <p className="text-xs text-slate-400">Live announcements, schedule changes, & urgent weather alerts</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onSendInstantAlert}
            className="px-3 py-1.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Broadcast Push</span>
          </button>
          <button
            onClick={onOpenNewsHub}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold"
          >
            <span>All Posts</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* News List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {news.slice(0, 4).map((item) => {
          const isUrgent = item.priority === 'urgent';
          const isHigh = item.priority === 'high';

          return (
            <div
              key={item.id}
              className="bg-[#101622] rounded-xl border border-[#283548] p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors group cursor-pointer"
              onClick={onOpenNewsHub}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {isUrgent && (
                      <span className="bg-red-500/20 text-red-400 border border-red-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> URGENT ALERT
                      </span>
                    )}
                    {isHigh && (
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        HIGH PRIORITY
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-slate-400 capitalize">
                      {item.category.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.publishedAt}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-200 group-hover:text-white line-clamp-2 leading-snug">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#283548]/70 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-medium text-slate-300">By {item.author}</span>
                <div className="flex items-center gap-2 text-slate-500">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {item.engagement.views}
                  </span>
                  {item.hasPushSent && (
                    <span className="text-emerald-400 font-semibold">Push Sent ✓</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
