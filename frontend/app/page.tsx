import { Suspense } from 'react';
import SceneWrapper from '@/components/SceneWrapper';
import NewsFeed from '@/components/NewsFeed';
import LoadingNews from '@/components/LoadingNews';
import NewsRefreshButton from '@/components/NewsRefreshButton';
import AutoRefreshNews from '@/components/AutoRefreshNews';
import NewsPolling from '@/components/NewsPolling';
import { Sparkles } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Disable caching for this page to ensure fresh data
export const fetchCache = 'force-no-store';

export default function Home() {
  return (
    <main className="min-h-screen relative">
      {/* Auto-refresh news every 5 minutes */}
      <AutoRefreshNews interval={300000} />
      
      {/* Poll for new news and auto-refresh when available */}
      <NewsPolling />
      
      {/* 3D Background - Loads Instantly */}
      <SceneWrapper />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="pt-8 pb-6 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white drop-shadow-sm">
                  AI News Hub
                </h1>
              </div>
              <NewsRefreshButton />
            </div>
            <p className="text-gray-900 dark:text-gray-300 text-lg ml-11 font-medium drop-shadow-sm">
              Stay updated with the latest artificial intelligence news and breakthroughs
            </p>
          </div>
        </header>

        {/* Main Content - Suspended */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 pb-16">
          <Suspense fallback={<LoadingNews />}>
            <NewsFeed />
          </Suspense>
        </div>

        {/* Footer */}
        <footer className="relative z-10 border-t border-gray-200 dark:border-white/10 mt-16">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
            <div className="text-center text-gray-700 dark:text-gray-400">
              <p className="mb-2">Powered by OpenAI Agents & Next.js</p>
              <p className="text-sm">Updates automatically every hour</p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
