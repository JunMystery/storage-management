import { TranslationSchema } from '../../types';
import { jaCore } from './core';
import { jaModules } from './modules';

export const ja: TranslationSchema = {
  ...jaCore,
  ...jaModules,
  core: jaCore,
  modules: jaModules,
};
