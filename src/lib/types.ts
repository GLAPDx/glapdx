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
    indexFileName: string;
    indexFileContents: string;
    indexGenomes: Genome[] | null;
    refFileName: string;
    refFileContents: string;
    refGenome: Genome | undefined;
    targetListFileName: string;
    targetListFileContents: string;
    targetGenomes: Genome[] | null;
    maxNumMismatchesInTarget: number;
    backgroundMode: 'automatic' | 'fromFile' | 'none';
    backgroundListFileName: string | undefined;
    backgroundListFileContents: string;
    backgroundGenomes: Genome[] | null;
    maxNumMismatchesInBackground: number;
    includeLoopPrimers: boolean;
    numPrimersToGenerate: number;
}
