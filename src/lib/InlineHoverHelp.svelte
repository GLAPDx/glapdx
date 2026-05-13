<script lang="ts">
    import HoverHelp from './HoverHelp.svelte';

    let { children } = $props();
</script>

<span class="mr-1 inline-flex"><HoverHelp {children}></HoverHelp></span>
