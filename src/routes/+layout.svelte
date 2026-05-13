<script lang="ts">
    import './layout.css';
    import { resolve } from '$app/paths';
    import { status as glapdStatus } from '$lib/glapd.svelte.js';

    let { children } = $props();
</script>

<div class="bg-logo-bg text-logo-text p-2">
    <div class="m-auto flex max-w-5xl items-end">
        <a href={resolve('/')} class="ml-2 flex-1 text-3xl">
            <img src="/logo.svg" alt="GLAPDx logo" width="300" />
        </a>
        <a
            href={resolve('/help')}
            class="flex-none pr-3 hover:underline"
            target={glapdStatus.isRunning ? '_blank' : undefined}
            rel={glapdStatus.isRunning ? 'noopener noreferrer' : undefined}>Help</a
        >
        &nbsp;
        <a
            href={resolve('/about')}
            class="flex-none hover:underline"
            target={glapdStatus.isRunning ? '_blank' : undefined}
            rel={glapdStatus.isRunning ? 'noopener noreferrer' : undefined}>About</a
        >
    </div>
</div>

<div class="m-auto max-w-5xl p-2">
    {@render children()}
</div>
