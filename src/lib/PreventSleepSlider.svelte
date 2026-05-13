<script lang="ts">
    import { releaseWakeLock, requestWakeLock, sleepState } from './sleep.svelte';

    const bg = $derived(sleepState.isSleepBeingPrevented ? 'bg-blue-500' : 'bg-slate-300');
    const justify = $derived(sleepState.isSleepBeingPrevented ? 'justify-end' : 'justify-start');

    async function onchange(event: Event) {
        if ((event.target as HTMLInputElement).checked) {
            await requestWakeLock();
        } else {
            await releaseWakeLock();
        }
    }
</script>

<input type="checkbox" checked={sleepState.isSleepBeingPrevented} class="hidden" {onchange} />
<span class="inline-flex h-4 w-7 {bg} rounded-full p-1 align-middle {justify}">
    <span class="aspect-square h-2 w-2 rounded-full bg-white align-middle"> </span>
</span>
