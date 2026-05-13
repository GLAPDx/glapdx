<script lang="ts">
    import { FolderOpen, Hourglass, TriangleAlert } from 'lucide-svelte';
    import { fade } from 'svelte/transition';

    import type { Diagnostic } from './fasta';
    import Button from './Button.svelte';
    import type { Snippet } from 'svelte';

    type ChangeHandler = (file: File | null, text: string | null) => void;

    let {
        label,
        info = undefined as string | undefined,
        errors = [] as Diagnostic[],
        warnings = [] as Diagnostic[],
        onchange = undefined as ChangeHandler | undefined,
    }: {
        label: Snippet;
        info?: string;
        errors?: Diagnostic[];
        warnings?: Diagnostic[];
        onchange?: ChangeHandler;
    } = $props();

    let inputElement = $state<HTMLInputElement | undefined>();
    let filename = $state('');
    let isProcessing = $state(false);
    let dialogElement = $state<HTMLDialogElement | undefined>();
    let isDragOver = $state(false);

    let hasWarning = $derived(warnings.length > 0);
    let hasError = $derived(errors.length > 0);

    async function processFile(file: File | null) {
        filename = file?.name ?? '';

        if (!file) {
            onchange?.(null, null);
            return;
        }

        isProcessing = true;
        const text = await file.text();
        isProcessing = false;
        onchange?.(file, text);
    }

    async function handleFileChange() {
        await processFile(inputElement?.files?.[0] ?? null);
    }

    function handleDragOver(e: DragEvent) {
        e.preventDefault();
        isDragOver = true;
    }

    function handleDragLeave(e: DragEvent) {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
            isDragOver = false;
        }
    }

    async function handleDrop(e: DragEvent) {
        e.preventDefault();
        isDragOver = false;
        const file = e.dataTransfer?.files?.[0] ?? null;
        await processFile(file);
    }
</script>

<!-- generic -->

{#snippet diagnostic(d: Diagnostic)}
    {#if d.lineNumber}
        Line {d.lineNumber}:
    {/if}
    <span class="italic">
        {d.problem}
    </span>
{/snippet}

<!-- chooser -->

{#snippet diagnosticDiv(diagnostics: Diagnostic[], bg: string)}
    <div class="{bg} p-2 pt-1 pb-1 text-sm">
        {@render diagnostic(diagnostics[0])}
        {#if diagnostics.length > 1}
            <br />
            <button onclick={() => dialogElement?.showModal()} class="italic underline hover:no-underline">
                And {diagnostics.length - 1} more problem{diagnostics.length > 2 ? 's' : ''}&hellip;
            </button>
        {/if}
    </div>
{/snippet}

<div class="group">
    <label>
        <input type="file" bind:this={inputElement} onchange={handleFileChange} class="hidden" />
        <div class="inline-flex items-center text-slate-800">{@render label()}</div>
        <div
            role="region"
            aria-label="File drop zone"
            class="rounded-sm border transition-colors duration-100
                {isDragOver ? 'border-blue-400 bg-blue-50' : 'border-slate-300 group-hover:border-slate-500'}"
            ondragover={handleDragOver}
            ondragleave={handleDragLeave}
            ondrop={handleDrop}
        >
            <div class="flex items-center p-2">
                <span
                    class="relative flex-none self-stretch overflow-hidden transition-[width] duration-150
                    {isProcessing || hasWarning || hasError ? 'w-8' : 'w-0'}"
                >
                    {#if isProcessing}
                        <span transition:fade={{ duration: 150 }} class="absolute inset-0 flex items-center">
                            <Hourglass class="w-8 stroke-slate-500" />
                        </span>
                    {:else if hasWarning || hasError}
                        <span transition:fade={{ duration: 150 }} class="absolute inset-0 flex items-center">
                            <button onclick={() => dialogElement?.showModal()}>
                                <TriangleAlert
                                    class="w-8 {hasError
                                        ? 'stroke-red-500 hover:stroke-red-600'
                                        : 'stroke-yellow-500 hover:stroke-yellow-600'}"
                                />
                            </button>
                        </span>
                    {/if}
                </span>
                <span class="flex min-w-0 flex-1 items-baseline gap-2">
                    <span class="truncate">{filename}</span>
                    {#if info && filename}
                        <span class="shrink-0 text-xs text-slate-400">{info}</span>
                    {/if}
                </span>
                <FolderOpen class="flex-none stroke-slate-500 hover:stroke-slate-700" />
            </div>
            {#if hasError}
                {@render diagnosticDiv(errors, 'bg-red-50 text-red-700')}
            {:else if hasWarning}
                {@render diagnosticDiv(warnings, 'bg-yellow-50 text-yellow-700')}
            {/if}
        </div>
    </label>
</div>

<!-- dialog -->

<dialog
    bind:this={dialogElement}
    onclick={e => {
        if (e.target === dialogElement) dialogElement?.close();
    }}
    class="w-full max-w-md rounded-sm p-0 shadow-lg backdrop:bg-black/20"
>
    <div class="border-b border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700">Problems</div>
    <div class="max-h-80 space-y-2 overflow-auto overscroll-contain p-4 text-sm">
        {#if errors.length > 0}
            <div class="divide-y divide-red-200 rounded-sm bg-red-50 text-red-700">
                {#each errors as e (e)}
                    <div class="px-2 py-1">{@render diagnostic(e)}</div>
                {/each}
            </div>
        {/if}
        {#if warnings.length > 0}
            <div class="divide-y divide-yellow-200 rounded-sm bg-yellow-50 text-yellow-700">
                {#each warnings as w (w)}
                    <div class="px-2 py-1">{@render diagnostic(w)}</div>
                {/each}
            </div>
        {/if}
    </div>
    <div class="flex justify-end border-t border-slate-200 px-4 py-2">
        <Button onclick={() => dialogElement?.close()}>Close</Button>
    </div>
</dialog>
