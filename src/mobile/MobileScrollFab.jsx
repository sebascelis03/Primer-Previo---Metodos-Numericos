import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Localiza el elemento donde comienza realmente la respuesta calculada:
 * - En Previo 1 usa `[data-answer-anchor="true"]` (debajo de la tarjeta de dominancia).
 * - En Previo 2 y Previo Final usa `[data-tour="p2-results"]` siempre que no esté en estado vacío.
 */
function findActiveAnswerElement(root) {
  if (!root) return null;

  const p1Anchor = root.querySelector('[data-answer-anchor="true"]');
  if (p1Anchor) {
    return p1Anchor.nextElementSibling ?? p1Anchor;
  }

  const p2Results = root.querySelector('[data-tour="p2-results"]');
  if (p2Results && !p2Results.querySelector('[data-empty-state="true"]')) {
    return p2Results;
  }

  return null;
}

/**
 * Botón flotante inteligente estilo WhatsApp para celulares y tablets:
 * - Al pulsar "Calcular / Resolver", baja suavemente directo a la respuesta.
 * - Cuando estás abajo viendo resultados o tablas, muestra `↑` para subir en un toque.
 * - Cuando subes a editar datos habiendo ya respuesta abajo, muestra `↓` con un punto
 *   indicador del color del Previo para bajar directo a la respuesta.
 */
export default function MobileScrollFab({ containerRef, section, viewKey }) {
  const [mode, setMode] = useState('hidden'); // 'hidden' | 'down' | 'up'
  const [hasUnreadBadge, setHasUnreadBadge] = useState(false);

  const scrollToAnswer = useCallback(() => {
    const answerEl = findActiveAnswerElement(containerRef.current);
    if (!answerEl) return false;

    const y = answerEl.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    setHasUnreadBadge(false);
    return true;
  }, [containerRef]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const evaluateScrollState = useCallback(() => {
    const root = containerRef.current;
    const answerEl = findActiveAnswerElement(root);
    const scrollY = window.scrollY;

    if (answerEl) {
      const rect = answerEl.getBoundingClientRect();
      // Si el inicio de la respuesta queda por debajo de la mitad inferior de la pantalla -> mostrar botón ↓
      if (rect.top > window.innerHeight * 0.56) {
        setMode('down');
        return;
      }
      // Si ya estamos viendo la respuesta (o más abajo) y hemos bajado -> mostrar botón ↑
      if (scrollY > 180) {
        setMode('up');
        setHasUnreadBadge(false);
        return;
      }
    }

    if (scrollY > 280) {
      setMode('up');
    } else {
      setMode('hidden');
    }
  }, [containerRef]);

  /** Reinicia insignia al cambiar de vista/método y reevalúa el estado. */
  useEffect(() => {
    setHasUnreadBadge(false);
    const frame = requestAnimationFrame(evaluateScrollState);
    return () => cancelAnimationFrame(frame);
  }, [viewKey, evaluateScrollState]);

  /** Escucha scroll, resize, mutaciones de resultados y clics en el botón principal "Calcular". */
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const handleScroll = () => evaluateScrollState();

    const observer = new MutationObserver(() => {
      evaluateScrollState();
    });
    observer.observe(root, { childList: true, subtree: true });

    const handleDelegatedClick = (event) => {
      const solveBtn = event.target.closest?.('[data-solve-trigger="true"]');
      if (!solveBtn) return;

      // Espera dos cuadros para que React monte el resultado y desplaza suavemente hacia la respuesta
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const answerEl = findActiveAnswerElement(root);
          if (answerEl) {
            setHasUnreadBadge(true);
            const y = answerEl.getBoundingClientRect().top + window.scrollY - 68;
            window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
          }
        });
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    root.addEventListener('click', handleDelegatedClick);

    evaluateScrollState();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      root.removeEventListener('click', handleDelegatedClick);
    };
  }, [containerRef, evaluateScrollState, viewKey]);

  if (mode === 'hidden') return null;

  const isDown = mode === 'down';

  return (
    <button
      type="button"
      onClick={isDown ? scrollToAnswer : scrollToTop}
      aria-label={isDown ? 'Bajar directo a la respuesta' : 'Subir a la calculadora'}
      title={isDown ? 'Bajar a la respuesta' : 'Subir a los datos'}
      style={{ bottom: 'calc(1.15rem + env(safe-area-inset-bottom))' }}
      className={`no-print animate-fade fixed right-4 z-40 flex h-11 items-center gap-1.5 rounded-full border px-3.5 shadow-xl backdrop-blur-xl transition active:scale-95 ${section.fabAccentClass}`}
    >
      {isDown ? (
        <>
          <span className="relative flex size-2.5">
            {hasUnreadBadge ? (
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${section.fabDotClass}`}
              />
            ) : null}
            <span className={`relative inline-flex size-2.5 rounded-full ${section.fabDotClass}`} />
          </span>
          <span className="text-xs font-bold">Respuesta</span>
          <ChevronDown className="size-4" aria-hidden="true" />
        </>
      ) : (
        <>
          <ChevronUp className="size-4" aria-hidden="true" />
          <span className="text-xs font-bold">Subir</span>
        </>
      )}
    </button>
  );
}
