<script lang="ts">
    import { LoaderCircle, Square, SquareCheck, Settings, Info, FileText } from 'lucide-svelte';
    import ProgressBar from './ProgressBar.svelte';
    import Log from './Log.svelte';
    import ExpandButton from './ExpandButton.svelte';
    import PreventSleepSlider from './PreventSleepSlider.svelte';
    import Modal from './Modal.svelte';
    import DropdownMenu from './DropdownMenu.svelte';
    import ConfigSummary from './ConfigSummary.svelte';
    import PrimerSetCarousel from './PrimerSetCarousel.svelte';
    import { canPreventSleep, sleepState } from './sleep.svelte';
    import { formatMilliseconds } from './format';
    import type { GlapdStatus } from './glapd.svelte.js';
    import type { GlapdConfiguration } from './types';

    let {
        status,
        glapdConfiguration,
        includeLoopPrimers = true,
        numPrimersToGenerate = 10,
    }: {
        status: GlapdStatus;
        glapdConfiguration: Partial<GlapdConfiguration>;
        includeLoopPrimers?: boolean;
        numPrimersToGenerate?: number;
    } = $props();

    let isResultsPreviewVisible = $state(false);

    let infoModal: { open(): void } | undefined = $state(undefined);
    let logModal: { open(): void } | undefined = $state(undefined);

    // Clock that ticks every second. Can be used with $derived to make timers.
    let now = $state(Date.now());
    $effect(() => {
        const interval = setInterval(() => {
            now = Date.now();
        }, 1000);
        return () => clearInterval(interval);
    });

    let phaseRunningTime = $derived(Math.max(0, now - status.phaseStartTime));
    let totalRunningTime = $derived(Math.max(0, now - status.runStartTime));

    const PHASES = [
        { id: 'buildBowtieIndex', title: 'Build Index' },
        { id: 'generateSingleRegionPrimers', title: 'Find primer candidates' },
        { id: 'alignSingleRegionPrimers', title: 'Align primer candidates' },
        { id: 'generateLampPrimerSets', title: 'Generate LAMP primer sets' },
        { id: 'createWorkspaceZip', title: 'Archive workspace' },
    ];

    let currentPhaseIndex = $derived(PHASES.findIndex(p => p.id === status.phase));

    let lampPrimerSetsProgress = $derived(
        status.primerSetCandidatesInitialNumTargets === 0 || status.primerSetCandidatesIteration.total === 0
            ? 0
            : (status.primerSetCandidatesInitialNumTargets -
                  status.primerSetCandidatesIteration.numTargets +
                  status.primerSetCandidatesIteration.current / status.primerSetCandidatesIteration.total) /
                  status.primerSetCandidatesInitialNumTargets,
    );

    const iconSize = 24;

    let settingsHighlighted = $derived(canPreventSleep() && !sleepState.isSleepBeingPrevented);

    // Auto-expand results preview when first primer set arrives
    $effect(() => {
        if (status.lampPrimerSets.length > 0) isResultsPreviewVisible = true;
    });
</script>

<Modal bind:this={infoModal} title="Analysis configuration">
    <ConfigSummary cfg={glapdConfiguration} />
</Modal>

<Modal bind:this={logModal} title="Log">
    <Log text={status.log} />
</Modal>

<div class="flex items-center justify-between pt-3">
    <div class="flex items-baseline gap-3">
        <h2 class="text-xl">Running</h2>
        {#if currentPhaseIndex >= 0}
            <span class="text-sm text-slate-500">
                Total: <span class="tabular-nums">{formatMilliseconds(totalRunningTime)}</span>
            </span>
        {/if}
    </div>

    <DropdownMenu>
        {#snippet trigger(toggle)}
            <button
                type="button"
                onclick={toggle}
                class="rounded p-1.5 transition-colors hover:bg-slate-100 {settingsHighlighted
                    ? 'text-amber-600'
                    : 'text-slate-500'}"
                aria-label="Settings"
            >
                <Settings size={20} />
            </button>
        {/snippet}
        {#snippet menu(closeMenu)}
            <div class="absolute top-full right-0 z-40 mt-1 w-72 rounded-lg border border-slate-200 bg-white shadow-lg">
                {#if canPreventSleep()}
                    <label class="flex cursor-pointer items-center justify-between px-4 py-3 select-none">
                        <span class="text-sm {sleepState.isSleepBeingPrevented ? 'text-slate-700' : 'text-amber-700'}">
                            Prevent system from switching to standby
                        </span>
                        <PreventSleepSlider />
                    </label>
                    <div class="border-t border-slate-100"></div>
                {/if}
                <button
                    type="button"
                    class="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                    onclick={() => {
                        infoModal?.open();
                        closeMenu();
                    }}
                >
                    <Info size={16} class="flex-none text-slate-400" />
                    Info
                </button>
                {#if status.log}
                    <button
                        type="button"
                        class="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                        onclick={() => {
                            logModal?.open();
                            closeMenu();
                        }}
                    >
                        <FileText size={16} class="flex-none text-slate-400" />
                        Log
                    </button>
                {/if}
            </div>
        {/snippet}
    </DropdownMenu>
</div>

{#snippet phaseInfo(idx: number, title: string, extra?: import('svelte').Snippet)}
    <div class="p-2">
        <div class="flex items-center">
            <span class="inline-flex w-8 flex-none pr-1">
                {#if idx < currentPhaseIndex}
                    <SquareCheck size={iconSize} />
                {:else if idx === currentPhaseIndex}
                    <LoaderCircle size={iconSize} class="animate-spin" />
                {:else}
                    <Square size={iconSize} class="text-slate-300" />
                {/if}
            </span>

            <span class="flex-1 {idx > currentPhaseIndex ? 'text-slate-400' : ''}">{title}</span>

            {#if currentPhaseIndex === idx}
                <span class="flex-none text-slate-500 tabular-nums">
                    {formatMilliseconds(phaseRunningTime)}
                </span>
            {/if}
        </div>

        {#if idx === currentPhaseIndex && extra}
            <div class="pl-9 text-slate-500">
                {@render extra()}
            </div>
        {/if}
    </div>
{/snippet}

{#snippet generateSingleRegionPrimersProgressExtra()}
    {#if status.primerRegionIteration.total > 0}
        Checking {status.primerRegionIteration.total} regions ({(
            (status.primerRegionIteration.current / status.primerRegionIteration.total) *
            100
        ).toFixed(1)}%)
    {/if}
    <ProgressBar percentage={status.primerRegionIteration.current / status.primerRegionIteration.total} />
{/snippet}

{#snippet generateLampPrimerSetsExtra()}
    {#if status.primerSetCandidatesIteration.total > 0}
        Checking {status.primerSetCandidatesIteration.total} candidate sets that amplify {status
            .primerSetCandidatesIteration.numTargets} targets ({(lampPrimerSetsProgress * 100).toFixed(1)}%)
    {/if}
    <ProgressBar percentage={lampPrimerSetsProgress} />
{/snippet}

{#each PHASES as phase, idx (phase.id)}
    {#if phase.id === 'generateSingleRegionPrimers'}
        {@render phaseInfo(idx, phase.title, generateSingleRegionPrimersProgressExtra)}
    {:else if phase.id === 'generateLampPrimerSets'}
        {@render phaseInfo(idx, phase.title, generateLampPrimerSetsExtra)}
    {:else}
        {@render phaseInfo(idx, phase.title)}
    {/if}
{/each}

<div class="p-2">
    <h3 class="mb-1 flex items-center text-sm font-medium text-slate-600">
        <ExpandButton bind:isExpanded={isResultsPreviewVisible} />
        Results preview
        <span
            class="ml-2 rounded px-1.5 py-0.5 text-xs tabular-nums {status.lampPrimerSets.length
                ? 'bg-slate-100 text-slate-600'
                : 'bg-slate-50 text-slate-400'}"
        >
            {status.lampPrimerSets.length} / {numPrimersToGenerate} set{numPrimersToGenerate === 1 ? '' : 's'} found
        </span>
    </h3>
    {#if isResultsPreviewVisible}
        {#if status.lampPrimerSets.length}
            <PrimerSetCarousel primerSets={status.lampPrimerSets} {includeLoopPrimers} compact={true} />
        {:else}
            <p class="pb-1 pl-6 text-sm text-slate-400">No LAMP primers have been found so far.</p>
        {/if}
    {/if}
</div>
