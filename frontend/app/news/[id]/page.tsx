import { getNewsById, getAllNews } from '@/lib/api';
import { notFound } from 'next/navigation';
import Scene from '@/components/Scene';
import { ArrowLeft, ExternalLink, Calendar, Tag } from 'lucide-react';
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
        title: `${news.title} | AI News Hub`,
        description: news.summary,
        openGraph: {
            title: news.title,
            description: news.summary,
            images: news.thumbnail ? [news.thumbnail] : [],
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: news.title,
            description: news.summary,
            images: news.thumbnail ? [news.thumbnail] : [],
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
                            className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors mb-6"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Home
                        </Link>
                    </div>
                </header>

                {/* Article */}
                <article className="max-w-4xl mx-auto px-4 md:px-8 pb-16">
                    <div className="bg-white/10 backdrop-blur-md rounded-3xl overflow-hidden border border-white/20 shadow-2xl">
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
                                <span className="inline-flex items-center gap-2 bg-purple-500/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-purple-300 border border-purple-500/30">
                                    <Tag className="w-4 h-4" />
                                    {news.source}
                                </span>
                                <span className="inline-flex items-center gap-2 text-gray-400 text-sm">
                                    <Calendar className="w-4 h-4" />
                                    Latest
                                </span>
                            </div>

                            {/* Title */}
                            <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                                {news.title}
                            </h1>

                            {/* Summary */}
                            <div className="mb-8 pb-6 border-b border-white/10">
                                <p className="text-gray-300 text-xl leading-relaxed font-medium">
                                    {news.summary}
                                </p>
                            </div>

                            {/* Full Article Content */}
                            <div className="prose prose-invert prose-lg max-w-none mb-8">
                                <div className="text-gray-300 leading-relaxed space-y-4">
                                    {news.content.split('\n\n').map((paragraph, index) => (
                                        <p key={index} className="text-lg">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </div>

                            {/* Read Original Link */}
                            <div className="pt-6 border-t border-white/10">
                                <p className="text-gray-400 text-sm mb-4">
                                    Want to read more? Check out the original article:
                                </p>
                                <a
                                    href={news.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 px-6 py-3 rounded-full text-white font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:shadow-purple-500/50"
                                >
                                    Read Original Article
                                    <ExternalLink className="w-5 h-5" />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Related News Section (Optional) */}
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold text-white mb-6">More AI News</h2>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md px-6 py-3 rounded-full text-white font-medium transition-all duration-200 border border-white/20"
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
