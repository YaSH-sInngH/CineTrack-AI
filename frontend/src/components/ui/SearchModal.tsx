import { useEffect, useRef, useState } from 'react';
import { useSearchStore } from '../../stores/searchStore';
import { X, Search, Loader2, Film, Tv, Star } from 'lucide-react';
import { cn } from '../../utils/cn';

const POSTER_BASE = 'https://image.tmdb.org/t/p/w92';

interface AddMenuProps {
  onAdd: (status: string) => void;
  onClose: () => void;
}

const AddMenu = ({ onAdd, onClose }: AddMenuProps) => {
  const statuses = [
    { label: '👀 Watching', value: 'watching' },
    { label: '✅ Completed', value: 'completed' },
    { label: '🔖 Watchlist', value: 'watchlist' },
    { label: '⭐ Favorite', value: 'favorite' },
  ];

  return (
    <div className="absolute right-0 top-10 z-50 bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg shadow-xl overflow-hidden min-w-[160px]">
      {statuses.map((s) => (
        <button
          key={s.value}
          onClick={() => {
            onAdd(s.value);
            onClose();
          }}
          className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-background)] transition-colors"
        >
          {s.label}
        </button>
      ))}
    </div>
  );
};

interface SearchResultItemProps {
  item: any;
  type: 'movie' | 'tv' | 'anime';
  onAdd: (type: 'movie' | 'tv' | 'anime', id: number, status: string) => void;
}

const SearchResultItem = ({ item, type, onAdd }: SearchResultItemProps) => {
  const [showMenu, setShowMenu] = useState(false);

  const title =
    type === 'movie' ? item.title :
    type === 'tv' ? item.name :
    item.title?.english || item.title?.romaji;

  const year =
    type === 'movie' ? item.release_date?.split('-')[0] :
    type === 'tv' ? item.first_air_date?.split('-')[0] :
    item.seasonYear;

  const poster =
    type === 'anime'
      ? item.coverImage?.medium
      : item.poster_path
      ? `${POSTER_BASE}${item.poster_path}`
      : null;

  const id = type === 'anime' ? item.id : item.id;

  return (
    <div className="flex items-center gap-3 p-3 hover:bg-[var(--color-background)] rounded-lg transition-colors group">
      {/* Poster */}
      <div className="flex-shrink-0 w-10 h-14 rounded overflow-hidden bg-[var(--color-background)]">
        {poster ? (
          <img src={poster} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xl">
            {type === 'movie' ? '🎬' : type === 'tv' ? '📺' : '🍿'}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm line-clamp-1">{title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {year && (
            <span className="text-xs text-[var(--color-text-muted)]">{year}</span>
          )}
          {item.vote_average && (
            <span className="text-xs text-[var(--color-text-muted)] flex items-center gap-0.5">
              <Star size={10} className="text-yellow-400" />
              {item.vote_average.toFixed(1)}
            </span>
          )}
          {item.averageScore && (
            <span className="text-xs text-[var(--color-text-muted)] flex items-center gap-0.5">
              <Star size={10} className="text-yellow-400" />
              {(item.averageScore / 10).toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* Add Button */}
      <div className="relative flex-shrink-0">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="px-3 py-1.5 text-xs bg-[var(--color-primary)] text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          + Add
        </button>
        {showMenu && (
          <AddMenu
            onAdd={(status) => onAdd(type, id, status)}
            onClose={() => setShowMenu(false)}
          />
        )}
      </div>
    </div>
  );
};

const SearchModal = () => {
  const {
    query, results, isSearching, isOpen,
    setQuery, search, closeSearch, addToList,
  } = useSearchStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          closeSearch();
        } else {
          useSearchStore.getState().openSearch();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeSearch]);

  // Debounced search
  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      search(value);
    }, 500);
  };

  const totalResults =
    results.movies.length + results.tvShows.length + results.anime.length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="modal-backdrop absolute inset-0"
        onClick={closeSearch}
      />

      {/* Modal */}
      <div className="search-modal-panel relative w-full max-w-2xl bg-[var(--color-card)] rounded-xl border border-[var(--color-border)] shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b border-[var(--color-border)]">
          {isSearching ? (
            <Loader2 size={20} className="text-[var(--color-text-muted)] animate-spin flex-shrink-0" />
          ) : (
            <Search size={20} className="text-[var(--color-text-muted)] flex-shrink-0" />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search movies, shows, anime..."
            className="search-modal-input flex-1 bg-transparent text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none text-base"
          />
          <button
            onClick={closeSearch}
            className="p-1.5 hover:bg-[var(--color-background)] rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {/* Empty State */}
          {!query && (
            <div className="py-12 text-center text-[var(--color-text-muted)]">
              <Search size={40} className="mx-auto mb-3 opacity-30" />
              <p>Search for movies, TV shows, or anime</p>
              <p className="text-xs mt-1">Press Esc to close</p>
            </div>
          )}

          {/* No Results */}
          {query && !isSearching && totalResults === 0 && (
            <div className="py-12 text-center text-[var(--color-text-muted)]">
              <p>No results found for "{query}"</p>
              <p className="text-xs mt-1">Try a different search term</p>
            </div>
          )}

          {/* Movies */}
          {results.movies.length > 0 && (
            <div className="p-3">
              <div className="flex items-center gap-2 mb-2 px-3">
                <Film size={14} className="text-[var(--color-text-muted)]" />
                <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Movies
                </span>
              </div>
              {results.movies.slice(0, 4).map((item) => (
                <SearchResultItem
                  key={item.id}
                  item={item}
                  type="movie"
                  onAdd={addToList}
                />
              ))}
            </div>
          )}

          {/* TV Shows */}
          {results.tvShows.length > 0 && (
            <div className={cn('p-3', results.movies.length > 0 && 'border-t border-[var(--color-border)]')}>
              <div className="flex items-center gap-2 mb-2 px-3">
                <Tv size={14} className="text-[var(--color-text-muted)]" />
                <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  TV Shows
                </span>
              </div>
              {results.tvShows.slice(0, 4).map((item) => (
                <SearchResultItem
                  key={item.id}
                  item={item}
                  type="tv"
                  onAdd={addToList}
                />
              ))}
            </div>
          )}

          {/* Anime */}
          {results.anime.length > 0 && (
            <div className={cn('p-3', (results.movies.length > 0 || results.tvShows.length > 0) && 'border-t border-[var(--color-border)]')}>
              <div className="flex items-center gap-2 mb-2 px-3">
                <span className="text-sm">🍿</span>
                <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Anime
                </span>
              </div>
              {results.anime.slice(0, 4).map((item) => (
                <SearchResultItem
                  key={item.id}
                  item={item}
                  type="anime"
                  onAdd={addToList}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span>
            {totalResults > 0
              ? `${totalResults} results found`
              : 'Start typing to search'}
          </span>
          <div className="flex items-center gap-3">
            <span>↵ to select</span>
            <span>Esc to close</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
