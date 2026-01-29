'use client';

import { useState } from 'react';

export default function HomePage() {
  const [content, setContent] = useState('');
  const [ttlSeconds, setTtlSeconds] = useState('');
  const [maxViews, setMaxViews] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pasteUrl, setPasteUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPasteUrl('');

    try {
      const body: {
        content: string;
        ttl_seconds?: number;
        max_views?: number;
      } = { content };

      if (ttlSeconds) {
        body.ttl_seconds = parseInt(ttlSeconds, 10);
      }

      if (maxViews) {
        body.max_views = parseInt(maxViews, 10);
      }

      const response = await fetch('/api/pastes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create paste');
      }

      setPasteUrl(data.url);
      setContent('');
      setTtlSeconds('');
      setMaxViews('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pasteUrl);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
            📋 Pastebin Lite
          </h1>
          <p className="text-slate-300 text-lg">
            Share text snippets with optional expiry and view limits
          </p>
        </div>

        {/* Main Form */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4">
            <h2 className="text-2xl font-bold text-white">Create New Paste</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Content Textarea */}
            <div>
              <label htmlFor="content" className="block text-sm font-semibold text-white mb-2">
                Content *
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter your text here..."
                required
                rows={12}
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono text-sm"
              />
            </div>

            {/* Optional Constraints */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ttl" className="block text-sm font-semibold text-white mb-2">
                  ⏰ Time to Live (seconds)
                </label>
                <input
                  id="ttl"
                  type="number"
                  min="1"
                  value={ttlSeconds}
                  onChange={(e) => setTtlSeconds(e.target.value)}
                  placeholder="Optional - e.g., 3600"
                  className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label htmlFor="maxViews" className="block text-sm font-semibold text-white mb-2">
                  👁️ Max Views
                </label>
                <input
                  id="maxViews"
                  type="number"
                  min="1"
                  value={maxViews}
                  onChange={(e) => setMaxViews(e.target.value)}
                  placeholder="Optional - e.g., 5"
                  className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500 rounded-lg p-4">
                <p className="text-red-200 text-sm font-semibold">⚠️ {error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg rounded-lg shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? '⏳ Creating...' : '🚀 Create Paste'}
            </button>
          </form>
        </div>

        {/* Success Card */}
        {pasteUrl && (
          <div className="bg-green-500/10 backdrop-blur-lg border border-green-500/50 rounded-2xl p-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">✅</span>
              <h3 className="text-2xl font-bold text-white">Paste Created!</h3>
            </div>
            <p className="text-slate-300 mb-4">
              Your paste has been created. Share this URL:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={pasteUrl}
                className="flex-1 px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white font-mono text-sm"
              />
              <button
                onClick={copyToClipboard}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg shadow-lg hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105"
              >
                📋 Copy
              </button>
            </div>
            <a
              href={pasteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 text-purple-400 hover:text-purple-300 font-semibold transition-colors"
            >
              🔗 Open Paste →
            </a>
          </div>
        )}

        {/* Feature Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
            <div className="text-4xl mb-3">⏰</div>
            <h3 className="text-lg font-bold text-white mb-2">Time-Based Expiry</h3>
            <p className="text-slate-400 text-sm">
              Set a TTL for your paste to auto-expire after a specified time
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
            <div className="text-4xl mb-3">👁️</div>
            <h3 className="text-lg font-bold text-white mb-2">View Limits</h3>
            <p className="text-slate-400 text-sm">
              Limit how many times your paste can be viewed before it expires
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
            <div className="text-4xl mb-3">🔒</div>
            <h3 className="text-lg font-bold text-white mb-2">Secure Sharing</h3>
            <p className="text-slate-400 text-sm">
              Get a unique URL to share your paste safely and securely
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
