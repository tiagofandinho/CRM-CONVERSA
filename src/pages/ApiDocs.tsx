import { Code, Copy, Key, Webhook, Book, Shield, Check } from 'lucide-react';
import { useState } from 'react';

const endpoints = [
  {
    method: 'GET',
    path: '/api/v1/conversations',
    description: 'Listar todas as conversas',
    auth: true,
  },
  {
    method: 'GET',
    path: '/api/v1/conversations/:id',
    description: 'Obter detalhes de uma conversa',
    auth: true,
  },
  {
    method: 'POST',
    path: '/api/v1/messages',
    description: 'Enviar uma nova mensagem',
    auth: true,
  },
  {
    method: 'GET',
    path: '/api/v1/contacts',
    description: 'Listar contatos',
    auth: true,
  },
  {
    method: 'POST',
    path: '/api/v1/contacts',
    description: 'Criar novo contato',
    auth: true,
  },
  {
    method: 'GET',
    path: '/api/v1/flows',
    description: 'Listar fluxos de automação',
    auth: true,
  },
  {
    method: 'POST',
    path: '/api/v1/flows/:id/execute',
    description: 'Executar um fluxo',
    auth: true,
  },
];

const webhooks = [
  {
    id: '1',
    name: 'CRM Sync',
    url: 'https://api.seucrm.com/webhook',
    events: ['conversation.created', 'contact.updated'],
    status: 'active',
    lastTrigger: '2 min atrás',
  },
  {
    id: '2',
    name: 'Analytics Pipeline',
    url: 'https://analytics.empresa.com/events',
    events: ['message.received', 'flow.completed'],
    status: 'active',
    lastTrigger: '15 min atrás',
  },
];

const apiKeys = [
  {
    id: '1',
    name: 'Production Key',
    key: 'sk_live_••••••••••••••••7a3f',
    created: '15 dias atrás',
    lastUsed: '2 min atrás',
  },
  {
    id: '2',
    name: 'Development Key',
    key: 'sk_test_••••••••••••••••9b2c',
    created: '30 dias atrás',
    lastUsed: '1 hora atrás',
  },
];

export function ApiDocs() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">API & Webhooks</h1>
          <p className="text-slate-600">Integre sua aplicação com nossa API RESTful</p>
        </div>
        <a
          href="#"
          className="px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2"
        >
          <Book size={20} />
          <span className="font-medium">Documentação Completa</span>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
              <Code size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{endpoints.length}</div>
              <div className="text-sm text-slate-600">Endpoints</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-100 text-green-600 p-3 rounded-lg">
              <Webhook size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{webhooks.length}</div>
              <div className="text-sm text-slate-600">Webhooks Ativos</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
              <Key size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{apiKeys.length}</div>
              <div className="text-sm text-slate-600">API Keys</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">API Keys</h2>
          </div>

          <div className="p-6">
            <div className="space-y-4 mb-4">
              {apiKeys.map((key) => (
                <div key={key.id} className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-slate-900">{key.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="text-sm text-slate-600 font-mono bg-slate-100 px-2 py-1 rounded">
                          {key.key}
                        </code>
                        <button
                          onClick={() => copyToClipboard(key.key, key.id)}
                          className="p-1 hover:bg-slate-100 rounded transition-colors"
                          title="Copiar"
                        >
                          {copiedKey === key.id ? (
                            <Check size={14} className="text-green-600" />
                          ) : (
                            <Copy size={14} className="text-slate-600" />
                          )}
                        </button>
                      </div>
                    </div>
                    <button className="text-xs text-red-600 hover:underline">Revogar</button>
                  </div>
                  <div className="flex gap-4 text-xs text-slate-500">
                    <span>Criada {key.created}</span>
                    <span>•</span>
                    <span>Última uso: {key.lastUsed}</span>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center justify-center gap-2">
              <Key size={18} />
              <span className="font-medium">Gerar Nova Key</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Webhooks</h2>
          </div>

          <div className="p-6">
            <div className="space-y-4 mb-4">
              {webhooks.map((webhook) => (
                <div key={webhook.id} className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-slate-900">{webhook.name}</h3>
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                          {webhook.status}
                        </span>
                      </div>
                      <code className="text-xs text-slate-600 font-mono bg-slate-100 px-2 py-1 rounded block mb-2">
                        {webhook.url}
                      </code>
                      <div className="flex flex-wrap gap-1">
                        {webhook.events.map((event, index) => (
                          <span
                            key={index}
                            className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded"
                          >
                            {event}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-2">
                    Último disparo: {webhook.lastTrigger}
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center justify-center gap-2">
              <Webhook size={18} />
              <span className="font-medium">Adicionar Webhook</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">Endpoints da API</h2>
        </div>

        <div className="divide-y divide-slate-200">
          {endpoints.map((endpoint, index) => (
            <div key={index} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-4">
                <span
                  className={`px-3 py-1 rounded font-mono text-sm font-bold ${
                    endpoint.method === 'GET'
                      ? 'bg-blue-100 text-blue-700'
                      : endpoint.method === 'POST'
                      ? 'bg-green-100 text-green-700'
                      : endpoint.method === 'PUT'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {endpoint.method}
                </span>
                <div className="flex-1">
                  <code className="text-slate-900 font-mono font-medium">{endpoint.path}</code>
                  <p className="text-sm text-slate-600 mt-1">{endpoint.description}</p>
                  {endpoint.auth && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                      <Shield size={12} />
                      <span>Requer autenticação</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 text-white rounded-xl p-6">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <Code size={20} />
          Exemplo de Uso
        </h3>

        <pre className="bg-slate-800 p-4 rounded-lg overflow-x-auto text-sm">
          <code>{`// Exemplo: Enviar uma mensagem
const response = await fetch('https://api.legalflow.com/v1/messages', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_live_...',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    conversation_id: 'conv_abc123',
    content: 'Olá! Como posso ajudar?'
  })
});

const data = await response.json();
console.log(data);`}</code>
        </pre>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-500 text-white p-3 rounded-lg">
            <Book size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-2">Documentação Completa</h3>
            <p className="text-slate-700 mb-4">
              Acesse nossa documentação completa com exemplos de código em múltiplas
              linguagens, SDKs oficiais e guias de integração.
            </p>
            <a
              href="#"
              className="inline-block px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
            >
              Acessar Docs
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
