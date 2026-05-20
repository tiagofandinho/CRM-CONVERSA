import { ReactNode, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { navigate } from '@/hooks/useLocation';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [isPinned, setIsPinned] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar onNavigate={navigate} onPinnedChange={setIsPinned} />
      <Topbar isPinned={isPinned} />
      <main className={`transition-all duration-300 mt-16 p-8 ${isPinned ? 'ml-64' : 'ml-20'}`}>{children}</main>
    </div>
  );
}
