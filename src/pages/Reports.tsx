import {
  Download,
  Calendar,
  TrendingUp,
  Users,
  MessageSquare,
  Clock,
  Target,
  DollarSign,
} from 'lucide-react';

const reportTemplates = [
  {
    id: '1',
    name: 'Performance de Atendimento',
    description: 'Métricas de tempo de resposta, SLA e volume por período',
    category: 'Atendimento',
    icon: Clock,
  },
  {
    id: '2',
    name: 'Funil de Conversão',
    description: 'Taxa de conversão de leads por campanha e canal',
    category: 'Marketing',
    icon: Target,
  },
  {
    id: '3',
    name: 'ROI de Campanhas',
    description: 'Retorno sobre investimento por campanha publicitária',
    category: 'Marketing',
    icon: DollarSign,
  },
  {
    id: '4',
    name: 'Análise de Contatos',
    description: 'Crescimento da base, segmentação e origem',
    category: 'CRM',
    icon: Users,
  },
  {
    id: '5',
    name: 'Eficiência de Fluxos',
    description: 'Taxa de conclusão e pontos de abandono nos fluxos',
    category: 'Automação',
    icon: TrendingUp,
  },
  {
    id: '6',
    name: 'Volume de Mensagens',
    description: 'Quantidade de mensagens por canal e período',
    category: 'Atendimento',
    icon: MessageSquare,
  },
];

const recentReports = [
  {
    id: '1',
    name: 'Performance Semanal - Nov 2024',
    type: 'Performance de Atendimento',
    createdAt: '2 dias atrás',
    createdBy: 'João Silva',
  },
  {
    id: '2',
    name: 'ROI Outubro - Campanhas Meta',
    type: 'ROI de Campanhas',
    createdAt: '5 dias atrás',
    createdBy: 'Maria Santos',
  },
  {
    id: '3',
    name: 'Funil Q4 2024',
    type: 'Funil de Conversão',
    createdAt: '1 semana atrás',
    createdBy: 'Ana Costa',
  },
];

const quickStats = [
  {
    label: 'Relatórios Gerados',
    value: '127',
    change: '+12%',
    icon: TrendingUp,
  },
  {
    label: 'Última Exportação',
    value: 'Há 2h',
    change: null,
    icon: Download,
  },
  {
    label: 'Agendamentos Ativos',
    value: '5',
    change: null,
    icon: Calendar,
  },
];

export function Reports() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Relatórios</h1>
          <p className="text-slate-600">Análises detalhadas e insights do seu escritório</p>
        </div>
        <button className="px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2">
          <Download size={20} />
          <span className="font-medium">Exportar Dados</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                  <Icon size={24} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                  <div className="text-sm text-slate-600">{stat.label}</div>
                </div>
              </div>
              {stat.change && (
                <div className="text-sm font-medium text-green-600">{stat.change}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Templates de Relatórios</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportTemplates.map((template) => {
            const Icon = template.icon;
            return (
              <button
                key={template.id}
                className="text-left p-4 border border-slate-200 rounded-lg hover:border-[#155B9C] hover:bg-slate-50 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="bg-slate-100 group-hover:bg-[#155B9C] group-hover:text-white p-3 rounded-lg transition-colors">
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 mb-1">{template.name}</h3>
                    <p className="text-sm text-slate-600 mb-2">{template.description}</p>
                    <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                      {template.category}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Relatórios Recentes</h2>

          <div className="space-y-3">
            {recentReports.map((report) => (
              <div
                key={report.id}
                className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900 mb-1">{report.name}</h3>
                    <p className="text-sm text-slate-600 mb-2">{report.type}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{report.createdAt}</span>
                      <span>•</span>
                      <span>por {report.createdBy}</span>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                    <Download size={18} className="text-slate-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-4 px-4 py-2 text-sm font-medium text-[#155B9C] border border-[#155B9C] rounded-lg hover:bg-[#155B9C] hover:text-white transition-colors">
            Ver Todos Relatórios
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Relatórios Agendados</h2>

          <div className="space-y-3">
            <div className="p-4 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <Calendar size={20} className="text-[#155B9C]" />
                <h3 className="font-medium text-slate-900">Performance Semanal</h3>
              </div>
              <p className="text-sm text-slate-600 mb-2">
                Toda segunda-feira às 9:00
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Enviado para: time@email.com</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                  Ativo
                </span>
              </div>
            </div>

            <div className="p-4 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <Calendar size={20} className="text-[#155B9C]" />
                <h3 className="font-medium text-slate-900">ROI Mensal</h3>
              </div>
              <p className="text-sm text-slate-600 mb-2">
                Primeiro dia de cada mês às 10:00
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Enviado para: gestao@email.com</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                  Ativo
                </span>
              </div>
            </div>
          </div>

          <button className="w-full mt-4 px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center justify-center gap-2">
            <Calendar size={18} />
            <span className="font-medium">Agendar Novo Relatório</span>
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-500 text-white p-3 rounded-lg">
            <TrendingUp size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-2">Relatórios Personalizados</h3>
            <p className="text-slate-700 mb-4">
              Crie relatórios sob medida arrastando métricas e dimensões. Salve seus
              favoritos e agende envios automáticos.
            </p>
            <button className="px-4 py-2 bg-white text-[#155B9C] rounded-lg hover:bg-slate-50 transition-colors font-medium">
              Criar Relatório Personalizado
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
