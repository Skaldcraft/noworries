import { useLocation, useNavigationType } from 'react-router-dom';
import { useEffect, useRef } from 'react';

const scrollStore = new Map();

const HOME_SCROLL_ROUTES = [
    '/perfil/', '/producto/', '/como-funciona', '/how-it-works', '/sobre-nosotros', '/aviso-legal',
    '/politica-privacidad', '/politica-cookies', '/about-us', '/legal-notice', '/privacy-policy', '/cookie-policy',
    '/regalos-sin-estres', '/regalos-sin-estrés',
    '/ocasion/', '/editorial/',
];

const startsWithRoute = (value, route) => String(value || '').startsWith(route);

const doScroll = (top) => window.requestAnimationFrame(() => {
    window.scrollTo({ top, left: 0, behavior: 'auto' });
});

const ScrollToTop = () => {
    const { pathname, state } = useLocation();
    const navType = useNavigationType();
    const previousPathRef = useRef(pathname);

    useEffect(() => {
        const previousPath = previousPathRef.current;
        const comingFromGuideOrProduct = HOME_SCROLL_ROUTES.some(
            (route) => startsWithRoute(previousPath, route)
        );
        const skipHomeScrollRestore = Boolean(state?.skipHomeScrollRestore);

        if (pathname === '/' && comingFromGuideOrProduct && !skipHomeScrollRestore) {
            const savedY = Number(sessionStorage.getItem('homeScrollY') || 0)
                || Number(scrollStore.get('/') || 0);
            if (savedY > 0) {
                doScroll(savedY);
                previousPathRef.current = pathname;
                return;
            }
        }

        if (navType === 'POP') {
            const savedY = scrollStore.get(pathname);
            if (typeof savedY === 'number' && savedY > 0) {
                doScroll(savedY);
                previousPathRef.current = pathname;
                return;
            }
        }

        if (navType !== 'POP') {
            doScroll(0);
        }

        return () => {
            const currentScroll = window.scrollY || window.pageYOffset || 0;
            scrollStore.set(pathname, currentScroll);
            if (pathname === '/') {
                sessionStorage.setItem('homeScrollY', String(currentScroll));
            }
            previousPathRef.current = pathname;
        };
    }, [navType, pathname, state]);

    return null;
}

export default ScrollToTop;
