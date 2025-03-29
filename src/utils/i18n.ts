import { getCollection } from 'astro:content'
import { ui, defaultLang } from './ui';

// Idiomas soportados
export const supportedLanguages = ['en', 'br', 'es'];
export const defaultLanguage = 'es';

// Interfaz para las traducciones
export interface Translation {
  [key: string]: string | Translation;
}

// Función para cargar traducciones dinámicamente
export async function loadTranslations(lang: string, namespace = 'common') {
  try {
    // Importación dinámica de archivos de traducción
    // Los archivos estarían en src/i18n/{lang}/{namespace}.json
    const translations = await import(`../i18n/${lang}/${namespace}.json`);
    return translations.default;
  } catch (error) {
    console.error(`No se pudo cargar la traducción para ${lang}/${namespace}`);

    // Cargar idioma por defecto como fallback
    if (lang !== defaultLanguage) {
      return loadTranslations(defaultLanguage, namespace);
    }

    return {};
  }
}

// Obtener ruta con idioma cambiado
export function getLocalizedPath(currentPath: string, targetLang: string) {
  // Extraer el idioma actual
  const pathParts = currentPath.split('/').filter(Boolean);
  const currentLang = pathParts[0];

  // Si el idioma actual está en la lista de idiomas soportados
  if (supportedLanguages.includes(currentLang)) {
    // Reemplazar el idioma en la ruta
    pathParts[0] = targetLang;
    return '/' + pathParts.join('/');
  }

  // Si no hay idioma en la ruta, agregar el idioma objetivo
  return `/${targetLang}${currentPath}`;
}

// Función para obtener alternativas de idioma para la URL actual
export function getLanguageAlternates(currentPath: string) {
  const alternates: Record<string, string> = {};

  // Extraer el idioma actual de la ruta
  const pathParts = currentPath.split('/').filter(Boolean);
  const currentLang = pathParts[0];

  // Si el idioma actual no está en la lista de idiomas soportados
  if (!supportedLanguages.includes(currentLang)) {
    // Manejar el caso donde la ruta no tiene prefijo de idioma
    supportedLanguages.forEach(lang => {
      alternates[lang] = `/${lang}${currentPath}`;
    });
    return alternates;
  }

  // Generar alternativas para cada idioma
  supportedLanguages.forEach(lang => {
    if (lang !== currentLang) {
      alternates[lang] = getLocalizedPath(currentPath, lang);
    }
  });

  return alternates;
}

export function getLangFromUrl(url: URL) {
  const [, lang] = url.pathname.split('/');
  console.log(lang);
  if (lang in ui) return lang as keyof typeof ui;
  return defaultLang;
}