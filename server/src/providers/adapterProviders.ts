import type { SkinAnalysisInput, SkinAnalysisProvider, SkinAnalysisResult } from './SkinAnalysisProvider';
import { RuleBasedSkinAnalysisProvider } from './ruleBasedProvider';

class FallbackAdapter implements SkinAnalysisProvider {
  private readonly fallback = new RuleBasedSkinAnalysisProvider();

  constructor(public readonly name: string) {}

  public async analyze(input: SkinAnalysisInput): Promise<SkinAnalysisResult> {
    const result = await this.fallback.analyze(input);
    return {
      ...result,
      provider: this.name,
      raw: {
        ...result.raw,
        adapter: this.name,
        swappedToRuleBased: true,
        reason: 'Vendor credentials are not configured; rule-based fallback used',
      },
    };
  }
}

export class HautAiSkinAnalysisProvider extends FallbackAdapter {
  constructor() {
    super('haut-ai');
  }
}

export class PerfectCorpSkinAnalysisProvider extends FallbackAdapter {
  constructor() {
    super('perfect-corp');
  }
}

export class GoogleVisionSkinAnalysisProvider extends FallbackAdapter {
  constructor() {
    super('google-vision');
  }
}
