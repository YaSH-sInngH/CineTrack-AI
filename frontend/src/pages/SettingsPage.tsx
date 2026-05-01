import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import { userService } from '../services/user.service';
import { Card, Button, Input, Spinner } from '../components/ui';
import GenreTag from '../components/ui/GenreTag';
import { toast } from '../utils/toast';
import type { UserPreferences } from '../types';
import { useNavigate } from 'react-router-dom';
import { Trash2, LogOut, User, Heart, ThumbsDown, Settings } from 'lucide-react';

const POPULAR_GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Fantasy', 'Horror', 'Mystery',
  'Romance', 'Sci-Fi', 'Thriller', 'Western',
];

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { clearHistory } = useChatStore();

  const [preferences, setPreferences] = useState<UserPreferences>({
    preferredGenres: [],
    dislikedGenres: [],
    prefersAnime: false,
    prefersMovies: false,
    prefersSeries: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newLikedGenre, setNewLikedGenre] = useState('');
  const [newDislikedGenre, setNewDislikedGenre] = useState('');

  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const prefs = await userService.getPreferences();
        if (prefs) setPreferences(prefs);
      } catch (error) {
        console.error('Failed to load preferences:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPreferences();
  }, []);

  const handleSavePreferences = async () => {
    setIsSaving(true);
    try {
      await userService.updatePreferences(preferences);
      toast.success('Preferences saved successfully! 🎯');
    } catch (error) {
      toast.error('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const addLikedGenre = (genre: string) => {
    const trimmed = genre.trim();
    if (!trimmed) return;
    if (preferences.preferredGenres.includes(trimmed)) {
      toast.warning('Genre already added!');
      return;
    }
    setPreferences((prev) => ({
      ...prev,
      preferredGenres: [...prev.preferredGenres, trimmed],
    }));
    setNewLikedGenre('');
  };

  const removeLikedGenre = (genre: string) => {
    setPreferences((prev) => ({
      ...prev,
      preferredGenres: prev.preferredGenres.filter((g) => g !== genre),
    }));
  };

  const addDislikedGenre = (genre: string) => {
    const trimmed = genre.trim();
    if (!trimmed) return;
    if (preferences.dislikedGenres.includes(trimmed)) {
      toast.warning('Genre already added!');
      return;
    }
    setPreferences((prev) => ({
      ...prev,
      dislikedGenres: [...prev.dislikedGenres, trimmed],
    }));
    setNewDislikedGenre('');
  };

  const removeDislikedGenre = (genre: string) => {
    setPreferences((prev) => ({
      ...prev,
      dislikedGenres: prev.dislikedGenres.filter((g) => g !== genre),
    }));
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Are you sure? This will clear all your chat history.')) return;
    await clearHistory();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings ⚙️</h1>
        <p className="text-[var(--color-text-muted)]">
          Manage your account and preferences
        </p>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-center gap-4 mb-4">
          <User size={20} className="text-[var(--color-primary)]" />
          <h2 className="text-xl font-semibold">Profile</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-2xl font-bold">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-lg">{user?.name}</h3>
            <p className="text-[var(--color-text-muted)]">{user?.email}</p>
          </div>
        </div>
      </Card>

      {/* Media Preferences */}
      <Card>
        <div className="flex items-center gap-4 mb-6">
          <Settings size={20} className="text-[var(--color-primary)]" />
          <h2 className="text-xl font-semibold">Media Preferences</h2>
        </div>

        {/* Media Type Toggles */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-[var(--color-text-muted)] mb-3">
            I prefer watching:
          </h3>
          <div className="flex flex-wrap gap-3">
            {[
              { label: '🎬 Movies', key: 'prefersMovies' },
              { label: '📺 TV Series', key: 'prefersSeries' },
              { label: '🍿 Anime', key: 'prefersAnime' },
            ].map((option) => (
              <button
                key={option.key}
                onClick={() =>
                  setPreferences((prev) => ({
                    ...prev,
                    [option.key]: !prev[option.key as keyof UserPreferences],
                  }))
                }
                className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                  preferences[option.key as keyof UserPreferences]
                    ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-white'
                    : 'bg-transparent border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-primary)]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Liked Genres */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Heart size={16} className="text-[var(--color-success)]" />
            <h3 className="text-sm font-medium">Genres I Love</h3>
          </div>

          {/* Quick add from popular genres */}
          <div className="flex flex-wrap gap-2 mb-3">
            {POPULAR_GENRES.filter(
              (g) => !preferences.preferredGenres.includes(g)
            ).map((genre) => (
              <button
                key={genre}
                onClick={() => addLikedGenre(genre)}
                className="px-3 py-1 rounded-full text-xs border border-[var(--color-border)] hover:border-green-500 hover:text-green-400 transition-colors"
              >
                + {genre}
              </button>
            ))}
          </div>

          {/* Current liked genres */}
          {preferences.preferredGenres.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {preferences.preferredGenres.map((genre) => (
                <GenreTag
                  key={genre}
                  genre={genre}
                  variant="liked"
                  onRemove={removeLikedGenre}
                />
              ))}
            </div>
          )}

          {/* Custom genre input */}
          <div className="flex gap-2">
            <Input
              placeholder="Add custom genre..."
              value={newLikedGenre}
              onChange={(e) => setNewLikedGenre(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addLikedGenre(newLikedGenre);
                }
              }}
            />
            <Button
              variant="secondary"
              onClick={() => addLikedGenre(newLikedGenre)}
              disabled={!newLikedGenre.trim()}
            >
              Add
            </Button>
          </div>
        </div>

        {/* Disliked Genres */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <ThumbsDown size={16} className="text-[var(--color-error)]" />
            <h3 className="text-sm font-medium">Genres I Dislike</h3>
          </div>

          {/* Quick add from popular genres */}
          <div className="flex flex-wrap gap-2 mb-3">
            {POPULAR_GENRES.filter(
              (g) =>
                !preferences.dislikedGenres.includes(g) &&
                !preferences.preferredGenres.includes(g)
            ).map((genre) => (
              <button
                key={genre}
                onClick={() => addDislikedGenre(genre)}
                className="px-3 py-1 rounded-full text-xs border border-[var(--color-border)] hover:border-red-500 hover:text-red-400 transition-colors"
              >
                + {genre}
              </button>
            ))}
          </div>

          {/* Current disliked genres */}
          {preferences.dislikedGenres.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {preferences.dislikedGenres.map((genre) => (
                <GenreTag
                  key={genre}
                  genre={genre}
                  variant="disliked"
                  onRemove={removeDislikedGenre}
                />
              ))}
            </div>
          )}

          {/* Custom genre input */}
          <div className="flex gap-2">
            <Input
              placeholder="Add custom genre..."
              value={newDislikedGenre}
              onChange={(e) => setNewDislikedGenre(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addDislikedGenre(newDislikedGenre);
                }
              }}
            />
            <Button
              variant="danger"
              onClick={() => addDislikedGenre(newDislikedGenre)}
              disabled={!newDislikedGenre.trim()}
            >
              Add
            </Button>
          </div>
        </div>

        {/* Save Button */}
        <Button
          variant="primary"
          className="w-full"
          onClick={handleSavePreferences}
          isLoading={isSaving}
        >
          Save Preferences
        </Button>
      </Card>

      {/* Danger Zone */}
      <Card>
        <h2 className="text-xl font-semibold mb-6 text-[var(--color-error)]">
          Danger Zone
        </h2>

        <div className="space-y-4">
          {/* Clear Chat History */}
          <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--color-border)]">
            <div>
              <h3 className="font-medium">Clear Chat History</h3>
              <p className="text-sm text-[var(--color-text-muted)]">
                Remove all your AI conversations
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={handleClearHistory}
            >
              <Trash2 size={16} className="mr-2" />
              Clear
            </Button>
          </div>

          {/* Logout */}
          <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--color-border)]">
            <div>
              <h3 className="font-medium">Logout</h3>
              <p className="text-sm text-[var(--color-text-muted)]">
                Sign out of your account
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-[var(--color-error)] hover:bg-red-500/10"
            >
              <LogOut size={16} className="mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;