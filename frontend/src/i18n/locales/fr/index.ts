import { TranslationSchema } from '../../types';
import { frCore } from './core';
import { frModules } from './modules';

export const fr: TranslationSchema = {
  ...frCore,
  ...frModules,
  core: frCore,
  modules: frModules,
};
