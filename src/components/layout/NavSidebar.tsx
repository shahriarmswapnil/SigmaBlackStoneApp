'use client';

export interface NavSidebarProps {
  activeWorkbookId: string;
  onSelect: (workbookId: string) => void;
}

const workbooks = [
  { id: 'spv-setup', name: 'New SPV Setup' },
  { id: 'blocker-allocation', name: 'Blocker Allocation' },
  { id: 'deal-allocation', name: 'Deal Allocation' },
  { id: 'investor-allocation', name: 'Investor Allocation' },
];

export function NavSidebar({ activeWorkbookId, onSelect }: NavSidebarProps) {
  return (
    <aside className="w-48 xl:w-64 min-h-screen bg-citco-navy flex flex-col shrink-0">
      {/* CITCO Branding */}
      <div className="px-4 xl:px-6 py-5 border-b border-white/10">
        <span className="text-lg xl:text-xl font-bold text-white tracking-wide">CITCO</span>
      </div>

      {/* Workbook list */}
      <nav className="flex-1 py-4">
        <ul className="space-y-1">
          {workbooks.map((workbook) => {
            const isActive = workbook.id === activeWorkbookId;
            return (
              <li key={workbook.id}>
                <button
                  onClick={() => onSelect(workbook.id)}
                  className={`w-full text-left px-4 xl:px-6 py-3 text-xs xl:text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white bg-white/10 border-l-4 border-citco-gold'
                      : 'text-white/70 hover:text-white hover:bg-white/5 border-l-4 border-transparent'
                  }`}
                >
                  {workbook.name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
