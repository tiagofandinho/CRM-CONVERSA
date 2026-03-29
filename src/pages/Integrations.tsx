import { Plus, Check, Settings, AlertCircle, RefreshCw, QrCode, X, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import QR from 'qrcode';

interface Integration {
  id: string;
  name: string;
  description: string;
  category: 'social' | 'ads' | 'crm' | 'productivity';
  logo: React.ReactNode;
  connected: boolean;
  status?: 'active' | 'error' | 'syncing';
  lastSync?: string;
  config?: any;
}

const LogoInstagram = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="insta-gradient" x1="22.5" x2="1.5" y1="1.5" y2="22.5">
        <stop offset="5%" stopColor="#fdf497" />
        <stop offset="45%" stopColor="#fdf497" />
        <stop offset="60%" stopColor="#fd5949" />
        <stop offset="90%" stopColor="#d6249f" />
        <stop offset="95%" stopColor="#285AEB" />
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="22" height="22" rx="5" fill="url(#insta-gradient)" />
    <circle cx="12" cy="12" r="3.5" fill="white" />
    <circle cx="17.5" cy="6.5" r="1.5" fill="white" />
  </svg>
);

const LogoWhatsApp = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="#25D366" />
    <path d="M6.5 17.5l.6-2.4c-.4-.8-.6-1.6-.6-2.6 0-4 3.3-7.3 7.3-7.3 2 0 3.8.8 5.2 2.2 1.4 1.4 2.2 3.2 2.2 5.2 0 4-3.3 7.3-7.3 7.3-.9 0-1.8-.2-2.6-.6l-2.4.6.6-2.4z" fill="white" />
  </svg>
);

const LogoGoogle = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" fill="white" stroke="#DADCE0" strokeWidth="1" />
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const LogoMeta = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" fill="#1877F2" />
    <path d="M10.5 4c-3.5 0-6.5 3-6.5 6.5 0 3 2.25 5.5 5 5.9v4.6h2.5v-4.6c2.75-.4 5-2.9 5-5.9 0-3.5-3-6.5-6.5-6.5" fill="white" />
  </svg>
);

const LogoSalesforce = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.4 5.2c-.6 0-1.1.5-1.1 1.1s.5 1.1 1.1 1.1 1.1-.5 1.1-1.1-.5-1.1-1.1-1.1zm7.2 0c-.6 0-1.1.5-1.1 1.1s.5 1.1 1.1 1.1 1.1-.5 1.1-1.1-.5-1.1-1.1-1.1zM8.4 13c-.6 0-1.1.5-1.1 1.1s.5 1.1 1.1 1.1 1.1-.5 1.1-1.1-.5-1.1-1.1-1.1zm7.2 0c-.6 0-1.1.5-1.1 1.1s.5 1.1 1.1 1.1 1.1-.5 1.1-1.1-.5-1.1-1.1-1.1zM12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2z" fill="#00A1DF" />
  </svg>
);

const LogoPipedrive = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" fill="#1F4E78" />
    <circle cx="12" cy="12" r="6" fill="white" opacity="0.9" />
    <circle cx="12" cy="12" r="3" fill="white" />
  </svg>
);

const LogoZapier = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" fill="#FF5E3B" />
    <path d="M7 8h3v3H7V8m4 0h3v3h-3V8m4 0h3v3h-3V8m-8 4h3v3H7v-3m4 0h3v3h-3v-3m4 0h3v3h-3v-3" fill="white" />
  </svg>
);

const LogoMake = () => (
  <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" fill="#6B2EBF" />
    <path d="M12 5L7 10l2 2 3-3 3 3 2-2-5-5m0 9v4m-3-2h6" stroke="white" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const availableIntegrations: Integration[] = [
  {
    id: 'instagram',
    name: 'Instagram Business',
    description: 'Receba e responda mensagens diretas do Instagram',
    category: 'social',
    logo: <LogoInstagram />,
    connected: true,
    status: 'active',
    lastSync: '5 min atrás',
  },
  {
    id: 'google_business',
    name: 'Google Business Profile',
    description: 'Gerencie mensagens do Google Business Profile',
    category: 'social',
    logo: <LogoGoogle />,
    connected: true,
    status: 'active',
    lastSync: '10 min atrás',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    description: 'Atendimento via WhatsApp - API oficial ou QR Code',
    category: 'social',
    logo: <LogoWhatsApp />,
    connected: false,
  },
  {
    id: 'meta_ads',
    name: 'Meta Ads',
    description: 'Rastreie leads de campanhas do Facebook e Instagram',
    category: 'ads',
    logo: <LogoMeta />,
    connected: true,
    status: 'syncing',
    lastSync: '1 hora atrás',
  },
  {
    id: 'google_ads',
    name: 'Google Ads',
    description: 'Atribuição de leads de campanhas do Google',
    category: 'ads',
    logo: <LogoGoogle />,
    connected: false,
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Sincronização bidirecional com Salesforce CRM',
    category: 'crm',
    logo: <LogoSalesforce />,
    connected: false,
  },
  {
    id: 'pipedrive',
    name: 'Pipedrive',
    description: 'Integração com Pipedrive CRM',
    category: 'crm',
    logo: <LogoPipedrive />,
    connected: false,
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Conecte com 5000+ aplicativos via Zapier',
    category: 'productivity',
    logo: <LogoZapier />,
    connected: false,
  },
  {
    id: 'make',
    name: 'Make (Integromat)',
    description: 'Automações avançadas com Make',
    category: 'productivity',
    logo: <LogoMake />,
    connected: false,
  },
];

const categories = [
  { id: 'all', label: 'Todas', count: availableIntegrations.length },
  {
    id: 'social',
    label: 'Redes Sociais',
    count: availableIntegrations.filter((i) => i.category === 'social').length,
  },
  {
    id: 'ads',
    label: 'Anúncios',
    count: availableIntegrations.filter((i) => i.category === 'ads').length,
  },
  {
    id: 'crm',
    label: 'CRM',
    count: availableIntegrations.filter((i) => i.category === 'crm').length,
  },
  {
    id: 'productivity',
    label: 'Produtividade',
    count: availableIntegrations.filter((i) => i.category === 'productivity').length,
  },
];

function WhatsAppConnectionModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [connectionMethod, setConnectionMethod] = useState<'api' | 'qr' | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    if (connectionMethod === 'qr' && !qrCodeUrl) {
      QR.toDataURL('https://whatsapp.com/channel/0029Va9THna5vIqKJFQKPl0f', {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        quality: 0.95,
        margin: 1,
        width: 256,
      }).then(setQrCodeUrl);
    }
  }, [connectionMethod, qrCodeUrl]);

  if (!isOpen) return null;

  const downloadQRCode = () => {
    if (qrCodeUrl) {
      const link = document.createElement('a');
      link.download = 'whatsapp-qr-code.png';
      link.href = qrCodeUrl;
      link.click();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 flex items-center justify-between p-6">
          <h2 className="text-2xl font-bold text-slate-900">Conectar WhatsApp</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {!connectionMethod ? (
            <div className="space-y-4">
              <p className="text-slate-600">
                Escolha como você deseja conectar sua conta do WhatsApp:
              </p>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setConnectionMethod('api')}
                  className="p-6 border-2 border-slate-200 rounded-lg hover:border-[#155B9C] hover:bg-blue-50 transition-all text-left"
                >
                  <div className="text-3xl mb-3">🔑</div>
                  <h3 className="font-bold text-slate-900 mb-2">API Official</h3>
                  <p className="text-sm text-slate-600">
                    Use a API oficial do WhatsApp Business
                  </p>
                </button>

                <button
                  onClick={() => setConnectionMethod('qr')}
                  className="p-6 border-2 border-slate-200 rounded-lg hover:border-[#155B9C] hover:bg-blue-50 transition-all text-left"
                >
                  <QrCode size={32} className="mb-3 text-[#155B9C]" />
                  <h3 className="font-bold text-slate-900 mb-2">QR Code</h3>
                  <p className="text-sm text-slate-600">
                    Escaneie com seu celular para conectar
                  </p>
                </button>
              </div>
            </div>
          ) : connectionMethod === 'api' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Token de Acesso da API
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Digite seu token de acesso"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#155B9C] focus:border-transparent outline-none"
                />
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                  <strong>Como obter seu token:</strong>
                </p>
                <ol className="text-sm text-slate-600 mt-2 space-y-1 ml-4 list-decimal">
                  <li>Acesse Meta Business Suite</li>
                  <li>Vá para Configurações &gt; WhatsApp Business</li>
                  <li>Copie seu token de acesso permanente</li>
                </ol>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setConnectionMethod(null)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                >
                  Voltar
                </button>
                <button
                  onClick={onClose}
                  disabled={!apiKey}
                  className="flex-1 px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] disabled:bg-slate-300 transition-colors font-medium"
                >
                  Conectar
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-slate-600 mb-6">
                  Escaneie este código QR com seu celular
                </p>
                <div className="bg-slate-100 rounded-lg p-8 flex items-center justify-center inline-block mx-auto">
                  {qrCodeUrl ? (
                    <img src={qrCodeUrl} alt="WhatsApp QR Code" className="w-64 h-64" />
                  ) : (
                    <div className="w-64 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-4xl mb-3">⏳</div>
                        <p className="text-slate-600">Gerando QR Code...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                  <strong>Próximos passos:</strong>
                </p>
                <ol className="text-sm text-slate-600 mt-2 space-y-1 ml-4 list-decimal">
                  <li>Abra o WhatsApp no seu celular</li>
                  <li>Vá para Configurações &gt; Vinculados</li>
                  <li>Escaneie o código QR acima</li>
                </ol>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={downloadQRCode}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Download size={16} />
                  Baixar QR Code
                </button>
                <button
                  onClick={() => setConnectionMethod(null)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                >
                  Voltar
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors font-medium"
                >
                  Conectado
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Integrations() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [integrations] = useState<Integration[]>(availableIntegrations);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);

  const filteredIntegrations =
    selectedCategory === 'all'
      ? integrations
      : integrations.filter((i) => i.category === selectedCategory);

  const connectedCount = integrations.filter((i) => i.connected).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Integrações</h1>
          <p className="text-slate-600">
            Conecte suas ferramentas favoritas com a plataforma
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-slate-900">{connectedCount}</div>
          <div className="text-sm text-slate-600">Integrações ativas</div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 font-medium transition-colors relative ${
              selectedCategory === category.id
                ? 'text-[#155B9C]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {category.label}
            <span className="ml-2 text-xs text-slate-400">({category.count})</span>
            {selectedCategory === category.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#155B9C]"></div>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntegrations.map((integration) => (
          <div
            key={integration.id}
            className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-shrink-0">{integration.logo}</div>
              {integration.connected ? (
                <div className="flex items-center gap-2">
                  {integration.status === 'active' && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                      <Check size={14} />
                      <span>Conectado</span>
                    </div>
                  )}
                  {integration.status === 'error' && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
                      <AlertCircle size={14} />
                      <span>Erro</span>
                    </div>
                  )}
                  {integration.status === 'syncing' && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Sincronizando</span>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">{integration.name}</h3>
            <p className="text-sm text-slate-600 mb-4">{integration.description}</p>

            {integration.connected && integration.lastSync && (
              <div className="text-xs text-slate-500 mb-4">
                Última sincronização: {integration.lastSync}
              </div>
            )}

            <div className="flex gap-2">
              {integration.connected ? (
                <>
                  <button className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                    <Settings size={16} />
                    <span className="text-sm font-medium">Configurar</span>
                  </button>
                  <button className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium">
                    Desconectar
                  </button>
                </>
              ) : (
                <button
                  onClick={() => integration.id === 'whatsapp' && setWhatsappModalOpen(true)}
                  className="w-full px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  <span className="text-sm font-medium">Conectar</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <WhatsAppConnectionModal
        isOpen={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
      />

      <div className="bg-gradient-to-r from-blue-50 to-slate-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="bg-[#155B9C] text-white p-3 rounded-lg">
            <Plus size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-2">
              Precisa de uma integração personalizada?
            </h3>
            <p className="text-slate-700 mb-4">
              Nossa API aberta permite criar integrações customizadas para qualquer sistema.
              Entre em contato com nossa equipe de suporte técnico.
            </p>
            <button className="px-4 py-2 bg-white text-[#155B9C] rounded-lg hover:bg-slate-50 transition-colors font-medium border border-[#155B9C]">
              Ver Documentação da API
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
