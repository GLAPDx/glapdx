import { describe, it, expect } from 'vitest';
import { validateCrossFields, type CrossFieldWarnings } from './validation';

const g = (name: string) => ({ name, sequence: 'ACGT' });

const INDEX = [g('A'), g('B'), g('C'), g('D')];

function all(w: CrossFieldWarnings): string[] {
    return [...w.refWarnings, ...w.targetWarnings, ...w.backgroundWarnings];
}

describe('validateCrossFields', () => {
    it('returns no warnings for a valid configuration', () => {
        expect(
            all(
                validateCrossFields({
                    indexGenomes: INDEX,
                    refGenome: g('A'),
                    targetGenomes: [g('B'), g('C')],
                    backgroundMode: 'automatic',
                    backgroundGenomes: null,
                }),
            ),
        ).toHaveLength(0);
    });

    // --- Index presence checks ---

    it('does not warn when ref genome is not in the index', () => {
        const warnings = validateCrossFields({
            indexGenomes: INDEX,
            refGenome: g('Unknown'),
            targetGenomes: null,
            backgroundMode: 'automatic',
            backgroundGenomes: null,
        });
        expect(warnings.refWarnings).toHaveLength(0);
    });

    it('warns for each target genome missing from the index', () => {
        const warnings = validateCrossFields({
            indexGenomes: INDEX,
            refGenome: g('A'),
            targetGenomes: [g('B'), g('Missing1'), g('Missing2')],
            backgroundMode: 'automatic',
            backgroundGenomes: null,
        });
        expect(warnings.targetWarnings).toHaveLength(2);
        expect(warnings.targetWarnings.some(w => w.includes('Missing1'))).toBe(true);
        expect(warnings.targetWarnings.some(w => w.includes('Missing2'))).toBe(true);
    });

    it('warns for background genomes (fromFile) not in the index', () => {
        const warnings = validateCrossFields({
            indexGenomes: INDEX,
            refGenome: g('A'),
            targetGenomes: [g('B')],
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('C'), g('NotInIndex')],
        });
        expect(warnings.backgroundWarnings).toHaveLength(1);
        expect(warnings.backgroundWarnings[0]).toContain('NotInIndex');
    });

    it('skips background index check when mode is not fromFile', () => {
        expect(
            all(
                validateCrossFields({
                    indexGenomes: INDEX,
                    refGenome: g('A'),
                    targetGenomes: [g('B')],
                    backgroundMode: 'automatic',
                    backgroundGenomes: [g('NotInIndex')],
                }),
            ),
        ).toHaveLength(0);
    });

    it('skips background index check when mode is none', () => {
        expect(
            all(
                validateCrossFields({
                    indexGenomes: INDEX,
                    refGenome: g('A'),
                    targetGenomes: [g('B')],
                    backgroundMode: 'none',
                    backgroundGenomes: [g('NotInIndex')],
                }),
            ),
        ).toHaveLength(0);
    });

    // --- Overlap checks ---

    it('warns when ref appears in background (fromFile)', () => {
        const warnings = validateCrossFields({
            indexGenomes: INDEX,
            refGenome: g('A'),
            targetGenomes: [g('B')],
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('A'), g('C')],
        });
        expect(warnings.backgroundWarnings.some(w => w.includes('A') && w.toLowerCase().includes('background'))).toBe(
            true,
        );
    });

    it('does not warn about ref in background when mode is automatic', () => {
        expect(
            all(
                validateCrossFields({
                    indexGenomes: INDEX,
                    refGenome: g('A'),
                    targetGenomes: [g('B')],
                    backgroundMode: 'automatic',
                    backgroundGenomes: [g('A')],
                }),
            ),
        ).toHaveLength(0);
    });

    it('warns when target overlaps with background (fromFile)', () => {
        const warnings = validateCrossFields({
            indexGenomes: INDEX,
            refGenome: g('A'),
            targetGenomes: [g('B'), g('C')],
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('C'), g('D')],
        });
        expect(warnings.backgroundWarnings.some(w => w.includes('C') && w.includes('both target and background'))).toBe(
            true,
        );
        expect(warnings.backgroundWarnings.some(w => w.includes('D'))).toBe(false);
    });

    // --- Null / missing data ---

    it('returns no warnings when indexGenomes is null', () => {
        expect(
            all(
                validateCrossFields({
                    indexGenomes: null,
                    refGenome: g('A'),
                    targetGenomes: [g('B')],
                    backgroundMode: 'fromFile',
                    backgroundGenomes: [g('C')],
                }),
            ),
        ).toHaveLength(0);
    });

    it('returns no warnings when targetGenomes is null', () => {
        expect(
            all(
                validateCrossFields({
                    indexGenomes: INDEX,
                    refGenome: g('A'),
                    targetGenomes: null,
                    backgroundMode: 'automatic',
                    backgroundGenomes: null,
                }),
            ),
        ).toHaveLength(0);
    });

    it('can accumulate multiple independent warnings', () => {
        const warnings = validateCrossFields({
            indexGenomes: INDEX,
            refGenome: g('BadRef'),
            targetGenomes: [g('BadTarget')],
            backgroundMode: 'fromFile',
            backgroundGenomes: [g('BadBg')],
        });
        expect(all(warnings).length).toBeGreaterThanOrEqual(2);
    });
});
