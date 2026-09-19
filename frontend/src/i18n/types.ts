import { CoreTranslations } from './types/core';
import { ModuleTranslations } from './types/modules';

export type SupportedLanguage =
  | 'en'
  | 'vi';

export interface TranslationSchema {
  // Domain namespaces (Top-Level Direct Access)
  common: CoreTranslations['common'];
  auth: CoreTranslations['auth'];
  nav: CoreTranslations['nav'];
  dashboard: CoreTranslations['dashboard'];
  locations: CoreTranslations['locations'];
  assets: ModuleTranslations['assets'];
  inventory: ModuleTranslations['inventory'];
  catalog: ModuleTranslations['catalog'];
  procurement: ModuleTranslations['procurement'];
  audits: ModuleTranslations['audits'];
  scanner: ModuleTranslations['scanner'];
  users: ModuleTranslations['users'];
  transactions: ModuleTranslations['transactions'];
  details: ModuleTranslations['details'];
  vendors: ModuleTranslations['vendors'];
  account: ModuleTranslations['account'];

  // Backward compatibility legacy wrappers
  core: CoreTranslations;
  modules: ModuleTranslations;
}

export const SUPPORTED_LANGUAGES: Array<{
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  flag: string;
}> = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: 'EN' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt', flag: 'VI' },
];
