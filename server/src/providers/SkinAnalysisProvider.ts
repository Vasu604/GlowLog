export interface SkinAnalysisInput {
  image: Buffer;
  sampledHex: string;
  lighting: {
    luminance: number;
    rbRatio: number;
  };
}

export interface SkinAnalysisResult {
  provider: string;
  scores: {
    overall: number;
    hydration: number;
    evenness: number;
  };
  raw: Record<string, unknown>;
}

export interface SkinAnalysisProvider {
  readonly name: string;
  analyze(input: SkinAnalysisInput): Promise<SkinAnalysisResult>;
}
