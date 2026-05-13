<script lang="ts">
    let { text }: { text: string } = $props();

    let textElement = $state<HTMLPreElement | null>(null);

    function scrollToBottom() {
        if (textElement) {
            textElement.scrollTop = textElement.scrollHeight;
        }
    }

    $effect(() => {
        const _ = text; // scroll when new text arrives
        scrollToBottom();
    });
</script>

<pre bind:this={textElement} class="max-h-100 overflow-auto text-xs">{text}</pre>
