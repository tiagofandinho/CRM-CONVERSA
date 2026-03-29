import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Columns2 as Columns, Tag, Save, Plus, Trash2, GripVertical, ChevronDown, ChevronUp, Palette, AlertCircle } from 'lucide-react';
import { useCustomFields } from './hooks/useCustomFields';
import { useCRM } from './hooks/useCRM';
import { CalendarIntegrations } from './components/CalendarIntegrations';
import type { CustomField, Stage } from './types';

type Tab = 'fields' | 'stages' | 'calendar' | 'general';

const FIELD_TYPES = [
  { value: 'text', label: 'Texto' },
  { value: 'number', label: 'Numero' },
  { value: 'currency', label: 'Moeda' },
  { value: 'date', label: 'Data' },
  { value: 'datetime', label: 'Data e Hora' },
  { value: 'select', label: 'Selecao Unica' },
  { value: 'multiselect', label: 'Selecao Multipla' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Telefone' },
  { value: 'url', label: 'URL' }
];

export function CRMSettings() {
  const { fields, loading, loadFields, createField, updateField, deleteField } = useCustomFields();
  const { stages, currentPipeline } = useCRM();

  const [activeTab, setActiveTab] = useState<Tab>('fields');
  const [entityType, setEntityType] = useState<'deal' | 'contact' | 'company'>('deal');
  const [editingField, setEditingField] = useState<CustomField | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newField, setNewField] = useState<Partial<CustomField>>({
    name: '',
    field_type: 'text',
    is_required: false,
    options: []
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadFields(entityType);
  }, [loadFields, entityType]);

  const entityFields = fields.filter(f => f.entity_type === entityType);

  const handleCreateField = async () => {
    if (!newField.name) return;

    setSaving(true);
    await createField({
      ...newField,
      entity_type: entityType
    });
    setSaving(false);
    setIsCreating(false);
    setNewField({ name: '', field_type: 'text', is_required: false, options: [] });
  };

  const handleUpdateField = async (fieldId: string, updates: Partial<CustomField>) => {
    setSaving(true);
    await updateField(fieldId, updates);
    setSaving(false);
    setEditingField(null);
  };

  const handleDeleteField = async (fieldId: string) => {
    if (!confirm('Tem certeza que deseja excluir este campo? Os valores salvos serao perdidos.')) return;
    await deleteField(fieldId);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-shrink-0 p-4 lg:p-6 border-b border-slate-200 bg-white">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <SettingsIcon className="text-slate-600" size={24} />
            Configuracoes do CRM
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Personalize campos, estagios e integracoes
          </p>
        </div>
      </div>

      <div className="flex-shrink-0 border-b border-slate-200 bg-white px-4 lg:px-6">
        <div className="flex gap-1">
          {[
            { id: 'fields', label: 'Campos Customizados', icon: Columns },
            { id: 'stages', label: 'Estagios', icon: GripVertical },
            { id: 'calendar', label: 'Calendarios', icon: Palette },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        {activeTab === 'fields' && (
          <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                {['deal', 'contact', 'company'].map(type => (
                  <button
                    key={type}
                    onClick={() => setEntityType(type as typeof entityType)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      entityType === type
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {type === 'deal' ? 'Negocios' : type === 'contact' ? 'Contatos' : 'Empresas'}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsCreating(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
              >
                <Plus size={16} />
                Novo Campo
              </button>
            </div>

            {isCreating && (
              <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <h3 className="font-medium text-slate-900 mb-4">Novo Campo Customizado</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                    <input
                      type="text"
                      value={newField.name}
                      onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                      placeholder="Ex: Numero do Processo"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                    <select
                      value={newField.field_type}
                      onChange={(e) => setNewField({ ...newField, field_type: e.target.value as CustomField['field_type'] })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    >
                      {FIELD_TYPES.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {['select', 'multiselect'].includes(newField.field_type || '') && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Opcoes (uma por linha)
                    </label>
                    <textarea
                      value={newField.options?.map((o: { value: string }) => o.value).join('\n') || ''}
                      onChange={(e) => setNewField({
                        ...newField,
                        options: e.target.value.split('\n').filter(v => v.trim()).map(v => ({
                          label: v.trim(),
                          value: v.trim()
                        }))
                      })}
                      rows={4}
                      placeholder="Opcao 1&#10;Opcao 2&#10;Opcao 3"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none"
                    />
                  </div>
                )}

                <div className="flex items-center gap-4 mb-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={newField.is_required}
                      onChange={(e) => setNewField({ ...newField, is_required: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                    Campo obrigatorio
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCreateField}
                    disabled={!newField.name || saving}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
                  >
                    <Save size={16} />
                    {saving ? 'Salvando...' : 'Criar Campo'}
                  </button>
                  <button
                    onClick={() => {
                      setIsCreating(false);
                      setNewField({ name: '', field_type: 'text', is_required: false, options: [] });
                    }}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg text-sm"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {entityFields.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Columns size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Nenhum campo customizado criado</p>
                  <p className="text-sm mt-1">Clique em "Novo Campo" para comecar</p>
                </div>
              ) : (
                entityFields.map(field => (
                  <div
                    key={field.id}
                    className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-lg"
                  >
                    <GripVertical size={16} className="text-slate-400 cursor-move" />

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900">{field.name}</span>
                        {field.is_required && (
                          <span className="px-1.5 py-0.5 bg-red-100 text-red-600 text-xs rounded">Obrigatorio</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">
                        {FIELD_TYPES.find(t => t.value === field.field_type)?.label}
                        {field.options && field.options.length > 0 && ` (${field.options.length} opcoes)`}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteField(field.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'stages' && (
          <div className="max-w-2xl">
            {!currentPipeline ? (
              <div className="text-center py-12 text-slate-500">
                <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
                <p>Selecione um pipeline primeiro</p>
                <p className="text-sm mt-1">Acesse o CRM e crie ou selecione um pipeline</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-medium text-slate-900">Estagios de {currentPipeline.name}</h3>
                    <p className="text-sm text-slate-500">{stages.length} estagios configurados</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {stages.map((stage, index) => (
                    <div
                      key={stage.id}
                      className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-lg"
                    >
                      <GripVertical size={16} className="text-slate-400 cursor-move" />

                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />

                      <div className="flex-1">
                        <span className="font-medium text-slate-900">{stage.name}</span>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                          <span>Prob.: {stage.deal_probability}%</span>
                          {stage.is_won && <span className="text-green-600">Ganho</span>}
                          {stage.is_lost && <span className="text-red-600">Perdido</span>}
                        </div>
                      </div>

                      <span className="text-sm text-slate-400">#{index + 1}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-700">
                    A edicao de estagios sera implementada em breve. Por enquanto, os estagios sao criados automaticamente com o pipeline.
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="max-w-3xl">
            <CalendarIntegrations />
          </div>
        )}
      </div>
    </div>
  );
}
