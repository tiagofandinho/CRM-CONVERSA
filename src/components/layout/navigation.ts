import { LayoutDashboard, Inbox, Users, GitBranch, Package, Target, Zap, BarChart3, Plug, UserCog, Code, Settings, Briefcase, Columns2 as Columns, MessageSquare, Bot, Bell } from 'lucide-react';

export interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  children?: MenuItem[];
}

export const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  {
    icon: Briefcase,
    label: 'CRM',
    path: '/crm',
    children: [
      { icon: Columns, label: 'Pipeline', path: '/crm' },
      { icon: Zap, label: 'Automacoes', path: '/crm/workflows' },
      { icon: BarChart3, label: 'Relatorios', path: '/crm/reports' },
      { icon: Settings, label: 'Configuracoes', path: '/crm/settings' },
    ],
  },
  {
    icon: MessageSquare,
    label: 'Atendimento',
    path: '/inbox',
    children: [
      { icon: Inbox, label: 'Inbox', path: '/inbox' },
      { icon: GitBranch, label: 'Fluxos', path: '/flows' },
      { icon: Bot, label: 'Automacoes', path: '/automation' },
      { icon: Bell, label: 'Notificacoes', path: '/inbox/notifications' },
    ],
  },
  { icon: Users, label: 'Contatos', path: '/contacts' },
  { icon: Package, label: 'Templates', path: '/templates' },
  { icon: Target, label: 'Campanhas', path: '/campaigns' },
  { icon: BarChart3, label: 'Relatorios', path: '/reports' },
  { icon: Plug, label: 'Integracoes', path: '/integrations' },
  { icon: UserCog, label: 'Equipe', path: '/team' },
  { icon: Code, label: 'API', path: '/api' },
  { icon: Settings, label: 'Configuracoes', path: '/settings' },
];
