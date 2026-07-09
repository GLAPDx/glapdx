let wakeLock: WakeLockSentinel | null = null;
let lockCount = 0;

export function canPreventSleep() {
    return 'wakeLock' in navigator && navigator.wakeLock != null;
}

export const sleepState = $state({
    isSleepBeingPrevented: false,
});

export async function requestWakeLock() {
    if (!canPreventSleep()) return;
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
