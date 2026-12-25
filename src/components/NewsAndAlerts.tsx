import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { NewsItem, OrgTier, SportType } from '../types';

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

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;

    const newItem: NewsItem = {
      id: `news-${Date.now()}`,
      title: newTitle.trim(),
      summary: newSummary.trim(),
      category: newCategory,
      priority: newPriority,
      sport: currentSport,
      tier: currentTier,
      author: 'League Operations Desk',
      publishedAt: 'Just now',
      readTime: '1 min read',
      coverImage: '',
      hasPushSent: sendPushWithPost,
      engagement: { views: 1, likes: 0 },
    };

    onPublishNews(newItem);
    if (sendPushWithPost) {
      onSendInstantAlert(newItem.title, newItem.summary);
    }

    setIsPublishModalOpen(false);
    setNewTitle('');
    setNewSummary('');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#8A8982] font-medium">Communications</p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#F2F1EC]">
            Newsroom &amp; Alerts
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsPublishModalOpen(true)}
          className="px-4 py-2 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-medium flex items-center gap-1.5 w-fit"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New announcement</span>
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {news.map((item) => (
          <article
            key={item.id}
            className="bg-[#171815] border border-[#2C2D28] rounded-lg p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs gap-2">
                <span
                  className={
                    item.priority === 'urgent'
                      ? 'text-[#FCA5A5] font-semibold uppercase tracking-wide text-[11px]'
                      : item.priority === 'high'
                      ? 'text-[#FBBF24] font-semibold uppercase tracking-wide text-[11px]'
                      : 'text-[#8A8982] capitalize'
                  }
                >
                  {item.priority === 'urgent'
                    ? 'Urgent notice'
                    : item.priority === 'high'
                    ? 'Priority'
                    : item.category.replace('_', ' ')}
                </span>
                <span className="font-mono text-[11px] text-[#8A8982]">{item.publishedAt}</span>
              </div>
              <h2 className="text-base font-semibold text-[#F2F1EC] leading-snug">{item.title}</h2>
              <p className="text-xs text-[#A8A79F] leading-relaxed">{item.summary}</p>
            </div>

            <div className="pt-3 border-t border-[#2C2D28] flex items-center justify-between text-xs text-[#8A8982]">
              <span>{item.author}</span>
              <span className="font-mono tabular-nums">
                {item.engagement.views.toLocaleString()} views
                {item.hasPushSent ? ' · Alert sent' : ''}
              </span>
            </div>
          </article>
        ))}
      </section>

      {isPublishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#171815] border border-[#2C2D28] rounded-lg w-full max-w-lg p-6 space-y-4 shadow-[0_16px_48px_rgba(20,20,19,0.16)]">
            <div className="flex items-center justify-between border-b border-[#2C2D28] pb-3">
              <h3 className="text-sm font-semibold text-[#F2F1EC]">Publish announcement</h3>
              <button
                type="button"
                onClick={() => setIsPublishModalOpen(false)}
                className="text-[#8A8982] hover:text-[#F2F1EC] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[#A8A79F] font-medium block">Headline</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as NewsItem['category'])}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    <option value="league_alert">League alert</option>
                    <option value="tournament">Tournament</option>
                    <option value="academic">Academic</option>
                    <option value="pro_scouting">Performance</option>
                    <option value="general">General</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[#A8A79F] font-medium block">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'normal' | 'high' | 'urgent')}
                    className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">Priority</option>
                    <option value="urgent">Urgent safety</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#A8A79F] font-medium block">Details</label>
                <textarea
                  rows={4}
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full bg-[#171815] border border-[#2C2D28] rounded-md px-3 py-2 text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
                />
              </div>

              <label className="flex items-center gap-2 text-[#A8A79F]">
                <input
                  type="checkbox"
                  checked={sendPushWithPost}
                  onChange={(e) => setSendPushWithPost(e.target.checked)}
                  className="accent-[#34D399]"
                />
                <span>Show banner alert immediately after publishing</span>
              </label>

              <div className="pt-3 border-t border-[#2C2D28] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-[#2C2D28] text-[#A8A79F] hover:text-[#F2F1EC] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white font-medium"
                >
                  Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
