import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { PasteDB, Paste } from '@/lib/db';
import { getCurrentTime } from '@/lib/time';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { content, ttl_seconds, max_views } = body;

        // Validation
        if (!content || typeof content !== 'string' || content.trim().length === 0) {
            return NextResponse.json(
                { error: 'content is required and must be a non-empty string' },
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        if (ttl_seconds !== undefined && ttl_seconds !== null) {
            if (!Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
                return NextResponse.json(
                    { error: 'ttl_seconds must be an integer >= 1' },
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' },
                    }
                );
            }
        }

        if (max_views !== undefined && max_views !== null) {
            if (!Number.isInteger(max_views) || max_views < 1) {
                return NextResponse.json(
                    { error: 'max_views must be an integer >= 1' },
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' },
                    }
                );
            }
        }

        // Generate ID
        const id = nanoid(10);

        // Get current time (supports test mode)
        const testNowMs = request.headers.get('x-test-now-ms') || undefined;
        const now = getCurrentTime(testNowMs);

        // Calculate expiry
        const expiresAt = ttl_seconds ? now + (ttl_seconds * 1000) : null;

        // Create paste
        const paste: Paste = {
            id,
            content,
            maxViews: max_views || null,
            currentViews: 0,
            expiresAt,
            createdAt: now,
        };

        await PasteDB.savePaste(paste);

        // Build URL
        const host = request.headers.get('host') || 'localhost:3000';
        const protocol = host.startsWith('localhost') ? 'http' : 'https';
        const url = `${protocol}://${host}/p/${id}`;

        return NextResponse.json(
            { id, url },
            {
                status: 201,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    } catch (error) {
        console.error('Error creating paste:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    }
}
