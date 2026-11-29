import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  AreaChart,
  BookOpen,
  Cpu,
  Crosshair,
  GitCompareArrows,
  Layers,
  Play,
  RefreshCw,
  Search,
  Sigma,
  Sparkles,
  Swords,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';

const RECENT_STORAGE_KEY = 'mn_recent_topics_v1';
const MAX_RECENT = 4;

/**
 * Catálogo completo de temas, calculadoras y manuales disponibles en el sistema.
 * Cada entrada define su destino exacto de navegación y palabras clave de búsqueda.
 */
const TOPIC_CATALOG = [
  {
    id: 'jacobi',
    title: 'Método de Jacobi',
    category: 'Previo 1',
    subtitle: 'Sistemas lineales 3×3 · Desplazamientos simultáneos',
    icon: Play,
    tileClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
    target: { type: 'previo-1', mode: 'jacobi' },
    keywords: 'jacobi previo 1 sistemas lineales 3x3 matriz iterativo simultaneo dominancia diagonal',
  },
  {
    id: 'gauss-seidel',
    title: 'Método de Gauss-Seidel',
    category: 'Previo 1',
    subtitle: 'Sistemas lineales 3×3 · Desplazamientos sucesivos',
    icon: Zap,
    tileClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
    target: { type: 'previo-1', mode: 'gauss-seidel' },
    keywords: 'gauss seidel previo 1 sistemas lineales 3x3 matriz iterativo sucesivo',
  },
  {
    id: 'duel',
    title: 'Modo Duelo (Jacobi vs. Gauss-Seidel)',
    category: 'Previo 1',
    subtitle: 'Comparativa lado a lado de convergencia',
    icon: Swords,
    tileClass: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
    target: { type: 'previo-1', mode: 'duel' },
    keywords: 'modo duelo comparar previo 1 jacobi gauss seidel velocidad iteraciones',
  },
  {
    id: 'fixed-point',
    title: 'Iterativo Secuencial (Punto Fijo)',
    category: 'Previo 2',
    subtitle: 'Raíces no lineales · Iteración x = g(x)',
    icon: RefreshCw,
    tileClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
    target: { type: 'previo-2', method: 'fixed-point' },
    keywords: 'iterativo secuencial punto fijo g(x) previo 2 raices ecuaciones no lineales',
  },
  {
    id: 'newton-raphson',
    title: 'Método de Newton-Raphson',
    category: 'Previo 2',
    subtitle: 'Raíces no lineales · Recta tangente f(x) / f\'(x)',
    icon: TrendingUp,
    tileClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
    target: { type: 'previo-2', method: 'newton-raphson' },
    keywords: 'newton raphson derivada tangente previo 2 raices ecuaciones no lineales cuadratica',
  },
  {
    id: 'bairstow',
    title: 'Método de Bairstow',
    category: 'Previo 2',
    subtitle: 'Polinomios · Raíces reales y complejas',
    icon: Sparkles,
    tileClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/30',
    target: { type: 'previo-2', method: 'bairstow' },
    keywords: 'bairstow polinomios raices reales complejas division sintetica previo 2 cuadratico',
  },
  {
    id: 'differentiation',
    title: 'Diferenciación Numérica (2, 3 y 5 puntos)',
    category: 'Previo Final',
    subtitle: 'Derivadas · Progresiva, Regresiva, 3 puntos y 5 puntos',
    icon: Activity,
    tileClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    target: { type: 'previo-final', method: 'differentiation' },
    keywords: 'diferenciacion numerica derivada derivacion progresiva regresiva 2 puntos 3 puntos 5 puntos diferencias finitas h previo final',
  },
  {
    id: 'trapezoidal',
    title: 'Método del Trapecio',
    category: 'Previo Final',
    subtitle: 'Integración Numérica · Simple (n = 1) y Compuesto',
    icon: AreaChart,
    tileClass: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
    target: { type: 'previo-final', method: 'trapezoidal' },
    keywords: 'trapecio regla del trapecio simple compuesto integral integracion numerica previo final',
  },
  {
    id: 'simpson',
    title: 'Método de Simpson (1/3 y 3/8)',
    category: 'Previo Final',
    subtitle: 'Integración Numérica · Parábolas y cúbicas',
    icon: Sigma,
    tileClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
    target: { type: 'previo-final', method: 'simpson' },
    keywords: 'simpson 1/3 3/8 parabola cubica integral integracion numerica previo final',
  },
  {
    id: 'romberg',
    title: 'Integración de Romberg',
    category: 'Previo Final',
    subtitle: 'Integración Numérica · Extrapolación de Richardson',
    icon: Layers,
    tileClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
    target: { type: 'previo-final', method: 'romberg' },
    keywords: 'romberg extrapolacion richardson tabla triangular integral integracion numerica previo final',
  },
  {
    id: 'gauss',
    title: 'Cuadratura Gaussiana',
    category: 'Previo Final',
    subtitle: 'Integración Numérica · Gauss-Legendre (2 a 5 puntos)',
    icon: Crosshair,
    tileClass: 'bg-teal-500/20 text-teal-300 border-teal-400/30',
    target: { type: 'previo-final', method: 'gauss' },
    keywords: 'cuadratura gaussiana gauss legendre nodos pesos 2 3 4 5 puntos integral integracion numerica previo final',
  },
  {
    id: 'user-manual',
    title: 'Manual de Usuario',
    category: 'Documentación',
    subtitle: 'Guía paso a paso, catálogo de funciones 2D y ejemplos',
    icon: BookOpen,
    tileClass: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
    target: { type: 'manual', manualId: 'user-manual' },
    keywords: 'manual usuario ayuda guia paso a paso funciones sintaxis ejemplos errores',
  },
  {
    id: 'technical-manual',
    title: 'Manual Técnico',
    category: 'Documentación',
    subtitle: 'Arquitectura, parser AST, complejidad Big-O y algoritmos',
    icon: Cpu,
    tileClass: 'bg-slate-500/25 text-slate-200 border-slate-400/30',
    target: { type: 'manual', manualId: 'technical-manual' },
    keywords: 'manual tecnico arquitectura parser ast big o complejidad algoritmos codigo',
  },
];

/**
 * Normaliza texto removiendo tildes, convirtiendo guiones/signos en espacios y
 * pasando a minúsculas para que búsquedas como "punto-fijo" o "3×3" siempre coincidan.
 */
function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/×/g, 'x')
    .replace(/[-_.,():·'"`]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Verifica si algún término comienza en frontera de palabra dentro del texto normalizado. */
function matchesWordStart(text, term) {
  return text.startsWith(term) || text.includes(` ${term}`);
}

/**
 * Calcula un puntaje de relevancia para ordenar resultados:
 * prioriza coincidencias en título, luego subtítulo, categoría y finalmente palabras clave.
 */
function scoreTopic(item, normalizedQuery, terms) {
  const title = normalizeText(item.title);
  const subtitle = normalizeText(item.subtitle);
  const category = normalizeText(item.category);
  const keywords = normalizeText(item.keywords);
  const haystack = `${title} ${category} ${subtitle} ${keywords}`;

  if (!terms.every((term) => haystack.includes(term))) return -1;

  let score = 0;

  if (title === normalizedQuery) score += 200;
  else if (title.startsWith(normalizedQuery)) score += 130;
  else if (title.includes(normalizedQuery)) score += 85 - title.indexOf(normalizedQuery) * 0.2;

  if (subtitle.includes(normalizedQuery)) score += 45;
  if (category.includes(normalizedQuery)) score += 25;

  for (const term of terms) {
    if (matchesWordStart(title, term)) score += 35;
    else if (title.includes(term)) score += 20;

    if (matchesWordStart(subtitle, term)) score += 16;
    else if (subtitle.includes(term)) score += 8;

    if (matchesWordStart(category, term)) score += 12;
    else if (category.includes(term)) score += 6;

    if (matchesWordStart(keywords, term)) score += 6;
    else if (keywords.includes(term)) score += 2;
  }

  return score;
}

function loadRecentIds() {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function saveRecentIds(ids) {
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Silencioso si el almacenamiento está deshabilitado
  }
}

/**
 * Buscador rápido de temas estilo Spotify:
 * - Botón píldora en el encabezado (entre el selector de Previos y el botón de Manuales).
 * - Al abrir (clic o Ctrl+K) muestra inmediatamente todos los temas (y recientes si existen).
 * - Al escribir filtra en vivo por título, módulo y palabras clave.
 *
 * @param {object} props
 * @param {(target: { type: string, mode?: string, method?: string, manualId?: string }) => void} props.onSelectTopic
 */
export default function TopicSearch({ onSelectTopic }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [recentIds, setRecentIds] = useState(() => loadRecentIds());

  const inputRef = useRef(null);
  const listRef = useRef(null);

  /** Atajo global Ctrl+K / Cmd+K para abrir o enfocar el buscador. */
  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  /** Enfoca el input al abrir, bloquea el scroll del fondo y reinicia la selección. */
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setHighlightedIndex(0);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const normalizedQuery = normalizeText(query);

  /** Temas recientes válidos según el catálogo actual. */
  const recentTopics = useMemo(() => {
    if (normalizedQuery) return [];
    return recentIds
      .map((id) => TOPIC_CATALOG.find((item) => item.id === id))
      .filter(Boolean);
  }, [recentIds, normalizedQuery]);

  /** Lista filtrada y ordenada por relevancia cuando hay texto, o catálogo completo cuando está vacío. */
  const mainTopics = useMemo(() => {
    if (!normalizedQuery) {
      const recentSet = new Set(recentTopics.map((item) => item.id));
      return TOPIC_CATALOG.filter((item) => !recentSet.has(item.id));
    }

    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return TOPIC_CATALOG.map((item, index) => ({
      item,
      index,
      score: scoreTopic(item, normalizedQuery, terms),
    }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry) => entry.item);
  }, [normalizedQuery, recentTopics]);

  /** Lista plana combinada para navegación con flechas ↑ / ↓ y Enter. */
  const flatItems = useMemo(() => [...recentTopics, ...mainTopics], [recentTopics, mainTopics]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [normalizedQuery, isOpen]);

  /** Mantiene visible el elemento resaltado al navegar con teclado. */
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-search-index="${highlightedIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleChooseTopic = (topic) => {
    const nextRecent = [topic.id, ...recentIds.filter((id) => id !== topic.id)].slice(0, MAX_RECENT);
    setRecentIds(nextRecent);
    saveRecentIds(nextRecent);

    setIsOpen(false);
    onSelectTopic(topic.target);
  };

  const handleClearRecent = (event) => {
    event.stopPropagation();
    setRecentIds([]);
    saveRecentIds([]);
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      return;
    }

    if (flatItems.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % flatItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const selected = flatItems[highlightedIndex];
      if (selected) handleChooseTopic(selected);
    }
  };

  const renderTopicRow = (topic, flatIndex) => {
    const Icon = topic.icon;
    const isHighlighted = flatIndex === highlightedIndex;

    return (
      <button
        key={topic.id}
        type="button"
        role="option"
        aria-selected={isHighlighted}
        data-search-index={flatIndex}
        onMouseEnter={() => setHighlightedIndex(flatIndex)}
        onClick={() => handleChooseTopic(topic)}
        className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
          isHighlighted ? 'bg-white/10' : 'hover:bg-white/[0.06]'
        }`}
      >
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-lg border transition ${topic.tileClass}`}
          aria-hidden="true"
        >
          <Icon className="size-4" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-slate-100">{topic.title}</span>
          <span className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-400">
            <span className="font-medium text-slate-300">{topic.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{topic.subtitle}</span>
          </span>
        </span>

        <span
          className={`shrink-0 text-[10px] font-medium transition ${
            isHighlighted ? 'text-cyan-300 opacity-100' : 'text-slate-500 opacity-0 group-hover:opacity-100'
          }`}
        >
          Ir ↵
        </span>
      </button>
    );
  };

  return (
    <>
      {/* Botón disparador estilo píldora entre Previos y Manuales */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label="Buscar tema o método numérico (Ctrl + K)"
        title="Buscar tema o método numérico (Ctrl + K)"
        className="group flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-3 text-slate-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-slate-100 active:scale-[0.98]"
      >
        <Search className="size-4 shrink-0 text-slate-400 transition group-hover:text-slate-200" aria-hidden="true" />
        <span className="hidden text-xs font-medium text-slate-400 group-hover:text-slate-200 sm:inline lg:hidden xl:inline">
          Buscar tema...
        </span>
        <span className="hidden items-center gap-0.5 xl:inline-flex" aria-hidden="true">
          <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            Ctrl
          </kbd>
          <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            K
          </kbd>
        </span>
      </button>

      {/* Panel flotante estilo Spotify montado en document.body para evitar cortes de z-index */}
      {isOpen
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Buscador de temas y métodos numéricos"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setIsOpen(false);
              }}
              className="animate-fade fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 px-4 pt-14 backdrop-blur-sm sm:pt-20"
            >
          <div className="w-full max-w-lg">
            {/* Barra de entrada redondeada con borde destacado */}
            <div className="flex items-center gap-3 rounded-full border-2 border-slate-200/80 bg-slate-900 px-4 py-2.5 shadow-2xl shadow-slate-950/80 transition focus-within:border-cyan-400">
              <Search className="size-5 shrink-0 text-slate-300" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="¿Qué método o tema buscas?"
                aria-label="¿Qué método o tema buscas?"
                className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />

              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Limpiar búsqueda"
                  className="grid size-7 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <span className="hidden shrink-0 items-center gap-1 sm:inline-flex" aria-hidden="true">
                  <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Esc
                  </kbd>
                </span>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar buscador"
                className="grid size-7 shrink-0 place-items-center rounded-full border-l border-white/10 pl-2 text-slate-400 transition hover:text-slate-100 sm:hidden"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Listado desplegable estilo Spotify */}
            <div
              ref={listRef}
              role="listbox"
              aria-label="Resultados de temas"
              className="mt-2.5 max-h-[68vh] overflow-y-auto rounded-2xl border border-white/12 bg-slate-900/95 p-3 shadow-2xl shadow-slate-950/90 backdrop-blur-xl"
            >
              {flatItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                  <GitCompareArrows className="mb-2.5 size-7 text-slate-600" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-200">
                    No encontramos temas para &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Prueba con <span className="text-slate-200">Jacobi</span>,{' '}
                    <span className="text-slate-200">Newton</span>,{' '}
                    <span className="text-slate-200">3 puntos</span>,{' '}
                    <span className="text-slate-200">Simpson</span> o{' '}
                    <span className="text-slate-200">Gauss</span>.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Sección Recientes (cuando la búsqueda está vacía y hay historial) */}
                  {recentTopics.length > 0 ? (
                    <div>
                      <div className="mb-1.5 flex items-center justify-between px-2.5">
                        <h3 className="text-xs font-bold tracking-wide text-slate-200">
                          Búsquedas recientes
                        </h3>
                        <button
                          type="button"
                          onClick={handleClearRecent}
                          className="text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
                        >
                          Limpiar
                        </button>
                      </div>
                      <div className="space-y-0.5">
                        {recentTopics.map((topic, idx) => renderTopicRow(topic, idx))}
                      </div>
                    </div>
                  ) : null}

                  {/* Sección principal: Todos los temas o Resultados filtrados */}
                  {mainTopics.length > 0 ? (
                    <div>
                      <div className="mb-1.5 flex items-center justify-between px-2.5">
                        <h3 className="text-xs font-bold tracking-wide text-slate-200">
                          {normalizedQuery ? 'Resultados encontrados' : 'Todos los temas disponibles'}
                        </h3>
                        <span className="text-[11px] text-slate-500">
                          {normalizedQuery
                            ? `${flatItems.length} coincidencia${flatItems.length === 1 ? '' : 's'}`
                            : `${TOPIC_CATALOG.length} temas`}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        {mainTopics.map((topic, idx) => renderTopicRow(topic, recentTopics.length + idx))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Pie sutil con atajos de teclado */}
              <div className="mt-3 flex items-center justify-between border-t border-white/10 px-2.5 pt-2.5 text-[11px] text-slate-500">
                <span className="flex items-center gap-2">
                  <span>↑ ↓ navegar</span>
                  <span>·</span>
                  <span>↵ abrir</span>
                  <span>·</span>
                  <span>Esc cerrar</span>
                </span>
                <span>Métodos Numéricos</span>
              </div>
            </div>
          </div>
        </div>,
            document.body
          )
        : null}
    </>
  );
}
