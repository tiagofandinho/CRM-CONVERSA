import { useState } from 'react';
import { Scale, Pin, PinOff, ChevronDown, ChevronRight } from 'lucide-react';
import { useLocation } from '@/hooks/useLocation';
import { menuItems, type MenuItem } from './navigation';

interface SidebarProps {
  onNavigate: (path: string) => void;
  onPinnedChange?: (pinned: boolean) => void;
}

export function Sidebar({ onNavigate, onPinnedChange }: SidebarProps) {
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const shouldExpand = isExpanded || isPinned;

  const handleStateChange = (expanded: boolean, pinned: boolean) => {
    setIsExpanded(expanded);
    if (pinned !== isPinned) {
      setIsPinned(pinned);
      onPinnedChange?.(pinned);
    }
  };

  const toggleSubmenu = (path: string) => {
    setExpandedMenus(prev =>
      prev.includes(path)
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  };

  const isChildActive = (path: string): boolean =>
    location === path || location.startsWith(path + '/');

  const isMenuActive = (item: MenuItem): boolean =>
    isChildActive(item.path) ||
    (item.children?.some(child => isChildActive(child.path)) ?? false);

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
      <div className="h-16 flex items-center justify-between border-b border-slate-200 px-4">
        <div className={`flex items-center gap-3 ${shouldExpand ? 'flex-1 min-w-0' : ''}`}>
          <div className="bg-[#155B9C] text-white p-2 rounded-lg flex-shrink-0">
            <Scale size={20} />
          </div>
          {shouldExpand && (
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900 truncate">LegalFlow</h1>
              <p className="text-xs text-slate-500 truncate">Automacao Legal</p>
            </div>
          )}
        </div>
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
