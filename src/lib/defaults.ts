import type { GlapdConfiguration } from './types';

export const GLAPD_DEFAULTS = {
    maxNumMismatchesInTarget: 0,
    maxNumMismatchesInBackground: 2,
    includeLoopPrimers: true,
    numPrimersToGenerate: 10,
} as const satisfies Partial<GlapdConfiguration>;
