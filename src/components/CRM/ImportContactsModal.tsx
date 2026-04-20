import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, FileText, ArrowRight, Check, AlertCircle, Download } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

interface ImportContactsModalProps {
  isOpen: boolean
  onClose: () => void
}

type Step = 'upload' | 'map' | 'preview' | 'done'

const CONTACT_FIELDS = [
  { key: 'full_name', label: 'Nome completo', required: true },
  { key: 'email', label: 'Email', required: false },
  { key: 'phone', label: 'Telefone', required: false },
  { key: 'company_name', label: 'Empresa', required: false },
  { key: 'tags', label: 'Tags (separadas por vírgula)', required: false },
]

interface ParsedRow {
  [key: string]: string
}

interface MappedRow {
  full_name: string
  email?: string
  phone?: string
  company_name?: string
  tags?: string[]
}

interface ValidationResult {
  valid: MappedRow[]
  errors: { row: number; message: string }[]
}

function parseCSV(text: string): { headers: string[]; rows: ParsedRow[] } {
  const lines = text.trim().split('\n').filter(Boolean)
  if (lines.length === 0) return { headers: [], rows: [] }

  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''))
  const rows = lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''))
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
  return { headers, rows }
}

function validateRows(rows: ParsedRow[], mapping: Record<string, string>): ValidationResult {
  const valid: MappedRow[] = []
  const errors: { row: number; message: string }[] = []

  rows.forEach((row, idx) => {
    const nameCol = mapping['full_name']
    const fullName = nameCol ? row[nameCol]?.trim() : ''

    if (!fullName) {
      errors.push({ row: idx + 2, message: 'Nome completo obrigatório' })
      return
    }

    const mapped: MappedRow = { full_name: fullName }

    const emailCol = mapping['email']
    if (emailCol && row[emailCol]) mapped.email = row[emailCol]

    const phoneCol = mapping['phone']
    if (phoneCol && row[phoneCol]) mapped.phone = row[phoneCol]

    const companyCol = mapping['company_name']
    if (companyCol && row[companyCol]) mapped.company_name = row[companyCol]

    const tagsCol = mapping['tags']
    if (tagsCol && row[tagsCol]) {
      mapped.tags = row[tagsCol].split(',').map((t) => t.trim()).filter(Boolean)
    }

    valid.push(mapped)
  })

  return { valid, errors }
}

export function ImportContactsModal({ isOpen, onClose }: ImportContactsModalProps) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<ParsedRow[]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [validation, setValidation] = useState<ValidationResult | null>(null)

  const importContacts = useMutation({
    mutationFn: async (mappedRows: MappedRow[]) => {
      const { error } = await supabase.functions.invoke('import-contacts', {
        body: { mappedRows },
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
      setStep('done')
    },
  })

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)

    const reader = new FileReader()
    reader.onload = (evt) => {
      const text = evt.target?.result as string
      const { headers: h, rows: r } = parseCSV(text)
      setHeaders(h)
      setRows(r)

      // Auto-map by name similarity
      const autoMap: Record<string, string> = {}
      CONTACT_FIELDS.forEach((field) => {
        const match = h.find((header) =>
          header.toLowerCase().includes(field.key.replace('_', '')) ||
          header.toLowerCase().includes(field.label.toLowerCase().split(' ')[0])
        )
        if (match) autoMap[field.key] = match
      })
      setMapping(autoMap)
      setStep('map')
    }
    reader.readAsText(f, 'UTF-8')
  }

  function handleProceedToPreview() {
    const result = validateRows(rows, mapping)
    setValidation(result)
    setStep('preview')
  }

  function handleImport() {
    if (!validation?.valid.length) return
    importContacts.mutate(validation.valid)
  }

  function reset() {
    setStep('upload')
    setFile(null)
    setHeaders([])
    setRows([])
    setMapping({})
    setValidation(null)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/30"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
              <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
                <Upload size={16} className="text-green-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Importar contatos</h2>
                <p className="text-xs text-gray-500">Passo {['upload','map','preview','done'].indexOf(step)+1} de 4</p>
              </div>
              <button onClick={onClose} className="ml-auto p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                <X size={16} />
              </button>
            </div>

            {/* Steps progress */}
            <div className="flex items-center gap-0 px-6 py-3 bg-gray-50 border-b border-gray-100">
              {(['upload', 'map', 'preview', 'done'] as Step[]).map((s, i, arr) => (
                <div key={s} className="flex items-center flex-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 ${
                    step === s ? 'bg-indigo-600 text-white' :
                    arr.indexOf(step) > i ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    {arr.indexOf(step) > i ? <Check size={12} /> : i + 1}
                  </div>
                  {i < arr.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${arr.indexOf(step) > i ? 'bg-green-400' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>

            <div className="px-6 py-5">
              {/* Step 1: Upload */}
              {step === 'upload' && (
                <div className="space-y-4">
                  <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors"
                  >
                    <FileText size={32} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700 mb-1">Clique para selecionar um arquivo CSV</p>
                    <p className="text-xs text-gray-400">Tamanho máximo: 5MB · Até 5.000 contatos</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Download size={12} />
                    <button className="text-indigo-600 hover:underline" onClick={(e) => {
                      e.stopPropagation()
                      const csv = 'Nome completo,Email,Telefone,Empresa,Tags\nJoão Silva,joao@email.com,+5511999999999,Empresa ABC,cliente,vip'
                      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
                      const a = document.createElement('a'); a.href = url; a.download = 'modelo_importacao.csv'; a.click()
                    }}>
                      Baixar modelo de exemplo
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Map columns */}
              {step === 'map' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Arquivo: <span className="font-medium">{file?.name}</span> — <span className="text-gray-400">{rows.length} linhas</span>
                  </p>
                  <div className="space-y-3">
                    {CONTACT_FIELDS.map((field) => (
                      <div key={field.key} className="flex items-center gap-3">
                        <label className="text-sm text-gray-700 w-40 flex-shrink-0">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-0.5">*</span>}
                        </label>
                        <select
                          value={mapping[field.key] ?? ''}
                          onChange={(e) => setMapping((m) => ({ ...m, [field.key]: e.target.value }))}
                          className="flex-1 text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-400 bg-white"
                        >
                          <option value="">— Ignorar —</option>
                          {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setStep('upload')} className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">Voltar</button>
                    <button
                      onClick={handleProceedToPreview}
                      disabled={!mapping['full_name']}
                      className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Verificar dados <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Preview */}
              {step === 'preview' && validation && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                      <p className="text-2xl font-bold text-green-600">{validation.valid.length}</p>
                      <p className="text-xs text-green-700">prontos para importar</p>
                    </div>
                    <div className={`border rounded-xl p-3 text-center ${validation.errors.length ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                      <p className={`text-2xl font-bold ${validation.errors.length ? 'text-red-600' : 'text-gray-400'}`}>{validation.errors.length}</p>
                      <p className={`text-xs ${validation.errors.length ? 'text-red-700' : 'text-gray-400'}`}>erros</p>
                    </div>
                  </div>

                  {validation.errors.length > 0 && (
                    <div className="bg-red-50 border border-red-100 rounded-xl p-3 space-y-1 max-h-28 overflow-y-auto">
                      {validation.errors.map((e) => (
                        <div key={e.row} className="flex items-start gap-1.5 text-xs text-red-700">
                          <AlertCircle size={12} className="flex-shrink-0 mt-0.5" />
                          <span>Linha {e.row}: {e.message}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Preview of first 3 rows */}
                  {validation.valid.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-gray-500">Pré-visualização (primeiros 3):</p>
                      {validation.valid.slice(0, 3).map((r, i) => (
                        <div key={i} className="bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="font-medium text-gray-800">{r.full_name}</span>
                          {r.email && <span className="text-gray-400 ml-2">{r.email}</span>}
                          {r.phone && <span className="text-gray-400 ml-2">{r.phone}</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setStep('map')} className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">Voltar</button>
                    <button
                      onClick={handleImport}
                      disabled={importContacts.isPending || !validation.valid.length}
                      className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Upload size={14} />
                      {importContacts.isPending ? 'Importando...' : `Importar ${validation.valid.length} contatos`}
                    </button>
                  </div>
                  {importContacts.isError && (
                    <p className="text-xs text-red-500">Erro na importação. Tente novamente.</p>
                  )}
                </div>
              )}

              {/* Step 4: Done */}
              {step === 'done' && (
                <div className="text-center py-6 space-y-3">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Check size={24} className="text-green-600" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900">Importação concluída!</h3>
                  <p className="text-sm text-gray-500">{validation?.valid.length} contatos foram importados com sucesso.</p>
                  <div className="flex justify-center gap-2 pt-2">
                    <button onClick={() => { reset(); onClose() }} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                      Fechar
                    </button>
                    <button onClick={reset} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200">
                      Nova importação
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
