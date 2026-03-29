import { Save, Building2, Bell, Shield, Palette, Globe } from 'lucide-react';

export function Settings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Configurações</h1>
          <p className="text-slate-600">Personalize sua organização e preferências</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="space-y-2">
          {[
            { icon: Building2, label: 'Organização', active: true },
            { icon: Bell, label: 'Notificações', active: false },
            { icon: Shield, label: 'Segurança', active: false },
            { icon: Palette, label: 'Aparência', active: false },
            { icon: Globe, label: 'Idioma & Região', active: false },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  item.active
                    ? 'bg-[#155B9C] text-white shadow-md'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Building2 size={20} />
              Informações da Organização
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nome da Organização
                </label>
                <input
                  type="text"
                  defaultValue="Meu Escritório de Advocacia"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Slug (URL amigável)
                </label>
                <input
                  type="text"
                  defaultValue="meu-escritorio"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                />
                <p className="text-xs text-slate-500 mt-1">
                  https://app.legalflow.com/meu-escritorio
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    defaultValue="(11) 9999-9999"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    defaultValue="contato@escritorio.com"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Endereço
                </label>
                <textarea
                  rows={3}
                  defaultValue="Av. Paulista, 1000 - São Paulo, SP"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none resize-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Bell size={20} />
              Preferências de Notificação
            </h2>

            <div className="space-y-4">
              {[
                {
                  title: 'Novas conversas',
                  description: 'Receber notificação quando uma nova conversa for iniciada',
                  enabled: true,
                },
                {
                  title: 'Novas mensagens',
                  description: 'Notificar sobre mensagens recebidas em conversas atribuídas',
                  enabled: true,
                },
                {
                  title: 'SLA próximo do vencimento',
                  description: 'Alerta quando o SLA estiver perto de expirar',
                  enabled: true,
                },
                {
                  title: 'Relatórios semanais',
                  description: 'Resumo semanal de métricas e performance',
                  enabled: false,
                },
                {
                  title: 'Atualizações de sistema',
                  description: 'Notificações sobre novas funcionalidades e manutenções',
                  enabled: true,
                },
              ].map((notification, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between p-4 border border-slate-200 rounded-lg"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900 mb-1">{notification.title}</h3>
                    <p className="text-sm text-slate-600">{notification.description}</p>
                  </div>
                  <button
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notification.enabled ? 'bg-[#2AA876]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notification.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Shield size={20} />
              Segurança
            </h2>

            <div className="space-y-4">
              <div className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-slate-900">Autenticação de Dois Fatores</h3>
                    <p className="text-sm text-slate-600">
                      Adicione uma camada extra de segurança
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-amber-100 text-amber-700 text-sm rounded">
                    Não configurado
                  </span>
                </div>
                <button className="text-sm text-[#155B9C] font-medium hover:underline">
                  Configurar 2FA
                </button>
              </div>

              <div className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-slate-900">Single Sign-On (SSO)</h3>
                    <p className="text-sm text-slate-600">
                      Login via Google, Microsoft ou provedor SAML
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded">
                    Ativo
                  </span>
                </div>
                <button className="text-sm text-[#155B9C] font-medium hover:underline">
                  Gerenciar SSO
                </button>
              </div>

              <div className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-slate-900">Logs de Auditoria</h3>
                    <p className="text-sm text-slate-600">
                      Histórico completo de ações dos usuários
                    </p>
                  </div>
                  <button className="text-sm text-[#155B9C] font-medium hover:underline">
                    Ver Logs
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Globe size={20} />
              Horário de Atendimento
            </h2>

            <div className="space-y-3">
              {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map(
                (day, index) => (
                  <div key={day} className="flex items-center gap-4">
                    <div className="w-24">
                      <span className="font-medium text-slate-900">{day}</span>
                    </div>
                    <input
                      type="time"
                      defaultValue={index < 5 ? '09:00' : ''}
                      className="px-3 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                    />
                    <span className="text-slate-600">às</span>
                    <input
                      type="time"
                      defaultValue={index < 5 ? '18:00' : ''}
                      className="px-3 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                    />
                    {index >= 5 && (
                      <span className="text-sm text-slate-500">Fechado</span>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button className="px-6 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2">
              <Save size={18} />
              <span className="font-medium">Salvar Alterações</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
