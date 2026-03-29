import { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Zap,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Lightbulb,
} from 'lucide-react';

interface Suggestion {
  id: string;
  text: string;
  tone: 'formal' | 'friendly' | 'empathetic' | 'professional';
  confidence: number;
}

interface ConversationInsight {
  sentiment: 'positive' | 'neutral' | 'negative' | 'urgent';
  priority: 'low' | 'medium' | 'high';
  category: string;
  suggestedActions: string[];
}

interface AIAssistantProps {
  conversationContext?: string;
  onUseSuggestion?: (text: string) => void;
}

export function AIAssistant({ conversationContext, onUseSuggestion }: AIAssistantProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [insights, setInsights] = useState<ConversationInsight | null>(null);
  const [selectedTone, setSelectedTone] = useState<string>('all');

  useEffect(() => {
    if (conversationContext) {
      generateSuggestions();
    }
  }, [conversationContext]);

  function generateSuggestions() {
    setIsGenerating(true);

    setTimeout(() => {
      setSuggestions([
        {
          id: '1',
          text: 'Entendo sua situação. Vou verificar os detalhes do seu caso e retorno em até 24 horas com uma análise completa.',
          tone: 'professional',
          confidence: 0.92,
        },
        {
          id: '2',
          text: 'Olá! Ficamos felizes com seu interesse. Para darmos prosseguimento, preciso de mais informações sobre o caso. Poderia nos fornecer detalhes?',
          tone: 'friendly',
          confidence: 0.88,
        },
        {
          id: '3',
          text: 'Agradecemos seu contato. Nossa equipe está analisando sua solicitação e entrará em contato em breve.',
          tone: 'formal',
          confidence: 0.85,
        },
        {
          id: '4',
          text: 'Lamento muito pela situação. Vamos trabalhar juntos para resolver isso da melhor forma possível. Conte comigo.',
          tone: 'empathetic',
          confidence: 0.79,
        },
      ]);

      setInsights({
        sentiment: 'neutral',
        priority: 'medium',
        category: 'Consulta Jurídica',
        suggestedActions: [
          'Coletar documentos necessários',
          'Agendar consulta presencial',
          'Verificar prazos',
          'Calcular honorários',
        ],
      });

      setIsGenerating(false);
    }, 1500);
  }

  function handleRefresh() {
    generateSuggestions();
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    if (onUseSuggestion) {
      onUseSuggestion(text);
    }
  }

  const filteredSuggestions =
    selectedTone === 'all'
      ? suggestions
      : suggestions.filter((s) => s.tone === selectedTone);

  const sentimentConfig = {
    positive: { color: 'bg-green-100 text-green-700', icon: CheckCircle2, label: 'Positivo' },
    neutral: { color: 'bg-blue-100 text-blue-700', icon: MessageSquare, label: 'Neutro' },
    negative: { color: 'bg-red-100 text-red-700', icon: AlertCircle, label: 'Negativo' },
    urgent: { color: 'bg-amber-100 text-amber-700', icon: Clock, label: 'Urgente' },
  };

  const priorityConfig = {
    low: { color: 'bg-slate-100 text-slate-700', label: 'Baixa' },
    medium: { color: 'bg-blue-100 text-blue-700', label: 'Média' },
    high: { color: 'bg-red-100 text-red-700', label: 'Alta' },
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200">
      <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-violet-50 to-purple-50">
        <div className="flex items-center gap-2 mb-2">
          <div className="bg-gradient-to-r from-violet-500 to-purple-500 text-white p-2 rounded-lg">
            <Sparkles size={18} />
          </div>
          <h3 className="font-bold text-slate-900">Assistente IA</h3>
        </div>
        <p className="text-xs text-slate-600">
          Sugestões inteligentes para suas respostas
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {insights && (
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <TrendingUp size={16} />
              Análise da Conversa
            </h4>

            <div className="space-y-3">
              <div>
                <div className="text-xs text-slate-600 mb-1">Sentimento</div>
                <div className="flex items-center gap-2">
                  {(() => {
                    const config = sentimentConfig[insights.sentiment];
                    const Icon = config.icon;
                    return (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${config.color}`}
                      >
                        <Icon size={12} />
                        {config.label}
                      </span>
                    );
                  })()}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-600 mb-1">Prioridade</div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    priorityConfig[insights.priority].color
                  }`}
                >
                  {priorityConfig[insights.priority].label}
                </span>
              </div>

              <div>
                <div className="text-xs text-slate-600 mb-1">Categoria</div>
                <span className="text-sm font-medium text-slate-900">
                  {insights.category}
                </span>
              </div>

              <div>
                <div className="text-xs text-slate-600 mb-2 flex items-center gap-1">
                  <Lightbulb size={12} />
                  Ações Sugeridas
                </div>
                <div className="space-y-1">
                  {insights.suggestedActions.map((action, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="text-violet-500 mt-0.5">•</span>
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Zap size={16} />
              Respostas Sugeridas
            </h4>
            <button
              onClick={handleRefresh}
              disabled={isGenerating}
              className="p-1 hover:bg-slate-100 rounded transition-colors disabled:opacity-50"
              title="Gerar novas sugestões"
            >
              <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
            {['all', 'professional', 'friendly', 'formal', 'empathetic'].map((tone) => (
              <button
                key={tone}
                onClick={() => setSelectedTone(tone)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedTone === tone
                    ? 'bg-violet-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tone === 'all'
                  ? 'Todos'
                  : tone === 'professional'
                  ? 'Profissional'
                  : tone === 'friendly'
                  ? 'Amigável'
                  : tone === 'formal'
                  ? 'Formal'
                  : 'Empático'}
              </button>
            ))}
          </div>

          {isGenerating ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-slate-100 rounded-lg p-4 animate-pulse">
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSuggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="bg-white border-2 border-slate-200 rounded-lg p-4 hover:border-violet-300 transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        suggestion.tone === 'professional'
                          ? 'bg-blue-100 text-blue-700'
                          : suggestion.tone === 'friendly'
                          ? 'bg-green-100 text-green-700'
                          : suggestion.tone === 'formal'
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {suggestion.tone === 'professional'
                        ? 'Profissional'
                        : suggestion.tone === 'friendly'
                        ? 'Amigável'
                        : suggestion.tone === 'formal'
                        ? 'Formal'
                        : 'Empático'}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <TrendingUp size={12} />
                      <span>{Math.round(suggestion.confidence * 100)}%</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed mb-3">
                    {suggestion.text}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(suggestion.text)}
                      className="flex-1 px-3 py-1.5 bg-violet-500 text-white rounded-lg hover:bg-violet-600 transition-colors flex items-center justify-center gap-2 text-xs font-medium"
                    >
                      <Copy size={14} />
                      Usar Resposta
                    </button>
                    <button
                      className="p-1.5 hover:bg-green-50 rounded transition-colors"
                      title="Útil"
                    >
                      <ThumbsUp size={14} className="text-slate-400 hover:text-green-600" />
                    </button>
                    <button
                      className="p-1.5 hover:bg-red-50 rounded transition-colors"
                      title="Não útil"
                    >
                      <ThumbsDown size={14} className="text-slate-400 hover:text-red-600" />
                    </button>
                  </div>
                </div>
              ))}

              {filteredSuggestions.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <MessageSquare size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Nenhuma sugestão disponível</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-violet-50 border border-violet-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Sparkles size={16} className="text-violet-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-violet-900 mb-1">Dica do Assistente</p>
              <p className="text-xs text-violet-700">
                As sugestões são geradas com base no contexto da conversa e podem ser
                editadas antes de enviar
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
