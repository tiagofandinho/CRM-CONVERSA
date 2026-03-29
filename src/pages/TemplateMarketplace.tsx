import { useState } from 'react';
import {
  Search,
  Download,
  Star,
  Clock,
  GitBranch,
  TrendingUp,
  Sparkles,
  Filter,
  CheckCircle2,
} from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  rating: number;
  downloads: number;
  nodes: number;
  setupTime: string;
  preview: string;
  tags: string[];
  featured?: boolean;
}

const categories = [
  { id: 'all', label: 'Todos', count: 24 },
  { id: 'atendimento', label: 'Atendimento', count: 8 },
  { id: 'vendas', label: 'Vendas', count: 6 },
  { id: 'suporte', label: 'Suporte', count: 4 },
  { id: 'marketing', label: 'Marketing', count: 3 },
  { id: 'qualificacao', label: 'Qualificação', count: 3 },
];

const templates: Template[] = [
  {
    id: '1',
    name: 'Atendimento Jurídico Completo',
    description:
      'Fluxo completo para triagem de casos jurídicos, com coleta de informações, qualificação de urgência e direcionamento ao advogado especializado.',
    category: 'atendimento',
    rating: 4.9,
    downloads: 1247,
    nodes: 18,
    setupTime: '10 min',
    preview: 'Saudação → Tipo de Caso → Urgência → Coleta de Dados → Transferência',
    tags: ['Jurídico', 'Triagem', 'Popular'],
    featured: true,
  },
  {
    id: '2',
    name: 'Qualificação de Leads',
    description:
      'Identifica leads qualificados através de perguntas estratégicas sobre orçamento, prazo e necessidade. Calcula score e direciona para vendas.',
    category: 'qualificacao',
    rating: 4.8,
    downloads: 892,
    nodes: 12,
    setupTime: '7 min',
    preview: 'Saudação → Perguntas → Score → CRM → Notificação',
    tags: ['Vendas', 'Lead Score'],
    featured: true,
  },
  {
    id: '3',
    name: 'Agendamento de Consultas',
    description:
      'Automatiza o agendamento de consultas jurídicas, verifica disponibilidade, envia confirmação e lembretes antes da reunião.',
    category: 'atendimento',
    rating: 4.7,
    downloads: 756,
    nodes: 15,
    setupTime: '12 min',
    preview: 'Intenção → Calendário → Confirmação → Lembrete → Feedback',
    tags: ['Agendamento', 'Consulta'],
  },
  {
    id: '4',
    name: 'Follow-up Inteligente',
    description:
      'Acompanhamento automático de leads frios. Envia mensagens personalizadas em intervalos estratégicos para reengajar o contato.',
    category: 'vendas',
    rating: 4.6,
    downloads: 634,
    nodes: 10,
    setupTime: '5 min',
    preview: 'Trigger de Tempo → Verificar Status → Mensagem → Ação',
    tags: ['Reengajamento', 'Automação'],
  },
  {
    id: '5',
    name: 'Pesquisa de Satisfação',
    description:
      'Coleta feedback após atendimento finalizado. Avalia NPS, identifica problemas e encaminha reclamações para gestão.',
    category: 'suporte',
    rating: 4.8,
    downloads: 523,
    nodes: 8,
    setupTime: '8 min',
    preview: 'Trigger → NPS → Comentário → Análise → Ação',
    tags: ['NPS', 'Feedback'],
    featured: true,
  },
  {
    id: '6',
    name: 'Campanha de Aniversário',
    description:
      'Envia mensagem personalizada no aniversário do cliente com cupom especial. Aumenta engajamento e vendas recorrentes.',
    category: 'marketing',
    rating: 4.5,
    downloads: 412,
    nodes: 6,
    setupTime: '4 min',
    preview: 'Trigger de Data → Mensagem → Cupom → Rastreamento',
    tags: ['Relacionamento', 'Fidelização'],
  },
  {
    id: '7',
    name: 'Suporte Técnico Tier 1',
    description:
      'Resolve problemas comuns através de FAQ inteligente. Casos complexos são escalados para atendimento humano.',
    category: 'suporte',
    rating: 4.4,
    downloads: 389,
    nodes: 14,
    setupTime: '15 min',
    preview: 'Problema → FAQ → Resolução → Escalonamento',
    tags: ['Suporte', 'Automação'],
  },
  {
    id: '8',
    name: 'Captação de Casos Trabalhistas',
    description:
      'Especializado em direito trabalhista. Coleta informações sobre demissão, rescisão e direitos, calculando viabilidade do caso.',
    category: 'atendimento',
    rating: 4.9,
    downloads: 298,
    nodes: 16,
    setupTime: '11 min',
    preview: 'Situação → Documentos → Cálculo → Viabilidade → Proposta',
    tags: ['Trabalhista', 'Especializado'],
  },
];

export function TemplateMarketplace() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [installedTemplates, setInstalledTemplates] = useState<string[]>([]);

  const filteredTemplates = templates.filter((template) => {
    const matchesCategory =
      selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredTemplates = templates.filter((t) => t.featured);

  function handleInstall(templateId: string) {
    setInstalledTemplates([...installedTemplates, templateId]);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Marketplace de Templates
          </h1>
          <p className="text-slate-600">
            Acelere sua automação com fluxos prontos para usar
          </p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-[#155B9C] rounded-xl p-8 text-white">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={24} />
              <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                Novidade
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Templates Verificados</h2>
            <p className="text-blue-100 mb-4 max-w-2xl">
              Todos os templates foram criados por especialistas e testados em ambientes de
              produção. Instale em segundos e personalize conforme necessário.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>Testado em produção</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>Suporte incluído</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>Atualizações gratuitas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-64 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 mb-4">
              <Filter size={18} className="text-slate-600" />
              <h3 className="font-bold text-slate-900">Categorias</h3>
            </div>
            <div className="space-y-1">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-[#155B9C] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="font-medium">{category.label}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      selectedCategory === category.id
                        ? 'bg-white/20'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {category.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="font-bold text-slate-900 mb-3">Estatísticas</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Templates disponíveis</span>
                <span className="font-bold text-slate-900">24</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Downloads totais</span>
                <span className="font-bold text-slate-900">5.2k</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Avaliação média</span>
                <div className="flex items-center gap-1">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span className="font-bold text-slate-900">4.7</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar templates por nome, descrição ou tags..."
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
            />
          </div>

          {searchQuery === '' && selectedCategory === 'all' && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-[#155B9C]" />
                <h2 className="text-xl font-bold text-slate-900">Templates em Destaque</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
                {featuredTemplates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    isInstalled={installedTemplates.includes(template.id)}
                    onInstall={handleInstall}
                    featured
                  />
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {selectedCategory === 'all' ? 'Todos os Templates' : 'Resultados'}
              <span className="text-slate-500 font-normal ml-2">
                ({filteredTemplates.length})
              </span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  isInstalled={installedTemplates.includes(template.id)}
                  onInstall={handleInstall}
                />
              ))}
            </div>

            {filteredTemplates.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <Search size={48} className="mx-auto mb-4 opacity-30" />
                <p>Nenhum template encontrado</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface TemplateCardProps {
  template: Template;
  isInstalled: boolean;
  onInstall: (id: string) => void;
  featured?: boolean;
}

function TemplateCard({ template, isInstalled, onInstall, featured }: TemplateCardProps) {
  return (
    <div
      className={`bg-white rounded-xl border-2 transition-all hover:shadow-lg ${
        featured ? 'border-[#2AA876]' : 'border-slate-200 hover:border-[#155B9C]'
      }`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-slate-900">{template.name}</h3>
              {featured && (
                <Star size={16} className="fill-amber-400 text-amber-400" />
              )}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{template.description}</p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-3 mb-3">
          <div className="text-xs text-slate-500 mb-1">Preview do fluxo:</div>
          <div className="text-sm text-slate-700 font-mono">{template.preview}</div>
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          {template.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4 text-sm text-slate-600">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span className="font-medium">{template.rating}</span>
            </div>
            <div className="flex items-center gap-1">
              <Download size={14} />
              <span>{template.downloads}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <GitBranch size={14} />
              <span>{template.nodes} nós</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>{template.setupTime}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => onInstall(template.id)}
          disabled={isInstalled}
          className={`w-full px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
            isInstalled
              ? 'bg-green-100 text-green-700 cursor-not-allowed'
              : 'bg-[#155B9C] text-white hover:bg-[#124a7f]'
          }`}
        >
          {isInstalled ? (
            <>
              <CheckCircle2 size={18} />
              <span>Instalado</span>
            </>
          ) : (
            <>
              <Download size={18} />
              <span>Instalar Template</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
