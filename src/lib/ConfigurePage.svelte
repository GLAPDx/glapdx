<script lang="ts">
    import Button from './Button.svelte';
    import FastaFileChooser from './FastaFileChooser.svelte';
    import { FastaParser, areAllSequencesDefined, type Diagnostic, type Genome } from '$lib/fasta';
    import { validateCrossFields } from '$lib/validation';
    import type { GlapdConfiguration } from '$lib/types';
    import { GLAPD_DEFAULTS } from '$lib/defaults';
    import InlineHoverHelp from './InlineHoverHelp.svelte';

    let { onconfirm = undefined as ((cfg: GlapdConfiguration) => void) | undefined } = $props();

    let indexFile = $state<File | null>(null);
    let indexFileContents = $state('');
    let indexGenomes = $state.raw<Genome[] | null>(null);
    let indexParserWarnings = $state<Diagnostic[]>([]);
    let indexErrors = $state<Diagnostic[]>([]);

    let refFile = $state<File | null>(null);
    let refFileContents = $state('');
    let refGenomes = $state.raw<Genome[] | null>(null);
    let refGenome = $derived(refGenomes?.[0]);
    let refParserWarnings = $state<Diagnostic[]>([]);
    let refErrors = $state<Diagnostic[]>([]);

    let targetListFile = $state<File | null>(null);
    let targetListFileContents = $state('');
    let targetGenomes = $state.raw<Genome[] | null>(null);
    let targetParserWarnings = $state<Diagnostic[]>([]);
    let targetErrors = $state<Diagnostic[]>([]);

    let maxNumMismatchesInTarget = $state(GLAPD_DEFAULTS.maxNumMismatchesInTarget);

    let backgroundMode = $state(GLAPD_DEFAULTS.backgroundMode);

    let backgroundListFile = $state<File | null>(null);
    let backgroundListFileContents = $state('');
    let backgroundGenomes = $state.raw<Genome[] | null>(null);
    let backgroundParserWarnings = $state<Diagnostic[]>([]);
    let backgroundErrors = $state<Diagnostic[]>([]);

    let maxNumMismatchesInBackground = $state(GLAPD_DEFAULTS.maxNumMismatchesInBackground);
    let includeLoopPrimers = $state(GLAPD_DEFAULTS.includeLoopPrimers);
    let numPrimersToGenerate = $state(GLAPD_DEFAULTS.numPrimersToGenerate);

    let crossFieldWarnings = $derived(
        validateCrossFields({
            indexGenomes,
            refGenome,
            targetGenomes,
            backgroundMode,
            backgroundGenomes,
        }),
    );

    let indexDisplayWarnings = $derived<Diagnostic[]>(indexParserWarnings);

    let refDisplayWarnings = $derived<Diagnostic[]>([
        ...refParserWarnings,
        ...crossFieldWarnings.refWarnings.map(problem => ({ problem })),
    ]);

    let targetDisplayWarnings = $derived<Diagnostic[]>([
        ...targetParserWarnings,
        ...crossFieldWarnings.targetWarnings.map(problem => ({ problem })),
    ]);

    let backgroundDisplayWarnings = $derived<Diagnostic[]>([
        ...backgroundParserWarnings,
        ...crossFieldWarnings.backgroundWarnings.map(problem => ({ problem })),
    ]);

    let automaticBgCount = $derived(
        indexGenomes
            ? indexGenomes.filter(
                  g => g.name !== refGenome?.name && !(targetGenomes ?? []).some(t => t.name === g.name),
              ).length
            : null,
    );

    function parseFile(text: string | null): { genomes: Genome[] | null; parserWarnings: Diagnostic[] } {
        if (!text) return { genomes: null, parserWarnings: [] };
        const parser = new FastaParser();
        try {
            parser.parse(text);
            return { genomes: parser.genomes, parserWarnings: parser.warnings };
        } catch {
            return { genomes: null, parserWarnings: [] };
        }
    }

    function toErrors(result: { errors?: string[] }): Diagnostic[] {
        return (result.errors ?? []).map(problem => ({ problem }));
    }

    function error(msg: string) {
        return { errors: [msg] };
    }

    function validateIndexFile(file: File | null, _text: string | null, genomes: Genome[] | null) {
        if (!file) return error('Cannot be empty');
        if (!areAllSequencesDefined(genomes ?? [])) return error('All sequences must be defined');
        return {};
    }

    function validateRefFile(file: File | null, _text: string | null, genomes: Genome[] | null) {
        if (!file) return error('Cannot be empty');
        if (!genomes || genomes.length !== 1) return error('Reference file should contain exactly 1 sequence');
        if (genomes[0].sequence.length === 0) return error('Reference sequence should be defined');
        return {};
    }

    function validateTargetListFile(file: File | null, _text: string | null, _genomes: Genome[] | null) {
        if (!file) return error('Cannot be empty');
        return {};
    }

    function validateBackgroundListFile(file: File | null, _text: string | null, _genomes: Genome[] | null) {
        if (!file) return error('Cannot be empty');
        return {};
    }

    function handleIndexFileChange(file: File | null, text: string | null) {
        indexFile = file;
        indexFileContents = text ?? '';
        const { genomes, parserWarnings } = parseFile(text);
        indexGenomes = genomes;
        indexParserWarnings = parserWarnings;
        indexErrors = file ? toErrors(validateIndexFile(file, text, genomes)) : [];
    }

    function handleRefFileChange(file: File | null, text: string | null) {
        refFile = file;
        refFileContents = text ?? '';
        const { genomes, parserWarnings } = parseFile(text);
        refGenomes = genomes;
        refParserWarnings = parserWarnings;
        refErrors = file ? toErrors(validateRefFile(file, text, genomes)) : [];
    }

    function handleTargetListFileChange(file: File | null, text: string | null) {
        targetListFile = file;
        targetListFileContents = text ?? '';
        const { genomes, parserWarnings } = parseFile(text);
        targetGenomes = genomes;
        targetParserWarnings = parserWarnings;
        targetErrors = file ? toErrors(validateTargetListFile(file, text, genomes)) : [];
    }

    function handleBackgroundListFileChange(file: File | null, text: string | null) {
        backgroundListFile = file;
        backgroundListFileContents = text ?? '';
        const { genomes, parserWarnings } = parseFile(text);
        backgroundGenomes = genomes;
        backgroundParserWarnings = parserWarnings;
        backgroundErrors = file ? toErrors(validateBackgroundListFile(file, text, genomes)) : [];
    }

    function handleConfirmClick() {
        indexErrors = toErrors(validateIndexFile(indexFile, indexFileContents || null, indexGenomes));
        refErrors = toErrors(validateRefFile(refFile, refFileContents || null, refGenomes));
        targetErrors = toErrors(validateTargetListFile(targetListFile, targetListFileContents || null, targetGenomes));
        if (backgroundMode === 'fromFile') {
            backgroundErrors = toErrors(
                validateBackgroundListFile(backgroundListFile, backgroundListFileContents || null, backgroundGenomes),
            );
        }

        if (
            indexErrors.length > 0 ||
            refErrors.length > 0 ||
            targetErrors.length > 0 ||
            (backgroundMode === 'fromFile' && backgroundErrors.length > 0)
        )
            return;

        onconfirm?.({
            indexFileName: indexFile!.name,
            indexFileContents,
            indexGenomes,
            refFileName: refFile!.name,
            refFileContents,
            refGenome,
            targetListFileName: targetListFile!.name,
            targetListFileContents,
            targetGenomes,
            maxNumMismatchesInTarget,
            backgroundMode,
            backgroundListFileName: backgroundListFile?.name,
            backgroundListFileContents,
            backgroundGenomes,
            maxNumMismatchesInBackground,
            includeLoopPrimers,
            numPrimersToGenerate,
        });
    }
</script>

{#snippet indexFileLabel()}
    <InlineHoverHelp
        >The complete genome database. Must contain names and full sequences for every target and background genome used
        in this design.</InlineHoverHelp
    >Index
{/snippet}

{#snippet referenceFileLabel()}
    <InlineHoverHelp
        >The primary target genome - GLAPDx anchors its primer search to this genome. Must contain exactly one genome
        name and its full sequence.</InlineHoverHelp
    >Reference
{/snippet}

{#snippet targetListFileLabel()}
    <InlineHoverHelp
        >The other genomes to amplify, besides the reference. Names only - no sequences. All names must match entries in
        the index.</InlineHoverHelp
    >Target Genomes
{/snippet}

{#snippet backgroundListFileLabel()}
    <InlineHoverHelp
        >Genomes that must not be amplified. Names only - no sequences. Must not overlap with the reference or target
        genomes.</InlineHoverHelp
    >Background Genomes
{/snippet}

<div>
    <h2 class="pt-3 text-xl">Target</h2>

    <div class="mt-3">
        <FastaFileChooser
            label={indexFileLabel}
            info={indexGenomes !== null
                ? `${indexGenomes.length} genome${indexGenomes.length === 1 ? '' : 's'}`
                : undefined}
            errors={indexErrors}
            warnings={indexDisplayWarnings}
            onchange={handleIndexFileChange}
        />
    </div>

    <div class="mt-3">
        <FastaFileChooser
            label={referenceFileLabel}
            info={refGenome ? `${refGenome.name} (${refGenome.sequence.length} bp)` : undefined}
            errors={refErrors}
            warnings={refDisplayWarnings}
            onchange={handleRefFileChange}
        />
    </div>

    <div class="mt-3">
        <FastaFileChooser
            label={targetListFileLabel}
            info={targetGenomes !== null
                ? `${targetGenomes.length} genome${targetGenomes.length === 1 ? '' : 's'}`
                : undefined}
            errors={targetErrors}
            warnings={targetDisplayWarnings}
            onchange={handleTargetListFileChange}
        />
    </div>

    <div class="mt-3">
        <label>
            <span class="inline-flex items-center">
                <InlineHoverHelp
                    >The maximum number of mismatches at which a single primer is still assumed to amplify a target
                    genome. Higher values yield more LAMP primer set candidates, at the cost of lower commonality.</InlineHoverHelp
                >Maximum allowed mismatches against target</span
            >
            <div>
                <select
                    bind:value={maxNumMismatchesInTarget}
                    class="w-full rounded-sm border border-slate-300 p-2 hover:border-slate-500"
                >
                    {#each [0, 1, 2, 3] as n (n)}
                        <option value={n}>{n}{n === GLAPD_DEFAULTS.maxNumMismatchesInTarget ? ' (default)' : ''}</option
                        >
                    {/each}
                </select>
            </div>
        </label>
    </div>
</div>

<div class="mt-5">
    <h2 class="pt-3 text-xl">Background</h2>

    <div class="mt-3">
        <label>
            Background Genomes
            <div>
                <select
                    bind:value={backgroundMode}
                    class="w-full rounded-sm border border-slate-300 p-2 hover:border-slate-500"
                >
                    <option value="automatic"
                        >Automatic{'automatic' === GLAPD_DEFAULTS.backgroundMode ? ' (default)' : ''}</option
                    >
                    <option value="fromFile"
                        >From File{'fromFile' === GLAPD_DEFAULTS.backgroundMode ? ' (default)' : ''}</option
                    >
                    <option value="none">None{'none' === GLAPD_DEFAULTS.backgroundMode ? ' (default)' : ''}</option>
                </select>
            </div>
        </label>
        {#if backgroundMode === 'automatic' && automaticBgCount !== null}
            <p class="mt-1 ml-0.5 text-xs text-slate-400">
                {automaticBgCount} genome{automaticBgCount === 1 ? '' : 's'}
            </p>
        {/if}
        {#if backgroundMode === 'fromFile'}
            <div class="mt-3">
                <FastaFileChooser
                    label={backgroundListFileLabel}
                    info={backgroundGenomes !== null
                        ? `${backgroundGenomes.length} genome${backgroundGenomes.length === 1 ? '' : 's'}`
                        : undefined}
                    errors={backgroundErrors}
                    warnings={backgroundDisplayWarnings}
                    onchange={handleBackgroundListFileChange}
                />
            </div>
        {/if}
    </div>

    <div class="mt-3">
        <label>
            <span class="inline-flex items-center"
                ><InlineHoverHelp
                    >The minimum number of mismatches at which a single primer is assumed unable to amplify a background
                    genome. Higher values yield more specific LAMP primer sets, at the cost of accepting fewer
                    candidates.</InlineHoverHelp
                >Minimum required mismatches against background</span
            >
            <div>
                <select
                    bind:value={maxNumMismatchesInBackground}
                    class="w-full rounded-sm border border-slate-300 p-2 hover:border-slate-500"
                >
                    {#each [0, 1, 2, 3] as n (n)}
                        <option value={n}
                            >{n + 1}{n === GLAPD_DEFAULTS.maxNumMismatchesInBackground ? ' (default)' : ''}</option
                        >
                    {/each}
                </select>
            </div>
        </label>
    </div>
</div>

<div class="mt-5">
    <h2 class="pt-3 text-xl">Misc</h2>
    <div class="mt-3">
        <label>
            <input type="checkbox" bind:checked={includeLoopPrimers} />
            <span class={includeLoopPrimers ? 'text-slate-800' : 'text-slate-400'}>Include loop primers</span>
        </label>
    </div>
    <div class="mt-3">
        <label>
            Number of primers to generate
            <div>
                <input
                    type="number"
                    bind:value={numPrimersToGenerate}
                    min={1}
                    class="w-full rounded-sm border border-slate-300 p-2 hover:border-slate-500"
                />
            </div>
        </label>
    </div>
</div>

<div class="mt-5 flex justify-end">
    <Button onclick={handleConfirmClick}>Next</Button>
</div>
