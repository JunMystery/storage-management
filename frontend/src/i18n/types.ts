import { CoreTranslations, SupportedLanguage, LanguageOption, SUPPORTED_LANGUAGES } from './types/core';
import { ModuleTranslations } from './types/modules';

export type { SupportedLanguage, LanguageOption };
export { SUPPORTED_LANGUAGES };

export type TranslationSchema = CoreTranslations & ModuleTranslations;
