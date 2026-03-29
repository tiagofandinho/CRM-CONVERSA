import { Search, Filter, TrendingUp, DollarSign, Users, Target } from 'lucide-react';

const campaigns = [
  {
    id: 1,
    name: 'Direito Trabalhista - Q4 2024',
    platform: 'Meta Ads',
    leads: 28,
    cost: 245.5,
    conversions: 12,
    status: 'active',
    adsets: [
      { name: 'Rescisão', leads: 15, cost: 120 },
      { name: 'Horas Extras', leads: 13, cost: 125.5 },
    ],
  },
  {
    id: 2,
    name: 'Direito da Família',
    platform: 'Meta Ads',
    leads: 15,
    cost: 180.0,
    conversions: 8,
    status: 'active',
    adsets: [
      { name: 'Divórcio', leads: 10, cost: 110 },
      { name: 'Pensão', leads: 5, cost: 70 },
    ],
  },
  {
    id: 3,
    name: 'Direito Civil - Geral',
    platform: 'Google Ads',
    leads: 12,
    cost: 150.0,
    conversions: 5,
    status: 'active',
    adsets: [{ name: 'Geral', leads: 12, cost: 150 }],
  },
];

const recentLeads = [
  {
    id: 1,
    contact: 'Maria Silva',
    campaign: 'Direito Trabalhista - Q4 2024',
    adset: 'Rescisão',
    source: 'Instagram',
    utmCampaign: 'trabalhista_q4',
    fbclid: 'IwAR1x...',
    date: '10 min atrás',
  },
  {
    id: 2,
    contact: 'João Santos',
    campaign: 'Direito da Família',
    adset: 'Divórcio',
    source: 'Facebook',
    utmCampaign: 'familia_divorcio',
    fbclid: 'IwAR2y...',
    date: '1 hora atrás',
  },
  {
    id: 3,
    contact: 'Ana Costa',
    campaign: 'Direito Civil - Geral',
    adset: 'Geral',
    source: 'Google',
    utmCampaign: 'civil_geral',
    fbclid: null,
    date: '2 horas atrás',
  },
];

export function Campaigns() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Campanhas & Atribuição</h1>
        <p className="text-slate-600">Monitore a origem e desempenho dos seus leads</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          {
            label: 'Total de Leads',
            value: '55',
            icon: Users,
            color: 'bg-blue-500',
            change: '+12%',
          },
          {
            label: 'Investimento Total',
            value: 'R$ 575',
            icon: DollarSign,
            color: 'bg-green-500',
            change: '+5%',
          },
          {
            label: 'Custo por Lead',
            value: 'R$ 10.45',
            icon: Target,
            color: 'bg-amber-500',
            change: '-8%',
          },
          {
            label: 'Taxa de Conversão',
            value: '45%',
            icon: TrendingUp,
            color: 'bg-purple-500',
            change: '+3%',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl p-6 border border-slate-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} text-white p-3 rounded-lg`}>
                  <Icon size={24} />
                </div>
                <span className="text-sm font-medium text-green-600">{stat.change}</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
              <div className="text-sm text-slate-600">{stat.label}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Buscar campanhas..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
            />
          </div>
          <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
            <Filter size={20} className="text-slate-600" />
            <span className="font-medium text-slate-700">Filtros</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">Desempenho de Campanhas</h2>
        </div>

        <div className="divide-y divide-slate-200">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-slate-900">{campaign.name}</h3>
                    <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded font-medium">
                      {campaign.status}
                    </span>
                    <span className="text-sm text-slate-500">{campaign.platform}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-6 mb-4">
                <div>
                  <div className="text-sm text-slate-600 mb-1">Leads</div>
                  <div className="text-2xl font-bold text-slate-900">{campaign.leads}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-600 mb-1">Investimento</div>
                  <div className="text-2xl font-bold text-slate-900">
                    R$ {campaign.cost.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-600 mb-1">CPL</div>
                  <div className="text-2xl font-bold text-slate-900">
                    R$ {(campaign.cost / campaign.leads).toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-slate-600 mb-1">Conversões</div>
                  <div className="text-2xl font-bold text-[#2AA876]">{campaign.conversions}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-600 mb-1">Taxa</div>
                  <div className="text-2xl font-bold text-[#2AA876]">
                    {((campaign.conversions / campaign.leads) * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-slate-700">Ad Sets</div>
                {campaign.adsets.map((adset, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-8 bg-[#155B9C] rounded"></div>
                      <div>
                        <div className="font-medium text-slate-900">{adset.name}</div>
                        <div className="text-xs text-slate-500">
                          {adset.leads} leads • R$ {adset.cost.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">
                        R$ {(adset.cost / adset.leads).toFixed(2)}
                      </div>
                      <div className="text-xs text-slate-500">por lead</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">Leads Recentes com Atribuição</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Contato
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Campanha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Ad Set
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Origem
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  UTM Campaign
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recentLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-[#155B9C] to-[#2AA876] rounded-full flex items-center justify-center text-white font-medium text-sm">
                        {lead.contact.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-900">{lead.contact}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-900">{lead.campaign}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">{lead.adset}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded font-medium">
                      {lead.source}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded">
                      {lead.utmCampaign}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">{lead.date}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
