<script lang="ts">
    import { CircleQuestionMark } from 'lucide-svelte';
    import type { Attachment } from 'svelte/attachments';

    let { children } = $props();

    let forceOpen = $state(false);

    const closeTooltipOnClickOutside: Attachment = node => {
        function handle(e: MouseEvent) {
            if (!node.contains(e.target as Node)) forceOpen = false;
        }
        document.addEventListener('click', handle, true);
        return () => document.removeEventListener('click', handle, true);
    };
</script>

<span class="group/help relative inline-flex" {@attach closeTooltipOnClickOutside}>
    <button
        type="button"
        onclick={() => {
            forceOpen = !forceOpen;
        }}
        aria-label="Help"
        class="inline-flex"
    >
        <CircleQuestionMark
            size={18}
            class="inline stroke-slate-400 transition-colors duration-150 group-hover/help:stroke-slate-600 {forceOpen
                ? 'stroke-slate-600'
                : ''}"
        />
    </button>
    <div
        class="absolute bottom-full left-0 z-50 mb-1 w-max max-w-[min(32rem,96vw)] rounded border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700 shadow-lg transition-opacity duration-150
		       {forceOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0 group-hover/help:pointer-events-auto group-hover/help:opacity-100'}"
    >
        {@render children()}
    </div>
</span>
