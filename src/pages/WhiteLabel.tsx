import { useState } from 'react';
import {
  Palette,
  Upload,
  Eye,
  Save,
  RotateCcw,
  Check,
  Image,
  Type,
  Paintbrush,
  Sparkles,
} from 'lucide-react';

interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  faviconUrl: string;
  companyName: string;
  customCss: string;
  fontFamily: string;
}

const defaultTheme: ThemeConfig = {
  primaryColor: '#155B9C',
  secondaryColor: '#2AA876',
  accentColor: '#3B82F6',
  logoUrl: '',
  faviconUrl: '',
  companyName: 'LegalFlow',
  customCss: '',
  fontFamily: 'Inter',
};

const presetThemes = [
  {
    id: 'default',
    name: 'LegalFlow Padrão',
    primaryColor: '#155B9C',
    secondaryColor: '#2AA876',
    accentColor: '#3B82F6',
  },
  {
    id: 'corporate',
    name: 'Corporativo Azul',
    primaryColor: '#1E40AF',
    secondaryColor: '#06B6D4',
    accentColor: '#0EA5E9',
  },
  {
    id: 'professional',
    name: 'Profissional Cinza',
    primaryColor: '#374151',
    secondaryColor: '#6B7280',
    accentColor: '#9CA3AF',
  },
  {
    id: 'modern',
    name: 'Moderno Verde',
    primaryColor: '#059669',
    secondaryColor: '#10B981',
    accentColor: '#34D399',
  },
  {
    id: 'elegant',
    name: 'Elegante Roxo',
    primaryColor: '#7C3AED',
    secondaryColor: '#8B5CF6',
    accentColor: '#A78BFA',
  },
  {
    id: 'warm',
    name: 'Caloroso Laranja',
    primaryColor: '#EA580C',
    secondaryColor: '#F97316',
    accentColor: '#FB923C',
  },
];

const fontOptions = [
  { value: 'Inter', label: 'Inter (Padrão)' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Lato', label: 'Lato' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'Poppins', label: 'Poppins' },
];

export function WhiteLabel() {
  const [theme, setTheme] = useState<ThemeConfig>(defaultTheme);
  const [showPreview, setShowPreview] = useState(false);
  const [saved, setSaved] = useState(false);

  function updateTheme(updates: Partial<ThemeConfig>) {
    setTheme({ ...theme, ...updates });
  }

  function applyPreset(preset: (typeof presetThemes)[0]) {
    updateTheme({
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      accentColor: preset.accentColor,
    });
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleReset() {
    setTheme(defaultTheme);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">White Label</h1>
          <p className="text-slate-600">
            Personalize a plataforma com a identidade visual da sua empresa
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <Eye size={20} />
            <span className="font-medium">{showPreview ? 'Ocultar' : 'Visualizar'}</span>
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <RotateCcw size={20} />
            <span className="font-medium">Resetar</span>
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-[#155B9C] text-white rounded-lg hover:bg-[#124a7f] transition-colors flex items-center gap-2"
          >
            {saved ? (
              <>
                <Check size={20} />
                <span className="font-medium">Salvo!</span>
              </>
            ) : (
              <>
                <Save size={20} />
                <span className="font-medium">Salvar Alterações</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Palette size={20} />
              Cores do Tema
            </h2>

            <div className="mb-6">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Temas Prontos</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {presetThemes.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className="p-3 border-2 border-slate-200 rounded-lg hover:border-slate-300 transition-all group"
                  >
                    <div className="flex gap-2 mb-2">
                      <div
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: preset.primaryColor }}
                      ></div>
                      <div
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: preset.secondaryColor }}
                      ></div>
                      <div
                        className="w-8 h-8 rounded"
                        style={{ backgroundColor: preset.accentColor }}
                      ></div>
                    </div>
                    <p className="text-xs font-medium text-slate-700 group-hover:text-slate-900">
                      {preset.name}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cor Primária
                </label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={theme.primaryColor}
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="h-12 w-20 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.primaryColor}
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none font-mono"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Usada em botões principais, links e destaques
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cor Secundária
                </label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={theme.secondaryColor}
                    onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                    className="h-12 w-20 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.secondaryColor}
                    onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none font-mono"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Usada em badges de sucesso e elementos complementares
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cor de Destaque
                </label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={theme.accentColor}
                    onChange={(e) => updateTheme({ accentColor: e.target.value })}
                    className="h-12 w-20 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.accentColor}
                    onChange={(e) => updateTheme({ accentColor: e.target.value })}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none font-mono"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Usada em notificações e elementos interativos
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Image size={20} />
              Branding
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nome da Empresa
                </label>
                <input
                  type="text"
                  value={theme.companyName}
                  onChange={(e) => updateTheme({ companyName: e.target.value })}
                  placeholder="LegalFlow"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  URL do Logo
                </label>
                <div className="flex gap-3">
                  <input
                    type="url"
                    value={theme.logoUrl}
                    onChange={(e) => updateTheme({ logoUrl: e.target.value })}
                    placeholder="https://exemplo.com/logo.png"
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                  />
                  <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
                    <Upload size={18} />
                    <span className="font-medium">Upload</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Recomendado: PNG ou SVG com fundo transparente (altura mínima: 40px)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  URL do Favicon
                </label>
                <div className="flex gap-3">
                  <input
                    type="url"
                    value={theme.faviconUrl}
                    onChange={(e) => updateTheme({ faviconUrl: e.target.value })}
                    placeholder="https://exemplo.com/favicon.ico"
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
                  />
                  <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
                    <Upload size={18} />
                    <span className="font-medium">Upload</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Formatos: ICO, PNG (16x16 ou 32x32)</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Type size={20} />
              Tipografia
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Fonte Principal
              </label>
              <select
                value={theme.fontFamily}
                onChange={(e) => updateTheme({ fontFamily: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none"
              >
                {fontOptions.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">
                A fonte será aplicada em toda a interface
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Paintbrush size={20} />
              CSS Personalizado
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                CSS Customizado (Avançado)
              </label>
              <textarea
                value={theme.customCss}
                onChange={(e) => updateTheme({ customCss: e.target.value })}
                rows={8}
                placeholder={`.custom-button {\n  border-radius: 12px;\n  box-shadow: 0 4px 6px rgba(0,0,0,0.1);\n}`}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none font-mono text-sm resize-none"
              />
              <p className="text-xs text-slate-500 mt-1">
                Adicione regras CSS para personalizar ainda mais a interface
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sticky top-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Eye size={20} />
              Visualização ao Vivo
            </h2>

            <div
              className="border-2 border-slate-200 rounded-lg overflow-hidden"
              style={{ fontFamily: theme.fontFamily }}
            >
              <div
                className="p-4 text-white flex items-center gap-3"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt="Logo" className="h-8" />
                ) : (
                  <div className="w-8 h-8 bg-white/20 rounded-lg"></div>
                )}
                <div>
                  <h3 className="font-bold">{theme.companyName}</h3>
                  <p className="text-xs opacity-80">Automação Legal</p>
                </div>
              </div>

              <div className="p-4 bg-slate-50">
                <h4 className="font-bold text-slate-900 mb-3">Componentes de UI</h4>

                <div className="space-y-3">
                  <button
                    className="w-full px-4 py-2 text-white rounded-lg font-medium transition-colors"
                    style={{
                      backgroundColor: theme.primaryColor,
                    }}
                  >
                    Botão Primário
                  </button>

                  <button
                    className="w-full px-4 py-2 text-white rounded-lg font-medium transition-colors"
                    style={{
                      backgroundColor: theme.secondaryColor,
                    }}
                  >
                    Botão Secundário
                  </button>

                  <div className="flex gap-2">
                    <span
                      className="px-3 py-1 text-xs rounded-full font-medium"
                      style={{
                        backgroundColor: `${theme.accentColor}20`,
                        color: theme.accentColor,
                      }}
                    >
                      Badge
                    </span>
                    <span
                      className="px-3 py-1 text-xs rounded-full font-medium"
                      style={{
                        backgroundColor: `${theme.secondaryColor}20`,
                        color: theme.secondaryColor,
                      }}
                    >
                      Tag
                    </span>
                  </div>

                  <div className="border-l-4 p-3 bg-white rounded" style={{ borderColor: theme.primaryColor }}>
                    <p className="text-sm text-slate-700">
                      Exemplo de mensagem ou notificação com destaque
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Sparkles size={16} className="text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900 mb-1">Dica</p>
                  <p className="text-xs text-blue-700">
                    As alterações são aplicadas em tempo real para todos os usuários da sua organização
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
