import { Search, Filter, Plus, Mail, Phone, Tag, MoreVertical } from 'lucide-react';

const contacts = [
  {
    id: 1,
    name: 'Maria Silva',
    email: 'maria.silva@email.com',
    phone: '(11) 99999-1111',
    isExisting: true,
    tags: ['trabalhista', 'vip'],
    lastContact: '2 dias atrás',
    conversations: 5,
    matchScore: 0.98,
  },
  {
    id: 2,
    name: 'João Santos',
    email: 'joao.santos@email.com',
    phone: '(11) 99999-2222',
    isExisting: false,
    tags: ['consulta'],
    lastContact: '5 dias atrás',
    conversations: 2,
    matchScore: null,
  },
  {
    id: 3,
    name: 'Ana Costa',
    email: 'ana.costa@email.com',
    phone: '(11) 99999-3333',
    isExisting: true,
    tags: ['família', 'resolvido'],
    lastContact: '1 semana atrás',
    conversations: 8,
    matchScore: 0.95,
  },
  {
    id: 4,
    name: 'Pedro Oliveira',
    email: 'pedro.oliveira@email.com',
    phone: '(11) 99999-4444',
    isExisting: false,
    tags: ['novo', 'cível'],
    lastContact: '3 dias atrás',
    conversations: 1,
    matchScore: null,
  },
];

export function Contacts() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Contatos</h1>
          <p className="text-slate-600">Gerencie seus leads e clientes</p>
        </div>
        <button className="px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2">
          <Plus size={20} />
          <span className="font-medium">Novo Contato</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por nome, telefone, email ou CPF..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
            />
          </div>
          <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
            <Filter size={20} className="text-slate-600" />
            <span className="font-medium text-slate-700">Filtros</span>
          </button>
        </div>

        <div className="flex gap-2 mt-4">
          <button className="px-3 py-1.5 text-sm font-medium bg-[#155B9C] text-white rounded-lg">
            Todos
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            Clientes Existentes
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            Novos Leads
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            Alta Prioridade
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Contato
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Informações
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Tags
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Conversas
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                Última Interação
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {contacts.map((contact) => (
              <tr key={contact.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#155B9C] to-[#2AA876] rounded-full flex items-center justify-center text-white font-medium">
                      {contact.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{contact.name}</div>
                      {contact.matchScore && (
                        <div className="text-xs text-[#2AA876]">
                          Match: {(contact.matchScore * 100).toFixed(0)}%
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail size={14} />
                      <span>{contact.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} />
                      <span>{contact.phone}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {contact.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-slate-100 text-slate-600 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  {contact.isExisting ? (
                    <span className="px-2 py-1 text-xs bg-[#2AA876]/10 text-[#2AA876] rounded font-medium">
                      Cliente Existente
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded font-medium">
                      Novo Lead
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-slate-900">
                    {contact.conversations}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-slate-600">{contact.lastContact}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                    <MoreVertical size={18} className="text-slate-600" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
