import { useState } from 'react'
import { CreditCard, CheckCircle, ExternalLink, Download, AlertCircle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'

const PLANS = [
  {
    id: 'starter' as const,
    name: 'Starter',
    price: 199,
    features: ['3 usuários', '3 canais', '2.000 conversas/mês', 'Automações básicas'],
  },
  {
    id: 'growth' as const,
    name: 'Growth',
    price: 599,
    features: ['10 usuários', '10 canais', 'Conversas ilimitadas', 'CRM + Pipeline', 'Relatórios avançados'],
  },
  {
    id: 'business' as const,
    name: 'Business',
    price: 1499,
    features: ['Usuários ilimitados', 'Canais ilimitados', 'White-label', 'API pública', 'SLA personalizado'],
  },
]

interface Invoice {
  id: string
  number: string | null
  status: string
  amount_paid: number
  currency: string
  created: number
  hosted_invoice_url: string | null
  invoice_pdf: string | null
}

export function BillingPage() {
  const organization = useAuthStore((s) => s.organization)
  const [isRedirecting, setIsRedirecting] = useState(false)

  const { data: invoicesData, isLoading: invoicesLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('list-invoices')
      if (error) throw error
      return data.invoices as Invoice[]
    },
    enabled: !!organization?.stripe_customer_id,
  })

  async function handleSubscribe(planId: 'starter' | 'growth' | 'business') {
    setIsRedirecting(true)
    try {
      const { data, error } = await supabase.functions.invoke('create-stripe-checkout', {
        body: { planId },
      })
      if (error) throw error
      window.location.href = data.checkoutUrl
    } catch (e) {
      console.error(e)
      setIsRedirecting(false)
    }
  }

  async function handleManage() {
    setIsRedirecting(true)
    try {
      const { data, error } = await supabase.functions.invoke('create-billing-portal')
      if (error) throw error
      window.location.href = data.portalUrl
    } catch (e) {
      console.error(e)
      setIsRedirecting(false)
    }
  }

  const currentPlan = organization?.plan ?? 'starter'
  const planStatus = organization?.plan_status ?? 'trialing'

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Assinatura e cobrança</h2>
        <p className="text-sm text-gray-500 mt-1">Gerencie seu plano e histórico de pagamentos</p>
      </div>

      {/* Current plan status */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 capitalize">Plano {currentPlan}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                planStatus === 'active' ? 'bg-green-100 text-green-700'
                : planStatus === 'trialing' ? 'bg-blue-100 text-blue-700'
                : planStatus === 'past_due' ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-500'
              }`}>
                {planStatus === 'active' ? 'Ativo' : planStatus === 'trialing' ? 'Período de teste' : planStatus === 'past_due' ? 'Pagamento pendente' : 'Cancelado'}
              </span>
            </div>
            {planStatus === 'past_due' && (
              <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                <AlertCircle size={14} />
                Atualize seu método de pagamento para manter o acesso
              </p>
            )}
          </div>
          {organization?.stripe_subscription_id && (
            <button
              onClick={handleManage}
              disabled={isRedirecting}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <CreditCard size={14} />
              Gerenciar assinatura
              <ExternalLink size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan
          return (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col ${
                isCurrent ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-gray-100'
              }`}
            >
              {isCurrent && (
                <div className="flex items-center gap-1 text-xs text-indigo-600 font-medium mb-2">
                  <CheckCircle size={12} />
                  Plano atual
                </div>
              )}
              <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>
              <div className="mt-1 mb-4">
                <span className="text-3xl font-bold text-gray-900">R${plan.price}</span>
                <span className="text-gray-400 text-sm">/mês</span>
              </div>
              <ul className="space-y-1.5 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              {!isCurrent && (
                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={isRedirecting}
                  className="mt-4 w-full py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {isRedirecting ? 'Redirecionando...' : `Assinar ${plan.name}`}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Invoice history */}
      {(invoicesData?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Histórico de faturas</h3>
          <div className="divide-y divide-gray-50">
            {invoicesData!.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {inv.number ?? inv.id.slice(-8).toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(inv.created * 1000).toLocaleDateString('pt-BR')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    inv.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {inv.status === 'paid' ? 'Pago' : inv.status}
                  </span>
                  <span className="text-sm font-semibold text-gray-700">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: inv.currency.toUpperCase() }).format(inv.amount_paid / 100)}
                  </span>
                  {inv.invoice_pdf && (
                    <a href={inv.invoice_pdf} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-600">
                      <Download size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
