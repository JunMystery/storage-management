import { TranslationSchema } from '../../types';
import { deCore } from './core';
import { deModules } from './modules';

export const de: TranslationSchema = {
  ...deCore,
  ...deModules,
  core: deCore,
  modules: deModules,
};
