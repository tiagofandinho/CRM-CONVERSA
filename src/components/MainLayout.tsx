import { ReactNode, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { navigate } from '../hooks/useLocation';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarState, setSidebarState] = useState({ isExpanded: false, isPinned: false });

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar onNavigate={navigate} onStateChange={setSidebarState} />
      <Topbar isPinned={sidebarState.isPinned} />
      <main className={`transition-all duration-300 mt-16 p-8 ${sidebarState.isPinned ? 'ml-64' : 'ml-20'}`}>{children}</main>
    </div>
  );
}
