// Use mock KV for local development if environment variables are not set
let kv: any;

if (process.env.KV_REST_API_URL) {
    // Use real Vercel KV in production
    kv = require('@vercel/kv').kv;
} else {
    // Use mock KV for local development
    console.warn('⚠️  Using mock KV store. Set KV_REST_API_URL to use real Vercel KV.');
    kv = require('./kv-mock').kv;
}

export interface Paste {
    id: string;
    content: string;
    maxViews: number | null;
    currentViews: number;
    expiresAt: number | null; // timestamp in milliseconds
    createdAt: number;
}

export class PasteDB {
    private static getKey(id: string): string {
        return `paste:${id}`;
    }

    static async savePaste(paste: Paste): Promise<void> {
        const key = this.getKey(paste.id);
        await kv.set(key, JSON.stringify(paste));

        // Set TTL if expires_at is set
        if (paste.expiresAt !== null) {
            const ttlSeconds = Math.ceil((paste.expiresAt - Date.now()) / 1000);
            if (ttlSeconds > 0) {
                await kv.expire(key, ttlSeconds);
            }
        }
    }

    static async getPaste(id: string): Promise<Paste | null> {
        const key = this.getKey(id);
        const data = await kv.get(key);

        if (!data) {
            return null;
        }

        return JSON.parse(data);
    }

    static async deletePaste(id: string): Promise<void> {
        const key = this.getKey(id);
        await kv.del(key);
    }

    static async incrementViews(id: string): Promise<Paste | null> {
        const paste = await this.getPaste(id);

        if (!paste) {
            return null;
        }

        paste.currentViews += 1;
        await this.savePaste(paste);

        return paste;
    }

    static async healthCheck(): Promise<boolean> {
        try {
            await kv.set('health:check', 'ok', { ex: 10 });
            const result = await kv.get('health:check');
            return result === 'ok';
        } catch (error) {
            console.error('Health check failed:', error);
            return false;
        }
    }
}
