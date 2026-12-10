import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Save, Upload } from 'lucide-react';
import { AcademicDataset } from '../types/hogwarts';
import { AccioColorway, AccioLogo, downloadSvgElement } from './AccioLogo';

interface BrandAssetsViewProps {
  data: AcademicDataset;
  onUpdateTerm: (termLabel: string, academicYearLabel: string) => void;
  onImportJson: (jsonText: string) => { ok: boolean; message: string };
  onResetCanonical: () => void;
  onNotify: (message: string) => void;
}

const OFFICIAL_SWATCHES = [
  { name: 'Ouro Claro', hex: '#F5D276', role: 'Destaques, textos principais de marca e facetas de luz' },
  { name: 'Ouro Real', hex: '#D89B35', role: 'Ações primárias, anéis do emblema e acento de foco' },
  { name: 'Cobre Antigo', hex: '#9E4F1C', role: 'Sombreamento vetorial, divisores e contornos finos' },
  { name: 'Bordô Selo', hex: '#2B080A', role: 'Fundo oficial do selo circular e estados de destaque' },
  { name: 'Obsidiana', hex: '#0A0808', role: 'Fundo principal das interfaces da ACCIO Roleplay' },
  { name: 'Pergaminho', hex: '#F4EFE6', role: 'Tipografia de alta legibilidade sobre superfícies escuras' },
];

export const BrandAssetsView: React.FC<BrandAssetsViewProps> = ({
  data,
  onUpdateTerm,
  onImportJson,
  onResetCanonical,
  onNotify,
}) => {
  const [colorway, setColorway] = useState<AccioColorway>('solid-4');
  const [termInput, setTermInput] = useState(data.termLabel);
  const [yearInput, setYearInput] = useState(data.academicYearLabel);
  const [confirmReset, setConfirmReset] = useState(false);

  const iconRef = useRef<HTMLDivElement>(null);
  const horizontalRef = useRef<HTMLDivElement>(null);
  const verticalRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadSvg = (container: HTMLDivElement | null, filename: string) => {
    const svgEl = container?.querySelector('svg') ?? null;
    downloadSvgElement(svgEl, filename);
    onNotify(`Arquivo ${filename} baixado.`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `accio-hogwarts-docentes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Backup JSON do sistema docente exportado.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJson(String(reader.result || ''));
      onNotify(result.message);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveTerm = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTerm(termInput, yearInput);
    onNotify('Período letivo atualizado.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-[#282020]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4EFE6]">
            Acervo SVG & Configurações da Coordenação
          </h1>
          <p className="text-sm text-[#A6988C] mt-1">
            Logos oficiais em SVG da ACCIO Roleplay prontos para documentos de aula, boletins e avisos, além de backup dos dados acadêmicos.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#141010] border border-[#282020] self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setColorway('solid-4')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              colorway === 'solid-4'
                ? 'bg-[#D89B35] text-[#0A0808]'
                : 'text-[#A6988C] hover:text-[#F4EFE6]'
            }`}
          >
            4 Cores Oficial
          </button>
          <button
            type="button"
            onClick={() => setColorway('mono-gold')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              colorway === 'mono-gold'
                ? 'bg-[#D89B35] text-[#0A0808]'
                : 'text-[#A6988C] hover:text-[#F4EFE6]'
            }`}
          >
            Ouro Monocromático
          </button>
        </div>
      </div>

      {/* Official SVG Logos */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl border border-[#282020] bg-[#141010] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F4EFE6]">Emblema Vetorial</h2>
            <p className="text-xs text-[#A6988C]">Formato 1:1 · Selos de boletim, avatares e documentos</p>
          </div>
          <div
            ref={iconRef}
            className="h-44 rounded-lg bg-[#0A0808] border border-[#221B1B] flex items-center justify-center p-4"
          >
            <AccioLogo variant="icon" colorway={colorway} className="w-32 h-32" />
          </div>
          <button
            type="button"
            onClick={() => handleDownloadSvg(iconRef.current, `accio-emblema-${colorway}.svg`)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F5D276] hover:border-[#D89B35] hover:bg-[#1B1515] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar Emblema SVG
          </button>
        </div>

        <div className="rounded-xl border border-[#282020] bg-[#141010] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F4EFE6]">Logo Horizontal</h2>
            <p className="text-xs text-[#A6988C]">Cabeçalhos de ementas, cronogramas e fórum</p>
          </div>
          <div
            ref={horizontalRef}
            className="h-44 rounded-lg bg-[#0A0808] border border-[#221B1B] flex items-center justify-center p-4"
          >
            <AccioLogo variant="horizontal" colorway={colorway} className="w-full max-w-[260px] h-auto" />
          </div>
          <button
            type="button"
            onClick={() => handleDownloadSvg(horizontalRef.current, `accio-horizontal-${colorway}.svg`)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F5D276] hover:border-[#D89B35] hover:bg-[#1B1515] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar Logo Horizontal SVG
          </button>
        </div>

        <div className="rounded-xl border border-[#282020] bg-[#141010] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F4EFE6]">Logo Vertical</h2>
            <p className="text-xs text-[#A6988C]">Capas de apostilas, cartas oficiais e certificados</p>
          </div>
          <div
            ref={verticalRef}
            className="h-44 rounded-lg bg-[#0A0808] border border-[#221B1B] flex items-center justify-center p-3"
          >
            <AccioLogo variant="vertical" colorway={colorway} className="h-36 w-auto" />
          </div>
          <button
            type="button"
            onClick={() => handleDownloadSvg(verticalRef.current, `accio-vertical-${colorway}.svg`)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F5D276] hover:border-[#D89B35] hover:bg-[#1B1515] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar Logo Vertical SVG
          </button>
        </div>
      </section>

      {/* Official Palette */}
      <section className="rounded-xl border border-[#282020] bg-[#141010] p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
            Paleta Oficial ACCIO Roleplay
          </h2>
          <p className="text-xs text-[#A6988C] mt-0.5">
            Referência cromática sincronizada com o manual oficial de marca.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OFFICIAL_SWATCHES.map((sw) => (
            <div
              key={sw.hex}
              className="flex items-start gap-3 p-3 rounded-lg border border-[#221B1B] bg-[#0F0C0C]"
            >
              <div
                className="w-10 h-10 rounded-md border border-[#342929] shrink-0"
                style={{ backgroundColor: sw.hex }}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">{sw.name}</span>
                  <span className="font-mono text-xs text-[#F5D276]">{sw.hex}</span>
                </div>
                <p className="text-xs text-[#A6988C] mt-0.5 leading-snug">{sw.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Term Settings & Backup Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveTerm}
          className="rounded-xl border border-[#282020] bg-[#141010] p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Período Letivo Vigente
            </h2>
            <p className="text-xs text-[#A6988C] mt-0.5">
              Personalize o título exibido no cabeçalho da coordenação docente.
            </p>
          </div>
          <div className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Semestre / Ciclo</span>
              <input
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Identificação do Ano Letivo</span>
              <input
                type="text"
                value={yearInput}
                onChange={(e) => setYearInput(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Salvar Período
          </button>
        </form>

        <section className="rounded-xl border border-[#282020] bg-[#141010] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Exportação e Backup da Coordenação
            </h2>
            <p className="text-xs text-[#A6988C] leading-relaxed">
              Todos os dados são salvos automaticamente neste navegador. Exporte um arquivo JSON para compartilhar a grade completa com outros professores ou restaurar a base canônica.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F5D276] hover:border-[#D89B35] hover:bg-[#1B1515] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F4EFE6] hover:border-[#D89B35] hover:bg-[#1B1515] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#542222] text-xs font-medium text-[#E08A8A] hover:bg-[#2B080A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar Padrão Canônico
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetCanonical();
                    setConfirmReset(false);
                    onNotify('Base canônica de Hogwarts restaurada.');
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#8E2A2A] text-[#F4EFE6] text-xs font-semibold hover:bg-[#A63535] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Confirmar Restauração
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 rounded-lg border border-[#3A2E2E] text-xs text-[#A6988C] hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
