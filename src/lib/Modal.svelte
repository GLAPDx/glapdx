<script lang="ts">
    import { X } from 'lucide-svelte';
    import type { Snippet } from 'svelte';

    let {
        title,
        children,
        trigger = undefined,
        onclose = undefined,
    }: {
        title: string;
        children: Snippet;
        trigger?: Snippet<[() => void]>;
        onclose?: () => void;
    } = $props();

    let isOpen = $state(false);

    export function open() {
        isOpen = true;
    }

    function close() {
        isOpen = false;
        onclose?.();
    }

    function handleBackdropClick(e: MouseEvent) {
        if (e.target === e.currentTarget) close();
    }

    function handleKeydown(e: KeyboardEvent) {
        if (isOpen && e.key === 'Escape') close();
    }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if trigger !== undefined}
    {@render trigger(open)}
{/if}

{#if isOpen}
    <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        onclick={handleBackdropClick}
        onkeydown={e => {
            if (e.key === 'Escape') close();
        }}
    >
        <div class="relative flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div class="flex flex-none items-center justify-between border-b border-slate-200 px-6 py-4">
                <h2 class="text-lg font-semibold">{title}</h2>
                <button
                    onclick={close}
                    class="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Close"
                >
                    <X size={20} />
                </button>
            </div>
            <div class="flex-1 overflow-auto p-6">
                {@render children()}
            </div>
        </div>
    </div>
{/if}
