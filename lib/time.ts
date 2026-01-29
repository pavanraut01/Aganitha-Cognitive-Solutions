export function getCurrentTime(testNowMs?: string): number {
    if (process.env.TEST_MODE === '1' && testNowMs) {
        const timestamp = parseInt(testNowMs, 10);
        if (!isNaN(timestamp)) {
            return timestamp;
        }
    }
    return Date.now();
}
