import { useState } from 'react';
import { Send, Paperclip, MoreVertical, Tag, User, Clock, Instagram, Mail, Sparkles } from 'lucide-react';
import { AIAssistant } from '../components/AIAssistant';

const conversations = [
  {
    id: 1,
    contact: {
      name: 'Maria Silva',
      avatar: 'MS',
    },
    channel: 'instagram',
    lastMessage: 'Preciso de informações sobre o processo...',
    time: '2 min',
    unread: true,
    priority: 'high',
    tags: ['novo', 'trabalhista'],
    campaign: 'Campanha Trabalhista Q4',
  },
  {
    id: 2,
    contact: {
      name: 'João Santos',
      avatar: 'JS',
    },
    channel: 'email',
    lastMessage: 'Bom dia, gostaria de agendar uma consulta',
    time: '15 min',
    unread: true,
    priority: 'normal',
    tags: ['consulta'],
    campaign: null,
  },
  {
    id: 3,
    contact: {
      name: 'Ana Costa',
      avatar: 'AC',
    },
    channel: 'instagram',
    lastMessage: 'Obrigada pelo atendimento!',
    time: '32 min',
    unread: false,
    priority: 'low',
    tags: ['resolvido'],
    campaign: 'Campanha Família',
  },
];

const messages = [
  {
    id: 1,
    sender: 'contact',
    content: 'Bom dia! Preciso de informações sobre rescisão trabalhista.',
    time: '10:30',
  },
  {
    id: 2,
    sender: 'user',
    content: 'Bom dia! Claro, posso ajudar. Pode me contar mais detalhes sobre sua situação?',
    time: '10:32',
  },
  {
    id: 3,
    sender: 'contact',
    content: 'Fui demitida sem justa causa após 3 anos na empresa. Quais são meus direitos?',
    time: '10:33',
  },
  {
    id: 4,
    sender: 'user',
    content:
      'Você tem direito a: aviso prévio, saldo de salário, férias proporcionais + 1/3, 13º proporcional, FGTS + 40% de multa, e seguro-desemprego. Gostaria de agendar uma consulta para analisarmos seu caso?',
    time: '10:35',
  },
];

export function Inbox() {
  const [selectedConv, setSelectedConv] = useState(conversations[0]);
  const [messageText, setMessageText] = useState('');
  const [showAIAssistant, setShowAIAssistant] = useState(true);

  function handleUseSuggestion(text: string) {
    setMessageText(text);
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-8rem)]">
      <div className="w-96 bg-white rounded-xl border border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Conversas</h2>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-sm font-medium bg-[#155B9C] text-white rounded-lg">
              Todas
            </button>
            <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              Abertas
            </button>
            <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              Minhas
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelectedConv(conv)}
              className={`w-full p-4 border-b border-slate-200 hover:bg-slate-50 transition-colors text-left ${
                selectedConv.id === conv.id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#155B9C] to-[#2AA876] rounded-full flex items-center justify-center text-white font-medium">
                    {conv.contact.avatar}
                  </div>
                  {conv.channel === 'instagram' && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-pink-500 rounded-full flex items-center justify-center">
                      <Instagram size={12} className="text-white" />
                    </div>
                  )}
                  {conv.channel === 'email' && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <Mail size={12} className="text-white" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-900">{conv.contact.name}</span>
                    <span className="text-xs text-slate-500">{conv.time}</span>
                  </div>

                  <p className="text-sm text-slate-600 truncate mb-2">{conv.lastMessage}</p>

                  <div className="flex items-center gap-2">
                    {conv.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                    {conv.priority === 'high' && (
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    )}
                  </div>

                  {conv.campaign && (
                    <div className="mt-2 text-xs text-[#155B9C] flex items-center gap-1">
                      <Tag size={12} />
                      <span>{conv.campaign}</span>
                    </div>
                  )}
                </div>

                {conv.unread && (
                  <div className="w-2 h-2 bg-[#155B9C] rounded-full mt-2"></div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl border border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#155B9C] to-[#2AA876] rounded-full flex items-center justify-center text-white font-medium">
              {selectedConv.contact.avatar}
            </div>
            <div>
              <h3 className="font-bold text-slate-900">{selectedConv.contact.name}</h3>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <User size={14} />
                <span>Contato existente</span>
                {selectedConv.campaign && (
                  <>
                    <span>•</span>
                    <Tag size={14} />
                    <span>{selectedConv.campaign}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAIAssistant(!showAIAssistant)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${
                showAIAssistant
                  ? 'bg-violet-500 text-white'
                  : 'text-violet-600 border border-violet-300 hover:bg-violet-50'
              }`}
            >
              <Sparkles size={16} />
              <span>IA</span>
            </button>
            <button className="px-3 py-1.5 text-sm font-medium text-[#155B9C] border border-[#155B9C] rounded-lg hover:bg-[#155B9C] hover:text-white transition-colors">
              Transferir
            </button>
            <button className="px-3 py-1.5 text-sm font-medium bg-[#2AA876] text-white rounded-lg hover:bg-[#238f62] transition-colors">
              Resolver
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <MoreVertical size={20} className="text-slate-600" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-md px-4 py-3 rounded-2xl ${
                  msg.sender === 'user'
                    ? 'bg-[#155B9C] text-white'
                    : 'bg-slate-100 text-slate-900'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
                <div
                  className={`text-xs mt-1 ${
                    msg.sender === 'user' ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {msg.time}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-end gap-3">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Paperclip size={20} className="text-slate-600" />
            </button>

            <div className="flex-1">
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Digite sua mensagem..."
                rows={2}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none resize-none transition-all"
              />
            </div>

            <button className="px-6 py-3 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2">
              <Send size={20} />
              <span className="font-medium">Enviar</span>
            </button>
          </div>
        </div>
      </div>

      {showAIAssistant && (
        <div className="w-96">
          <AIAssistant
            conversationContext={messages.map((m) => m.content).join('\n')}
            onUseSuggestion={handleUseSuggestion}
          />
        </div>
      )}
    </div>
  );
}
