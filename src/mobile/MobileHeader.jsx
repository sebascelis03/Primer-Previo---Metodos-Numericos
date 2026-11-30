import { ChevronDown, Lightbulb, Menu } from 'lucide-react';
import TopicSearch from '../components/TopicSearch.jsx';

/**
 * Barra superior compacta exclusiva para celulares y tablets:
 * - Izquierda: Botón Hamburguesa + título activo (que también abre el menú rápido).
 * - Derecha: Buscador rápido estilo Spotify + Botón Bombillo de guía contextual.
 */
export default function MobileHeader({
  section,
  item,
  isTourOpen,
  isManualsOpen,
  onOpenDrawer,
  onSelectTopic,
  onToggleTour,
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-slate-950/88 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-3.5 sm:px-5">
        {/* Izquierda: Menú Hamburguesa + indicador de sección y método actual */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Abrir menú de secciones, manuales y autores"
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-200 transition active:scale-95"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="group flex min-w-0 flex-col text-left"
            title="Cambiar de previo, método o manual"
          >
            <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase">
              <span className={`size-1.5 shrink-0 rounded-full ${section.dotClass}`} aria-hidden="true" />
              <span className={section.headerTextClass}>{section.title}</span>
            </span>
            <span className="flex items-center gap-1 truncate text-sm font-bold text-slate-100">
              <span className="truncate">{item.label}</span>
              <ChevronDown
                className="size-3.5 shrink-0 text-slate-400 transition group-hover:text-slate-200"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>

        {/* Derecha: Buscador rápido + Guía contextual (Bombillo) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <TopicSearch onSelectTopic={onSelectTopic} />

          {!isManualsOpen ? (
            <button
              type="button"
              onClick={onToggleTour}
              aria-pressed={isTourOpen}
              aria-label="Iniciar recorrido guiado paso a paso"
              title="Recorrido guiado paso a paso"
              className={`grid size-10 shrink-0 place-items-center rounded-xl border transition active:scale-95 ${
                isTourOpen
                  ? 'border-amber-400/60 bg-amber-400/20 text-amber-300 shadow-md shadow-amber-500/20'
                  : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
              }`}
            >
              <Lightbulb className="size-4 fill-amber-300/35" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
