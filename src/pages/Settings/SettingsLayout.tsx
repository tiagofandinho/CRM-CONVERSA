import { Building2, CreditCard, MessageCircle, Users, Shield, ChevronRight, GitBranch, Layers, MessageSquare, Lock } from 'lucide-react'
import { navigate } from '../../hooks/useLocation'
import { BillingPage } from './BillingPage'
import { ChannelsPage } from './ChannelsPage'
import { TeamPage } from './TeamPage'
import { PrivacyPage } from './PrivacyPage'
import { PipelinesPage } from './PipelinesPage'
import { CustomFieldsPage } from './CustomFieldsPage'
import { CannedResponsesPage } from './CannedResponsesPage'
import { RolesPage } from './RolesPage'
import { useAuthStore } from '../../stores/authStore'

type SettingsTab = 'organization' | 'billing' | 'channels' | 'team' | 'pipelines' | 'custom-fields' | 'canned-responses' | 'roles' | 'privacy'

const NAV_ITEMS: { id: SettingsTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: 'organization', label: 'Organização', icon: Building2 },
  { id: 'billing', label: 'Assinatura', icon: CreditCard },
  { id: 'channels', label: 'Canais', icon: MessageCircle },
  { id: 'team', label: 'Equipe', icon: Users },
  { id: 'pipelines', label: 'Pipelines', icon: GitBranch },
  { id: 'custom-fields', label: 'Campos extras', icon: Layers },
  { id: 'canned-responses', label: 'Respostas rápidas', icon: MessageSquare },
  { id: 'roles', label: 'Permissões', icon: Lock },
  { id: 'privacy', label: 'Privacidade (LGPD)', icon: Shield },
]

interface SettingsLayoutProps {
  activeTab: SettingsTab
}

export function SettingsLayout({ activeTab }: SettingsLayoutProps) {
  const organization = useAuthStore((s) => s.organization)
  const profile = useAuthStore((s) => s.profile)

  return (
    <div className="flex gap-6 min-h-[calc(100vh-6rem)]">
      {/* Sidebar */}
      <div className="w-52 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-gray-100 p-2 sticky top-4">
          <div className="px-3 py-2 mb-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Configurações</p>
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => navigate(`/settings/${item.id === 'organization' ? '' : item.id}`)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={15} className={isActive ? 'text-white' : 'text-gray-400'} />
                  {item.label}
                </div>
                {isActive && <ChevronRight size={13} className="text-white/70" />}
              </button>
            )
          })}
        </div>

        {/* Org info mini card */}
        {organization && (
          <div className="mt-3 px-3 py-3 bg-white rounded-2xl border border-gray-100 text-xs text-gray-400 space-y-1">
            <div className="font-medium text-gray-700 truncate">{organization.name}</div>
            <div className="capitalize">{organization.plan} · {organization.plan_status === 'active' ? 'ativo' : organization.plan_status}</div>
            <div className="capitalize">{profile?.role}</div>
          </div>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 min-w-0">
        {activeTab === 'organization' && <OrganizationPage />}
        {activeTab === 'billing' && <BillingPage />}
        {activeTab === 'channels' && <ChannelsPage />}
        {activeTab === 'team' && <TeamPage />}
        {activeTab === 'pipelines' && <PipelinesPage />}
        {activeTab === 'custom-fields' && <CustomFieldsPage />}
        {activeTab === 'canned-responses' && <CannedResponsesPage />}
        {activeTab === 'roles' && <RolesPage />}
        {activeTab === 'privacy' && <PrivacyPage />}
      </div>
    </div>
  )
}

// Inline simple org page (replaces old Settings.tsx content)
function OrganizationPage() {
  const organization = useAuthStore((s) => s.organization)

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Organização</h2>
        <p className="text-sm text-gray-500 mt-1">Informações gerais da sua conta</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Nome</label>
          <p className="text-sm font-medium text-gray-900">{organization?.name ?? '—'}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Slug</label>
          <p className="text-sm text-gray-600 font-mono">{organization?.slug ?? '—'}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Fuso horário</label>
          <p className="text-sm text-gray-600">{organization?.timezone ?? 'America/Sao_Paulo'}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Localidade</label>
          <p className="text-sm text-gray-600">{organization?.locale ?? 'pt-BR'}</p>
        </div>
      </div>
    </div>
  )
}
