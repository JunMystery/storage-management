import { TranslationSchema } from '../../types';
import { enCore } from './core';
import { enModules } from './modules';

export const en: TranslationSchema = {
  ...enCore,
  ...enModules,
  core: enCore,
  modules: enModules,
};
