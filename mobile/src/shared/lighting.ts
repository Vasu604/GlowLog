export interface LightingMetrics {
  luminance: number;
  rbRatio: number;
  tooDark: boolean;
  tooYellow: boolean;
  ok: boolean;
}

export function analyzeLighting(luminance: number, rbRatio: number): LightingMetrics {
  const tooDark = luminance < 70;
  const tooYellow = rbRatio > 1.45;
  return {
    luminance,
    rbRatio,
    tooDark,
    tooYellow,
    ok: !tooDark && !tooYellow,
  };
}

export function lightingHint(metrics: LightingMetrics): string {
  if (metrics.tooDark) {
    return 'Too dark — face a window';
  }
  if (metrics.tooYellow) {
    return 'Face window light, avoid yellow bulbs';
  }
  return 'Lighting looks good';
}
