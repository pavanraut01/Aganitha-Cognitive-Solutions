import { notFound } from 'next/navigation';
import { PasteDB } from '@/lib/db';

export default async function ViewPastePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    // Get paste without incrementing view count (HTML view doesn't count)
    const paste = await PasteDB.getPaste(id);

    if (!paste) {
        notFound();
    }

    // Check expiry
    const now = Date.now();
    if (paste.expiresAt !== null && now >= paste.expiresAt) {
        await PasteDB.deletePaste(id);
        notFound();
    }

    // Check view limit
    if (paste.maxViews !== null && paste.currentViews >= paste.maxViews) {
        await PasteDB.deletePaste(id);
        notFound();
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
                    <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4">
                        <h1 className="text-2xl font-bold text-white">Paste View</h1>
                    </div>

                    <div className="p-6">
                        <div className="bg-slate-950/50 rounded-lg p-4 mb-4 border border-slate-700">
                            <pre className="whitespace-pre-wrap break-words text-slate-100 font-mono text-sm">
                                {paste.content}
                            </pre>
                        </div>

                        <div className="flex gap-4 text-sm text-slate-300">
                            {paste.maxViews !== null && (
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-600/50">
                                        👁️
                                    </span>
                                    <span>
                                        {paste.maxViews - paste.currentViews} views remaining
                                    </span>
                                </div>
                            )}

                            {paste.expiresAt !== null && (
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-600/50">
                                        ⏰
                                    </span>
                                    <span>
                                        Expires: {new Date(paste.expiresAt).toLocaleString()}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <a
                        href="/"
                        className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105"
                    >
                        Create Your Own Paste
                    </a>
                </div>
            </div>
        </div>
    );
}
