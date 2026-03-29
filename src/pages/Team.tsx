import { Plus, Mail, MoreVertical, Shield, User, Crown, Code } from 'lucide-react';

const teamMembers = [
  {
    id: '1',
    name: 'João Silva',
    email: 'joao@escritorio.com',
    role: 'admin',
    avatar: 'JS',
    status: 'active',
    lastActive: 'Online',
    conversations: 45,
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria@escritorio.com',
    role: 'lawyer',
    avatar: 'MS',
    status: 'active',
    lastActive: 'Há 5 min',
    conversations: 32,
  },
  {
    id: '3',
    name: 'Ana Costa',
    email: 'ana@escritorio.com',
    role: 'attendant',
    avatar: 'AC',
    status: 'active',
    lastActive: 'Há 1 hora',
    conversations: 78,
  },
  {
    id: '4',
    name: 'Pedro Oliveira',
    email: 'pedro@escritorio.com',
    role: 'lawyer',
    avatar: 'PO',
    status: 'inactive',
    lastActive: 'Há 2 dias',
    conversations: 18,
  },
];

const roles = [
  {
    id: 'admin',
    name: 'Administrador',
    icon: Crown,
    color: 'text-purple-600 bg-purple-100',
    description: 'Acesso completo ao sistema',
    permissions: ['Gerenciar equipe', 'Configurar integrações', 'Ver relatórios', 'Atender'],
  },
  {
    id: 'lawyer',
    name: 'Advogado',
    icon: Shield,
    color: 'text-blue-600 bg-blue-100',
    description: 'Atendimento e gestão de casos',
    permissions: ['Atender conversas', 'Ver contatos', 'Criar fluxos'],
  },
  {
    id: 'attendant',
    name: 'Atendente',
    icon: User,
    color: 'text-green-600 bg-green-100',
    description: 'Atendimento básico',
    permissions: ['Atender conversas', 'Ver contatos'],
  },
  {
    id: 'developer',
    name: 'Desenvolvedor',
    icon: Code,
    color: 'text-orange-600 bg-orange-100',
    description: 'Acesso a API e webhooks',
    permissions: ['Gerenciar API', 'Configurar webhooks', 'Ver logs'],
  },
];

export function Team() {
  const activeMembers = teamMembers.filter((m) => m.status === 'active').length;
  const totalConversations = teamMembers.reduce((sum, m) => sum + m.conversations, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Equipe & Permissões</h1>
          <p className="text-slate-600">Gerencie usuários e controle de acesso</p>
        </div>
        <button className="px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2">
          <Plus size={20} />
          <span className="font-medium">Convidar Membro</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
              <User size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{teamMembers.length}</div>
              <div className="text-sm text-slate-600">Membros Totais</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-100 text-green-600 p-3 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{activeMembers}</div>
              <div className="text-sm text-slate-600">Online Agora</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
              <Mail size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{totalConversations}</div>
              <div className="text-sm text-slate-600">Conversas Atribuídas</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Membros da Equipe</h2>
          </div>

          <div className="divide-y divide-slate-200">
            {teamMembers.map((member) => {
              const roleInfo = roles.find((r) => r.id === member.role);
              const RoleIcon = roleInfo?.icon || User;

              return (
                <div key={member.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#155B9C] to-[#2AA876] rounded-full flex items-center justify-center text-white font-medium">
                          {member.avatar}
                        </div>
                        {member.status === 'active' && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">{member.name}</h3>
                        <p className="text-sm text-slate-600">{member.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div
                            className={`flex items-center gap-1 px-2 py-0.5 ${roleInfo?.color} rounded text-xs`}
                          >
                            <RoleIcon size={12} />
                            <span>{roleInfo?.name}</span>
                          </div>
                          <span className="text-xs text-slate-500">{member.lastActive}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-lg font-bold text-slate-900">
                          {member.conversations}
                        </div>
                        <div className="text-xs text-slate-600">conversas</div>
                      </div>
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <MoreVertical size={18} className="text-slate-600" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Papéis e Permissões</h2>

          <div className="space-y-4">
            {roles.map((role) => {
              const Icon = role.icon;
              const count = teamMembers.filter((m) => m.role === role.id).length;

              return (
                <div key={role.id} className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`p-2 ${role.color} rounded-lg`}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-slate-900">{role.name}</h3>
                        <span className="text-xs text-slate-500">{count} usuários</span>
                      </div>
                      <p className="text-xs text-slate-600">{role.description}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {role.permissions.map((permission, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs text-slate-600">
                        <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
                        <span>{permission}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <button className="w-full mt-4 px-4 py-2 text-sm font-medium text-[#155B9C] border border-[#155B9C] rounded-lg hover:bg-[#155B9C] hover:text-white transition-colors">
            Personalizar Permissões
          </button>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="bg-amber-500 text-white p-3 rounded-lg">
            <Shield size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-2">Segurança e Conformidade</h3>
            <p className="text-slate-700 mb-4">
              Todas as ações dos usuários são registradas em logs de auditoria. Configure
              autenticação de dois fatores e SSO para maior segurança.
            </p>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-white text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
                Ver Logs de Auditoria
              </button>
              <button className="px-4 py-2 bg-white text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
                Configurar SSO
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
