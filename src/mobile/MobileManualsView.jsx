import { useState } from 'react';
import { ArrowLeft, BookOpen, Cpu, ListFilter } from 'lucide-react';
import UserManualContent, { USER_MANUAL_SECTIONS } from '../components/manuals/UserManualContent.jsx';
import TechnicalManualContent, { TECHNICAL_MANUAL_SECTIONS } from '../components/manuals/TechnicalManualContent.jsx';

const MANUALS = [
  {
    id: 'user-manual',
    label: 'Manual de Usuario',
    shortLabel: 'Usuario',
    icon: BookOpen,
    sections: USER_MANUAL_SECTIONS,
    Content: UserManualContent,
  },
  {
    id: 'technical-manual',
    label: 'Manual Técnico',
    shortLabel: 'Técnico',
    icon: Cpu,
    sections: TECHNICAL_MANUAL_SECTIONS,
    Content: TechnicalManualContent,
  },
];

/**
 * Vista de Manuales optimizada para celulares y tablets:
 * Reemplaza la barra lateral fija de escritorio por un selector pegajoso
 * de capítulos táctil y cómodo para pantallas verticales.
 */
export default function MobileManualsView({
  activeManual,
  onManualChange,
  onBack,
  onLaunchCalculator,
}) {
  const active = MANUALS.find((item) => item.id === activeManual) ?? MANUALS[0];
  const ActiveContent = active.Content;
  const [selectedSection, setSelectedSection] = useState(active.sections[0].id);

  const currentSectionId = active.sections.some((sec) => sec.id === selectedSection)
    ? selectedSection
    : active.sections[0].id;

  const handleJumpToSection = (sectionId) => {
    setSelectedSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 122;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  return (
    <div className="animate-fade flex flex-col gap-4">
      {/* Barra superior compacta: volver + cambio de manual + índice desplegable */}
      <div className="no-print sticky top-14 z-20 -mx-3.5 border-b border-white/10 bg-slate-950/92 px-3.5 py-2.5 backdrop-blur-xl sm:-mx-5 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 active:scale-95"
          >
            <ArrowLeft className="size-3.5 text-amber-300" aria-hidden="true" />
            Calculadora
          </button>

          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-0.5">
            {MANUALS.map((manual) => {
              const Icon = manual.icon;
              const isCurrent = manual.id === active.id;
              return (
                <button
                  key={manual.id}
                  type="button"
                  onClick={() => {
                    onManualChange(manual.id);
                    setSelectedSection(manual.sections[0].id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    isCurrent
                      ? 'bg-amber-500/20 text-amber-200 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{manual.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selector rápido de capítulo */}
        <div className="mt-2 flex items-center gap-2">
          <ListFilter className="size-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <label htmlFor="mobile-manual-chapter" className="sr-only">
            Ir a capítulo del manual
          </label>
          <select
            id="mobile-manual-chapter"
            value={currentSectionId}
            onChange={(event) => handleJumpToSection(event.target.value)}
            className="w-full rounded-xl border border-white/12 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 focus:border-amber-400/60 focus:outline-none"
          >
            {active.sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div key={active.id} className="min-w-0">
        <ActiveContent onLaunchCalculator={onLaunchCalculator} />
      </div>
    </div>
  );
}
