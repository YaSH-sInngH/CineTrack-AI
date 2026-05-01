import { useState } from 'react';
import { X, Star, Calendar, Tv, Film, CheckCircle, Bookmark, XCircle, Heart } from 'lucide-react';
import type { UserMedia } from '../../types';
import Button from './Button';
import { useMediaStore } from '../../stores/mediaStore';
import { toast } from '../../utils/toast';
import { cn } from '../../utils/cn';

interface MediaDetailModalProps {
  userMedia: UserMedia;
  onClose: () => void;
}

const STATUS_OPTIONS = [
  { value: 'watching', label: 'Watching', icon: Tv, color: 'text-[var(--color-primary)]' },
  { value: 'completed', label: 'Completed', icon: CheckCircle, color: 'text-[var(--color-success)]' },
  { value: 'watchlist', label: 'Watchlist', icon: Bookmark, color: 'text-[var(--color-accent)]' },
  { value: 'favorite', label: 'Favorite', icon: Heart, color: 'text-yellow-400' },
  { value: 'dropped', label: 'Dropped', icon: XCircle, color: 'text-[var(--color-error)]' },
];

const MediaDetailModal = ({ userMedia, onClose }: MediaDetailModalProps) => {
  const { media, status, rating, currentSeason, currentEpisode } = userMedia;
  const { updateStatus } = useMediaStore();

  const [selectedStatus, setSelectedStatus] = useState(status);
  const [selectedRating, setSelectedRating] = useState(rating || 0);
  const [season, setSeason] = useState(currentSeason || 1);
  const [episode, setEpisode] = useState(currentEpisode || 1);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateStatus(media.id, selectedStatus, {
        rating: selectedRating || undefined,
        currentSeason: media.mediaType !== 'movie' ? season : undefined,
        currentEpisode: media.mediaType !== 'movie' ? episode : undefined,
      });
      toast.success('Updated successfully!');
      onClose();
    } catch (error) {
      toast.error('Failed to update');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div
        className="modal-backdrop absolute inset-0"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="media-detail-modal-panel relative w-full max-w-lg bg-[var(--color-card)] rounded-xl border border-[var(--color-border)] shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 hover:bg-[var(--color-background)] rounded-lg transition-colors"
        >
          <X size={20} />
        </button>

        {/* Header with poster */}
        <div className="flex gap-4 p-6 pb-4">
          {/* Poster */}
          <div className="flex-shrink-0 w-24 h-36 rounded-lg overflow-hidden bg-[var(--color-background)]">
            {media.posterUrl ? (
              <img
                src={media.posterUrl}
                alt={media.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                {media.mediaType === 'movie' ? '🎬' : media.mediaType === 'tv' ? '📺' : '🍿'}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="media-detail-flex-main flex-1 min-w-0 pt-1">
            <h2 className="font-bold text-xl leading-tight mb-2">{media.title}</h2>

            <div className="flex flex-wrap gap-2 mb-3">
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-[var(--color-background)] rounded text-xs capitalize">
                {media.mediaType === 'movie' ? (
                  <Film size={12} />
                ) : (
                  <Tv size={12} />
                )}
                {media.mediaType}
              </span>
              {media.releaseYear && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-[var(--color-background)] rounded text-xs">
                  <Calendar size={12} />
                  {media.releaseYear}
                </span>
              )}
              {media.totalSeasons && (
                <span className="px-2 py-1 bg-[var(--color-background)] rounded text-xs">
                  {media.totalSeasons} seasons
                </span>
              )}
              {media.totalEpisodes && (
                <span className="px-2 py-1 bg-[var(--color-background)] rounded text-xs">
                  {media.totalEpisodes} eps
                </span>
              )}
            </div>

            {/* Genres */}
            {media.genres?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {media.genres.slice(0, 4).map((genre) => (
                  <span
                    key={genre}
                    className="px-2 py-0.5 bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded text-xs"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 space-y-5">
          {/* Status Selection */}
          <div>
            <label className="block text-sm font-medium mb-3 text-[var(--color-text-muted)]">
              Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    onClick={() => setSelectedStatus(option.value as any)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 text-sm font-medium transition-all',
                      selectedStatus === option.value
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text)]'
                        : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/50'
                    )}
                  >
                    <Icon size={16} className={selectedStatus === option.value ? option.color : 'text-[var(--color-text-muted)]'} />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress (for shows/anime) */}
          {media.mediaType !== 'movie' && (
            <div>
              <label className="block text-sm font-medium mb-3 text-[var(--color-text-muted)]">
                Progress
              </label>
              <div className="flex gap-3">
                {media.totalSeasons && media.totalSeasons > 1 && (
                  <div className="flex-1">
                    <label className="block text-xs text-[var(--color-text-muted)] mb-1">
                      Season
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={media.totalSeasons || 99}
                      value={season}
                      onChange={(e) => setSeason(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--color-background)] border-2 border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none text-sm"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <label className="block text-xs text-[var(--color-text-muted)] mb-1">
                    Episode
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={media.totalEpisodes || 9999}
                    value={episode}
                    onChange={(e) => setEpisode(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--color-background)] border-2 border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium mb-3 text-[var(--color-text-muted)]">
              Rating
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                <button
                  key={value}
                  onClick={() => setSelectedRating(selectedRating === value ? 0 : value)}
                  className={cn(
                    'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
                    selectedRating >= value
                      ? 'bg-yellow-400 text-black'
                      : 'bg-[var(--color-background)] text-[var(--color-text-muted)] hover:bg-yellow-400/20'
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
            {selectedRating > 0 && (
              <p className="text-xs text-center mt-2 text-[var(--color-text-muted)]">
                {selectedRating <= 3 && '😕 Not great'}
                {selectedRating >= 4 && selectedRating <= 6 && '😐 It was okay'}
                {selectedRating >= 7 && selectedRating <= 8 && '😊 Pretty good!'}
                {selectedRating >= 9 && '🤩 Amazing!'}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleSave}
              isLoading={isSaving}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaDetailModal;
