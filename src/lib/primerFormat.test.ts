import { describe, it, expect } from 'vitest';
import { formatPrimerSet, PRIMER_LABELS } from './primerFormat';
import type { LAMPPrimerSet } from './types';

const makeSet = (
    overrides: Partial<LAMPPrimerSet['primers']> = {},
    targets: string[] = ['Target1'],
): LAMPPrimerSet => ({
    primers: {
        f3: 'AAAA',
        f2: 'BBBB',
        f1c: 'CCCC',
        b1c: 'DDDD',
        b2: 'EEEE',
        b3: 'FFFF',
        lf: '',
        lb: '',
        ...overrides,
    },
    targets,
});

describe('PRIMER_LABELS', () => {
    it('maps all eight primer keys', () => {
        expect(Object.keys(PRIMER_LABELS)).toHaveLength(8);
        for (const key of ['f3', 'f2', 'f1c', 'b1c', 'b2', 'b3', 'lf', 'lb']) {
            expect(PRIMER_LABELS[key]).toBeDefined();
        }
    });
});

describe('formatPrimerSet', () => {
    it('uses 1-based index in the header', () => {
        expect(formatPrimerSet(makeSet(), 0)).toContain('Primer Set 1');
        expect(formatPrimerSet(makeSet(), 4)).toContain('Primer Set 5');
    });

    it('lists all targets joined by comma', () => {
        const ps = makeSet({}, ['GenomeA', 'GenomeB', 'GenomeC']);
        expect(formatPrimerSet(ps, 0)).toContain('Targets: GenomeA, GenomeB, GenomeC');
    });

    it('includes all non-loop primers with their labels', () => {
        const result = formatPrimerSet(makeSet(), 0, false);
        expect(result).toContain('F3: AAAA');
        expect(result).toContain('F2: BBBB');
        expect(result).toContain('F1c: CCCC');
        expect(result).toContain('B1c: DDDD');
        expect(result).toContain('B2: EEEE');
        expect(result).toContain('B3: FFFF');
    });

    it('excludes empty loop primers when includeLoopPrimers is false', () => {
        const result = formatPrimerSet(makeSet({ lf: '', lb: '' }), 0, false);
        expect(result).not.toContain('LF');
        expect(result).not.toContain('LB');
    });

    it('excludes empty loop primers when includeLoopPrimers is true', () => {
        const result = formatPrimerSet(makeSet({ lf: '', lb: '' }), 0, true);
        expect(result).toContain('LF:');
        expect(result).toContain('LB:');
    });

    it('includes non-empty loop primers regardless of includeLoopPrimers', () => {
        const withLoops = makeSet({ lf: 'GGGG', lb: 'HHHH' });
        expect(formatPrimerSet(withLoops, 0, false)).toContain('LF: GGGG');
        expect(formatPrimerSet(withLoops, 0, true)).toContain('LF: GGGG');
    });

    it('separates lines with newline', () => {
        const lines = formatPrimerSet(makeSet(), 0, false).split('\n');
        expect(lines[0]).toBe('Primer Set 1');
        expect(lines[1]).toContain('Targets:');
    });

    it('formats multiple sets with distinct indices', () => {
        const a = formatPrimerSet(makeSet(), 0, false);
        const b = formatPrimerSet(makeSet(), 1, false);
        expect(a).toContain('Primer Set 1');
        expect(b).toContain('Primer Set 2');
    });
});
