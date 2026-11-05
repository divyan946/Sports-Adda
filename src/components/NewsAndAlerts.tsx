import React, { useState } from 'react';
import { 
  Megaphone, 
  Bell, 
  Send, 
  AlertTriangle, 
  Eye, 
  Heart, 
  Share2, 
  Plus, 
  CheckCircle2, 
  Radio,
  Clock,
  User
} from 'lucide-react';
import { NewsItem, OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface NewsAndAlertsProps {
  news: NewsItem[];
  currentSport: SportType;
  currentTier: OrgTier;
  onPublishNews: (item: NewsItem) => void;
  onSendInstantAlert: (title: string, message: string) => void;
}

export const NewsAndAlerts: React.FC<NewsAndAlertsProps> = ({
  news,
  currentSport,
  currentTier,
  onPublishNews,
  onSendInstantAlert,
}) => {
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newPriority, setNewPriority] = useState<'normal' | 'high' | 'urgent'>('normal');
  const [newCategory, setNewCategory] = useState<NewsItem['category']>('league_alert');
  const [sendPushWithPost, setSendPushWithPost] = useState(true);

  const sportConfig = SPORT_CONFIGS[currentSport];

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newSummary) return;

    const newItem: NewsItem = {
      id: `news-${Date.now()}`,
      title: newTitle,
      summary: newSummary,
      category: newCategory,
      priority: newPriority,
      sport: currentSport,
      tier: currentTier,
      author: 'League Operations Hub',
      publishedAt: 'Just now',
      readTime: '1 min read',
      coverImage: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=600&auto=format&fit=crop&q=80',
      hasPushSent: sendPushWithPost,
      engagement: { views: 1, likes: 0 },
    };

    onPublishNews(newItem);
    if (sendPushWithPost) {
      onSendInstantAlert(newTitle, newSummary);
    }

    setIsPublishModalOpen(false);
    setNewTitle('');
    setNewSummary('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Controls */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-black text-white">
              League Newsroom, Announcements & Real-Time Push Engine
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time subscriber broadcast feeds, urgent field safety sirens & club newsletters
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPublishModalOpen(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Announcement</span>
          </button>
        </div>
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {news.map((item) => {
          const isUrgent = item.priority === 'urgent';
          const isHigh = item.priority === 'high';

          return (
            <div
              key={item.id}
              className="bg-[#151C28] rounded-2xl border border-[#283548] overflow-hidden shadow-lg flex flex-col justify-between hover:border-slate-600 transition-colors"
            >
              <div>
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-44 object-cover border-b border-[#283548]"
                />
                
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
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
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        {item.category.replace('_', ' ')}
                      </span>
                    </div>

                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.publishedAt}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-white leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="p-5 pt-3 border-t border-[#283548] flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  {item.author}
                </span>

                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Eye className="w-3.5 h-3.5" /> {item.engagement.views}
                  </span>
                  {item.hasPushSent && (
                    <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Push Broadcasted
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Publish Announcement Modal */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151C28] border border-[#283548] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#283548] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-400" />
                <span>Create League Announcement</span>
              </h3>
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublish} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-400 block font-semibold mb-1">Headline / Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Schedule Update or Weather Protocol..."
                  className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  >
                    <option value="league_alert">League Alert</option>
                    <option value="tournament">Tournament & Playoffs</option>
                    <option value="academic">Academic / School</option>
                    <option value="pro_scouting">Pro Performance</option>
                    <option value="general">General News</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block font-semibold mb-1">Priority Level</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent Safety Siren</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block font-semibold mb-1">Full Summary & Instructions</label>
                <textarea
                  rows={4}
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Provide detailed instructions for coaches, parents, and players..."
                  className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="push-check"
                  checked={sendPushWithPost}
                  onChange={(e) => setSendPushWithPost(e.target.checked)}
                  className="rounded text-emerald-500 bg-[#101622] border-[#283548]"
                />
                <label htmlFor="push-check" className="text-xs text-slate-300 font-medium">
                  Dispatch instant Web Push notification to all active mobile devices
                </label>
              </div>

              <div className="pt-3 border-t border-[#283548] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish & Broadcast</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
