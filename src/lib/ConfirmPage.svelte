<script lang="ts">
    import Button from './Button.svelte';
    import ConfigSummary from './ConfigSummary.svelte';
    import { status as glapdStatus } from '$lib/glapd.svelte.js';
    import type { GlapdConfiguration } from '$lib/types';
    import { LoaderCircle } from 'lucide-svelte';

    let {
        glapdConfiguration: cfg,
        onback,
        onconfirm,
    }: {
        glapdConfiguration: Partial<GlapdConfiguration>;
        onback: () => void;
        onconfirm: () => void;
    } = $props();
</script>

<ConfigSummary {cfg} />

<div class="mt-5 flex items-center">
    <Button onclick={onback} variant="secondary">Back</Button>
    <span class="flex-1"></span>
    {#if !glapdStatus.isWorkerReady}
        <span class="mr-3 flex items-center gap-2 text-sm text-slate-500">
            <LoaderCircle size={16} class="animate-spin" />
            Initializing&hellip;
        </span>
    {/if}
    <Button onclick={onconfirm} disabled={!glapdStatus.isWorkerReady}>Run</Button>
</div>
