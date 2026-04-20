import { useState } from 'react';
import { ChevronDown, Plus, Settings, Check } from 'lucide-react';
import type { Pipeline } from '../../../types/deal';

interface PipelineSelectorProps {
  pipelines: Pipeline[];
  currentPipeline: Pipeline | null;
  onSelect: (pipeline: Pipeline) => void;
  onCreate: (name: string) => void;
}

export function PipelineSelector({ pipelines, currentPipeline, onSelect, onCreate }: PipelineSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newPipelineName, setNewPipelineName] = useState('');

  const handleCreate = () => {
    if (newPipelineName.trim()) {
      onCreate(newPipelineName.trim());
      setNewPipelineName('');
      setIsCreating(false);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
      >
        <span className="font-medium text-slate-900">
          {currentPipeline?.name || 'Selecionar Pipeline'}
        </span>
        <ChevronDown size={18} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden">
            <div className="p-2">
              {pipelines.map(pipeline => (
                <button
                  key={pipeline.id}
                  onClick={() => {
                    onSelect(pipeline);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${
                    currentPipeline?.id === pipeline.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="font-medium">{pipeline.name}</span>
                  {currentPipeline?.id === pipeline.id && <Check size={16} />}
                </button>
              ))}

              {pipelines.length === 0 && !isCreating && (
                <p className="px-3 py-2 text-sm text-slate-500">
                  Nenhum pipeline encontrado
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 p-2">
              {isCreating ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={newPipelineName}
                    onChange={(e) => setNewPipelineName(e.target.value)}
                    placeholder="Nome do pipeline"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreate();
                      if (e.key === 'Escape') setIsCreating(false);
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsCreating(false)}
                      className="flex-1 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleCreate}
                      className="flex-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Criar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsCreating(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Plus size={16} />
                  Novo Pipeline
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
