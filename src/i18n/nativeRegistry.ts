import { AppLanguage } from './types';
import { getUiDictionaryValues } from './uiTranslations';
import { getCourseDictionaryValues } from './courseTranslations';

export function getAllNativeStringsForLang(lang: AppLanguage): Set<string> {
  const set = new Set<string>();
  for (const v of getUiDictionaryValues(lang)) {
    const trimmed = v.trim();
    if (trimmed) set.add(trimmed);
  }
  for (const v of getCourseDictionaryValues(lang)) {
    const trimmed = v.trim();
    if (trimmed) set.add(trimmed);
  }
  return set;
}
