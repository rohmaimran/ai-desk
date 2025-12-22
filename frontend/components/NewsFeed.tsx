import { getAllNews } from '@/lib/api';
import NewsCarousel from './NewsCarousel';
import NewsCard from './NewsCard';
import { TrendingUp } from 'lucide-react';

export default async function NewsFeed() {
    // Artificial delay removed, waiting for real fetch
    const { news, error } = await getAllNews();

    if (error) {
        // Check if it's a timeout/background fetch message (not a real error)
        const isBackgroundFetch = error.includes('background') || error.includes('timeout');
        
        if (isBackgroundFetch) {
            return (
                <div className="bg-blue-50 dark:bg-blue-500/10 backdrop-blur-md rounded-2xl p-12 text-center border border-blue-200 dark:border-blue-500/20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400 mx-auto mb-4"></div>
                    <h3 className="text-blue-600 dark:text-blue-400 text-xl font-bold mb-2">Fetching Latest News</h3>
                    <p className="text-gray-700 dark:text-gray-300 text-lg mb-4">
                        {error}
                    </p>
                    <p className="text-gray-700 dark:text-gray-400 text-sm">
                        This may take a few minutes. The AI agents are gathering and processing news from multiple sources.
                    </p>
                    <p className="text-gray-700 dark:text-gray-500 text-xs mt-4">
                        You can refresh this page in a moment to see the latest news.
                    </p>
                </div>
            );
        }
        
        // Real error - show error message
        return (
            <div className="bg-red-50 dark:bg-red-500/10 backdrop-blur-md rounded-2xl p-12 text-center border border-red-200 dark:border-red-500/20">
                <h3 className="text-red-600 dark:text-red-400 text-xl font-bold mb-2">Connection Error</h3>
                <p className="text-gray-700 dark:text-gray-300 text-lg mb-4">
                    {error}
                </p>
                <div className="p-4 bg-gray-100 dark:bg-black/30 rounded-lg inline-block text-left">
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-mono">
                        Backend URL: {process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}
                    </p>
                    <p className="text-gray-700 dark:text-gray-500 text-xs mt-2">
                        Make sure the backend is running and accessible.
                    </p>
                </div>
            </div>
        );
    }

    if (news.length === 0 && !error) {
        return (
            <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-12 text-center border border-gray-200 dark:border-white/20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 dark:border-purple-400 mx-auto mb-4"></div>
                <p className="text-gray-700 dark:text-gray-300 text-lg mb-4">
                    No news items found. News is being fetched in the background.
                </p>
                <p className="text-gray-700 dark:text-gray-400 text-sm mb-2">
                    The AI agents are gathering and processing news from multiple sources.
                </p>
                <p className="text-gray-700 dark:text-gray-500 text-xs">
                    This page will automatically refresh when news is available. Please wait...
                </p>
            </div>
        );
    }

    return (
        <>
            <section className="mb-12">
                <NewsCarousel news={news} />
            </section>

            <section>
                <div className="flex items-center gap-2 mb-6">
                    <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-2xl md:text-3xl font-bold text-black dark:text-white drop-shadow-sm">
                        Latest News
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {news.map((item, index) => (
                        <NewsCard key={`${item.id}-${index}`} news={item} index={index} />
                    ))}
                </div>
            </section>
        </>
    );
}
