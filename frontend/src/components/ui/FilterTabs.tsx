import { cn } from '../../utils/cn';

interface FilterTabsProps {
  tabs: { label: string; value: string }[];
  activeTab: string;
  onChange: (value: string) => void;
}

const FilterTabs = ({ tabs, activeTab, onChange }: FilterTabsProps) => {
  return (
    <div className="flex gap-1 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            'h-10 whitespace-nowrap rounded-[var(--radius-sm)] px-4 text-sm font-medium transition-colors duration-200 ease-out',
            activeTab === tab.value
              ? 'bg-[var(--color-background)] text-[var(--color-text)]'
              : 'bg-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default FilterTabs;
