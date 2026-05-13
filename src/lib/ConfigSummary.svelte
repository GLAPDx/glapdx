<script lang="ts">
    import type { GlapdConfiguration } from '$lib/types';
    import { GLAPD_DEFAULTS } from '$lib/defaults';

    let { cfg }: { cfg: Partial<GlapdConfiguration> } = $props();

    let automaticBackgroundCount = $derived(
        cfg.backgroundMode === 'automatic' && cfg.indexGenomes != null && cfg.targetGenomes != null
            ? cfg.indexGenomes.length - cfg.targetGenomes.length
            : null,
    );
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

    {@render row('Index')}
    <dd class="flex items-baseline gap-2">
        <span>{cfg.indexFileName}</span>
        {@render muted(`${cfg.indexGenomes?.length} genomes`)}
    </dd>

    {@render row('Reference')}
    <dd class="flex items-baseline gap-2">
        <span>{cfg.refFileName}</span>
        {#if cfg.refGenome}
            {@render muted(`${cfg.refGenome.name} (${cfg.refGenome.sequence.length.toLocaleString()} bp)`)}
        {/if}
    </dd>

    {@render row('Targets')}
    <dd class="flex items-baseline gap-2">
        <span>{cfg.targetListFileName}</span>
        {@render muted(`${cfg.targetGenomes?.length} genomes`)}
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
        {#if cfg.backgroundMode === 'automatic'}
            Automatic
            {#if automaticBackgroundCount !== null}
                {@render muted(`${automaticBackgroundCount} genomes`)}
            {/if}
        {:else if cfg.backgroundMode === 'fromFile'}
            {@render b(cfg.backgroundListFileName)}
            {@render muted(`${cfg.backgroundGenomes?.length} genomes`)}
        {:else if cfg.backgroundMode === 'none'}
            {@render b('None')}
        {/if}
    </dd>

    {@render row('Mismatches in background (max)')}
    <dd>
        {#if cfg.maxNumMismatchesInBackground !== GLAPD_DEFAULTS.maxNumMismatchesInBackground}{@render b(
                cfg.maxNumMismatchesInBackground,
            )}{:else}{cfg.maxNumMismatchesInBackground}{/if}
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
