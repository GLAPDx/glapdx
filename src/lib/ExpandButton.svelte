<script lang="ts">
    import { ChevronDown, ChevronRight } from 'lucide-svelte';

    let { isExpanded = $bindable(false) } = $props();
</script>

<button onclick={() => (isExpanded = !isExpanded)} aria-expanded={isExpanded}>
    {#if isExpanded}
        <ChevronDown class="stroke-slate-500 hover:stroke-slate-700" />
    {:else}
        <ChevronRight class="stroke-slate-500 hover:stroke-slate-700" />
    {/if}
</button>
