<script lang="ts">
    import ExpandButton from './ExpandButton.svelte';
    import Button from './Button.svelte';
    import DropdownMenu from './DropdownMenu.svelte';
    import { Copy, ChevronDown } from 'lucide-svelte';
    import type { LAMPPrimerSet } from '$lib/types';
    import { formatPrimerSet, PRIMER_LABELS } from './primerFormat';

    let {
        primerSets,
        includeLoopPrimers = true,
        compact = false,
    }: {
        primerSets: LAMPPrimerSet[];
        includeLoopPrimers?: boolean;
        compact?: boolean;
    } = $props();

    let currentIndex = $state(0);
    let targetsExpanded = $state(false);

    let set = $derived(primerSets[Math.min(currentIndex, primerSets.length - 1)]);
    let textSize = $derived(compact ? 'text-xs' : 'text-sm');

    function goToIndex(i: number) {
        currentIndex = Math.max(0, Math.min(primerSets.length - 1, i));
        targetsExpanded = false;
    }

    function copyCurrent() {
        navigator.clipboard.writeText(formatPrimerSet(set, currentIndex, includeLoopPrimers));
    }

    function copyAll() {
        navigator.clipboard.writeText(
            primerSets.map((ps, i) => formatPrimerSet(ps, i, includeLoopPrimers)).join('\n\n'),
        );
    }
</script>

<div class="rounded-sm border border-slate-200">
    <div class="bg-slate-50 px-3 py-2 {textSize} border-b border-slate-200 font-medium text-slate-700">
        <div class="flex items-center justify-between gap-2">
            <span>Primer Set {currentIndex + 1}</span>
            <div class="flex items-center gap-2">
                <div class="flex">
                    <Button
                        size="sm"
                        variant="secondary"
                        onclick={copyCurrent}
                        title="Copy current primer set"
                        class="flex items-center gap-1 rounded-r-none font-normal"
                    >
                        <Copy size={12} />
                        Copy
                    </Button>
                    <DropdownMenu>
                        {#snippet trigger(toggle)}
                            <Button
                                size="sm"
                                variant="secondary"
                                onclick={toggle}
                                aria-label="Copy options"
                                class="flex h-full items-center rounded-l-none border-l-0 px-1"
                            >
                                <ChevronDown size={12} />
                            </Button>
                        {/snippet}
                        {#snippet menu(close)}
                            <div
                                class="absolute top-full right-0 z-40 mt-1 min-w-28 rounded border border-slate-200 bg-white shadow-lg"
                            >
                                <button
                                    type="button"
                                    class="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                                    onclick={() => {
                                        copyAll();
                                        close();
                                    }}
                                >
                                    Copy all
                                </button>
                            </div>
                        {/snippet}
                    </DropdownMenu>
                </div>
                {#if primerSets.length > 1}
                    <span class="text-xs font-normal text-slate-500 tabular-nums">
                        {currentIndex + 1} of {primerSets.length}
                    </span>
                {/if}
            </div>
        </div>
        <div class="mt-1 flex items-center gap-0.5 font-normal text-slate-500 {textSize}">
            <ExpandButton bind:isExpanded={targetsExpanded} />
            {set.targets.length} target{set.targets.length === 1 ? '' : 's'}
        </div>
        {#if targetsExpanded}
            <div class="font-normal text-slate-500 {textSize} mt-1">{set.targets.join(', ')}</div>
        {/if}
    </div>
    <table class="w-full {textSize} font-mono">
        <tbody>
            {#each Object.entries(set.primers) as [key, seq] (key)}
                {@const isLoop = key === 'lf' || key === 'lb'}
                {#if seq || (isLoop && includeLoopPrimers)}
                    <tr class="border-b border-slate-100 last:border-0">
                        <td class="w-12 px-3 py-1 text-slate-500">{PRIMER_LABELS[key] ?? key}</td>
                        <td class="px-3 py-1 break-all"
                            >{#if seq}{seq}{:else}<span class="text-slate-400 italic">n/a</span>{/if}</td
                        >
                    </tr>
                {/if}
            {/each}
        </tbody>
    </table>
    {#if primerSets.length > 1}
        <div class="flex items-center justify-between border-t border-slate-200 px-3 py-2">
            <Button variant="secondary" onclick={() => goToIndex(currentIndex - 1)} disabled={currentIndex === 0}>
                &larr; {compact ? 'Prev' : 'Previous'}
            </Button>
            <Button
                variant="secondary"
                onclick={() => goToIndex(currentIndex + 1)}
                disabled={currentIndex === primerSets.length - 1}
            >
                Next &rarr;
            </Button>
        </div>
    {/if}
</div>
