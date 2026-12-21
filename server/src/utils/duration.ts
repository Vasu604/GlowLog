const UNIT_MS: Record<string, number> = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

export function durationToMs(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) {
    throw new Error(`Invalid duration: ${value}`);
  }
  const amount = Number(match[1]);
  const unit = match[2];
  if (!unit || UNIT_MS[unit] === undefined) {
    throw new Error(`Invalid duration: ${value}`);
  }
  return amount * UNIT_MS[unit];
}

export function durationToSeconds(value: string): number {
  return Math.floor(durationToMs(value) / 1000);
}
