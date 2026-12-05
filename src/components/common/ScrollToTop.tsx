import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(search);
    const hasDeepTarget =
      Boolean(hash) ||
      params.has('item') ||
      params.has('area') ||
      params.has('biome') ||
      params.has('table') ||
      params.has('tutor') ||
      params.has('trainer') ||
      params.has('trade') ||
      params.has('event') ||
      params.has('code');

    if (!hasDeepTarget) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant' as ScrollBehavior,
      });
    }
  }, [pathname, search, hash]);

  return null;
};
