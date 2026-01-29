export default function NotFound() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
            <div className="container mx-auto px-4 max-w-2xl">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-12 text-center">
                    <div className="text-6xl mb-4">😞</div>
                    <h1 className="text-4xl font-bold text-white mb-4">Paste Not Found</h1>
                    <p className="text-slate-300 mb-8">
                        This paste may have expired, reached its view limit, or never existed.
                    </p>
                    <a
                        href="/"
                        className="inline-block px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105"
                    >
                        Go Home
                    </a>
                </div>
            </div>
        </div>
    );
}
