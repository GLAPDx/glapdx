import { describe, it, expect } from 'vitest';
import { FastaParser, areAllSequencesDefined } from './fasta';

describe('FastaParser', () => {
    it('parses a single sequence', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\nACGT\n');
        expect(parser.genomes).toEqual([{ name: 'seq1', sequence: 'ACGT' }]);
        expect(parser.warnings).toHaveLength(0);
    });

    it('parses multiple sequences', () => {
        const parser = new FastaParser();
        parser.parse('>a\nACGT\n>b\nTTTT\n');
        expect(parser.genomes).toHaveLength(2);
        expect(parser.genomes[0]).toEqual({ name: 'a', sequence: 'ACGT' });
        expect(parser.genomes[1]).toEqual({ name: 'b', sequence: 'TTTT' });
    });

    it('handles Windows line endings', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\r\nACGT\r\n');
        expect(parser.genomes).toEqual([{ name: 'seq1', sequence: 'ACGT' }]);
    });

    it('handles empty input', () => {
        const parser = new FastaParser();
        parser.parse('');
        expect(parser.genomes).toHaveLength(0);
        expect(parser.warnings).toHaveLength(0);
    });

    it('concatenates multi-line sequences', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\nACGT\nACGT\n');
        expect(parser.genomes[0].sequence).toBe('ACGTACGT');
    });

    it('trims whitespace from sequence lines', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\n  ACGT  \n');
        expect(parser.genomes[0].sequence).toBe('ACGT');
    });

    it('handles a sequence with no trailing newline', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\nACGT');
        expect(parser.genomes).toEqual([{ name: 'seq1', sequence: 'ACGT' }]);
    });

    it('emits warning for non-canonical sequence characters', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\nACGTXY\n');
        expect(parser.warnings).toHaveLength(1);
        expect(parser.warnings[0].problem).toContain('X');
    });

    it('allows lowercase sequence characters', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\nacgtnACGTN\n');
        expect(parser.warnings).toHaveLength(0);
    });

    it('parses sequence name without sequence (empty body)', () => {
        const parser = new FastaParser();
        parser.parse('>seq1\n>seq2\nACGT\n');
        expect(parser.genomes).toHaveLength(2);
        expect(parser.genomes[0]).toEqual({ name: 'seq1', sequence: '' });
        expect(parser.genomes[1]).toEqual({ name: 'seq2', sequence: 'ACGT' });
    });

    it('resets state on repeated parse calls', () => {
        const parser = new FastaParser();
        parser.parse('>a\nACGT\n');
        parser.parse('>b\nTTTT\n');
        expect(parser.genomes).toHaveLength(1);
        expect(parser.genomes[0].name).toBe('b');
    });
});

describe('areAllSequencesDefined', () => {
    it('returns true for empty array', () => {
        expect(areAllSequencesDefined([])).toBe(true);
    });

    it('returns true when all sequences are non-empty', () => {
        expect(
            areAllSequencesDefined([
                { name: 'a', sequence: 'ACGT' },
                { name: 'b', sequence: 'TTTT' },
            ]),
        ).toBe(true);
    });

    it('returns false when any sequence is empty', () => {
        expect(
            areAllSequencesDefined([
                { name: 'a', sequence: 'ACGT' },
                { name: 'b', sequence: '' },
            ]),
        ).toBe(false);
    });

    it('returns false when the only sequence is empty', () => {
        expect(areAllSequencesDefined([{ name: 'a', sequence: '' }])).toBe(false);
    });
});
