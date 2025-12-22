'use client';

import { motion } from 'framer-motion';
import { NewsItem } from '@/types/news';
import { ExternalLink, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface NewsCardProps {
    news: NewsItem;
    index: number;
}

export default function NewsCard({ news, index }: NewsCardProps) {
    const [imageError, setImageError] = useState(false);
    const imageUrl = news.thumbnail || news.meta_image;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -8, transition: { duration: 0.2 } }}
            className="group"
        >
            <Link href={`/news/${news.id}`}>
                <div className="dark:bg-white/10 rounded-2xl overflow-hidden border-2 dark:border-white/20 dark:hover:border-purple-500/50 transition-all duration-300 h-full flex flex-col dark:shadow-xl dark:hover:shadow-2xl dark:hover:shadow-purple-500/20">
                    {/* Thumbnail */}
                    <div className="relative h-48 overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600">
                        {imageUrl && !imageError ? (
                            <img
                                src={imageUrl}
                                alt={news.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                onError={() => setImageError(true)}
                                loading="lazy"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="text-6xl font-bold text-white/20">AI</div>
                            </div>
                        )}
                        <div className="absolute top-3 right-3 dark:bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-white font-medium">
                            {news.source}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex-1 flex flex-col dark:bg-transparent">
                        <h3 className="text-xl font-bold dark:text-white mb-3 line-clamp-2 dark:group-hover:text-purple-300 transition-colors">
                            {news.title}
                        </h3>

                        <p className="dark:text-gray-300 text-sm mb-4 line-clamp-3 flex-1">
                            {news.summary}
                        </p>

                        <div className="flex items-center justify-between mt-auto pt-4 border-t dark:border-white/10">
                            <span className="text-xs dark:text-gray-400 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Latest
                            </span>
                            <span className="dark:text-purple-400 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                                Read more
                                <ExternalLink className="w-4 h-4" />
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
