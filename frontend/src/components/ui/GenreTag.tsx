import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

interface GenreTagProps {
  genre: string;
  onRemove?: (genre: string) => void;
  variant?: 'default' | 'liked' | 'disliked';
}

const GenreTag = ({ genre, onRemove, variant = 'default' }: GenreTagProps) => {
  const variants = {
    default: 'bg-[hsl(var(--primary)/0.2)] text-[var(--color-primary)] border-[hsl(var(--primary)/0.3)]',
    liked: 'bg-green-500/10 text-green-400 border-green-500/30',
    disliked: 'bg-red-500/10 text-red-400 border-red-500/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium',
        variants[variant]
      )}
    >
      {genre}
      {onRemove && (
        <button
          onClick={() => onRemove(genre)}
          className="hover:opacity-70 transition-opacity ml-1"
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
};

export default GenreTag;
