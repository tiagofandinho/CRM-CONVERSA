import { Check, X } from 'lucide-react'

type Role = 'admin' | 'manager' | 'agent' | 'viewer'

const ROLES: { id: Role; label: string; color: string }[] = [
  { id: 'admin', label: 'Administrador', color: 'text-red-600 bg-red-50' },
  { id: 'manager', label: 'Gerente', color: 'text-purple-600 bg-purple-50' },
  { id: 'agent', label: 'Agente', color: 'text-blue-600 bg-blue-50' },
  { id: 'viewer', label: 'Visualizador', color: 'text-gray-600 bg-gray-100' },
]

interface Permission {
  category: string
  items: { label: string; admin: boolean; manager: boolean; agent: boolean; viewer: boolean }[]
}

const PERMISSIONS: Permission[] = [
  {
    category: 'Inbox',
    items: [
      { label: 'Ver conversas atribuídas a si', admin: true, manager: true, agent: true, viewer: true },
      { label: 'Ver todas as conversas', admin: true, manager: true, agent: false, viewer: true },
      { label: 'Responder conversas', admin: true, manager: true, agent: true, viewer: false },
      { label: 'Atribuir conversas', admin: true, manager: true, agent: true, viewer: false },
      { label: 'Fechar/reabrir conversas', admin: true, manager: true, agent: true, viewer: false },
      { label: 'Escrever notas internas', admin: true, manager: true, agent: true, viewer: false },
    ],
  },
  {
    category: 'CRM',
    items: [
      { label: 'Ver contatos e empresas', admin: true, manager: true, agent: true, viewer: true },
      { label: 'Criar/editar contatos', admin: true, manager: true, agent: true, viewer: false },
      { label: 'Excluir contatos', admin: true, manager: false, agent: false, viewer: false },
      { label: 'Ver pipeline de negócios', admin: true, manager: true, agent: true, viewer: true },
      { label: 'Criar/editar negócios', admin: true, manager: true, agent: true, viewer: false },
      { label: 'Excluir negócios', admin: true, manager: true, agent: false, viewer: false },
    ],
  },
  {
    category: 'Relatórios',
    items: [
      { label: 'Ver relatórios da organização', admin: true, manager: true, agent: false, viewer: false },
      { label: 'Ver relatórios próprios', admin: true, manager: true, agent: true, viewer: false },
      { label: 'Exportar dados', admin: true, manager: true, agent: false, viewer: false },
    ],
  },
  {
    category: 'Configurações',
    items: [
      { label: 'Gerenciar canais', admin: true, manager: false, agent: false, viewer: false },
      { label: 'Gerenciar equipe e convites', admin: true, manager: false, agent: false, viewer: false },
      { label: 'Gerenciar automações', admin: true, manager: true, agent: false, viewer: false },
      { label: 'Gerenciar respostas rápidas', admin: true, manager: true, agent: false, viewer: false },
      { label: 'Gerenciar pipelines', admin: true, manager: true, agent: false, viewer: false },
      { label: 'Gerenciar campos personalizados', admin: true, manager: false, agent: false, viewer: false },
      { label: 'Gerenciar assinatura e faturamento', admin: true, manager: false, agent: false, viewer: false },
    ],
  },
  {
    category: 'LGPD',
    items: [
      { label: 'Exportar dados de contato', admin: true, manager: true, agent: false, viewer: false },
      { label: 'Anonimizar/excluir contato', admin: true, manager: false, agent: false, viewer: false },
    ],
  },
]

const Y = <Check size={14} className="text-green-500 mx-auto" />
const N = <X size={14} className="text-gray-300 mx-auto" />

export function RolesPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Papéis e Permissões</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Matriz de permissões por papel. Edição de permissões customizadas disponível no plano Business.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-64">Permissão</th>
              {ROLES.map((role) => (
                <th key={role.id} className="text-center px-3 py-3">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${role.color}`}>
                    {role.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((section) => (
              <>
                <tr key={`cat-${section.category}`} className="bg-gray-50">
                  <td colSpan={5} className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {section.category}
                  </td>
                </tr>
                {section.items.map((item) => (
                  <tr key={item.label} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-2.5 text-gray-700">{item.label}</td>
                    <td className="px-3 py-2.5 text-center">{item.admin ? Y : N}</td>
                    <td className="px-3 py-2.5 text-center">{item.manager ? Y : N}</td>
                    <td className="px-3 py-2.5 text-center">{item.agent ? Y : N}</td>
                    <td className="px-3 py-2.5 text-center">{item.viewer ? Y : N}</td>
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400 text-center">
        Permissões são aplicadas automaticamente via Row Level Security no banco de dados.
        Customização de papéis estará disponível em versão futura.
      </p>
    </div>
  )
}
