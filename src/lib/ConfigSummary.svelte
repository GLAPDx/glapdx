<script lang="ts">
    import type { GlapdConfiguration } from '$lib/types';
    import { GLAPD_DEFAULTS } from '$lib/defaults';

    let { cfg }: { cfg: Partial<GlapdConfiguration> } = $props();

    let refSequence = $derived(cfg.targetGenomes?.find(g => g.name === cfg.refName)?.sequence);
</script>

{#snippet b(value: unknown)}
    <strong>{value}</strong>
{/snippet}

{#snippet muted(text: string)}
    <span class="text-sm text-slate-400">{text}</span>
{/snippet}

{#snippet section(title: string)}
    <dt class="col-span-full pt-4 pb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">{title}</dt>
{/snippet}

{#snippet row(label: string)}
    <dt class="mt-2 text-xs text-slate-400 sm:mt-0 sm:text-sm sm:text-slate-500">{label}</dt>
{/snippet}

<dl class="sm:grid sm:grid-cols-[auto_1fr] sm:gap-x-6 sm:gap-y-1.5">
    {@render section('Target')}

    {@render row('File')}
    <dd class="flex items-baseline gap-2">
        <span>{cfg.targetFileName}</span>
        {#if cfg.targetGenomes}
            {@render muted(`${cfg.targetGenomes.length} genome${cfg.targetGenomes.length === 1 ? '' : 's'}`)}
        {/if}
    </dd>

    {@render row('Reference')}
    <dd class="flex items-baseline gap-2">
        {#if cfg.refName}
            <span>{cfg.refName}</span>
            {@render muted(`${refSequence?.length.toLocaleString()} bp`)}
        {/if}
    </dd>

    {@render row('Mismatches in target (max)')}
    <dd>
        {#if cfg.maxNumMismatchesInTarget !== GLAPD_DEFAULTS.maxNumMismatchesInTarget}{@render b(
                cfg.maxNumMismatchesInTarget,
            )}{:else}{cfg.maxNumMismatchesInTarget}{/if}
    </dd>

    {@render section('Background')}

    {@render row('Source')}
    <dd class="flex items-baseline gap-2">
        {#if cfg.backgroundFileName}
            <span>{cfg.backgroundFileName}</span>
            {#if cfg.backgroundGenomes}
                {@render muted(
                    `${cfg.backgroundGenomes.length} genome${cfg.backgroundGenomes.length === 1 ? '' : 's'}`,
                )}
            {/if}
        {:else}
            None
        {/if}
    </dd>

    {@render row('Mismatches in background (min)')}
    <dd>
        {#if cfg.maxNumMismatchesInBackground !== GLAPD_DEFAULTS.maxNumMismatchesInBackground}{@render b(
                cfg.maxNumMismatchesInBackground! + 1,
            )}{:else}{cfg.maxNumMismatchesInBackground + 1}{/if}
    </dd>

    {@render section('Options')}

    {@render row('Loop primers')}
    <dd>
        {#if cfg.includeLoopPrimers !== GLAPD_DEFAULTS.includeLoopPrimers}{@render b('No')}{:else}Yes{/if}
    </dd>

    {@render row('Primers to generate')}
    <dd>
        {#if cfg.numPrimersToGenerate !== GLAPD_DEFAULTS.numPrimersToGenerate}{@render b(
                cfg.numPrimersToGenerate,
            )}{:else}{cfg.numPrimersToGenerate}{/if}
    </dd>
</dl>
