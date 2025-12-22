'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NewsItem } from '@/types/news';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface NewsCarouselProps {
    news: NewsItem[];
}

export default function NewsCarousel({ news }: NewsCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const featuredNews = news.slice(0, 5); // Show first 5 as featured

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % featuredNews.length);
        }, 5000);

        return () => clearInterval(timer);
    }, [featuredNews.length]);

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + featuredNews.length) % featuredNews.length);
    };

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % featuredNews.length);
    };

    if (featuredNews.length === 0) return null;

    return (
        <div className="relative w-full h-[500px] rounded-3xl overflow-hidden mb-12">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0"
                >
                    <Link href={`/news/${featuredNews[currentIndex].id}`}>
                        <div className="relative w-full h-full group cursor-pointer">
                            {/* Background Image */}
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
                                {featuredNews[currentIndex].thumbnail && (
                                    <img
                                        src={featuredNews[currentIndex].thumbnail}
                                        alt={featuredNews[currentIndex].title}
                                        className="w-full h-full object-cover opacity-40 group-hover:opacity-50 transition-opacity duration-300"
                                    />
                                )}
                            </div>

                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                            {/* Content */}
                            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    <span className="inline-block bg-purple-600 dark:bg-purple-500/80 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold text-white mb-4">
                                        🔥 Featured
                                    </span>
                                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 line-clamp-2">
                                        {featuredNews[currentIndex].title}
                                    </h2>
                                    <p className="text-gray-200 text-lg mb-6 line-clamp-2 max-w-3xl">
                                        {featuredNews[currentIndex].summary}
                                    </p>
                                    <div className="flex items-center gap-4">
                                        <span className="text-purple-200 dark:text-purple-300 font-medium">{featuredNews[currentIndex].source}</span>
                                        <span className="text-gray-300">•</span>
                                        <span className="text-gray-300">Latest AI News</span>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </Link>
                </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <button
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 dark:bg-white/10 hover:bg-white/30 dark:hover:bg-white/20 backdrop-blur-md p-3 rounded-full transition-all duration-200 z-10"
                aria-label="Previous"
            >
                <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 dark:bg-white/10 hover:bg-white/30 dark:hover:bg-white/20 backdrop-blur-md p-3 rounded-full transition-all duration-200 z-10"
                aria-label="Next"
            >
                <ChevronRight className="w-6 h-6 text-white" />
            </button>

            {/* Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {featuredNews.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`h-2 rounded-full transition-all duration-300 ${index === currentIndex ? 'w-8 bg-white' : 'w-2 bg-white/50'
                            }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
