import { TranslationSchema } from '../../types';
import { zhCNCore } from './core';
import { zhCNModules } from './modules';

export const zhCN: TranslationSchema = {
  ...zhCNCore,
  ...zhCNModules,
  core: zhCNCore,
  modules: zhCNModules,
};
