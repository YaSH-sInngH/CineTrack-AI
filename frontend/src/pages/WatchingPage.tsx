import { useEffect, useState } from 'react';
import { Eye, Play } from 'lucide-react';
import { useMediaStore } from '../stores/mediaStore';
import { EmptyState, Spinner, FilterTabs } from '../components/ui';

const WatchingPage = () => {
  const { watching, isLoading, loadWatching } = useMediaStore();
  const [mediaType, setMediaType] = useState('all');

  useEffect(() => {
    loadWatching(mediaType === 'all' ? undefined : mediaType);
  }, [loadWatching, mediaType]);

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
          <Eye size={20} className="text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold">Currently Watching</h1>
          <p className="text-lg text-[var(--color-text-muted)]">{watching.length} in progress</p>
        </div>
      </div>

      <div className="inline-flex rounded-[var(--radius)] bg-[var(--color-card)] p-1">
        <FilterTabs tabs={tabs} activeTab={mediaType} onChange={setMediaType} />
      </div>

      {watching.length === 0 ? (
        <EmptyState
          icon="o"
          title="Not watching anything yet"
          description="Start tracking from chat or add items from search."
        />
      ) : (
        <div className="space-y-4">
          {watching.map((item) => {
            const totalEpisodes = item.media.totalEpisodes || 0;
            const watchedEpisodes = item.watchedEpisodes ?? item.currentEpisode ?? 0;
            const safeWatchedEpisodes =
              totalEpisodes > 0 ? Math.min(watchedEpisodes, totalEpisodes) : watchedEpisodes;
            const percent =
              totalEpisodes > 0 ? Math.round((safeWatchedEpisodes / totalEpisodes) * 100) : null;

            return (
              <div
                key={item.id}
                className="rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-card)] p-4"
              >
                <div className="flex items-start gap-4">
                  <div className="h-32 w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-secondary)]">
                    {item.media.posterUrl ? (
                      <img src={item.media.posterUrl} alt={item.media.title} className="h-full w-full object-cover" />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-semibold">{item.media.title}</h3>
                        <p className="text-lg text-[var(--color-text-muted)]">
                          {(item.media.genres || []).slice(0, 2).join(' / ') || 'No genres'}
                        </p>
                        {item.currentSeason && (
                          <p className="text-lg text-[var(--color-text-muted)]">
                            Season {item.currentSeason}, Episode {item.currentEpisode || 1}
                          </p>
                        )}
                      </div>
                      <button className="inline-flex h-10 items-center gap-2 rounded-[var(--radius)] bg-[hsl(var(--primary)/0.12)] px-4 text-sm font-medium text-[var(--color-primary)]">
                        <Play size={14} />
                        Continue
                      </button>
                    </div>

                    <p className="text-lg text-[var(--color-text-muted)]">
                      {safeWatchedEpisodes} / {totalEpisodes || '?'} episodes
                    </p>

                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-[var(--color-secondary)]">
                        <div
                          className="h-1.5 rounded-full bg-[var(--color-primary)] transition-all duration-300"
                          style={{ width: `${Math.min(percent ?? 0, 100)}%` }}
                        />
                      </div>
                      <p className="text-right text-lg font-semibold text-[var(--color-primary)]">
                        {percent === null ? '-' : `${percent}%`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WatchingPage;
