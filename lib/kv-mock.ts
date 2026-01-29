// Mock implementation of Vercel KV for local development without KV setup
// This allows the app to run locally for testing before deployment

const mockStore = new Map<string, { value: string; expiry?: number }>();

export const kv = {
    async set(key: string, value: string, options?: { ex?: number }): Promise<void> {
        const expiry = options?.ex ? Date.now() + options.ex * 1000 : undefined;
        mockStore.set(key, { value, expiry });
    },

    async get<T = string>(key: string): Promise<T | null> {
        const item = mockStore.get(key);

        if (!item) {
            return null;
        }

        // Check expiry
        if (item.expiry && Date.now() >= item.expiry) {
            mockStore.delete(key);
            return null;
        }

        return item.value as T;
    },

    async del(key: string): Promise<void> {
        mockStore.delete(key);
    },

    async expire(key: string, seconds: number): Promise<void> {
        const item = mockStore.get(key);
        if (item) {
            item.expiry = Date.now() + seconds * 1000;
        }
    },
};
