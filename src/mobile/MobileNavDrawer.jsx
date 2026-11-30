import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Users, X } from 'lucide-react';
import { MOBILE_SECTIONS } from './mobileCatalog.js';

/**
 * Menú Hamburguesa lateral (Drawer) para celulares y tablets.
 * Ordenado de arriba hacia abajo:
 * 1. Previo 1 (desplegable · 3 opciones)
 * 2. Previo 2 (desplegable · 3 opciones)
 * 3. Previo Final (desplegable · 5 opciones)
 * 4. Manuales (desplegable · debajo de los Previos)
 * 5. Autores (al final de todo el menú)
 */
export default function MobileNavDrawer({
  isOpen,
  activeSectionId,
  activeItemId,
  team,
  onClose,
  onSelectTopic,
}) {
  const [expandedIds, setExpandedIds] = useState(() => new Set([activeSectionId]));

  /** Al abrir el menú, asegura que la sección actual aparezca desplegada y bloquea el scroll de fondo. */
  useEffect(() => {
    if (!isOpen) return undefined;

    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.add(activeSectionId);
      return next;
    });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeSectionId, onClose]);

  if (!isOpen) return null;

  const toggleSection = (sectionId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  };

  const previoSections = MOBILE_SECTIONS.filter((s) => s.id !== 'manuals');
  const manualsSection = MOBILE_SECTIONS.find((s) => s.id === 'manuals');

  const renderAccordion = (section) => {
    const isExpanded = expandedIds.has(section.id);
    const isCurrentSection = section.id === activeSectionId;

    return (
      <div
        key={section.id}
        className={`overflow-hidden rounded-2xl border transition ${
          isCurrentSection ? 'border-white/15 bg-white/[0.04]' : 'border-white/10 bg-white/[0.02]'
        }`}
      >
        <button
          type="button"
          onClick={() => toggleSection(section.id)}
          aria-expanded={isExpanded}
          className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition active:bg-white/5"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`size-2.5 shrink-0 rounded-full ${section.dotClass}`} aria-hidden="true" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-100">{section.title}</span>
                <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${section.badgeClass}`}>
                  {section.items.length}
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">{section.subtitle}</p>
            </div>
          </div>

          <ChevronDown
            className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-slate-200' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {isExpanded ? (
          <div className="animate-fade space-y-1 border-t border-white/10 px-2 py-2">
            {section.items.map((option) => {
              const Icon = option.icon;
              const isSelected = isCurrentSection && option.id === activeItemId;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onSelectTopic(option.target);
                    onClose();
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition active:scale-[0.99] ${
                    isSelected
                      ? section.activeItemClass
                      : 'border-transparent text-slate-300 hover:bg-white/5 hover:text-slate-100'
                  }`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg border ${section.badgeClass}`}
                    aria-hidden="true"
                  >
                    <Icon className="size-4" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold">{option.label}</span>
                    <span className="block truncate text-[11px] text-slate-400">{option.caption}</span>
                  </span>

                  {isSelected ? (
                    <Check className={`size-4 shrink-0 ${section.headerTextClass}`} aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menú principal de navegación"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="animate-fade fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm"
    >
      <aside className="animate-slide-right flex h-full w-[min(21.5rem,88vw)] flex-col border-l border-white/12 bg-slate-900/98 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-2xl shadow-slate-950">
        {/* Cabecera del Drawer */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
              Métodos Numéricos · FESC
            </p>
            <h2 className="mt-0.5 text-base font-bold text-slate-100">Secciones y Calculadoras</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition active:scale-95"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Contenido desplazable: Previos -> Manuales -> Autores al final */}
        <div className="scrollbar-slim flex-1 space-y-5 overflow-y-auto px-3.5 py-4">
          {/* 1. Previos desplegables */}
          <div className="space-y-2.5">
            <p className="px-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Cortes de la asignatura
            </p>
            {previoSections.map(renderAccordion)}
          </div>

          {/* 2. Manuales debajo de las secciones de Previos */}
          {manualsSection ? (
            <div className="space-y-2">
              <p className="px-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Documentación del sistema
              </p>
              {renderAccordion(manualsSection)}
            </div>
          ) : null}

          {/* 3. Autores al final de todo */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3.5">
            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              <Users className="size-3.5 text-indigo-400" aria-hidden="true" />
              Autores
            </p>
            <ul className="space-y-2">
              {team.map((member) => (
                <li key={member} className="flex items-start gap-2 text-xs leading-snug text-slate-200">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-400" aria-hidden="true" />
                  <span>{member}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-slate-500">
              Ingeniería de Software · FESC · 2026-2
            </p>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
