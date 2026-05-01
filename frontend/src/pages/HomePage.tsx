import { useEffect } from 'react';
import { Card, Button, Spinner } from '../components/ui';
import { MessageSquare, Tv, TrendingUp, CheckCircle, Bookmark, Film } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useMediaStore } from '../stores/mediaStore';

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { stats, loadStats, isLoading } = useMediaStore();

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const quickActions = [
    {
      icon: MessageSquare,
      title: 'Start Chatting',
      description: 'Talk to the AI about what you\'re watching',
      action: () => navigate('/chat'),
    },
    {
      icon: Tv,
      title: 'Currently Watching',
      description: 'View and update your watching progress',
      action: () => navigate('/watching'),
    },
    {
      icon: TrendingUp,
      title: 'View Stats',
      description: 'See your watching statistics and trends',
      action: () => navigate('/stats'),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome Section */}
      <div className="py-8">
        <h1 className="text-4xl font-bold mb-3">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-xl text-[var(--color-text-muted)]">
          What would you like to do today?
        </p>
      </div>

      {/* Live Stats Row */}
      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner size="md" />
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: stats.total, icon: Film, color: 'text-[var(--color-primary)]' },
            { label: 'Watching', value: stats.watching, icon: Tv, color: 'text-[var(--color-primary)]' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'text-[var(--color-success)]' },
            { label: 'Watchlist', value: stats.watchlist, icon: Bookmark, color: 'text-[var(--color-accent)]' },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index}>
                <div className="flex items-center gap-3">
                  <Icon size={20} className={stat.color} />
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{stat.label}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickActions.map((action, index) => (
          <Card key={index} hover onClick={action.action}>
            <div className="text-center space-y-4 py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--color-background)]">
                <action.icon size={32} className="text-[var(--color-primary)]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  {action.description}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Getting Started */}
      <Card>
        <h2 className="text-2xl font-bold mb-6">🚀 Getting Started</h2>
        <div className="space-y-6">
          {[
            {
              step: 1,
              title: 'Chat with the AI',
              desc: 'Tell the AI what you\'re watching or ask for recommendations. It will automatically track everything for you!',
            },
            {
              step: 2,
              title: 'Manage Your Lists',
              desc: 'Browse your watching, completed, and watchlist. Track your progress and rate what you\'ve seen.',
            },
            {
              step: 3,
              title: 'Get Personalized Recommendations',
              desc: 'The AI learns your taste and suggests movies, shows, and anime you\'ll love!',
            },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center font-bold text-sm">
                {item.step}
              </div>
              <div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-[var(--color-text-muted)]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
          <Button variant="primary" className="w-full" onClick={() => navigate('/chat')}>
            Start Chatting Now 💬
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default HomePage;