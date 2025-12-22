import { getNewsByCategory, getCategories } from '@/lib/api';
import { notFound } from 'next/navigation';
import Scene from '@/components/Scene';
import NewsCard from '@/components/NewsCard';
import { FolderTree, TrendingUp } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
    params: Promise<{ category: string }>;
}

export default async function CategoryPage({ params }: PageProps) {
    const { category } = await params;
    const decodedCategory = decodeURIComponent(category);
    
    // Get all categories to find the display name
    const categories = await getCategories();
    const categoryInfo = categories.find(cat => cat.slug === decodedCategory);
    
    if (!categoryInfo) {
        notFound();
    }

    const news = await getNewsByCategory(categoryInfo.name);

    return (
        <main className="min-h-screen relative">
            <Scene />

            <div className="relative z-10">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
                    {/* Header */}
                    <div className="mb-12">
                        <div className="flex items-center gap-3 mb-4">
                            <FolderTree className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                            <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white drop-shadow-sm">
                                {categoryInfo.name}
                            </h1>
                        </div>
                        {categoryInfo.description && (
                            <p className="text-gray-900 dark:text-gray-300 text-lg ml-11 font-medium drop-shadow-sm">{categoryInfo.description}</p>
                        )}
                    </div>

                    {/* News Grid */}
                    {news.length === 0 ? (
                        <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-12 text-center border border-gray-200 dark:border-white/20">
                            <TrendingUp className="w-16 h-16 text-gray-500 dark:text-gray-500 mx-auto mb-4" />
                            <p className="text-gray-700 dark:text-gray-400 text-lg">
                                No news articles found in this category yet.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-2 mb-6">
                                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                <h2 className="text-2xl md:text-3xl font-bold text-black dark:text-white drop-shadow-sm">
                                    {news.length} {news.length === 1 ? 'Article' : 'Articles'}
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {news.map((item, index) => (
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

