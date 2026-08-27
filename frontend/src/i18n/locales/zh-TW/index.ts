import { TranslationSchema } from '../../types';
import { zhTWCore } from './core';
import { zhTWModules } from './modules';

export const zhTW: TranslationSchema = {
  ...zhTWCore,
  ...zhTWModules,
  core: zhTWCore,
  modules: zhTWModules,
};
