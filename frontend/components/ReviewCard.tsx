'use client';

import { Review } from '@/types/news';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface ReviewCardProps {
    review: Review;
    index: number;
}

export default function ReviewCard({ review, index }: ReviewCardProps) {
    const stars = Array.from({ length: 5 }, (_, i) => i < review.rating);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-gray-200 dark:border-white/20 shadow-lg"
        >
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-black dark:text-white font-semibold text-lg mb-1">{review.name}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {new Date(review.created_at).toLocaleDateString()}
                    </p>
                </div>
                <div className="flex gap-1">
                    {stars.map((filled, i) => (
                        <Star
                            key={i}
                            className={`w-5 h-5 ${filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400 dark:text-gray-600'}`}
                        />
                    ))}
                </div>
            </div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{review.comment}</p>
        </motion.div>
    );
}

