import { useState, useRef, useCallback } from 'react';
import {
  Upload, FileSpreadsheet, ArrowRight, Check, X, AlertCircle,
  ChevronDown, RefreshCw, Download, Eye, Trash2
} from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';

type EntityType = 'deal' | 'contact' | 'company';
type Step = 'upload' | 'mapping' | 'preview' | 'importing' | 'complete';

interface FieldMapping {
  source: string;
  target: string;
  transform?: string;
}

interface ParsedRow {
  [key: string]: string;
}

const TARGET_FIELDS: Record<EntityType, { key: string; label: string; required: boolean }[]> = {
  deal: [
    { key: 'name', label: 'Nome', required: true },
    { key: 'value', label: 'Valor', required: false },
    { key: 'expected_close_date', label: 'Previsao de Fechamento', required: false },
    { key: 'probability', label: 'Probabilidade', required: false },
    { key: 'contact_email', label: 'Email do Contato', required: false },
    { key: 'company_name', label: 'Nome da Empresa', required: false },
    { key: 'notes', label: 'Notas', required: false }
  ],
  contact: [
    { key: 'full_name', label: 'Nome Completo', required: true },
    { key: 'email', label: 'Email', required: false },
    { key: 'phone', label: 'Telefone', required: false },
    { key: 'company', label: 'Empresa', required: false },
    { key: 'position', label: 'Cargo', required: false },
    { key: 'notes', label: 'Notas', required: false }
  ],
  company: [
    { key: 'name', label: 'Nome', required: true },
    { key: 'domain', label: 'Dominio', required: false },
    { key: 'industry', label: 'Setor', required: false },
    { key: 'size', label: 'Tamanho', required: false },
    { key: 'phone', label: 'Telefone', required: false },
    { key: 'address', label: 'Endereco', required: false },
    { key: 'notes', label: 'Notas', required: false }
  ]
};

interface ImportWizardProps {
  onClose: () => void;
  onComplete?: () => void;
}

export function ImportWizard({ onClose, onComplete }: ImportWizardProps) {
  const { profile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>('upload');
  const [entityType, setEntityType] = useState<EntityType>('deal');
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [mappings, setMappings] = useState<FieldMapping[]>([]);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ imported: number; failed: number; errors: string[] }>({
    imported: 0,
    failed: 0,
    errors: []
  });

  const parseCSV = (content: string): { headers: string[]; rows: ParsedRow[] } => {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length === 0) return { headers: [], rows: [] };

    const parseRow = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = parseRow(lines[0]);
    const rows = lines.slice(1).map(line => {
      const values = parseRow(line);
      const row: ParsedRow = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      return row;
    });

    return { headers, rows };
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);

    const content = await selectedFile.text();
    const { headers: parsedHeaders, rows: parsedRows } = parseCSV(content);

    setHeaders(parsedHeaders);
    setRows(parsedRows);

    const autoMappings: FieldMapping[] = [];
    const targetFields = TARGET_FIELDS[entityType];

    parsedHeaders.forEach(header => {
      const headerLower = header.toLowerCase().replace(/[^a-z0-9]/g, '');
      const match = targetFields.find(field => {
        const fieldLower = field.key.toLowerCase().replace(/_/g, '');
        const labelLower = field.label.toLowerCase().replace(/[^a-z0-9]/g, '');
        return headerLower.includes(fieldLower) || headerLower.includes(labelLower);
      });

      if (match) {
        autoMappings.push({ source: header, target: match.key });
      }
    });

    setMappings(autoMappings);
    setStep('mapping');
  };

  const updateMapping = (sourceField: string, targetField: string) => {
    setMappings(prev => {
      const existing = prev.find(m => m.source === sourceField);
      if (existing) {
        if (targetField === '') {
          return prev.filter(m => m.source !== sourceField);
        }
        return prev.map(m => m.source === sourceField ? { ...m, target: targetField } : m);
      }
      if (targetField !== '') {
        return [...prev, { source: sourceField, target: targetField }];
      }
      return prev;
    });
  };

  const getMappedTarget = (source: string): string => {
    return mappings.find(m => m.source === source)?.target || '';
  };

  const canProceed = (): boolean => {
    const requiredFields = TARGET_FIELDS[entityType].filter(f => f.required);
    return requiredFields.every(field =>
      mappings.some(m => m.target === field.key)
    );
  };

  const handleImport = async () => {
    if (!profile?.organization_id) return;

    setStep('importing');
    setImporting(true);
    setProgress(0);

    const importedCount = { success: 0, failed: 0, errors: [] as string[] };
    const total = rows.length;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      try {
        const data: Record<string, unknown> = {
          organization_id: profile.organization_id
        };

        mappings.forEach(mapping => {
          const value = row[mapping.source];
          if (value !== undefined && value !== '') {
            if (mapping.target === 'value' || mapping.target === 'probability') {
              data[mapping.target] = parseFloat(value.replace(/[^0-9.-]/g, '')) || 0;
            } else if (mapping.target === 'expected_close_date') {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                data[mapping.target] = date.toISOString().split('T')[0];
              }
            } else {
              data[mapping.target] = value;
            }
          }
        });

        let table = '';
        switch (entityType) {
          case 'deal':
            table = 'crm_deals';
            break;
          case 'contact':
            table = 'contacts';
            break;
          case 'company':
            table = 'crm_companies';
            break;
        }

        const { error } = await supabase.from(table).insert(data);

        if (error) {
          throw error;
        }

        importedCount.success++;
      } catch (error) {
        importedCount.failed++;
        importedCount.errors.push(`Linha ${i + 2}: ${(error as Error).message}`);
      }

      setProgress(Math.round(((i + 1) / total) * 100));
    }

    setResults({
      imported: importedCount.success,
      failed: importedCount.failed,
      errors: importedCount.errors.slice(0, 10)
    });

    setImporting(false);
    setStep('complete');
  };

  const handleComplete = () => {
    onComplete?.();
    onClose();
  };

  const downloadTemplate = () => {
    const fields = TARGET_FIELDS[entityType];
    const headers = fields.map(f => f.label).join(',');
    const exampleRow = fields.map(f => {
      switch (f.key) {
        case 'name':
        case 'full_name':
          return 'Exemplo';
        case 'email':
          return 'exemplo@email.com';
        case 'phone':
          return '(11) 99999-9999';
        case 'value':
          return '10000';
        case 'probability':
          return '50';
        default:
          return '';
      }
    }).join(',');

    const csv = `${headers}\n${exampleRow}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${entityType}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Importar Dados</h2>
            <p className="text-sm text-slate-500 mt-1">
              {step === 'upload' && 'Selecione um arquivo CSV para importar'}
              {step === 'mapping' && 'Mapeie as colunas do arquivo para os campos do sistema'}
              {step === 'preview' && 'Revise os dados antes de importar'}
              {step === 'importing' && 'Importando dados...'}
              {step === 'complete' && 'Importacao concluida'}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-200 bg-slate-50">
          {['upload', 'mapping', 'preview', 'complete'].map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === s ? 'bg-blue-600 text-white' :
                ['mapping', 'preview', 'importing', 'complete'].indexOf(step) > i - 1
                  ? 'bg-green-100 text-green-600'
                  : 'bg-slate-200 text-slate-500'
              }`}>
                {['mapping', 'preview', 'importing', 'complete'].indexOf(step) > i - 1 ? (
                  <Check size={16} />
                ) : (
                  i + 1
                )}
              </div>
              {i < 3 && (
                <div className={`w-12 h-0.5 mx-2 ${
                  ['mapping', 'preview', 'importing', 'complete'].indexOf(step) > i
                    ? 'bg-green-200'
                    : 'bg-slate-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'upload' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tipo de Dados
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'deal', label: 'Negocios' },
                    { id: 'contact', label: 'Contatos' },
                    { id: 'company', label: 'Empresas' }
                  ].map(type => (
                    <button
                      key={type.id}
                      onClick={() => setEntityType(type.id as EntityType)}
                      className={`p-4 rounded-lg border text-center transition-all ${
                        entityType === type.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all"
              >
                <Upload size={48} className="mx-auto text-slate-400 mb-4" />
                <p className="text-slate-600 mb-2">
                  Arraste um arquivo CSV aqui ou clique para selecionar
                </p>
                <p className="text-sm text-slate-400">
                  Suporta arquivos .csv ate 10MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={downloadTemplate}
                  className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Download size={16} />
                  Baixar template CSV
                </button>
              </div>
            </div>
          )}

          {step === 'mapping' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">{file?.name}</p>
                  <p className="text-sm text-slate-500">{rows.length} linhas encontradas</p>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setHeaders([]);
                    setRows([]);
                    setMappings([]);
                    setStep('upload');
                  }}
                  className="text-sm text-slate-500 hover:text-slate-700"
                >
                  Trocar arquivo
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">
                        Coluna do Arquivo
                      </th>
                      <th className="px-4 py-3">
                        <ArrowRight size={16} className="mx-auto text-slate-400" />
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">
                        Campo no Sistema
                      </th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">
                        Exemplo
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {headers.map(header => (
                      <tr key={header} className="border-t border-slate-100">
                        <td className="px-4 py-3">
                          <span className="font-medium text-slate-700">{header}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <ArrowRight size={14} className="mx-auto text-slate-300" />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={getMappedTarget(header)}
                            onChange={(e) => updateMapping(header, e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                          >
                            <option value="">Ignorar</option>
                            {TARGET_FIELDS[entityType].map(field => (
                              <option key={field.key} value={field.key}>
                                {field.label} {field.required && '*'}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500 truncate max-w-[200px]">
                          {rows[0]?.[header] || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!canProceed() && (
                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700">
                    Mapeie todos os campos obrigatorios (*) para continuar
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="font-medium text-slate-900">
                  Previa de {Math.min(5, rows.length)} de {rows.length} linhas
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {mappings.map(m => (
                        <th key={m.target} className="text-left px-3 py-2 text-slate-600 whitespace-nowrap">
                          {TARGET_FIELDS[entityType].find(f => f.key === m.target)?.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 5).map((row, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        {mappings.map(m => (
                          <td key={m.target} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                            {row[m.source] || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  Sera importado <strong>{rows.length}</strong> registros do tipo{' '}
                  <strong>{entityType === 'deal' ? 'Negocios' : entityType === 'contact' ? 'Contatos' : 'Empresas'}</strong>.
                </p>
              </div>
            </div>
          )}

          {step === 'importing' && (
            <div className="text-center py-12">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
              <p className="text-lg font-medium text-slate-900 mb-2">
                Importando dados...
              </p>
              <p className="text-slate-500 mb-6">
                {progress}% concluido
              </p>
              <div className="w-full max-w-md mx-auto h-3 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {step === 'complete' && (
            <div className="text-center py-12">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
                results.failed === 0 ? 'bg-green-100' : 'bg-amber-100'
              }`}>
                {results.failed === 0 ? (
                  <Check size={32} className="text-green-600" />
                ) : (
                  <AlertCircle size={32} className="text-amber-600" />
                )}
              </div>

              <p className="text-lg font-medium text-slate-900 mb-2">
                Importacao Concluida
              </p>

              <div className="flex items-center justify-center gap-6 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{results.imported}</p>
                  <p className="text-sm text-slate-500">Importados</p>
                </div>
                {results.failed > 0 && (
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">{results.failed}</p>
                    <p className="text-sm text-slate-500">Falharam</p>
                  </div>
                )}
              </div>

              {results.errors.length > 0 && (
                <div className="max-w-lg mx-auto text-left p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-medium text-red-700 mb-2">Erros:</p>
                  <ul className="text-sm text-red-600 space-y-1">
                    {results.errors.map((error, i) => (
                      <li key={i}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          {step !== 'complete' && step !== 'importing' && (
            <button
              onClick={() => {
                if (step === 'mapping') setStep('upload');
                else if (step === 'preview') setStep('mapping');
              }}
              disabled={step === 'upload'}
              className="px-4 py-2 text-slate-700 hover:bg-slate-200 rounded-lg disabled:opacity-50"
            >
              Voltar
            </button>
          )}

          <div className="flex-1" />

          {step === 'mapping' && (
            <button
              onClick={() => setStep('preview')}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Revisar
              <ArrowRight size={16} />
            </button>
          )}

          {step === 'preview' && (
            <button
              onClick={handleImport}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Upload size={16} />
              Importar {rows.length} Registros
            </button>
          )}

          {step === 'complete' && (
            <button
              onClick={handleComplete}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Concluir
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
