<script lang="ts">
    let { percentage } = $props();
</script>

<div class="my-1 h-2 overflow-hidden rounded-full bg-slate-200">
    <div
        class="h-full rounded-full bg-blue-500 transition-[width] duration-300"
        style="width: {(percentage * 100).toFixed(0)}%;"
    ></div>
</div>
