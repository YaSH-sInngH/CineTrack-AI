import { useEffect, useState } from 'react';
import { XCircle } from 'lucide-react';
import { useMediaStore } from '../stores/mediaStore';
import { MediaCard, EmptyState, Spinner, FilterTabs } from '../components/ui';

const DroppedPage = () => {
  const { dropped, isLoading, loadDropped } = useMediaStore();
  const [mediaType, setMediaType] = useState('all');

  useEffect(() => {
    loadDropped(mediaType === 'all' ? undefined : mediaType);
  }, [loadDropped, mediaType]);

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
          <XCircle size={20} className="text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold">Dropped</h1>
          <p className="text-lg text-[var(--color-text-muted)]">{dropped.length} titles</p>
        </div>
      </div>

      <div className="inline-flex rounded-[var(--radius)] bg-[var(--color-card)] p-1">
        <FilterTabs tabs={tabs} activeTab={mediaType} onChange={setMediaType} />
      </div>

      {dropped.length === 0 ? (
        <EmptyState
          icon="x"
          title="No dropped items"
          description="You have not dropped anything yet."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {dropped.map((item) => (
            <MediaCard key={item.id} userMedia={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DroppedPage;
