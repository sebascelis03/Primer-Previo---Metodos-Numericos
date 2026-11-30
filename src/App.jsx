import { useEffect, useRef, useState } from 'react';
import { BookOpen, Lightbulb, Menu, X } from 'lucide-react';
import Previo1View from './components/previo1/Previo1View.jsx';
import Previo2View from './components/previo2/Previo2View.jsx';
import PrevioFinalView from './components/previoFinal/PrevioFinalView.jsx';
import GuidedTourModal from './components/GuidedTourModal.jsx';
import ManualsView from './components/manuals/ManualsView.jsx';
import TopicSearch from './components/TopicSearch.jsx';
import { useViewportMode } from './hooks/useViewportMode.js';
import MobileAppShell from './mobile/MobileAppShell.jsx';

/** Integrantes del equipo, mostrados en el menú del encabezado. */
const TEAM = [
  'Andres Esteban Sandoval Carreño',
  'Jhoan Sebastian Celis Pabon',
  'Zharick Nicoll Acevedo Ascanio',
];

/**
 * Los tres previos de la asignatura. Cada entrada define su título
 * y la vista que se renderiza debajo.
 */
const PREVIOS = [
  {
    id: 'previo-1',
    tab: 'Previo 1',
    tabCaption: 'Sistemas lineales 3×3',
    menuCaption: 'Primer Previo',
    title: 'Métodos Iterativos 3×3',
    subtitle: 'Sistemas de ecuaciones lineales por Jacobi y Gauss-Seidel',
    pillClass: 'from-violet-600/90 to-indigo-600/90 shadow-violet-500/20',
    glowTop: 'rgb(139 92 246 / 0.13)',
    glowBottom: 'rgb(99 102 241 / 0.10)',
  },
  {
    id: 'previo-2',
    tab: 'Previo 2',
    tabCaption: 'Raíces no lineales',
    menuCaption: 'Segundo Previo',
    title: 'Ecuaciones No Lineales y Polinomios',
    subtitle: 'Iterativo Secuencial, Newton-Raphson y Método de Bairstow',
    pillClass: 'from-blue-600/90 to-cyan-600/90 shadow-sky-500/20',
    glowTop: 'rgb(59 130 246 / 0.13)',
    glowBottom: 'rgb(6 182 212 / 0.10)',
  },
  {
    id: 'previo-final',
    tab: 'Previo Final',
    tabCaption: 'Derivación e Integración',
    menuCaption: 'Previo Final',
    title: 'Diferenciación e Integración Numérica',
    subtitle: 'Diferencias de 2, 3 y 5 puntos · Trapecio, Simpson, Romberg y Cuadratura Gaussiana',
    pillClass: 'from-emerald-600/90 to-teal-600/90 shadow-emerald-500/20',
    glowTop: 'rgb(16 185 129 / 0.13)',
    glowBottom: 'rgb(20 184 166 / 0.10)',
  },
];

export default function App() {
  const { isDesktop } = useViewportMode();
  const [activePrevio, setActivePrevio] = useState(PREVIOS[0].id);
  const [slideDirection, setSlideDirection] = useState('none');
  const [previo1Mode, setPrevio1Mode] = useState('jacobi');
  const [previo2Method, setPrevio2Method] = useState('fixed-point');
  const [previoFinalMethod, setPrevioFinalMethod] = useState('differentiation');
  const [activeManual, setActiveManual] = useState('user-manual');
  const [isManualsOpen, setIsManualsOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isTeamMenuOpen, setIsTeamMenuOpen] = useState(false);
  const teamMenuRef = useRef(null);

  /** Cierra el menú del equipo al hacer clic fuera de él o al presionar Escape. */
  useEffect(() => {
    if (!isTeamMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!teamMenuRef.current?.contains(event.target)) setIsTeamMenuOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsTeamMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isTeamMenuOpen]);

  const activeIndex = Math.max(
    0,
    PREVIOS.findIndex((item) => item.id === activePrevio)
  );
  const previo = PREVIOS[activeIndex] ?? PREVIOS[0];
  const activeTourKey =
    previo.id === 'previo-1'
      ? 'previo-1'
      : previo.id === 'previo-2'
        ? previo2Method
        : previoFinalMethod;

  /** Cambia de Previo calculando la dirección del deslizamiento (izquierda o derecha). */
  const navigateToPrevio = (nextPrevioId) => {
    const nextIndex = PREVIOS.findIndex((item) => item.id === nextPrevioId);
    if (nextIndex !== -1 && nextIndex !== activeIndex) {
      setSlideDirection(nextIndex > activeIndex ? 'forward' : 'backward');
    } else {
      setSlideDirection('none');
    }
    setActivePrevio(nextPrevioId);
  };

  const handleSelectPrevio = (previoId) => {
    navigateToPrevio(previoId);
    setIsManualsOpen(false);
  };

  const handleToggleManuals = () => {
    setIsManualsOpen((open) => {
      const next = !open;
      if (next) setIsTourOpen(false);
      return next;
    });
  };

  /** Navega directamente al tema, método o manual seleccionado desde el buscador rápido. */
  const handleSelectTopic = (target) => {
    setIsTourOpen(false);
    setIsTeamMenuOpen(false);
    if (target.type === 'previo-1') {
      navigateToPrevio('previo-1');
      if (target.mode) setPrevio1Mode(target.mode);
      setIsManualsOpen(false);
    } else if (target.type === 'previo-2') {
      navigateToPrevio('previo-2');
      if (target.method) setPrevio2Method(target.method);
      setIsManualsOpen(false);
    } else if (target.type === 'previo-final') {
      navigateToPrevio('previo-final');
      if (target.method) setPrevioFinalMethod(target.method);
      setIsManualsOpen(false);
    } else if (target.type === 'manual') {
      if (target.manualId) setActiveManual(target.manualId);
      setIsManualsOpen(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** Permite saltar desde cualquier sección del Manual de Usuario directo a la calculadora explicada. */
  const handleLaunchCalculator = (target) => {
    if (target === 'previo-1') {
      navigateToPrevio('previo-1');
    } else if (['fixed-point', 'newton-raphson', 'bairstow'].includes(target)) {
      navigateToPrevio('previo-2');
      setPrevio2Method(target);
    } else {
      navigateToPrevio('previo-final');
      setPrevioFinalMethod(target);
    }
    setIsManualsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewSlideClass =
    slideDirection === 'forward'
      ? 'animate-slide-right'
      : slideDirection === 'backward'
        ? 'animate-slide-left'
        : 'animate-fade';

  return (
    <>
      {/* Halo ambiental muy sutil que acompaña el color del Previo activo sin opacar el contenido */}
      <div className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {PREVIOS.map((item) => {
          const isCurrent = !isManualsOpen && item.id === previo.id;
          return (
            <div
              key={item.id}
              style={{
                backgroundImage: `radial-gradient(52rem 34rem at 6% -6%, ${item.glowTop}, transparent 62%), radial-gradient(44rem 30rem at 98% 106%, ${item.glowBottom}, transparent 58%)`,
              }}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isCurrent ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
      </div>

      {!isDesktop ? (
        <MobileAppShell
          team={TEAM}
          previo={previo}
          viewSlideClass={viewSlideClass}
          activePrevio={activePrevio}
          previo1Mode={previo1Mode}
          setPrevio1Mode={setPrevio1Mode}
          previo2Method={previo2Method}
          setPrevio2Method={setPrevio2Method}
          previoFinalMethod={previoFinalMethod}
          setPrevioFinalMethod={setPrevioFinalMethod}
          isManualsOpen={isManualsOpen}
          setIsManualsOpen={setIsManualsOpen}
          activeManual={activeManual}
          setActiveManual={setActiveManual}
          isTourOpen={isTourOpen}
          setIsTourOpen={setIsTourOpen}
          activeTourKey={activeTourKey}
          onSelectTopic={handleSelectTopic}
          onLaunchCalculator={handleLaunchCalculator}
        />
      ) : (
      <div className="mx-auto min-h-dvh w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
      {/* ---------------- Encabezado limpio con Previos centrados ---------------- */}
      <header className="relative z-30 mb-6 border-b border-white/10 pb-4">
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          {/* Izquierda: Tipografía limpia */}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
              Métodos Numéricos · FESC 2026-2
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-100 sm:text-[26px]">
              {isManualsOpen ? 'Manuales del Sistema' : previo.title}
            </h1>
            <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
              {isManualsOpen
                ? 'Manual de Usuario paso a paso y Manual Técnico de arquitectura y algoritmos'
                : previo.subtitle}
            </p>
          </div>

          {/* Centro: Selector de Previo centrado con píldora deslizante y color por sección */}
          <nav
            aria-label="Previo"
            className="no-print relative mx-auto grid w-full max-w-md grid-cols-3 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 sm:w-[27rem]"
          >
            <span
              aria-hidden="true"
              style={{
                width: 'calc((100% - 1rem) / 3)',
                transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 0.25}rem))`,
              }}
              className={`pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg bg-gradient-to-r shadow transition-all duration-300 ease-out ${
                isManualsOpen ? 'opacity-0' : `opacity-100 ${previo.pillClass}`
              }`}
            />

            {PREVIOS.map((item) => {
              const isActive = !isManualsOpen && item.id === previo.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectPrevio(item.id)}
                  className={`relative z-10 rounded-lg px-2.5 py-1.5 text-center transition-colors duration-200 active:scale-[0.98] ${
                    isActive ? 'text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <span className="block text-xs font-bold leading-tight">{item.tab}</span>
                  <span
                    className={`block truncate text-[10px] transition-colors ${
                      isActive ? 'text-white/85' : 'text-slate-500'
                    }`}
                  >
                    {item.tabCaption}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Derecha: Buscador rápido + Botón Libro (Manuales) + Botón Bombillo (Guía paso a paso) + Menú */}
          <div className="no-print flex items-center justify-end gap-2 lg:justify-self-end">
            <TopicSearch onSelectTopic={handleSelectTopic} />

            <button
              type="button"
              onClick={handleToggleManuals}
              aria-pressed={isManualsOpen}
              title={isManualsOpen ? 'Volver a las calculadoras' : 'Abrir Manual de Usuario y Manual Técnico'}
              aria-label="Abrir Manual de Usuario y Manual Técnico"
              className={`grid size-10 place-items-center rounded-xl border transition active:scale-95 ${
                isManualsOpen
                  ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/25'
                  : 'border-indigo-400/30 bg-indigo-500/10 text-indigo-300 hover:border-indigo-400/50 hover:bg-indigo-500/20'
              }`}
            >
              <BookOpen className="size-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (isManualsOpen) setIsManualsOpen(false);
                setIsTourOpen((open) => !open);
              }}
              aria-pressed={isTourOpen}
              title="Recorrido guiado paso a paso de esta calculadora"
              aria-label="Iniciar recorrido guiado paso a paso"
              className={`grid size-10 place-items-center rounded-xl border transition active:scale-95 ${
                isTourOpen
                  ? 'border-amber-400/60 bg-amber-400/20 text-amber-300 shadow-md shadow-amber-500/20'
                  : 'border-amber-400/30 bg-amber-400/10 text-amber-300 hover:border-amber-400/50 hover:bg-amber-400/20'
              }`}
            >
              <Lightbulb className="size-4 fill-amber-300/35" aria-hidden="true" />
            </button>

            <div ref={teamMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsTeamMenuOpen((open) => !open)}
                aria-expanded={isTeamMenuOpen}
                aria-haspopup="menu"
                aria-label={isTeamMenuOpen ? 'Cerrar menú del equipo' : 'Abrir menú del equipo'}
                className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-slate-100 active:scale-95"
              >
                {isTeamMenuOpen ? (
                  <X className="size-4" aria-hidden="true" />
                ) : (
                  <Menu className="size-4" aria-hidden="true" />
                )}
              </button>

              {isTeamMenuOpen ? (
                <div
                  role="menu"
                  className="animate-fade absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-white/10 bg-slate-800/95 p-4 text-left shadow-2xl shadow-slate-950/70 backdrop-blur-xl"
                >
                  <p className="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">Equipo</p>

                  <ul className="space-y-2.5">
                    {TEAM.map((member) => (
                      <li key={member} className="flex items-start gap-2.5 text-sm leading-snug text-slate-200">
                        <span
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-400"
                          aria-hidden="true"
                        />
                        {member}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-3.5 border-t border-white/10 pt-3 text-xs text-slate-500">
                    Ingeniería de Software · {previo.menuCaption} · 2026-2
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* ---------------- Vista activa (Manuales o Calculadoras) ---------------- */}
      {isManualsOpen ? (
        <ManualsView
          onBack={() => setIsManualsOpen(false)}
          onLaunchCalculator={handleLaunchCalculator}
          activeManual={activeManual}
          onManualChange={setActiveManual}
        />
      ) : (
        <div key={previo.id} className={viewSlideClass}>
          {previo.id === 'previo-1' ? (
            <Previo1View activeMode={previo1Mode} onModeChange={setPrevio1Mode} />
          ) : previo.id === 'previo-2' ? (
            <Previo2View activeMethod={previo2Method} onMethodChange={setPrevio2Method} />
          ) : (
            <PrevioFinalView activeMethod={previoFinalMethod} onMethodChange={setPrevioFinalMethod} />
          )}
        </div>
      )}

      {/* ---------------- Recorrido Guiado Contextual (Bombillo) ---------------- */}
      <GuidedTourModal isOpen={isTourOpen} tourKey={activeTourKey} onClose={() => setIsTourOpen(false)} />

      <footer className="no-print mt-8 border-t border-white/10 pt-4 text-center text-xs text-slate-500">
        <p>
          Métodos Numéricos · Resultados redondeados a 6 cifras decimales · Aplicación instalable que funciona sin
          conexión
        </p>
      </footer>
    </div>
      )}
    </>
  );
}
