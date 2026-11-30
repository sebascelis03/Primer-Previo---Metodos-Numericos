import { createContext, useContext, useEffect, useState } from 'react';

/**
 * Contexto booleano que indica si un componente se está renderizando dentro
 * del apartado exclusivo para celulares y tablets (`<MobileAppShell />`).
 * En escritorio siempre es `false`.
 */
export const MobileShellContext = createContext(false);

export function useIsMobileShell() {
  return useContext(MobileShellContext);
}

function getViewportSnapshot() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return { mode: 'desktop', isDesktop: true, isTablet: false, isMobile: false };
  }

  const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
  const isTablet = !isDesktop && window.matchMedia('(min-width: 768px)').matches;
  const isMobile = !isDesktop && !isTablet;
  const mode = isDesktop ? 'desktop' : isTablet ? 'tablet' : 'mobile';

  return { mode, isDesktop, isTablet, isMobile };
}

/**
 * Detecta en tiempo real si el dispositivo es Escritorio (>= 1024px),
 * Tablet (768px – 1023px) o Celular (< 768px).
 */
export function useViewportMode() {
  const [viewport, setViewport] = useState(getViewportSnapshot);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const tabletQuery = window.matchMedia('(min-width: 768px)');

    const handleChange = () => {
      setViewport(getViewportSnapshot());
    };

    desktopQuery.addEventListener('change', handleChange);
    tabletQuery.addEventListener('change', handleChange);

    return () => {
      desktopQuery.removeEventListener('change', handleChange);
      tabletQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return viewport;
}
