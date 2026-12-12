import { useTranslation } from 'react-i18next';

/**
 * Resolves a database-backed field with fallback to canonical English value.
 * If Turkish is active and a non-empty Turkish field exists (e.g. titleTr), it is returned.
 * Otherwise, the canonical English field is returned.
 * Never returns null or undefined if either exists.
 */
export function getLocalized<T extends Record<string, any>>(
  item: T | null | undefined,
  field: string,
  lang?: string,
): any {
  if (!item) return '';

  const currentLang = lang || (typeof window !== 'undefined' ? localStorage.getItem('portfolio_lang') || 'en' : 'en');
  const trField = `${field}Tr`;

  if (currentLang === 'tr') {
    const trVal = item[trField];
    if (trVal !== undefined && trVal !== null) {
      if (typeof trVal === 'string' && trVal.trim().length > 0) {
        return trVal;
      }
      if (Array.isArray(trVal) && trVal.length > 0) {
        return trVal;
      }
    }
  }

  return item[field] ?? '';
}

/**
 * Convenient React hook that tracks active language and resolves localized fields.
 */
export function useLocalized() {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'en';

  const loc = <T extends Record<string, any>>(item: T | null | undefined, field: string): any => {
    return getLocalized(item, field, lang);
  };

  return { loc, currentLang: lang };
}
