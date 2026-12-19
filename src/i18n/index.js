import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import esES from './locales/es-ES.json';
import enUS from './locales/en-US.json';
import { AMAZON_CONFIG } from '@/config';

const initialLanguage = AMAZON_CONFIG?.LANGUAGE === 'en' ? 'en' : 'es';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enUS },
      es: { translation: esES },
    },
    lng: initialLanguage,
    fallbackLng: 'es',
    interpolation: { escapeValue: false },
    initImmediate: false,        // init síncrono con recursos bundleados
    react: { useSuspense: false }, // sin Suspense — evita crash si no hay <Suspense> en el árbol
  });

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage;
}

export default i18n;
