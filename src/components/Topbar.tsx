import { Search, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { NotificationCenter } from './NotificationCenter';

interface TopbarProps {
  isPinned?: boolean;
}

export function Topbar({ isPinned = false }: TopbarProps) {
  const { profile, signOut } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className={`fixed top-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 transition-all duration-300 ${isPinned ? 'left-64' : 'left-20'}`}>
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Buscar conversas, contatos, campanhas..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <NotificationCenter />

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 px-3 py-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <div className="w-8 h-8 bg-[#155B9C] text-white rounded-full flex items-center justify-center font-medium">
              {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || 'U'}
            </div>
            <div className="text-left">
              <div className="text-sm font-medium text-slate-900">
                {profile?.full_name || 'Usuário'}
              </div>
              <div className="text-xs text-slate-500 capitalize">{profile?.role || 'attendant'}</div>
            </div>
            <ChevronDown size={16} className="text-slate-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-2">
              <div className="px-4 py-2 border-b border-slate-200">
                <div className="text-sm font-medium text-slate-900">{profile?.full_name}</div>
                <div className="text-xs text-slate-500">{profile?.email}</div>
              </div>
              <button
                onClick={() => signOut()}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
