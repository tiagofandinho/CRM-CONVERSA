import { useEffect, useState } from 'react';
import {
  Calendar, Check, X, RefreshCw, Settings, ChevronRight,
  ExternalLink, Clock, ArrowLeftRight, ArrowRight, ArrowLeft
} from 'lucide-react';
import { useCalendarIntegrations } from '../hooks/useCalendarIntegrations';
import type { CalendarIntegration } from '../types';

const PROVIDERS = [
  {
    id: 'google' as const,
    name: 'Google Calendar',
    icon: '🗓️',
    color: '#4285F4',
    description: 'Sincronize reunioes e eventos com o Google Calendar'
  },
  {
    id: 'outlook' as const,
    name: 'Outlook Calendar',
    icon: '📅',
    color: '#0078D4',
    description: 'Conecte sua agenda do Outlook/Microsoft 365'
  },
  {
    id: 'apple' as const,
    name: 'Apple Calendar',
    icon: '🍎',
    color: '#000000',
    description: 'Sincronize com o iCloud Calendar'
  }
];

export function CalendarIntegrations() {
  const {
    integrations,
    loading,
    loadIntegrations,
    connectCalendar,
    disconnectCalendar,
    updateIntegration
  } = useCalendarIntegrations();

  const [connecting, setConnecting] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState<string | null>(null);

  useEffect(() => {
    loadIntegrations();
  }, [loadIntegrations]);

  const handleConnect = async (provider: 'google' | 'outlook' | 'apple') => {
    setConnecting(provider);
    await connectCalendar(provider);
    setConnecting(null);
  };

  const handleDisconnect = async (integrationId: string) => {
    if (!confirm('Tem certeza que deseja desconectar este calendario?')) return;
    await disconnectCalendar(integrationId);
    setSettingsOpen(null);
  };

  const handleUpdateDirection = async (integrationId: string, direction: 'inbound' | 'outbound' | 'bidirectional') => {
    await updateIntegration(integrationId, { sync_direction: direction });
  };

  const handleToggleSync = async (integrationId: string, enabled: boolean) => {
    await updateIntegration(integrationId, { sync_enabled: enabled });
  };

  const getIntegration = (provider: string): CalendarIntegration | undefined => {
    return integrations.find(i => i.provider === provider);
  };

  const formatLastSync = (date: string | null) => {
    if (!date) return 'Nunca sincronizado';
    const d = new Date(date);
    return `Sincronizado em ${d.toLocaleDateString('pt-BR')} as ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  };

  if (loading && integrations.length === 0) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Integracao de Calendarios</h2>
          <p className="text-sm text-slate-500">
            Sincronize suas reunioes e atividades com calendarios externos
          </p>
        </div>
        <button
          onClick={() => loadIntegrations()}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
          title="Atualizar"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="grid gap-4">
        {PROVIDERS.map(provider => {
          const integration = getIntegration(provider.id);
          const isConnected = !!integration;
          const isConnecting = connecting === provider.id;
          const showSettings = settingsOpen === provider.id;

          return (
            <div
              key={provider.id}
              className={`bg-white rounded-xl border transition-all ${
                isConnected ? 'border-green-200' : 'border-slate-200'
              }`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                      style={{ backgroundColor: `${provider.color}15` }}
                    >
                      {provider.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        {provider.name}
                        {isConnected && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                            <Check size={12} />
                            Conectado
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-slate-500">{provider.description}</p>
                      {integration && (
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                          <Clock size={12} />
                          {formatLastSync(integration.last_synced_at)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isConnected ? (
                      <>
                        <button
                          onClick={() => setSettingsOpen(showSettings ? null : provider.id)}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                          <Settings size={18} />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleConnect(provider.id)}
                        disabled={isConnecting}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
                      >
                        {isConnecting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Conectando...
                          </>
                        ) : (
                          <>
                            <ExternalLink size={16} />
                            Conectar
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {showSettings && integration && (
                <div className="border-t border-slate-200 p-4 bg-slate-50 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Direcao da Sincronizacao
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'bidirectional', label: 'Bidirecional', icon: <ArrowLeftRight size={16} /> },
                        { value: 'outbound', label: 'Somente Enviar', icon: <ArrowRight size={16} /> },
                        { value: 'inbound', label: 'Somente Receber', icon: <ArrowLeft size={16} /> }
                      ].map(option => (
                        <button
                          key={option.value}
                          onClick={() => handleUpdateDirection(integration.id, option.value as 'inbound' | 'outbound' | 'bidirectional')}
                          className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-sm transition-all ${
                            integration.sync_direction === option.value
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-slate-200 hover:border-slate-300 text-slate-600'
                          }`}
                        >
                          {option.icon}
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium text-slate-700">Sincronizacao Automatica</p>
                      <p className="text-sm text-slate-500">Manter eventos sincronizados automaticamente</p>
                    </div>
                    <button
                      onClick={() => handleToggleSync(integration.id, !integration.sync_enabled)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        integration.sync_enabled ? 'bg-green-500' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          integration.sync_enabled ? 'left-7' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <button
                      onClick={() => handleDisconnect(integration.id)}
                      className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
                    >
                      <X size={16} />
                      Desconectar Calendario
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <h4 className="font-medium text-amber-800 mb-1">Integracao em desenvolvimento</h4>
        <p className="text-sm text-amber-700">
          A sincronizacao real com APIs de calendario sera implementada em breve.
          Por enquanto, os eventos sao armazenados localmente.
        </p>
      </div>
    </div>
  );
}
