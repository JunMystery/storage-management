import { TranslationSchema } from '../../types';
import { viCore } from './core';
import { viModules } from './modules';

export const vi: TranslationSchema = {
  ...viCore,
  ...viModules,
  core: viCore,
  modules: viModules,
};
