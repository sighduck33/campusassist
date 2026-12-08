import {
  BookOpen,
  Building2,
  Clock,
  Compass,
  Info,
  X,
} from 'lucide-react';

export type ActiveView = 'finder' | 'departments' | 'knowledge' | 'history';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  savedCount: number;
  departmentCount: number;
  faqCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAssumptions: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  savedCount,
  departmentCount,
  faqCount,
  mobileOpen,
  onCloseMobile,
  onOpenAssumptions,
}: SidebarProps) {
  const navItems: Array<{
    id: ActiveView;
    label: string;
    icon: typeof Compass;
    count?: number;
  }> = [
    { id: 'finder', label: 'Problem Finder', icon: Compass },
    { id: 'departments', label: 'Departments', icon: Building2, count: departmentCount },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen, count: faqCount },
    { id: 'history', label: 'Saved Guidance', icon: Clock, count: savedCount },
  ];

  const handleNav = (id: ActiveView) => {
    onSelectView(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <button
          type="button"
          onClick={() => handleNav('finder')}
          className="text-left font-semibold tracking-tight text-slate-900 text-lg whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          CampusAssist
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-blue-700' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`text-xs font-mono tabular-nums shrink-0 ${
                    isActive ? 'text-blue-700' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4 space-y-2.5">
        <p className="text-xs leading-relaxed text-slate-500">
          Directory contacts and room numbers are illustrative demo data. General
          procedures are clearly labeled.
        </p>
        <button
          type="button"
          onClick={() => {
            onOpenAssumptions();
            onCloseMobile();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap"
        >
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Data &amp; assumptions</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-64">
        {content}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
