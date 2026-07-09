import { releaseWakeLock, requestWakeLock } from './sleep.svelte';
import type { GlapdConfiguration, LAMPPrimerSet } from './types';

export interface GlapdStatus {
    isWorkerReady: boolean;
    isRunning: boolean;
    runStartTime: number;
    runEndTime: number;
    phase: string;
    phaseStartTime: number;
    primerRegionIteration: { current: number; total: number };
    primerSetCandidatesIteration: { numTargets: number; current: number; total: number };
    primerSetCandidatesInitialNumTargets: number;
    lampPrimerSets: LAMPPrimerSet[];
    log: string;
    results: string;
    workspaceZip: Uint8Array<ArrayBuffer> | null;
    error: string | null;
}

let worker: Worker | undefined;

export const status = $state<GlapdStatus>({
    isWorkerReady: false,
    ...createRunStatus(),
});

function createRunStatus() {
    return {
        isRunning: false,
        runStartTime: 0,
        runEndTime: 0,
        phase: '',
        phaseStartTime: 0,
        primerRegionIteration: { current: 0, total: 0 },
        primerSetCandidatesIteration: { numTargets: 0, current: 0, total: 0 },
        primerSetCandidatesInitialNumTargets: 0,
        lampPrimerSets: [] as LAMPPrimerSet[],
        log: '',
        results: '',
        workspaceZip: null as Uint8Array<ArrayBuffer> | null,
        error: null as string | null,
    };
}

let primerSetBeingConstructed: LAMPPrimerSet | null = null;

export function init() {
    Object.assign(status, createRunStatus());

    if (worker !== undefined) return;
    worker = createWorker();
}

export default async function runGlapd(cfg: GlapdConfiguration) {
    if (worker === undefined || !status.isWorkerReady) throw new Error('Worker not ready');

    Object.assign(status, createRunStatus());
    status.isRunning = true;
    status.runStartTime = Date.now();

    await requestWakeLock();

    worker.postMessage(cfg);
}

function isOutOfMemoryError(event: ErrorEvent): boolean {
    const messages = [event.message, event.error instanceof Error ? event.error.message : ''];
    const combined = messages.join(' ').toLowerCase();
    return /\bout of memory\b|aborted\(oom\)|cannot allocate|could not allocate|cannot enlarge memory/.test(
        combined,
    );
}

function createWorker(): Worker {
    const w = new Worker('worker.js');

    w.onerror = event => {
        console.error('Worker error:', event.message, event.error);
        status.isRunning = false;
        status.error = isOutOfMemoryError(event)
            ? 'The analysis ran out of memory before it could finish. If you are using a 32-bit browser, please try again with a 64-bit browser.'
            : 'An unexpected worker error occurred.';
        releaseWakeLock();
    };

    w.onmessage = e => {
        const msg = e.data as Record<string, unknown>;
        const cmd = msg.cmd as string | undefined;
        if (!cmd) {
            console.error('Bad message from worker');
            return;
        }

        switch (cmd) {
            case 'ready':
                status.isWorkerReady = true;
                break;
            case 'print':
            case 'printErr':
                status.log += (status.log ? '\n' : '') + String(msg.text ?? '');
                break;
            case 'results': {
                const args = msg.args as { results: string; workspaceZip: Uint8Array<ArrayBuffer> };
                status.results = args.results;
                status.workspaceZip = args.workspaceZip;
                status.runEndTime = Date.now();
                status.isRunning = false;
                releaseWakeLock();
                break;
            }
            case 'error':
                status.error = String(msg.message ?? 'Unknown error');
                status.runEndTime = Date.now();
                status.isRunning = false;
                releaseWakeLock();
                break;
            case 'notify_about_to_start_phase':
                status.phase = msg.phase as string;
                status.phaseStartTime = Date.now();
                break;
            case 'notify_about_to_check_candidate_primer_region': {
                const { current, total } = msg as { current: number; total: number };
                status.primerRegionIteration.current = current;
                status.primerRegionIteration.total = total;
                break;
            }
            case 'notify_about_to_check_primer_set_candidate': {
                const { numTargets, current, total } = msg as { numTargets: number; current: number; total: number };
                if (numTargets > status.primerSetCandidatesInitialNumTargets)
                    status.primerSetCandidatesInitialNumTargets = numTargets;
                status.primerSetCandidatesIteration.numTargets = numTargets;
                status.primerSetCandidatesIteration.current = current;
                status.primerSetCandidatesIteration.total = total;
                break;
            }
            case 'notify_found_primer_set_candidate_begin':
                primerSetBeingConstructed = {
                    primers: { ...(msg.args as LAMPPrimerSet['primers']) },
                    targets: [],
                };
                break;
            case 'notify_primer_set_candidate_can_be_used_for':
                primerSetBeingConstructed!.targets.push((msg.args as { name: string }).name);
                break;
            case 'notify_found_primer_set_candidate_end':
                status.lampPrimerSets.push(primerSetBeingConstructed!);
                primerSetBeingConstructed = null;
                break;
            default:
                console.error(`Unknown command from worker: ${cmd}`);
        }
    };

    return w;
}
