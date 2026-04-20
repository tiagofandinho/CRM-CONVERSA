import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Shield, UserCheck, Eye, Settings, Trash2, MoreVertical } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import type { Profile, UserRole } from '../../types'

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  manager: 'Gerente',
  agent: 'Agente',
  viewer: 'Visualizador',
}

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  admin: <Shield size={14} className="text-red-500" />,
  manager: <Settings size={14} className="text-purple-500" />,
  agent: <UserCheck size={14} className="text-blue-500" />,
  viewer: <Eye size={14} className="text-gray-400" />,
}

export function TeamPage() {
  const queryClient = useQueryClient()
  const profile = useAuthStore((s) => s.profile)
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<UserRole>('agent')
  const [isInviting, setIsInviting] = useState(false)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [inviteSuccess, setInviteSuccess] = useState(false)

  const { data: members, isLoading } = useQuery({
    queryKey: ['team_members'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as Profile[]
    },
  })

  const updateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: UserRole }) => {
      const { error } = await supabase.from('profiles').update({ role }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['team_members'] }),
  })

  const deactivateMember = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('profiles').update({ is_active: false }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['team_members'] }),
  })

  async function handleInvite() {
    if (!inviteEmail) return
    setIsInviting(true)
    setInviteError(null)
    try {
      const { error } = await supabase.functions.invoke('invite-member', {
        body: { email: inviteEmail, role: inviteRole },
      })
      if (error) throw error
      setInviteSuccess(true)
      setInviteEmail('')
      setTimeout(() => { setShowInvite(false); setInviteSuccess(false) }, 1500)
    } catch (e: unknown) {
      setInviteError(e instanceof Error ? e.message : 'Erro ao enviar convite')
    } finally {
      setIsInviting(false)
    }
  }

  const isAdmin = profile?.role === 'admin'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Equipe</h2>
          <p className="text-sm text-gray-500 mt-1">Gerencie membros e permissões</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={14} />
            Convidar membro
          </button>
        )}
      </div>

      {/* Members list */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {isLoading && <div className="text-center py-8 text-gray-400">Carregando...</div>}
        {members?.map((member, i) => (
          <div
            key={member.id}
            className={`flex items-center justify-between px-5 py-4 ${
              i < members.length - 1 ? 'border-b border-gray-50' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                {member.full_name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{member.full_name}</span>
                  {!member.is_active && (
                    <span className="text-xs bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full">Inativo</span>
                  )}
                  {member.id === profile?.id && (
                    <span className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full">Você</span>
                  )}
                </div>
                <div className="text-xs text-gray-400">{member.email}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {ROLE_ICONS[member.role]}
                {isAdmin && member.id !== profile?.id ? (
                  <select
                    value={member.role}
                    onChange={(e) => updateRole.mutate({ id: member.id, role: e.target.value as UserRole })}
                    className="text-xs text-gray-600 border-none outline-none bg-transparent cursor-pointer"
                  >
                    {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs text-gray-600">{ROLE_LABELS[member.role]}</span>
                )}
              </div>

              {isAdmin && member.id !== profile?.id && member.is_active && (
                <button
                  onClick={() => deactivateMember.mutate(member.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Desativar membro"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 bg-black/20 z-40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Convidar membro</h3>

            {inviteSuccess ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <UserCheck size={20} className="text-green-600" />
                </div>
                <p className="text-sm text-gray-700">Convite enviado com sucesso!</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="email@exemplo.com"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Papel</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                  >
                    {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                </div>

                {inviteError && <p className="text-sm text-red-600">{inviteError}</p>}

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => { setShowInvite(false); setInviteError(null) }}
                    className="flex-1 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleInvite}
                    disabled={isInviting || !inviteEmail}
                    className="flex-1 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    {isInviting ? 'Enviando...' : 'Enviar convite'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
