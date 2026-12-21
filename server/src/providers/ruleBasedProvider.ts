import type { SkinAnalysisInput, SkinAnalysisProvider, SkinAnalysisResult } from './SkinAnalysisProvider';

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export class RuleBasedSkinAnalysisProvider implements SkinAnalysisProvider {
  public readonly name = 'rule-based';

  public async analyze(input: SkinAnalysisInput): Promise<SkinAnalysisResult> {
    const lightingScore = input.lighting.luminance >= 70 && input.lighting.rbRatio <= 1.45 ? 82 : 64;
    const hydration = clamp(lightingScore - (input.lighting.rbRatio - 1) * 8);
    const evenness = clamp(lightingScore - 4);
    const overall = clamp((hydration + evenness + lightingScore) / 3);
    return {
      provider: this.name,
      scores: { overall, hydration, evenness },
      raw: {
        method: 'pixel-sampling',
        sampledHex: input.sampledHex,
        note: 'Wellness estimate only, not a diagnosis',
      },
    };
  }
}
