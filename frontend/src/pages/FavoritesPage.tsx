import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useMediaStore } from '../stores/mediaStore';
import { MediaCard, EmptyState, Spinner, FilterTabs } from '../components/ui';

const FavoritesPage = () => {
  const navigate = useNavigate();
  const { favorites, isLoading, loadFavorites } = useMediaStore();
  const [mediaType, setMediaType] = useState('all');

  useEffect(() => {
    loadFavorites(mediaType === 'all' ? undefined : mediaType);
  }, [loadFavorites, mediaType]);

  const tabs = [
    { label: 'All', value: 'all' },
    { label: 'Movies', value: 'movie' },
    { label: 'TV Series', value: 'tv' },
    { label: 'Anime', value: 'anime' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[hsl(var(--primary)/0.12)]">
          <Heart size={20} className="text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold">Favorites</h1>
          <p className="text-lg text-[var(--color-text-muted)]">{favorites.length} titles</p>
        </div>
      </div>

      <div className="inline-flex rounded-[var(--radius)] bg-[var(--color-card)] p-1">
        <FilterTabs tabs={tabs} activeTab={mediaType} onChange={setMediaType} />
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          icon="<3"
          title="No favorites yet"
          description="Mark your favorite movies, shows, and anime."
          actionLabel="Browse Lists"
          onAction={() => navigate('/completed')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {favorites.map((item) => (
            <MediaCard key={item.id} userMedia={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
