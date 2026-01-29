import { NextResponse } from 'next/server';
import { PasteDB } from '@/lib/db';

export async function GET() {
    try {
        const isHealthy = await PasteDB.healthCheck();

        return NextResponse.json(
            { ok: isHealthy },
            {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
    } catch (error) {
        console.error('Health check error:', error);
        return NextResponse.json(
            { ok: false },
            {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
    }
}
