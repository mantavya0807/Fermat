import { useState, useEffect, useCallback } from 'react';

// Routes now include dynamic category paths
export type StaticRoute = '/' | '/cart' | '/checkout' | '/saved' | '/checkout/success';
export type Route = StaticRoute | `/category/${string}`;

const STATIC_ROUTES: StaticRoute[] = ['/', '/cart', '/checkout', '/saved', '/checkout/success'];

function isValidRoute(path: string): path is Route {
  if (STATIC_ROUTES.includes(path as StaticRoute)) return true;
  if (path.startsWith('/category/')) return true;
  return false;
}

export function useRouter() {
  const [route, setRouteState] = useState<Route>(() => {
    const path = window.location.pathname;
    return isValidRoute(path) ? path : '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setRouteState(isValidRoute(path) ? path : '/');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((newRoute: Route) => {
    window.history.pushState(null, '', newRoute);
    setRouteState(newRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    window.history.back();
  }, []);

  return { route, navigate, goBack };
}
