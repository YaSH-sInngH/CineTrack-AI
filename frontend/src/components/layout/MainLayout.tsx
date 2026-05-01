import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import Sidebar from './Sidebar';
import SearchModal from '../ui/SearchModal';
import { useSearchStore } from '../../stores/searchStore';
import { useAuthStore } from '../../stores/authStore';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { openSearch } = useSearchStore();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <SearchModal />

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 lg:px-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="rounded-[var(--radius)] p-2 text-[var(--color-text-muted)] transition-colors duration-200 ease-out hover:bg-[var(--color-secondary)] hover:text-[var(--color-text)]"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-4">
              <button
                onClick={openSearch}
                className="rounded-[var(--radius)] p-2 text-[var(--color-text-muted)] transition-colors duration-200 ease-out hover:bg-[var(--color-secondary)] hover:text-[var(--color-text)]"
                aria-label="Open search"
              >
                <Search size={20} />
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--primary)/0.14)] text-sm font-semibold text-[var(--color-primary)]">
                {(user?.name?.slice(0, 2) || 'AJ').toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
