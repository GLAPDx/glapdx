import { describe, it, expect } from 'vitest';
import { validateCrossFields } from './validation';

const g = (name: string) => ({ name, sequence: 'ACGT' });

const TARGETS = [g('A'), g('B'), g('C')];

describe('validateCrossFields', () => {
    it('returns no warnings for a valid configuration', () => {
        expect(
            validateCrossFields({
                targetGenomes: TARGETS,
                backgroundMode: 'none',
                backgroundGenomes: null,
            }).backgroundWarnings,
        ).toHaveLength(0);
    });

    it('returns no warnings when backgroundMode is none, even with overlapping genomes', () => {
        expect(
            validateCrossFields({
                targetGenomes: TARGETS,
                backgroundMode: 'none',
                backgroundGenomes: [g('A')],
            }).backgroundWarnings,
        ).toHaveLength(0);
    });

    it('warns when a target genome appears in background (fromFile)', () => {
        const { backgroundWarnings } = validateCrossFields({
            targetGenomes: TARGETS,
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('B'), g('D')],
        });
        expect(backgroundWarnings).toHaveLength(1);
        expect(backgroundWarnings[0]).toContain('B');
        expect(backgroundWarnings[0]).toContain('both target and background');
    });

    it('warns when the reference genome appears in background (fromFile)', () => {
        const { backgroundWarnings } = validateCrossFields({
            targetGenomes: TARGETS,
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('A')],
        });
        expect(backgroundWarnings).toHaveLength(1);
        expect(backgroundWarnings[0]).toContain('A');
        expect(backgroundWarnings[0]).toContain('both target and background');
    });

    it('accumulates warnings for multiple overlapping genomes', () => {
        const { backgroundWarnings } = validateCrossFields({
            targetGenomes: TARGETS,
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('A'), g('B'), g('D')],
        });
        expect(backgroundWarnings).toHaveLength(2);
    });

    it('returns no warnings when targetGenomes is null', () => {
        expect(
            validateCrossFields({
                targetGenomes: null,
                backgroundMode: 'fromFile',
                backgroundGenomes: [g('A')],
            }).backgroundWarnings,
        ).toHaveLength(0);
    });
});
