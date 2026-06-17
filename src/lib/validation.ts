import type { Genome } from './fasta';

export interface CrossFieldWarnings {
    backgroundWarnings: string[];
}

export function validateCrossFields(params: {
    targetGenomes: Genome[] | null;
    backgroundGenomes: Genome[] | null;
}): CrossFieldWarnings {
    const { targetGenomes, backgroundGenomes } = params;
    const backgroundWarnings: string[] = [];

    if (targetGenomes && backgroundGenomes) {
        const targetNames = new Set(targetGenomes.map(g => g.name));
        for (const bg of backgroundGenomes) {
            if (targetNames.has(bg.name))
                backgroundWarnings.push(`Genome "${bg.name}" appears in both target and background`);
        }
    }

    return { backgroundWarnings };
}
