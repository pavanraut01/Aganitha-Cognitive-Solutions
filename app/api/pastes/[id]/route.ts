import { NextRequest, NextResponse } from 'next/server';
import { PasteDB } from '@/lib/db';
import { getCurrentTime } from '@/lib/time';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Get current time (supports test mode)
        const testNowMs = request.headers.get('x-test-now-ms') || undefined;
        const now = getCurrentTime(testNowMs);

        // Get paste
        const paste = await PasteDB.getPaste(id);

        if (!paste) {
            return NextResponse.json(
                { error: 'Paste not found' },
                {
                    status: 404,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        // Check expiry
        if (paste.expiresAt !== null && now >= paste.expiresAt) {
            await PasteDB.deletePaste(id);
            return NextResponse.json(
                { error: 'Paste expired' },
                {
                    status: 404,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        // Check view limit BEFORE incrementing
        if (paste.maxViews !== null && paste.currentViews >= paste.maxViews) {
            await PasteDB.deletePaste(id);
            return NextResponse.json(
                { error: 'View limit exceeded' },
                {
                    status: 404,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        // Increment views
        const updatedPaste = await PasteDB.incrementViews(id);

        if (!updatedPaste) {
            return NextResponse.json(
                { error: 'Paste not found' },
                {
                    status: 404,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        // Calculate remaining views
        const remainingViews = updatedPaste.maxViews !== null
            ? updatedPaste.maxViews - updatedPaste.currentViews
            : null;

        // Format expires_at
        const expiresAt = updatedPaste.expiresAt !== null
            ? new Date(updatedPaste.expiresAt).toISOString()
            : null;

        return NextResponse.json(
            {
                content: updatedPaste.content,
                remaining_views: remainingViews,
                expires_at: expiresAt,
            },
            {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    } catch (error) {
        console.error('Error fetching paste:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    }
}
