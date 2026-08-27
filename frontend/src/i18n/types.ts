import { CoreTranslations } from './types/core';
import { ModuleTranslations } from './types/modules';

export type SupportedLanguage =
  | 'en'
  | 'vi'
  | 'ja'
  | 'zh-CN'
  | 'zh-TW'
  | 'fr'
  | 'de'
  | 'es';

export interface TranslationSchema {
  // Domain namespaces (Top-Level Direct Access)
  common: CoreTranslations['common'];
  auth: CoreTranslations['auth'];
  nav: CoreTranslations['nav'];
  dashboard: CoreTranslations['dashboard'];
  locations: CoreTranslations['locations'];
  assets: ModuleTranslations['assets'];
  inventory: ModuleTranslations['inventory'];
  procurement: ModuleTranslations['procurement'];
  audits: ModuleTranslations['audits'];
  scanner: ModuleTranslations['scanner'];
  users: ModuleTranslations['users'];
  transactions: ModuleTranslations['transactions'];
  details: ModuleTranslations['details'];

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
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', flag: 'JA' },
  { code: 'zh-CN', label: 'Chinese (Simplified)', nativeLabel: '简体中文', flag: 'ZH' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', nativeLabel: '繁體中文', flag: 'TW' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', flag: 'FR' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', flag: 'DE' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', flag: 'ES' },
];
