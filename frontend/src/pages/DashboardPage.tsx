import { useAuthStore } from '../stores/authStore';
import { Button, Card } from '../components/ui';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)] p-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">🎬 Media Tracker</h1>
              <p className="text-[var(--color-text-muted)] mt-1">
                Welcome back, {user?.name}!
              </p>
            </div>
            <Button variant="ghost" onClick={handleLogout}>
              Logout
            </Button>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-[var(--color-background)] rounded-lg border border-[var(--color-border)]">
              <h3 className="font-semibold mb-2">✅ Authentication Working!</h3>
              <p className="text-sm text-[var(--color-text-muted)]">
                You're logged in as <strong>{user?.email}</strong>
              </p>
            </div>

            <div className="p-4 bg-[var(--color-background)] rounded-lg border border-[var(--color-border)]">
              <h3 className="font-semibold mb-2">🚀 Coming Next:</h3>
              <ul className="text-sm text-[var(--color-text-muted)] space-y-1">
                <li>• Chat interface with AI agent</li>
                <li>• Media tracking (watching, completed, watchlist)</li>
                <li>• Search movies, shows, and anime</li>
                <li>• Personalized recommendations</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;