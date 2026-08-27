import { TranslationSchema } from '../../types';
import { esCore } from './core';
import { esModules } from './modules';

export const es: TranslationSchema = {
  ...esCore,
  ...esModules,
  core: esCore,
  modules: esModules,
};
