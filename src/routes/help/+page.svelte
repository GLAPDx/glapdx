<script lang="ts">
    import { GLAPD_DEFAULTS } from '$lib/defaults';
    import { resolve } from '$app/paths';
</script>

<h2 class="mb-4 pt-3 text-2xl">Help</h2>

<div class="prose max-w-none space-y-6">
    <section>
        <h3 class="mb-2 text-xl font-semibold">What is GLAPDx?</h3>
        <p>
            GLAPDx is a tool for designing <strong>LAMP</strong> (Loop-mediated isothermal amplification) primer sets. It
            finds primers that amplify a set of target genomes while avoiding amplification of background genomes.
        </p>
    </section>

    <section>
        <h3 class="mb-2 text-xl font-semibold">Quick start</h3>
        <ol class="list-decimal space-y-2 pl-5 text-sm">
            <li>
                Download the example
                <a href={resolve('/help/example/target.fasta')} download class="underline hover:text-slate-800"
                    >target genomes</a
                >
                and the
                <a href={resolve('/help/example/background.fasta')} download class="underline hover:text-slate-800"
                    >background genomes</a
                > for the design of chikungunya virus (CHIKV) RT-LAMP assays.
            </li>
            <li>
                <a href={resolve('/')} class="underline hover:text-slate-800">Open GLAPDx</a> and upload
                <em>target.fasta</em>
                in the
                <em>Target Genomes</em> field.
            </li>
            <li>Set <em>Maximum allowed mismatches against target</em> to 3.</li>
            <li>Upload <em>background.fasta</em> file in the <em>Background Genomes</em> field.</li>
            <li>
                Leave the other parameters at their defaults and click <strong>Next</strong>. You can review the
                parameters.
            </li>
            <li>
                Click <strong>Run</strong> to start the analysis. The first primer set should appear after about 15 minutes,
                but the exact timing depends on your hardware.
            </li>
        </ol>
    </section>

    <section>
        <h3 class="mb-2 text-xl font-semibold">Input files</h3>
        <p class="mb-3">
            All input files must be in <strong>FASTA format</strong>. Sequences should be defined only using canonical
            bases (<strong>A</strong>, <strong>C</strong>, <strong>G</strong>, <strong>T</strong>). In particular,
            <strong>U</strong>’s should be converted to <strong>T</strong>’s beforehand.
        </p>

        <div class="space-y-4">
            <div class="rounded-sm border border-slate-200 p-3">
                <h4 class="mb-1 font-semibold">Target Genomes</h4>
                <p class="text-sm text-slate-700">
                    All genomes to amplify. Must contain <strong>names and full sequences</strong> for every target genome.
                </p>
                <pre class="mt-2 rounded-sm bg-slate-50 p-2 text-xs">&gt;Genome_A
ACGTACGT...
&gt;Genome_B
TTGCTTGC...</pre>
                <p class="text-sm text-slate-700">
                    The <em>reference genome</em> can be selected from the list of target genomes. It is used to find candidate
                    primer regions. By default, the first target genome is selected.
                </p>
            </div>

            <div class="rounded-sm border border-slate-200 p-3">
                <h4 class="mb-1 font-semibold">Background Genomes (optional)</h4>
                <p class="text-sm text-slate-700">
                    Genomes that must <strong>not</strong> be amplified. Must contain
                    <strong>names and full sequences</strong>. Must not overlap with the target genomes. Leave empty for
                    no background check.
                </p>
            </div>
        </div>
    </section>

    <section>
        <h3 class="mb-2 text-xl font-semibold">Parameters</h3>
        <dl class="space-y-3">
            <div>
                <dt class="font-semibold">Maximum allowed mismatches against target</dt>
                <dd class="mt-0.5 text-sm text-slate-700">
                    How many mismatches are allowed when checking if a primer binds to a target genome. Higher values
                    improve sensitivity (primers work on more diverse targets) but may reduce specificity. Default: {GLAPD_DEFAULTS.maxNumMismatchesInTarget}.
                </dd>
            </div>
            <div>
                <dt class="font-semibold">Minimum required mismatches against background</dt>
                <dd class="mt-0.5 text-sm text-slate-700">
                    The minimum number of mismatches a primer must have against a background genome to be considered
                    non-amplifying. Higher values yield more specific primer sets but accept fewer candidates. Default: {GLAPD_DEFAULTS.maxNumMismatchesInBackground +
                        1}.
                </dd>
            </div>
            <div>
                <dt class="font-semibold">Include loop primers</dt>
                <dd class="mt-0.5 text-sm text-slate-700">
                    When enabled, GLAPDx designs LF and LB loop primers in addition to the core LAMP primers (F1c/B1c,
                    F2/B2, F3/B3). Loop primers accelerate the reaction and are recommended for most applications.
                    Default: {GLAPD_DEFAULTS.includeLoopPrimers ? 'Yes' : 'No'}.
                </dd>
            </div>
            <div>
                <dt class="font-semibold">Number of primers to generate</dt>
                <dd class="mt-0.5 text-sm text-slate-700">
                    How many primer sets to return. GLAPDx stops once this many valid sets are found. Larger values take
                    longer but give more options to choose from. Default: {GLAPD_DEFAULTS.numPrimersToGenerate}.
                </dd>
            </div>
        </dl>
    </section>

    <section>
        <h3 class="mb-2 text-xl font-semibold">Preventing system standby</h3>
        <p class="mb-3 text-sm text-slate-700">
            GLAPDx runs entirely in your browser and some designs can take several hours to complete. If your system
            goes to sleep or the screen turns off, the browser may suspend the computation, causing the run to stall or
            fail.
        </p>
        <p class="mb-2 text-sm text-slate-700">
            For long runs, a native application that prevents sleep is more reliable than the browser API:
        </p>
        <dl class="space-y-2 text-sm">
            <div>
                <dt class="font-semibold">Windows</dt>
                <dd class="text-slate-600">
                    <a
                        href="https://learn.microsoft.com/en-us/windows/powertoys/awake"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="underline hover:text-slate-800">PowerToys Awake</a
                    >
                </dd>
            </div>
            <div>
                <dt class="font-semibold">macOS</dt>
                <dd class="text-slate-600">
                    Run <em>caffeinate -d</em> in Terminal while the analysis is running, or use
                    <a
                        href="https://apps.apple.com/app/amphetamine/id937984704"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="underline hover:text-slate-800">Amphetamine</a
                    >
                    from the App Store.
                </dd>
            </div>
            <div>
                <dt class="font-semibold">Linux</dt>
                <dd class="text-slate-600">
                    Run <em>caffeinate -d</em> in Terminal while the analysis is running, see
                    <a
                        href="https://manpages.ubuntu.com/manpages/jammy/man1/caffeinate.1.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="underline hover:text-slate-800">caffeinate(1)</a
                    >.
                </dd>
            </div>
        </dl>
    </section>

    <section>
        <h3 class="mb-2 text-xl font-semibold">Tips</h3>
        <ul class="list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li>Genome names in the background file must not overlap with names in the target genomes file.</li>
            <li>If no primers are found, try increasing the mismatch thresholds.</li>
            <li>Results and the full workspace (intermediate files, logs) can be saved after the run completes.</li>
        </ul>
    </section>
</div>
