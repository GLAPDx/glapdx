import type { LAMPPrimerSet } from './types';

export const PRIMER_LABELS: Record<string, string> = {
    f3: 'F3',
    f2: 'F2',
    f1c: 'F1c',
    b1c: 'B1c',
    b2: 'B2',
    b3: 'B3',
    lf: 'LF',
    lb: 'LB',
};

export function formatPrimerSet(ps: LAMPPrimerSet, idx: number, includeLoopPrimers: boolean): string {
    const lines: string[] = [`Primer Set ${idx + 1}`, `Targets: ${ps.targets.join(', ')}`];
    for (const [key, seq] of Object.entries(ps.primers)) {
        const isLoop = key === 'lf' || key === 'lb';
        if (seq || (isLoop && includeLoopPrimers)) {
            lines.push(`${PRIMER_LABELS[key] ?? key}: ${seq ?? 'n/a'}`);
        }
    }
    return lines.join('\n');
}
