import { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import Previo1View from '../components/previo1/Previo1View.jsx';
import Previo2View from '../components/previo2/Previo2View.jsx';
import PrevioFinalView from '../components/previoFinal/PrevioFinalView.jsx';
import GuidedTourModal from '../components/GuidedTourModal.jsx';
import { MobileShellContext } from '../hooks/useViewportMode.js';
import { resolveActiveMobileItem } from './mobileCatalog.js';
import MobileHeader from './MobileHeader.jsx';
import MobileNavDrawer from './MobileNavDrawer.jsx';
import MobileManualsView from './MobileManualsView.jsx';
import MobileScrollFab from './MobileScrollFab.jsx';

/**
 * Apartado exclusivo para dispositivos móviles (celulares y tablets < 1024px),
 * completamente desacoplado del diseño de escritorio:
 * - Barra superior compacta con Menú Hamburguesa, Buscador y Guía.
 * - Menú lateral desplegable con acordeones (Previo 1, Previo 2, Previo Final [5 opciones],
 *   Manuales y Autores al final).
 * - Botón flotante estilo WhatsApp para bajar rápido a la respuesta o volver a subir.
 */
export default function MobileAppShell({
  team,
  previo,
  viewSlideClass,
  activePrevio,
  previo1Mode,
  setPrevio1Mode,
  previo2Method,
  setPrevio2Method,
  previoFinalMethod,
  setPrevioFinalMethod,
  isManualsOpen,
  setIsManualsOpen,
  activeManual,
  setActiveManual,
  isTourOpen,
  setIsTourOpen,
  activeTourKey,
  onSelectTopic,
  onLaunchCalculator,
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const workspaceRef = useRef(null);

  const { section, item } = resolveActiveMobileItem({
    activePrevio,
    previo1Mode,
    previo2Method,
    previoFinalMethod,
    isManualsOpen,
    activeManual,
  });

  const ItemIcon = item.icon;
  const viewKey = isManualsOpen ? `manual-${activeManual}` : `${activePrevio}-${item.id}`;

  return (
    <MobileShellContext.Provider value={true}>
      <div className="mobile-shell flex min-h-dvh flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
        {/* Barra superior compacta fija */}
        <MobileHeader
          section={section}
          item={item}
          isTourOpen={isTourOpen}
          isManualsOpen={isManualsOpen}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onSelectTopic={onSelectTopic}
          onToggleTour={() => setIsTourOpen((open) => !open)}
        />

        {/* Menú Hamburguesa desplegable (Previos -> Manuales -> Autores) */}
        <MobileNavDrawer
          isOpen={isDrawerOpen}
          activeSectionId={section.id}
          activeItemId={item.id}
          team={team}
          onClose={() => setIsDrawerOpen(false)}
          onSelectTopic={onSelectTopic}
        />

        {/* Área principal optimizada para pantalla táctil (celular y tablet) */}
        <main
          ref={workspaceRef}
          className="mx-auto w-full max-w-3xl flex-1 px-3.5 pt-3.5 sm:px-5 sm:pt-5"
        >
          {isManualsOpen ? (
            <MobileManualsView
              activeManual={activeManual}
              onManualChange={setActiveManual}
              onBack={() => setIsManualsOpen(false)}
              onLaunchCalculator={onLaunchCalculator}
            />
          ) : (
            <div key={previo.id} className={viewSlideClass}>
              {/* Píldora compacta del método actual (reemplaza las barras pesadas de escritorio y ancla el Tour) */}
              <button
                type="button"
                data-tour={section.tourTarget ?? undefined}
                onClick={() => setIsDrawerOpen(true)}
                className="no-print mb-3.5 flex w-full items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-left transition active:scale-[0.99]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-xl border ${section.badgeClass}`}
                    aria-hidden="true"
                  >
                    <ItemIcon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-slate-100">{item.label}</span>
                    <span className="block truncate text-[11px] text-slate-400">{item.caption}</span>
                  </span>
                </span>

                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-slate-300">
                  Cambiar
                  <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />
                </span>
              </button>

              {/* Calculadora activa */}
              {previo.id === 'previo-1' ? (
                <Previo1View activeMode={previo1Mode} onModeChange={setPrevio1Mode} />
              ) : previo.id === 'previo-2' ? (
                <Previo2View activeMethod={previo2Method} onMethodChange={setPrevio2Method} />
              ) : (
                <PrevioFinalView activeMethod={previoFinalMethod} onMethodChange={setPrevioFinalMethod} />
              )}
            </div>
          )}
        </main>

        {/* Botón flotante estilo WhatsApp para bajar a la respuesta o subir a los datos */}
        {!isManualsOpen ? (
          <MobileScrollFab containerRef={workspaceRef} section={section} viewKey={viewKey} />
        ) : null}

        {/* Recorrido Guiado Contextual */}
        <GuidedTourModal isOpen={isTourOpen} tourKey={activeTourKey} onClose={() => setIsTourOpen(false)} />

        <footer className="no-print mx-auto mt-8 w-full max-w-3xl border-t border-white/10 px-4 pt-4 text-center text-[11px] text-slate-500">
          Métodos Numéricos · 6 cifras decimales · Funciona sin conexión
        </footer>
      </div>
    </MobileShellContext.Provider>
  );
}
