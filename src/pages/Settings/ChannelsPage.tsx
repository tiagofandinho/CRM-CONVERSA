import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Wifi, WifiOff, Clock, MessageCircle, Instagram, Mail, MessageSquare, Globe } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { SLAConfigPanel } from '../../components/Settings/SLAConfigPanel'
import type { Channel } from '../../types'

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
  whatsapp: <MessageCircle size={18} className="text-green-600" />,
  instagram: <Instagram size={18} className="text-pink-600" />,
  email: <Mail size={18} className="text-blue-600" />,
  facebook: <MessageSquare size={18} className="text-blue-700" />,
  webchat: <Globe size={18} className="text-purple-600" />,
}

type ChannelType = 'whatsapp' | 'instagram' | 'facebook' | 'email' | 'webchat'

const CHANNEL_FORMS: Record<ChannelType, { fields: { key: string; label: string; type?: string }[] }> = {
  whatsapp: {
    fields: [
      { key: 'phoneNumberId', label: 'Phone Number ID' },
      { key: 'wabaId', label: 'WABA ID' },
      { key: 'accessToken', label: 'Access Token', type: 'password' },
    ],
  },
  instagram: {
    fields: [
      { key: 'pageId', label: 'Page ID' },
      { key: 'accessToken', label: 'Access Token', type: 'password' },
    ],
  },
  facebook: {
    fields: [
      { key: 'pageId', label: 'Page ID' },
      { key: 'accessToken', label: 'Access Token', type: 'password' },
    ],
  },
  email: {
    fields: [
      { key: 'smtpHost', label: 'SMTP Host' },
      { key: 'smtpPort', label: 'SMTP Port' },
      { key: 'smtpUser', label: 'Usuário SMTP' },
      { key: 'smtpPass', label: 'Senha SMTP', type: 'password' },
    ],
  },
  webchat: {
    fields: [],
  },
}

export function ChannelsPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [slaChannelId, setSlaChannelId] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<ChannelType>('whatsapp')
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [channelName, setChannelName] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data: channels, isLoading } = useQuery({
    queryKey: ['channels'],
    queryFn: async () => {
      const { data, error } = await supabase.from('channels').select('*').order('created_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as Channel[]
    },
  })

  async function handleSave() {
    if (!channelName) {
      setError('Informe um nome para o canal')
      return
    }
    setIsSaving(true)
    setError(null)
    try {
      const { error } = await supabase.functions.invoke('configure-channel', {
        body: { channelType: selectedType, name: channelName, ...formData },
      })
      if (error) throw error
      setShowForm(false)
      setFormData({})
      setChannelName('')
      queryClient.invalidateQueries({ queryKey: ['channels'] })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar canal')
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleChannel(channel: Channel) {
    await supabase.from('channels').update({ is_active: !channel.is_active }).eq('id', channel.id)
    queryClient.invalidateQueries({ queryKey: ['channels'] })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Canais de atendimento</h2>
          <p className="text-sm text-gray-500 mt-1">Configure suas integrações de mensagens</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={14} />
          Adicionar canal
        </button>
      </div>

      {/* Channel list */}
      <div className="space-y-3">
        {isLoading && <div className="text-center py-8 text-gray-400">Carregando...</div>}
        {channels?.map((ch) => (
          <div key={ch.id}>
          <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                {CHANNEL_ICONS[ch.type] ?? <Globe size={18} className="text-gray-400" />}
              </div>
              <div>
                <div className="font-medium text-gray-900 text-sm">{ch.name}</div>
                <div className="text-xs text-gray-400 capitalize">{ch.type} • {ch.routing_strategy?.replace('_', ' ')}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1 text-xs font-medium ${ch.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                {ch.is_active ? <Wifi size={14} /> : <WifiOff size={14} />}
                {ch.is_active ? 'Ativo' : 'Inativo'}
              </div>
              <button
                onClick={() => setSlaChannelId(slaChannelId === ch.id ? null : ch.id)}
                className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                title="Configurar SLA"
              >
                <Clock size={14} />
              </button>
              <button
                onClick={() => toggleChannel(ch)}
                className={`px-2 py-1 text-xs rounded-lg transition-colors ${
                  ch.is_active
                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                    : 'bg-green-50 text-green-600 hover:bg-green-100'
                }`}
              >
                {ch.is_active ? 'Desativar' : 'Ativar'}
              </button>
            </div>
          </div>
          {slaChannelId === ch.id && (
            <div className="mt-2">
              <SLAConfigPanel channel={ch} onClose={() => setSlaChannelId(null)} />
            </div>
          )}
          </div>
        ))}

        {!isLoading && !channels?.length && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
            <MessageCircle size={32} className="mb-2 opacity-40" />
            <p className="text-sm">Nenhum canal configurado</p>
          </div>
        )}
      </div>

      {/* Add channel form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/20 z-40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Adicionar canal</h3>

            {/* Type selector */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              {(Object.keys(CHANNEL_FORMS) as ChannelType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-colors ${
                    selectedType === type ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  {CHANNEL_ICONS[type]}
                  <span className="text-[10px] text-gray-600 capitalize">{type}</span>
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nome do canal</label>
                <input
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  placeholder="Ex: WhatsApp Principal"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                />
              </div>

              {CHANNEL_FORMS[selectedType].fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{field.label}</label>
                  <input
                    type={field.type ?? 'text'}
                    value={formData[field.key] ?? ''}
                    onChange={(e) => setFormData((p) => ({ ...p, [field.key]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400"
                  />
                </div>
              ))}

              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={() => { setShowForm(false); setError(null) }}
                className="flex-1 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {isSaving ? 'Validando...' : 'Salvar canal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
