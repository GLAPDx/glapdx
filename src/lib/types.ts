import type { Genome } from './fasta';

export interface LAMPPrimerSet {
    primers: {
        f3: string;
        f2: string;
        f1c: string;
        b1c: string;
        b2: string;
        b3: string;
        lf: string;
        lb: string;
    };
    targets: string[];
}

export interface GlapdConfiguration {
    targetFileName: string;
    targetFileContents: string;
    targetGenomes: Genome[] | null;
    refName: string;
    maxNumMismatchesInTarget: number;
    backgroundFileName: string | undefined;
    backgroundFileContents: string;
    backgroundGenomes: Genome[] | null;
    maxNumMismatchesInBackground: number;
    includeLoopPrimers: boolean;
    numPrimersToGenerate: number;
}
