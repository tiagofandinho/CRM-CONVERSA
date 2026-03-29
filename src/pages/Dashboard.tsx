import { TrendingUp, Users, MessageSquare, Clock, AlertCircle } from 'lucide-react';

const kpis = [
  {
    label: 'Conversas Hoje',
    value: '127',
    change: '+12%',
    trend: 'up',
    icon: MessageSquare,
    color: 'bg-gradient-to-br from-[#155B9C] to-[#2AA876]',
  },
  {
    label: 'Novos Leads',
    value: '45',
    change: '+8%',
    trend: 'up',
    icon: Users,
    color: 'bg-gradient-to-br from-[#155B9C] to-[#2AA876]',
  },
  {
    label: 'Tempo Médio de Resposta',
    value: '4.2min',
    change: '-15%',
    trend: 'up',
    icon: Clock,
    color: 'bg-gradient-to-br from-[#155B9C] to-[#2AA876]',
  },
  {
    label: 'SLA Pendente',
    value: '8',
    change: '-3',
    trend: 'up',
    icon: AlertCircle,
    color: 'bg-gradient-to-br from-[#155B9C] to-[#2AA876]',
  },
];

const recentConversations = [
  {
    id: 1,
    contact: 'Maria Silva',
    message: 'Preciso de informações sobre o processo...',
    time: '2 min atrás',
    channel: 'Instagram',
    priority: 'high',
  },
  {
    id: 2,
    contact: 'João Santos',
    message: 'Bom dia, gostaria de agendar uma consulta',
    time: '15 min atrás',
    channel: 'WhatsApp',
    priority: 'normal',
  },
  {
    id: 3,
    contact: 'Ana Costa',
    message: 'Obrigada pelo atendimento!',
    time: '32 min atrás',
    channel: 'Google Business',
    priority: 'low',
  },
];

const campaignStats = [
  { name: 'Direito Trabalhista', leads: 28, cost: 'R$ 245' },
  { name: 'Direito da Família', leads: 15, cost: 'R$ 180' },
  { name: 'Direito Civil', leads: 12, cost: 'R$ 150' },
];

export function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-600">Visão geral do seu escritório</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`${kpi.color} text-white p-3 rounded-lg`}>
                  <Icon size={24} />
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                  <TrendingUp size={16} />
                  <span>{kpi.change}</span>
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">{kpi.value}</div>
              <div className="text-sm text-slate-600">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900">Conversas Recentes</h2>
            <button className="text-sm text-[#155B9C] font-medium hover:underline">
              Ver todas
            </button>
          </div>

          <div className="space-y-4">
            {recentConversations.map((conv) => (
              <div
                key={conv.id}
                className="flex items-start gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-[#155B9C] to-[#2AA876] rounded-full flex items-center justify-center text-white font-medium">
                  {conv.contact.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900">{conv.contact}</span>
                    <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded">
                      {conv.channel}
                    </span>
                    {conv.priority === 'high' && (
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 truncate">{conv.message}</p>
                  <span className="text-xs text-slate-400 mt-1">{conv.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Leads por Campanha</h2>

          <div className="space-y-4">
            {campaignStats.map((campaign, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{campaign.name}</span>
                  <span className="text-sm font-bold text-slate-900">{campaign.leads} leads</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#155B9C] to-[#2AA876] h-full rounded-full transition-all"
                    style={{ width: `${(campaign.leads / 30) * 100}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Investimento: {campaign.cost}</span>
                  <span>R$ {(parseFloat(campaign.cost.replace('R$ ', '')) / campaign.leads).toFixed(2)}/lead</span>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-6 px-4 py-2 text-sm font-medium text-[#155B9C] border border-[#155B9C] rounded-lg hover:bg-[#155B9C] hover:text-white transition-colors">
            Ver Todas Campanhas
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-6">Volume de Atendimentos (7 dias)</h2>
        <div className="h-64 flex items-end justify-between gap-4">
          {[65, 82, 73, 90, 78, 95, 88].map((value, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full bg-slate-100 rounded-t-lg relative overflow-hidden group">
                <div
                  className="w-full bg-gradient-to-t from-[#155B9C] to-[#2AA876] rounded-t-lg transition-all hover:from-[#124a7f] hover:to-[#238f62]"
                  style={{ height: `${(value / 100) * 240}px` }}
                ></div>
                <div className="absolute top-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-xs px-2 py-1 rounded">
                  {value}
                </div>
              </div>
              <span className="text-xs text-slate-600">
                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'][index]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
