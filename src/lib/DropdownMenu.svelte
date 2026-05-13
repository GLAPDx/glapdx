<script lang="ts">
    import type { Snippet } from 'svelte';
    import type { Attachment } from 'svelte/attachments';

    let {
        trigger,
        menu,
    }: {
        trigger: Snippet<[() => void]>;
        menu: Snippet<[() => void]>;
    } = $props();

    let isOpen = $state(false);
    function toggle() {
        isOpen = !isOpen;
    }
    function close() {
        isOpen = false;
    }

    const closeOnClickOutside: Attachment = node => {
        function handle(e: MouseEvent) {
            if (!node.contains(e.target as Node)) close();
        }
        document.addEventListener('click', handle, true);
        return () => document.removeEventListener('click', handle, true);
    };
</script>

<div class="relative" {@attach closeOnClickOutside}>
    {@render trigger(toggle)}
    {#if isOpen}
        {@render menu(close)}
    {/if}
</div>
