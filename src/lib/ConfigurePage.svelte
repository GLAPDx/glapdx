<script lang="ts">
    import Button from './Button.svelte';
    import FastaFileChooser from './FastaFileChooser.svelte';
    import { FastaParser, areAllSequencesDefined, type Diagnostic, type Genome } from '$lib/fasta';
    import { validateCrossFields } from '$lib/validation';
    import type { GlapdConfiguration } from '$lib/types';
    import { GLAPD_DEFAULTS } from '$lib/defaults';
    import InlineHoverHelp from './InlineHoverHelp.svelte';

    let { onconfirm = undefined as ((cfg: GlapdConfiguration) => void) | undefined } = $props();

    let targetFile = $state<File | null>(null);
    let targetFileContents = $state('');
    let targetGenomes = $state.raw<Genome[] | null>(null);
    let targetParserWarnings = $state<Diagnostic[]>([]);
    let targetErrors = $state<Diagnostic[]>([]);

    let selectedRefName = $state<string | null>(null);

    let maxNumMismatchesInTarget = $state(GLAPD_DEFAULTS.maxNumMismatchesInTarget);

    let backgroundFile = $state<File | null>(null);
    let backgroundFileContents = $state('');
    let backgroundGenomes = $state.raw<Genome[] | null>(null);
    let backgroundParserWarnings = $state<Diagnostic[]>([]);
    let backgroundErrors = $state<Diagnostic[]>([]);

    let maxNumMismatchesInBackground = $state(GLAPD_DEFAULTS.maxNumMismatchesInBackground);
    let includeLoopPrimers = $state(GLAPD_DEFAULTS.includeLoopPrimers);
    let numPrimersToGenerate = $state(GLAPD_DEFAULTS.numPrimersToGenerate);

    let crossFieldWarnings = $derived(
        validateCrossFields({
            targetGenomes,
            backgroundGenomes,
        }),
    );

    let backgroundDisplayWarnings = $derived<Diagnostic[]>([
        ...backgroundParserWarnings,
        ...crossFieldWarnings.backgroundWarnings.map(problem => ({ problem })),
    ]);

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

    function validateTargetFile(file: File | null, _text: string | null, genomes: Genome[] | null) {
        if (!file) return error('Cannot be empty');
        if (!genomes || genomes.length === 0) return error('Must contain at least one genome');
        if (!areAllSequencesDefined(genomes)) return error('All sequences must be defined');
        return {};
    }

    function validateBackgroundFile(_file: File | null, _text: string | null, genomes: Genome[] | null) {
        if (!areAllSequencesDefined(genomes ?? [])) return error('All sequences must be defined');
        return {};
    }

    function handleTargetFileChange(file: File | null, text: string | null) {
        targetFile = file;
        targetFileContents = text ?? '';
        const { genomes, parserWarnings } = parseFile(text);
        targetGenomes = genomes;
        targetParserWarnings = parserWarnings;
        targetErrors = file ? toErrors(validateTargetFile(file, text, genomes)) : [];
        selectedRefName = genomes?.[0]?.name ?? null;
    }

    function handleBackgroundFileChange(file: File | null, text: string | null) {
        backgroundFile = file;
        backgroundFileContents = text ?? '';
        const { genomes, parserWarnings } = parseFile(text);
        backgroundGenomes = genomes;
        backgroundParserWarnings = parserWarnings;
        backgroundErrors = file ? toErrors(validateBackgroundFile(file, text, genomes)) : [];
    }

    function handleConfirmClick() {
        targetErrors = toErrors(validateTargetFile(targetFile, targetFileContents || null, targetGenomes));
        backgroundErrors = toErrors(
            validateBackgroundFile(backgroundFile, backgroundFileContents || null, backgroundGenomes),
        );

        if (targetErrors.length > 0 || backgroundErrors.length > 0) return;

        onconfirm?.({
            targetFileName: targetFile!.name,
            targetFileContents: targetFileContents,
            targetGenomes,
            refName: selectedRefName!,
            maxNumMismatchesInTarget,
            backgroundFileName: backgroundFile?.name,
            backgroundFileContents: backgroundFileContents,
            backgroundGenomes,
            maxNumMismatchesInBackground,
            includeLoopPrimers,
            numPrimersToGenerate,
        });
    }
</script>

{#snippet targetFileLabel()}
    <InlineHoverHelp
        >All genomes to amplify. Must contain names and full sequences for every target genome in FASTA format.</InlineHoverHelp
    >Target Genomes
{/snippet}

{#snippet backgroundFileLabel()}
    <InlineHoverHelp
        >Genomes that must not be amplified. Must contain names and full sequences in FASTA format. Must not overlap
        with the target genomes. Optional — leave empty for no background.</InlineHoverHelp
    >Background Genomes (optional)
{/snippet}

<div>
    <h2 class="pt-3 text-xl">Target</h2>

    <div class="mt-3">
        <FastaFileChooser
            label={targetFileLabel}
            info={targetGenomes !== null
                ? `${targetGenomes.length} genome${targetGenomes.length === 1 ? '' : 's'}`
                : undefined}
            errors={targetErrors}
            warnings={targetParserWarnings}
            onchange={handleTargetFileChange}
        />
    </div>

    {#if targetGenomes && targetGenomes.length > 0}
        <div class="mt-3">
            <label>
                <span class="inline-flex items-center">
                    <InlineHoverHelp
                        >The primary target genome - GLAPDx anchors its primer search to this genome.</InlineHoverHelp
                    >Reference</span
                >
                <div>
                    <select
                        bind:value={selectedRefName}
                        class="w-full rounded-sm border border-slate-300 p-2 hover:border-slate-500"
                    >
                        {#each targetGenomes as g, i (g.name)}
                            <option value={g.name}>{g.name}{i === 0 ? ' (default)' : ''}</option>
                        {/each}
                    </select>
                </div>
            </label>
        </div>
    {/if}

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
                    onchange={() => {
                        if (maxNumMismatchesInTarget > maxNumMismatchesInBackground) {
                            maxNumMismatchesInBackground = maxNumMismatchesInTarget;
                        }
                    }}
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
        <FastaFileChooser
            label={backgroundFileLabel}
            info={backgroundGenomes !== null
                ? `${backgroundGenomes.length} genome${backgroundGenomes.length === 1 ? '' : 's'}`
                : undefined}
            errors={backgroundErrors}
            warnings={backgroundDisplayWarnings}
            onchange={handleBackgroundFileChange}
        />
    </div>

    {#if backgroundFile}
        <div class="mt-3">
            <label>
                <span class="inline-flex items-center"
                    ><InlineHoverHelp
                        >The minimum number of mismatches at which a single primer is assumed unable to amplify a
                        background genome. Higher values yield more specific LAMP primer sets, at the cost of accepting
                        fewer candidates.</InlineHoverHelp
                    >Minimum required mismatches against background</span
                >
                <div>
                    <select
                        bind:value={maxNumMismatchesInBackground}
                        onchange={() => {
                            if (maxNumMismatchesInBackground < maxNumMismatchesInTarget) {
                                maxNumMismatchesInTarget = maxNumMismatchesInBackground;
                            }
                        }}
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
    {/if}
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
