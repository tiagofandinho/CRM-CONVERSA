import { useState } from 'react';
import { LayoutDashboard, Inbox, Users, GitBranch, Package, Target, Zap, BarChart3, Plug, UserCog, Code, Palette, Settings, Scale, Pin, PinOff, Briefcase, ChevronDown, ChevronRight, Columns2 as Columns, Calendar, FileText, MessageSquare, Bot, Bell, Workflow } from 'lucide-react';
import { useLocation } from '../hooks/useLocation';

interface SidebarProps {
  onNavigate: (path: string) => void;
  onStateChange?: (state: { isExpanded: boolean; isPinned: boolean }) => void;
}

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  {
    icon: Briefcase,
    label: 'CRM',
    path: '/crm',
    children: [
      { icon: Columns, label: 'Pipeline', path: '/crm' },
      { icon: Zap, label: 'Automacoes', path: '/crm/workflows' },
      { icon: BarChart3, label: 'Relatorios', path: '/crm/reports' },
      { icon: Settings, label: 'Configuracoes', path: '/crm/settings' }
    ]
  },
  {
    icon: MessageSquare,
    label: 'Atendimento',
    path: '/inbox',
    children: [
      { icon: Inbox, label: 'Inbox', path: '/inbox' },
      { icon: GitBranch, label: 'Fluxos', path: '/flows' },
      { icon: Bot, label: 'Automacoes', path: '/automation' },
      { icon: Bell, label: 'Notificacoes', path: '/inbox/notifications' }
    ]
  },
  { icon: Users, label: 'Contatos', path: '/contacts' },
  { icon: Package, label: 'Templates', path: '/templates' },
  { icon: Target, label: 'Campanhas', path: '/campaigns' },
  { icon: BarChart3, label: 'Relatorios', path: '/reports' },
  { icon: Plug, label: 'Integracoes', path: '/integrations' },
  { icon: UserCog, label: 'Equipe', path: '/team' },
  { icon: Code, label: 'API', path: '/api' },
  { icon: Palette, label: 'White Label', path: '/white-label' },
  { icon: Settings, label: 'Configuracoes', path: '/settings' },
];

export function Sidebar({ onNavigate, onStateChange }: SidebarProps) {
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const shouldExpand = isExpanded || isPinned;

  const handleStateChange = (expanded: boolean, pinned: boolean) => {
    setIsExpanded(expanded);
    setIsPinned(pinned);
    onStateChange?.({ isExpanded: expanded, isPinned: pinned });
  };

  const toggleSubmenu = (path: string) => {
    setExpandedMenus(prev =>
      prev.includes(path)
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  };

  const isMenuActive = (item: MenuItem): boolean => {
    if (location === item.path) return true;
    if (item.children) {
      return item.children.some(child => location === child.path || location.startsWith(child.path + '/'));
    }
    return location.startsWith(item.path + '/');
  };

  const isChildActive = (path: string): boolean => {
    return location === path || location.startsWith(path + '/');
  };

  const renderMenuItem = (item: MenuItem, isChild = false) => {
    const Icon = item.icon;
    const isActive = isChild ? isChildActive(item.path) : isMenuActive(item);
    const hasChildren = item.children && item.children.length > 0;
    const isSubmenuExpanded = expandedMenus.includes(item.path);

    return (
      <li key={item.path} className={!shouldExpand && !isChild ? 'w-full flex justify-center' : 'w-full'}>
        <button
          onClick={() => {
            if (hasChildren && shouldExpand) {
              toggleSubmenu(item.path);
            } else {
              onNavigate(item.path);
            }
          }}
          className={`
            flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all w-full
            ${isChild ? 'pl-10 py-2' : ''}
            ${
              isActive && !hasChildren
                ? 'bg-[#155B9C] text-white shadow-md'
                : isActive && hasChildren
                ? 'bg-blue-50 text-[#155B9C]'
                : 'text-slate-700 hover:bg-slate-100'
            }
          `}
          title={!shouldExpand ? item.label : ''}
        >
          <Icon size={isChild ? 16 : 20} className="flex-shrink-0" />
          {shouldExpand && (
            <>
              <span className={`font-medium truncate flex-1 text-left ${isChild ? 'text-sm' : ''}`}>
                {item.label}
              </span>
              {hasChildren && (
                isSubmenuExpanded
                  ? <ChevronDown size={16} className="flex-shrink-0" />
                  : <ChevronRight size={16} className="flex-shrink-0" />
              )}
            </>
          )}
        </button>

        {hasChildren && shouldExpand && isSubmenuExpanded && (
          <ul className="mt-1 space-y-0.5">
            {item.children!.map(child => renderMenuItem(child, true))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-50 ${
        shouldExpand ? 'w-64 shadow-xl' : 'w-20'
      } ${shouldExpand && !isPinned ? 'shadow-2xl' : ''}`}
      onMouseEnter={() => !isPinned && handleStateChange(true, isPinned)}
      onMouseLeave={() => !isPinned && handleStateChange(false, isPinned)}
    >
      <div className={`h-16 flex items-center justify-center border-b border-slate-200 px-4 ${shouldExpand ? 'justify-between' : ''}`}>
        {shouldExpand && (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="bg-[#155B9C] text-white p-2 rounded-lg flex-shrink-0">
              <Scale size={20} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900 truncate">LegalFlow</h1>
              <p className="text-xs text-slate-500 truncate">Automacao Legal</p>
            </div>
          </div>
        )}
        {!shouldExpand && (
          <div className="bg-[#155B9C] text-white p-2 rounded-lg">
            <Scale size={20} />
          </div>
        )}
        {shouldExpand && (
          <button
            onClick={() => handleStateChange(isExpanded, !isPinned)}
            className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
            title={isPinned ? 'Desafixar' : 'Afixar'}
          >
            {isPinned ? <Pin size={18} /> : <PinOff size={18} />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        <ul className={`space-y-1 ${!shouldExpand ? 'flex flex-col items-center' : ''}`}>
          {menuItems.map((item) => renderMenuItem(item))}
        </ul>
      </nav>
    </aside>
  );
}
