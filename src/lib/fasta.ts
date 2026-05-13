export interface Genome {
    name: string;
    sequence: string;
}

export interface Diagnostic {
    lineNumber?: number;
    lineText?: string;
    problem: string;
}

export class FastaParser {
    #genomes: Genome[];
    #warnings: Diagnostic[] = [];

    // Parser state
    #lineNumber: number = 0;
    #lineText: string = '';

    constructor() {
        this.#genomes = [];
    }

    parse(text: string) {
        this.#genomes = [];
        this.#warnings = [];

        let name = '';
        let sequence = '';

        text = text.replaceAll('\r\n', '\n');

        const lines = text.split('\n');
        for (const [i, line] of lines.entries()) {
            this.#lineNumber = i;
            this.#lineText = line;

            if (line.startsWith('>')) {
                if (name !== '') {
                    this.#genomes.push({ name, sequence });
                }

                name = line.substring(1).trim();
                sequence = '';

                if (!isValidSequenceName(name)) {
                    this.addWarning(`${name} is not a valid sequence name`);
                }
            } else {
                const idx = indexOfFirstInvalidChar(line);
                if (idx >= 0) {
                    this.addWarning(
                        `Sequence contains non-canonical nucleotides (IUPAC ambiguity codes) ('${line[idx]}' in column ${idx + 1})`,
                    );
                }
                sequence += line.trim();
            }
        }

        if (name !== '') {
            this.#genomes.push({ name, sequence });
        }
    }

    get genomes() {
        return this.#genomes;
    }

    get warnings() {
        return this.#warnings;
    }

    addWarning(problem: string) {
        this.#warnings.push({
            lineNumber: this.#lineNumber,
            lineText: this.#lineText,
            problem,
        });
    }
}

function isValidSequenceName(name: string) {
    // eslint-disable-next-line no-control-regex
    return /^[\x00-\x7F]+$/.test(name);
}

const VALID_SEQUENCE_CHARS = new Set('atcgATCGnN');

function indexOfFirstInvalidChar(sequence: string) {
    for (let i = 0; i < sequence.length; i++) {
        if (!VALID_SEQUENCE_CHARS.has(sequence[i])) return i;
    }
    return -1;
}

export function areAllSequencesDefined(genomes: Genome[]) {
    return genomes.every(({ sequence }) => sequence.length > 0);
}
