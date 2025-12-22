import { getNewsById } from '@/lib/api';
import { notFound } from 'next/navigation';
import Scene from '@/components/Scene';
import { ArrowLeft, Calendar, Tag, FolderTree } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const news = await getNewsById(id);

    if (!news) {
        return {
            title: 'News Not Found',
        };
    }

    return {
        title: news.meta_title || `${news.title} | AI News Hub`,
        description: news.meta_description || news.summary,
        openGraph: {
            title: news.meta_title || news.title,
            description: news.meta_description || news.summary,
            images: news.meta_image ? [news.meta_image] : (news.thumbnail ? [news.thumbnail] : []),
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: news.meta_title || news.title,
            description: news.meta_description || news.summary,
            images: news.meta_image ? [news.meta_image] : (news.thumbnail ? [news.thumbnail] : []),
        },
    };
}

export default async function NewsPage({ params }: PageProps) {
    const { id } = await params;
    const news = await getNewsById(id);

    if (!news) {
        notFound();
    }

    return (
        <main className="min-h-screen relative">
            {/* 3D Background */}
            <Scene />

            {/* Content */}
            <div className="relative z-10">
                {/* Header */}
                <header className="pt-8 pb-6 px-4 md:px-8">
                    <div className="max-w-4xl mx-auto">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors mb-6"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Home
                        </Link>
                    </div>
                </header>

                {/* Article */}
                <article className="max-w-4xl mx-auto px-4 md:px-8 pb-16">
                    <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-3xl overflow-hidden border border-gray-200 dark:border-white/20 shadow-2xl">
                        {/* Hero Image */}
                        {news.thumbnail && (
                            <div className="relative h-96 overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600">
                                <img
                                    src={news.thumbnail}
                                    alt={news.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            </div>
                        )}

                        {/* Content */}
                        <div className="p-8 md:p-12">
                            {/* Meta */}
                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <span className="inline-flex items-center gap-2 bg-purple-100 dark:bg-purple-500/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30">
                                    <Tag className="w-4 h-4" />
                                    {news.source}
                                </span>
                                {news.category && (
                                    <Link
                                        href={`/news/category/${encodeURIComponent(news.category.toLowerCase().replace(/\s+/g, '-'))}`}
                                        className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-500/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-200 dark:hover:bg-indigo-500/30 transition-colors"
                                    >
                                        <FolderTree className="w-4 h-4" />
                                        {news.category}
                                    </Link>
                                )}
                                <span className="inline-flex items-center gap-2 text-gray-700 dark:text-gray-400 text-sm">
                                    <Calendar className="w-4 h-4" />
                                    {news.published_date ? new Date(news.published_date).toLocaleDateString() : 'Latest'}
                                </span>
                            </div>

                            {/* Title */}
                            <h1 className="text-3xl md:text-5xl font-bold text-black dark:text-white mb-6 leading-tight drop-shadow-sm">
                                {news.title}
                            </h1>

                            {/* Summary */}
                            <div className="mb-8 pb-6 border-b border-gray-200 dark:border-white/10">
                                <p className="text-gray-700 dark:text-gray-300 text-xl leading-relaxed font-medium">
                                    {news.summary}
                                </p>
                            </div>

                            {/* Full Article Content */}
                            <div className="prose prose-lg dark:prose-invert max-w-none mb-8">
                                <div className="text-gray-700 dark:text-gray-300 leading-relaxed space-y-4">
                                    {news.content.split('\n\n').map((paragraph, index) => (
                                        <p key={index} className="text-lg">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </div>

                            {/* Source Attribution */}
                            <div className="pt-6 border-t border-gray-200 dark:border-white/10">
                                <p className="text-gray-700 dark:text-gray-400 text-sm">
                                    Source: <span className="text-purple-600 dark:text-purple-300">{news.source}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Structured Data for SEO */}
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{
                            __html: JSON.stringify({
                                '@context': 'https://schema.org',
                                '@type': 'NewsArticle',
                                headline: news.meta_title || news.title,
                                description: news.meta_description || news.summary,
                                image: news.meta_image || news.thumbnail,
                                datePublished: news.published_date || new Date().toISOString(),
                                author: {
                                    '@type': 'Organization',
                                    name: news.source,
                                },
                                publisher: {
                                    '@type': 'Organization',
                                    name: 'AI News Hub',
                                },
                            }),
                        }}
                    />

                    {/* Related News Section */}
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold text-black dark:text-white mb-6 drop-shadow-sm">More AI News</h2>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 backdrop-blur-md px-6 py-3 rounded-full text-gray-900 dark:text-white font-medium transition-all duration-200 border border-gray-200 dark:border-white/20"
                        >
                            View All News
                            <ArrowLeft className="w-5 h-5 rotate-180" />
                        </Link>
                    </div>
                </article>
            </div>
        </main>
    );
}
