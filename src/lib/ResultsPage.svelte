<script lang="ts">
    import { saveFile } from '$lib/file';
    import Button from '$lib/Button.svelte';
    import Modal from '$lib/Modal.svelte';
    import Log from '$lib/Log.svelte';
    import DropdownMenu from '$lib/DropdownMenu.svelte';
    import ConfigSummary from '$lib/ConfigSummary.svelte';
    import PrimerSetCarousel from '$lib/PrimerSetCarousel.svelte';
    import type { GlapdStatus } from '$lib/glapd.svelte.js';
    import type { GlapdConfiguration } from '$lib/types';
    import { formatMilliseconds } from '$lib/format';
    import { EllipsisVertical, Info, FileText, Download } from 'lucide-svelte';

    let {
        status,
        glapdConfiguration,
        onrestart,
        includeLoopPrimers = true,
    }: {
        status: GlapdStatus;
        glapdConfiguration: Partial<GlapdConfiguration>;
        onrestart: () => void;
        includeLoopPrimers?: boolean;
    } = $props();

    let totalRunTime = $derived(
        status.runEndTime > 0 ? formatMilliseconds(status.runEndTime - status.runStartTime) : null,
    );

    let infoModal: { open(): void } | undefined = $state(undefined);
    let logModal: { open(): void } | undefined = $state(undefined);
</script>

<Modal bind:this={infoModal} title="Analysis configuration">
    <ConfigSummary cfg={glapdConfiguration} />
</Modal>

<Modal bind:this={logModal} title="Log">
    <Log text={status.log} />
</Modal>

{#if status.error}
    <div class="mt-4 rounded-sm border border-red-300 bg-red-50 p-4">
        <h2 class="mb-1 text-lg font-semibold text-red-800">Run failed</h2>
        <p class="text-sm text-red-700">{status.error}</p>
        {#if totalRunTime}
            <p class="mt-2 text-xs text-red-400">Total time: {totalRunTime}</p>
        {/if}
    </div>
{:else if status.lampPrimerSets.length === 0}
    <div class="mt-4 rounded-sm border border-yellow-300 bg-yellow-50 p-4">
        <h2 class="text-lg font-semibold text-yellow-800">No primers found</h2>
        <p class="mt-1 text-sm text-yellow-700">
            GLAPDx could not find any LAMP primer sets satisfying the given constraints. Try relaxing the mismatch
            parameters or check that the target genomes are in the index.
        </p>
        {#if totalRunTime}
            <p class="mt-2 text-xs text-yellow-500">Total time: {totalRunTime}</p>
        {/if}
    </div>
{:else}
    <div class="mt-3">
        <div class="mb-2 flex items-baseline gap-3">
            <h2 class="text-xl">
                {status.lampPrimerSets.length} primer set{status.lampPrimerSets.length === 1 ? '' : 's'} found
            </h2>
            {#if totalRunTime}
                <span class="text-sm text-slate-500">Total: <span class="tabular-nums">{totalRunTime}</span></span>
            {/if}
        </div>
        <PrimerSetCarousel primerSets={status.lampPrimerSets} {includeLoopPrimers} />
    </div>
{/if}

<div class="mt-5 flex flex-wrap gap-2">
    <Button variant="secondary" onclick={onrestart}>New analysis</Button>
    <span class="flex-1"></span>
    <div class="flex items-center gap-1">
        {#if status.workspaceZip}
            <Button onclick={() => saveFile('glapdx-workspace.zip', status.workspaceZip!)}>Save workspace.zip</Button>
        {/if}
        <DropdownMenu>
            {#snippet trigger(toggle)}
                <button
                    type="button"
                    onclick={toggle}
                    class="rounded p-1.5 text-slate-500 transition-colors hover:bg-slate-100"
                    aria-label="More options"
                >
                    <EllipsisVertical size={20} />
                </button>
            {/snippet}
            {#snippet menu(closeMenu)}
                <div
                    class="absolute top-full right-0 z-40 mt-1 w-56 rounded-lg border border-slate-200 bg-white shadow-lg"
                >
                    {#if status.results}
                        <button
                            type="button"
                            class="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                            onclick={() => {
                                saveFile('glapdx-results.txt', status.results);
                                closeMenu();
                            }}
                        >
                            <Download size={16} class="flex-none text-slate-400" />
                            Save results only
                        </button>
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
</div>
