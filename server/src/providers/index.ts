import { env } from '../config/env';
import {
  GoogleVisionSkinAnalysisProvider,
  HautAiSkinAnalysisProvider,
  PerfectCorpSkinAnalysisProvider,
} from './adapterProviders';
import { RuleBasedSkinAnalysisProvider } from './ruleBasedProvider';
import type { SkinAnalysisProvider } from './SkinAnalysisProvider';

export function getSkinAnalysisProvider(): SkinAnalysisProvider {
  switch (env.SKIN_ANALYSIS_PROVIDER) {
    case 'haut-ai':
      return new HautAiSkinAnalysisProvider();
    case 'perfect-corp':
      return new PerfectCorpSkinAnalysisProvider();
    case 'google-vision':
      return new GoogleVisionSkinAnalysisProvider();
    default:
      return new RuleBasedSkinAnalysisProvider();
  }
}
