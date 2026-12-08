import { Menu, Plus } from 'lucide-react';
import type { ActiveView } from './Sidebar';

interface TopBarProps {
  activeView: ActiveView;
  onOpenMobileMenu: () => void;
  onStartNewInquiry: () => void;
}

const VIEW_LABELS: Record<ActiveView, string> = {
  finder: 'Problem Finder',
  departments: 'Departments',
  knowledge: 'Knowledge Base',
  history: 'Saved Guidance',
};

export function TopBar({
  activeView,
  onOpenMobileMenu,
  onStartNewInquiry,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-10 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-400 hidden sm:inline whitespace-nowrap shrink-0">
            CampusAssist
          </span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 truncate">
            {VIEW_LABELS[activeView]}
          </span>
        </nav>
      </div>

      <button
        type="button"
        onClick={onStartNewInquiry}
        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 active:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>New inquiry</span>
      </button>
    </header>
  );
}
