import { useEffect } from 'react';
import { useMediaStore } from '../stores/mediaStore';
import { Card, Spinner } from '../components/ui';
import { Tv, CheckCircle, Bookmark, XCircle, Star, Film } from 'lucide-react';

const StatsPage = () => {
  const { stats, loadStats, isLoading } = useMediaStore();

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Tracked',
      value: stats.total,
      icon: Film,
      color: 'text-[var(--color-primary)]',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Watching',
      value: stats.watching,
      icon: Tv,
      color: 'text-[var(--color-primary)]',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle,
      color: 'text-[var(--color-success)]',
      bg: 'bg-green-500/10',
    },
    {
      label: 'Watchlist',
      value: stats.watchlist,
      icon: Bookmark,
      color: 'text-[var(--color-accent)]',
      bg: 'bg-amber-500/10',
    },
    {
      label: 'Favorites',
      value: stats.favorites,
      icon: Star,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
    },
    {
      label: 'Dropped',
      value: stats.dropped,
      icon: XCircle,
      color: 'text-[var(--color-error)]',
      bg: 'bg-red-500/10',
    },
  ];

  // Calculate percentages for progress bars
  const total = stats.total || 1;
  const progressData = [
    {
      label: 'Watching',
      value: stats.watching,
      percent: Math.round((stats.watching / total) * 100),
      color: 'bg-[var(--color-primary)]',
    },
    {
      label: 'Completed',
      value: stats.completed,
      percent: Math.round((stats.completed / total) * 100),
      color: 'bg-[var(--color-success)]',
    },
    {
      label: 'Watchlist',
      value: stats.watchlist,
      percent: Math.round((stats.watchlist / total) * 100),
      color: 'bg-[var(--color-accent)]',
    },
    {
      label: 'Dropped',
      value: stats.dropped,
      percent: Math.round((stats.dropped / total) * 100),
      color: 'bg-[var(--color-error)]',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Your Stats 📊</h1>
        <p className="text-[var(--color-text-muted)]">
          Overview of your media tracking activity
        </p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${stat.bg}`}>
                  <Icon size={24} className={stat.color} />
                </div>
                <div>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {stat.label}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Progress Breakdown */}
      <Card>
        <h2 className="text-xl font-semibold mb-6">Breakdown</h2>
        <div className="space-y-5">
          {progressData.map((item, index) => (
            <div key={index}>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">{item.label}</span>
                <span className="text-[var(--color-text-muted)]">
                  {item.value} ({item.percent}%)
                </span>
              </div>
              <div className="w-full bg-[var(--color-background)] rounded-full h-3">
                <div
                  className={`${item.color} h-3 rounded-full transition-all duration-700`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Completion Rate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold mb-4">Completion Rate</h2>
          <div className="flex items-center justify-center py-6">
            <div className="relative w-36 h-36">
              {/* Circle background */}
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 144 144">
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="12"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  fill="none"
                  stroke="var(--color-success)"
                  strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 60}`}
                  strokeDashoffset={`${2 * Math.PI * 60 * (1 - (stats.completed / total))}`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">
                  {Math.round((stats.completed / total) * 100)}%
                </span>
                <span className="text-xs text-[var(--color-text-muted)]">Completed</span>
              </div>
            </div>
          </div>
          <p className="text-center text-sm text-[var(--color-text-muted)]">
            {stats.completed} out of {stats.total} completed
          </p>
        </Card>

        {/* Summary Card */}
        <Card>
          <h2 className="text-xl font-semibold mb-4">Summary</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-primary)]" />
                <span className="text-sm">Currently Watching</span>
              </div>
              <span className="font-semibold">{stats.watching}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-success)]" />
                <span className="text-sm">Completed</span>
              </div>
              <span className="font-semibold">{stats.completed}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[var(--color-accent)]" />
                <span className="text-sm">In Watchlist</span>
              </div>
              <span className="font-semibold">{stats.watchlist}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <span className="text-sm">Favorites</span>
              </div>
              <span className="font-semibold">{stats.favorites}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Motivational message */}
      <Card>
        <div className="text-center py-4">
          {stats.total === 0 && (
            <p className="text-[var(--color-text-muted)]">
              Start tracking by chatting with the AI! 🎬
            </p>
          )}
          {stats.total > 0 && stats.total < 10 && (
            <p className="text-[var(--color-text-muted)]">
              Great start! You've tracked {stats.total} items. Keep it up! 🚀
            </p>
          )}
          {stats.total >= 10 && stats.total < 50 && (
            <p className="text-[var(--color-text-muted)]">
              You're on a roll! {stats.total} items tracked. 🎯
            </p>
          )}
          {stats.total >= 50 && (
            <p className="text-[var(--color-text-muted)]">
              Incredible! {stats.total} items tracked. You're a true media enthusiast! 🏆
            </p>
          )}
        </div>
      </Card>
    </div>
  );
};

export default StatsPage;