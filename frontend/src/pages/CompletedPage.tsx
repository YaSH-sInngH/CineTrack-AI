import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useMediaStore } from '../stores/mediaStore';
import { MediaCard, EmptyState, Spinner, FilterTabs } from '../components/ui';

const CompletedPage = () => {
  const navigate = useNavigate();
  const { completed, isLoading, loadCompleted } = useMediaStore();
  const [mediaType, setMediaType] = useState('all');

  useEffect(() => {
    loadCompleted(mediaType === 'all' ? undefined : mediaType);
  }, [loadCompleted, mediaType]);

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
          <CheckCircle2 size={20} className="text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold">Completed</h1>
          <p className="text-lg text-[var(--color-text-muted)]">{completed.length} titles</p>
        </div>
      </div>

      <div className="inline-flex rounded-[var(--radius)] bg-[var(--color-card)] p-1">
        <FilterTabs tabs={tabs} activeTab={mediaType} onChange={setMediaType} />
      </div>

      {completed.length === 0 ? (
        <EmptyState
          icon="*"
          title="No completed items yet"
          description="Mark items as completed by chatting with the AI or managing your lists."
          actionLabel="Open Chat"
          onAction={() => navigate('/chat')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {completed.map((item) => (
            <MediaCard key={item.id} userMedia={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CompletedPage;
