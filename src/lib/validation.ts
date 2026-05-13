import type { Genome } from './fasta';

export interface CrossFieldWarnings {
    refWarnings: string[];
    targetWarnings: string[];
    backgroundWarnings: string[];
}

export function validateCrossFields(params: {
    indexGenomes: Genome[] | null;
    refGenome: Genome | undefined;
    targetGenomes: Genome[] | null;
    backgroundMode: 'automatic' | 'fromFile' | 'none';
    backgroundGenomes: Genome[] | null;
}): CrossFieldWarnings {
    const { indexGenomes, refGenome, targetGenomes, backgroundMode, backgroundGenomes } = params;
    const refWarnings: string[] = [];
    const targetWarnings: string[] = [];
    const backgroundWarnings: string[] = [];

    const indexNames = indexGenomes ? new Set(indexGenomes.map(g => g.name)) : null;

    if (indexNames && targetGenomes) {
        for (const t of targetGenomes) {
            if (!indexNames.has(t.name)) targetWarnings.push(`Target genome "${t.name}" is not found in the index`);
        }
    }

    if (backgroundMode === 'fromFile' && indexNames && backgroundGenomes) {
        for (const bg of backgroundGenomes) {
            if (!indexNames.has(bg.name))
                backgroundWarnings.push(`Background genome "${bg.name}" is not found in the index`);
        }
    }

    if (backgroundMode === 'fromFile' && refGenome && backgroundGenomes) {
        if (backgroundGenomes.some(g => g.name === refGenome.name))
            backgroundWarnings.push(`Background contains reference genome "${refGenome.name}"`);
    }

    if (backgroundMode === 'fromFile' && targetGenomes && backgroundGenomes) {
        const bgNames = new Set(backgroundGenomes.map(g => g.name));
        for (const t of targetGenomes) {
            if (bgNames.has(t.name))
                backgroundWarnings.push(`Genome "${t.name}" appears in both target and background`);
        }
    }

    return { refWarnings, targetWarnings, backgroundWarnings };
}
