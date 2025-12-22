'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import SceneWrapper from '@/components/SceneWrapper';
import NewsCard from '@/components/NewsCard';
import LoadingNews from '@/components/LoadingNews';
import { Search, X } from 'lucide-react';
import { getAllNews } from '@/lib/api';
import { NewsItem } from '@/types/news';
import Link from 'next/link';

export default function SearchPage() {
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get('q') || '';
    
    const [query, setQuery] = useState(initialQuery);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadNews() {
            setLoading(true);
            setError(null);
            try {
                const result = await getAllNews();
                if (result.error) {
                    setError(result.error);
                } else {
                    setNews(result.news);
                }
            } catch (err) {
                setError('Failed to load news');
            } finally {
                setLoading(false);
            }
        }
        loadNews();
    }, []);

    const filteredNews = useMemo(() => {
        if (!query.trim()) {
            return [];
        }
        
        const lowerQuery = query.toLowerCase();
        return news.filter(item => 
            item.title.toLowerCase().includes(lowerQuery) ||
            item.summary.toLowerCase().includes(lowerQuery) ||
            item.content.toLowerCase().includes(lowerQuery) ||
            item.source.toLowerCase().includes(lowerQuery) ||
            (item.category && item.category.toLowerCase().includes(lowerQuery))
        );
    }, [news, query]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        // Update URL without page reload
        const params = new URLSearchParams();
        if (query.trim()) {
            params.set('q', query.trim());
        }
        window.history.pushState({}, '', `/search${params.toString() ? `?${params.toString()}` : ''}`);
    };

    const clearSearch = () => {
        setQuery('');
        window.history.pushState({}, '', '/search');
    };

    return (
        <main className="min-h-screen relative">
            <SceneWrapper />

            <div className="relative z-10">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
                    {/* Header */}
                    <div className="mb-12">
                        <div className="flex items-center gap-3 mb-6">
                            <Search className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                            <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white drop-shadow-sm">
                                Search News
                            </h1>
                        </div>

                        {/* Search Form */}
                        <form onSubmit={handleSearch} className="max-w-2xl">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-500" />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search for news articles, topics, sources..."
                                    className="w-full pl-12 pr-12 py-4 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent backdrop-blur-md shadow-lg"
                                />
                                {query && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                                        aria-label="Clear search"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Results */}
                    {loading ? (
                        <LoadingNews />
                    ) : error ? (
                        <div className="bg-red-50 dark:bg-red-500/10 backdrop-blur-md rounded-2xl p-12 text-center border border-red-200 dark:border-red-500/20">
                            <p className="text-red-600 dark:text-red-400 text-lg">{error}</p>
                        </div>
                    ) : !query.trim() ? (
                        <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-12 text-center border border-gray-200 dark:border-white/20 shadow-lg">
                            <Search className="w-16 h-16 text-gray-500 dark:text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-black dark:text-white mb-2">Start Searching</h3>
                            <p className="text-gray-700 dark:text-gray-400">
                                Enter a search term above to find news articles
                            </p>
                        </div>
                    ) : filteredNews.length === 0 ? (
                        <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-12 text-center border border-gray-200 dark:border-white/20 shadow-lg">
                            <Search className="w-16 h-16 text-gray-500 dark:text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-black dark:text-white mb-2">No Results Found</h3>
                            <p className="text-gray-700 dark:text-gray-400 mb-4">
                                We couldn't find any news articles matching "{query}"
                            </p>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium"
                            >
                                Browse All News
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <p className="text-gray-700 dark:text-gray-400">
                                    Found <span className="font-semibold text-black dark:text-white">{filteredNews.length}</span> {filteredNews.length === 1 ? 'result' : 'results'} for "{query}"
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredNews.map((item, index) => (
                                    <NewsCard key={`${item.id}-${index}`} news={item} index={index} />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}

