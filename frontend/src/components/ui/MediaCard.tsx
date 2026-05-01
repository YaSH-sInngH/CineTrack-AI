import { useState } from 'react';
import { Star } from 'lucide-react';
import type { UserMedia } from '../../types';
import { cn } from '../../utils/cn';
import MediaDetailModal from './MediaDetailModal';

interface MediaCardProps {
  userMedia: UserMedia;
}

const MediaCard = ({ userMedia }: MediaCardProps) => {
  const [showModal, setShowModal] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const { media, status, rating, currentSeason, currentEpisode } = userMedia;

  const statusColors = {
    watching: 'bg-[var(--color-primary)]',
    completed: 'bg-[var(--color-success)]',
    watchlist: 'bg-[var(--color-accent)]',
    dropped: 'bg-[var(--color-error)]',
    on_hold: 'bg-[var(--color-text-muted)]',
    favorite: 'bg-[var(--color-primary)]',
  };

  const statusLabels = {
    watching: 'Watching',
    completed: 'Completed',
    watchlist: 'Watchlist',
    dropped: 'Dropped',
    on_hold: 'On Hold',
    favorite: 'Favorite',
  };

  return (
    <>
      <div
        onClick={() => setShowModal(true)}
        className="group relative cursor-pointer overflow-hidden rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-secondary)] transition-all duration-150 ease-out hover:border-[hsl(var(--primary)/0.3)] hover:shadow-[0_0_16px_hsl(217_91%_60%_/_0.05)]"
      >
        <div className="relative aspect-[2/3] bg-[var(--color-secondary)]">
          {media.posterUrl && !imageFailed ? (
            <img
              src={media.posterUrl}
              alt={media.title}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-4xl text-[var(--color-text-muted)]">
              {media.mediaType === 'movie' ? 'MOV' : media.mediaType === 'tv' ? 'TV' : 'ANM'}
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[hsl(var(--background)/0.9)] via-[hsl(var(--background)/0.2)] to-transparent opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100" />

          <div className="absolute right-2 top-2 rounded-md border border-[hsl(var(--border)/0.7)] bg-[hsl(var(--background)/0.8)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text)] backdrop-blur-sm">
            {media.mediaType}
          </div>

          <div
            className={cn(
              'absolute left-2 top-2 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-background)]',
              statusColors[status]
            )}
          >
            {statusLabels[status]}
          </div>

          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100">
            <span className="rounded-md bg-[hsl(var(--background)/0.75)] px-2 py-1 text-xs font-medium text-[var(--color-text)]">
              View Details
            </span>
          </div>
        </div>

        <div className="space-y-1 p-3">
          <h3 className="line-clamp-2 text-sm font-semibold leading-tight">{media.title}</h3>

          {currentSeason && currentEpisode && (
            <p className="text-xs text-[var(--color-text-muted)]">
              S{currentSeason}E{currentEpisode}
            </p>
          )}

          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--color-text-muted)]">{media.releaseYear || '--'}</span>
            {rating ? (
              <span className="inline-flex items-center gap-1 font-medium">
                <Star size={12} className="text-[#f4c95d]" />
                {rating}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {showModal && (
        <MediaDetailModal
          userMedia={userMedia}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

export default MediaCard;
