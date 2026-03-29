import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, FastForward, CheckCircle2, XCircle } from 'lucide-react';

interface SimulationStep {
  nodeId: number;
  nodeName: string;
  timestamp: number;
  action: string;
  result?: 'success' | 'error' | 'pending';
  message?: string;
}

interface FlowSimulatorProps {
  nodes: any[];
  onClose: () => void;
}

export function FlowSimulator({ nodes, onClose }: FlowSimulatorProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [executionLog, setExecutionLog] = useState<SimulationStep[]>([]);
  const [contactData, setContactData] = useState({
    name: 'Maria Silva',
    email: 'maria@email.com',
    phone: '(11) 99999-1111',
    isExisting: true,
  });

  useEffect(() => {
    if (isPlaying && currentStep < nodes.length) {
      const timer = setTimeout(() => {
        const node = nodes[currentStep];
        const step: SimulationStep = {
          nodeId: node.id,
          nodeName: node.label,
          timestamp: Date.now(),
          action: getActionDescription(node.type),
          result: 'success',
          message: getStepMessage(node.type, contactData),
        };

        setExecutionLog((prev) => [...prev, step]);
        setCurrentStep((prev) => prev + 1);
      }, 1000 / speed);

      return () => clearTimeout(timer);
    } else if (currentStep >= nodes.length) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentStep, nodes, speed, contactData]);

  function getActionDescription(type: string): string {
    const actions: Record<string, string> = {
      message: 'Enviando mensagem...',
      condition: 'Avaliando condição...',
      api: 'Chamando API...',
      transfer: 'Transferindo para humano...',
      wait: 'Aguardando...',
      end: 'Finalizando fluxo',
    };
    return actions[type] || 'Executando ação...';
  }

  function getStepMessage(type: string, data: typeof contactData): string {
    const messages: Record<string, string> = {
      message: `Mensagem enviada para ${data.name}`,
      condition: data.isExisting ? 'Condição: Cliente existente = SIM' : 'Condição: Cliente existente = NÃO',
      api: 'API respondeu com sucesso (200 OK)',
      transfer: `Conversa transferida para equipe de ${data.isExisting ? 'VIP' : 'novos leads'}`,
      wait: 'Aguardando 5 segundos...',
      end: 'Fluxo finalizado com sucesso',
    };
    return messages[type] || 'Ação executada';
  }

  function handleReset() {
    setCurrentStep(0);
    setExecutionLog([]);
    setIsPlaying(false);
  }

  function handlePlayPause() {
    setIsPlaying(!isPlaying);
  }

  const currentNode = nodes[currentStep];
  const progress = (currentStep / nodes.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Simulador de Fluxo</h2>
              <p className="text-slate-600 mt-1">Visualize a execução passo a passo</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <XCircle size={24} className="text-slate-600" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#155B9C] to-[#2AA876] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-slate-600 mt-2">
                <span>
                  Passo {currentStep}/{nodes.length}
                </span>
                <span>{Math.round(progress)}% completo</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          <div className="w-80 border-r border-slate-200 bg-slate-50 p-4 overflow-y-auto">
            <h3 className="font-bold text-slate-900 mb-3">Dados de Teste</h3>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nome</label>
                <input
                  type="text"
                  value={contactData.name}
                  onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={contactData.email}
                  onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Telefone</label>
                <input
                  type="tel"
                  value={contactData.phone}
                  onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-sm font-medium text-slate-700">Cliente Existente</span>
                <button
                  onClick={() =>
                    setContactData({ ...contactData, isExisting: !contactData.isExisting })
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    contactData.isExisting ? 'bg-[#2AA876]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      contactData.isExisting ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <h3 className="font-bold text-slate-900 mb-3">Controles</h3>

            <div className="space-y-2">
              <button
                onClick={handlePlayPause}
                disabled={currentStep >= nodes.length}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPlaying ? (
                  <>
                    <Pause size={18} />
                    <span className="font-medium">Pausar</span>
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    <span className="font-medium">
                      {currentStep === 0 ? 'Iniciar' : 'Continuar'}
                    </span>
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <RotateCcw size={18} />
                <span className="font-medium">Reiniciar</span>
              </button>

              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <label className="block text-xs font-medium text-slate-700 mb-2">
                  Velocidade: {speed}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.5"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>Lento</span>
                  <span>Rápido</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FastForward size={20} />
              Log de Execução
            </h3>

            {executionLog.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <Play size={48} className="mx-auto mb-4 opacity-30" />
                <p>Inicie a simulação para ver o log de execução</p>
              </div>
            ) : (
              <div className="space-y-3">
                {executionLog.map((step, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      index === executionLog.length - 1
                        ? 'border-[#155B9C] bg-blue-50 scale-105'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            step.result === 'success'
                              ? 'bg-green-100 text-green-600'
                              : step.result === 'error'
                              ? 'bg-red-100 text-red-600'
                              : 'bg-blue-100 text-blue-600'
                          }`}
                        >
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{step.nodeName}</h4>
                          <p className="text-sm text-slate-600">{step.action}</p>
                        </div>
                      </div>
                      <CheckCircle2 size={20} className="text-green-500" />
                    </div>

                    {step.message && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg text-sm text-slate-700">
                        {step.message}
                      </div>
                    )}

                    <div className="mt-2 text-xs text-slate-400">
                      {new Date(step.timestamp).toLocaleTimeString('pt-BR')}
                    </div>
                  </div>
                ))}

                {currentStep >= nodes.length && (
                  <div className="p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-2 border-green-300">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle2 size={32} className="text-green-600" />
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg">
                          Simulação Concluída!
                        </h4>
                        <p className="text-sm text-slate-600">
                          O fluxo foi executado com sucesso em {executionLog.length} passos
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
