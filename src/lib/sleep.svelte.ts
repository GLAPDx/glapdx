let wakeLock: WakeLockSentinel | null = null;
let lockCount = 0;

export function canPreventSleep() {
    return 'wakeLock' in navigator;
}

export const sleepState = $state({
    isSleepBeingPrevented: false,
});

export async function requestWakeLock() {
    lockCount++;
    if (wakeLock !== null) return;
    try {
        wakeLock = await navigator.wakeLock.request('screen');
        sleepState.isSleepBeingPrevented = true;

        wakeLock.addEventListener('release', () => {
            wakeLock = null;
            sleepState.isSleepBeingPrevented = false;
        });
    } catch (err) {
        lockCount--;
        console.error(err);
    }
}

export async function releaseWakeLock() {
    if (lockCount > 0) lockCount--;
    if (lockCount === 0 && wakeLock !== null) {
        await wakeLock.release();
    }
}
