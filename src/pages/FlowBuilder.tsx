import { useState } from 'react';
import {
  MessageSquare,
  GitBranch,
  Phone,
  Clock,
  XCircle,
  Play,
  Save,
  Plus,
  Zap,
} from 'lucide-react';
import { FlowSimulator } from '../components/FlowSimulator';

const nodeTypes = [
  { id: 'message', icon: MessageSquare, label: 'Mensagem', color: 'bg-blue-500' },
  { id: 'condition', icon: GitBranch, label: 'Condição', color: 'bg-purple-500' },
  { id: 'transfer', icon: Phone, label: 'Transferir', color: 'bg-green-500' },
  { id: 'wait', icon: Clock, label: 'Aguardar', color: 'bg-amber-500' },
  { id: 'api', icon: Zap, label: 'API Call', color: 'bg-pink-500' },
  { id: 'end', icon: XCircle, label: 'Fim', color: 'bg-red-500' },
];

const exampleNodes = [
  { id: 1, type: 'message', x: 100, y: 100, label: 'Saudação Inicial', connections: [2] },
  {
    id: 2,
    type: 'condition',
    x: 100,
    y: 250,
    label: 'Cliente Existente?',
    connections: [3, 4],
  },
  { id: 3, type: 'message', x: 50, y: 400, label: 'Msg: Cliente VIP', connections: [5] },
  { id: 4, type: 'message', x: 250, y: 400, label: 'Msg: Novo Lead', connections: [5] },
  { id: 5, type: 'transfer', x: 150, y: 550, label: 'Transferir Humano', connections: [] },
];

export function FlowBuilder() {
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [showSimulator, setShowSimulator] = useState(false);

  return (
    <>
      <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Flow Builder</h1>
            <p className="text-slate-600">Crie automações de atendimento</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSimulator(true)}
              className="px-4 py-2 rounded-lg transition-colors flex items-center gap-2 bg-[#2AA876] text-white hover:bg-[#238f62]"
            >
              <Play size={20} />
              <span className="font-medium">Simular Fluxo</span>
            </button>
          <button className="px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2">
            <Save size={20} />
            <span className="font-medium">Salvar</span>
          </button>
        </div>
      </div>

      <div className="flex gap-6 flex-1">
        <div className="w-64 bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="font-bold text-slate-900 mb-4">Componentes</h3>

          <div className="space-y-2">
            {nodeTypes.map((node) => {
              const Icon = node.icon;
              return (
                <button
                  key={node.id}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-200 hover:border-[#155B9C] hover:bg-slate-50 transition-all"
                >
                  <div className={`${node.color} text-white p-2 rounded-lg`}>
                    <Icon size={18} />
                  </div>
                  <span className="font-medium text-slate-700">{node.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800 font-medium mb-2">Dica</p>
            <p className="text-xs text-blue-700">
              Arraste os componentes para o canvas para construir seu fluxo de atendimento
            </p>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-xl border border-slate-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(#e5e7eb_1px,transparent_1px),linear-gradient(to_right,#e5e7eb_1px,transparent_1px)] bg-[size:24px_24px]"></div>

          <div className="relative h-full p-8">
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {exampleNodes.map((node) =>
                node.connections.map((targetId) => {
                  const target = exampleNodes.find((n) => n.id === targetId);
                  if (!target) return null;

                  const startX = node.x + 100;
                  const startY = node.y + 50;
                  const endX = target.x + 100;
                  const endY = target.y;

                  return (
                    <path
                      key={`${node.id}-${targetId}`}
                      d={`M ${startX} ${startY} C ${startX} ${
                        startY + 50
                      }, ${endX} ${endY - 50}, ${endX} ${endY}`}
                      stroke="#155B9C"
                      strokeWidth="2"
                      fill="none"
                    />
                  );
                })
              )}
            </svg>

            {exampleNodes.map((node) => {
              const nodeConfig = nodeTypes.find((t) => t.id === node.type);
              if (!nodeConfig) return null;

              const Icon = nodeConfig.icon;

              return (
                <div
                  key={node.id}
                  style={{
                    position: 'absolute',
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                  }}
                  onClick={() => setSelectedNode(node.id)}
                  className={`w-48 bg-white rounded-xl border-2 transition-all cursor-pointer hover:shadow-lg ${
                    selectedNode === node.id
                      ? 'border-[#155B9C] shadow-lg scale-105'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`${nodeConfig.color} text-white p-2 rounded-lg`}>
                        <Icon size={18} />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-slate-500 uppercase tracking-wide">
                          {nodeConfig.label}
                        </div>
                        <div className="text-sm font-medium text-slate-900">{node.label}</div>
                      </div>
                    </div>

                    {node.type === 'message' && (
                      <div className="mt-3 p-2 bg-slate-50 rounded text-xs text-slate-600">
                        Olá! Como posso ajudar...
                      </div>
                    )}

                    {node.type === 'condition' && (
                      <div className="mt-3 flex gap-2">
                        <div className="flex-1 px-2 py-1 bg-green-50 text-green-700 text-xs rounded text-center">
                          Sim
                        </div>
                        <div className="flex-1 px-2 py-1 bg-red-50 text-red-700 text-xs rounded text-center">
                          Não
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            <button className="absolute bottom-6 right-6 w-12 h-12 bg-[#155B9C] text-white rounded-full shadow-lg hover:bg-[#124a7f] transition-all hover:scale-110 flex items-center justify-center">
              <Plus size={24} />
            </button>
          </div>

          <div className="absolute bottom-6 left-6 bg-white border border-slate-200 rounded-lg p-2 shadow-lg">
            <div className="w-32 h-20 bg-slate-100 rounded border border-slate-300 relative overflow-hidden">
              <div className="absolute inset-0 bg-blue-100 opacity-50 border-2 border-blue-500"></div>
            </div>
            <p className="text-xs text-slate-500 text-center mt-1">Minimapa</p>
          </div>
        </div>

        {selectedNode && (
          <div className="w-80 bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Propriedades do Nó</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Nome</label>
                <input
                  type="text"
                  defaultValue={exampleNodes.find((n) => n.id === selectedNode)?.label}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tipo</label>
                <select className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all">
                  {nodeTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Conteúdo</label>
                <textarea
                  rows={4}
                  placeholder="Digite o conteúdo da mensagem..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Variáveis</label>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded cursor-pointer hover:bg-slate-200">
                    {'{nome}'}
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded cursor-pointer hover:bg-slate-200">
                    {'{email}'}
                  </span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded cursor-pointer hover:bg-slate-200">
                    {'{telefone}'}
                  </span>
                </div>
              </div>

              <button className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                Deletar Nó
              </button>
            </div>
          </div>
        )}
      </div>
    </div>

      {showSimulator && (
        <FlowSimulator nodes={exampleNodes} onClose={() => setShowSimulator(false)} />
      )}
    </>
  );
}
