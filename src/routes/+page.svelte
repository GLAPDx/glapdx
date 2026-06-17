<script lang="ts">
    import runGlapd, { init as initGlapd, status as glapdStatus } from '$lib/glapd.svelte.js';
    import type { GlapdConfiguration } from '$lib/types';
    import { GLAPD_DEFAULTS } from '$lib/defaults';

    import ConfigurePage from '$lib/ConfigurePage.svelte';
    import ConfirmPage from '$lib/ConfirmPage.svelte';
    import ProgressPage from '$lib/ProgressPage.svelte';
    import ResultsPage from '$lib/ResultsPage.svelte';

    type Page = 'configure' | 'confirm' | 'output';

    let glapdConfiguration = $state.raw<Partial<GlapdConfiguration>>({});
    let currentPage = $state<Page>('configure');

    function handleConfigurationDone(cfg: GlapdConfiguration) {
        glapdConfiguration = cfg;
        currentPage = 'confirm';
    }

    function goToConfigurePage() {
        currentPage = 'configure';
    }

    function handleConfirmed() {
        currentPage = 'output';
        runGlapd(glapdConfiguration as GlapdConfiguration).catch(e => {
            glapdStatus.error = e instanceof Error ? e.message : String(e);
        });
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
        if (glapdStatus.isRunning) {
            event.preventDefault();
        }
    }

    $effect(initGlapd);

    $effect(() => {
        if (glapdStatus.isRunning) {
            document.title = 'Running\u2026 - GLAPDx';
        } else if (currentPage === 'output') {
            document.title = 'Done - GLAPDx';
        } else {
            document.title = 'GLAPDx';
        }
    });
</script>

<svelte:window onbeforeunload={handleBeforeUnload} />

<div class:hidden={currentPage !== 'configure'}>
    <ConfigurePage onconfirm={handleConfigurationDone} />
</div>

{#if currentPage === 'confirm'}
    <ConfirmPage {glapdConfiguration} onconfirm={handleConfirmed} onback={goToConfigurePage} />
{/if}

{#if currentPage === 'output'}
    {#if glapdStatus.isRunning}
        <ProgressPage
            status={glapdStatus}
            {glapdConfiguration}
            includeLoopPrimers={glapdConfiguration.includeLoopPrimers ?? GLAPD_DEFAULTS.includeLoopPrimers}
            numPrimersToGenerate={glapdConfiguration.numPrimersToGenerate ?? GLAPD_DEFAULTS.numPrimersToGenerate}
        />
    {:else}
        <ResultsPage
            status={glapdStatus}
            {glapdConfiguration}
            onrestart={goToConfigurePage}
            includeLoopPrimers={glapdConfiguration.includeLoopPrimers ?? GLAPD_DEFAULTS.includeLoopPrimers}
        />
    {/if}
{/if}
