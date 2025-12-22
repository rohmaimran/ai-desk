import Scene from '@/components/Scene';
import ReviewCard from '@/components/ReviewCard';
import ReviewForm from '@/components/ReviewForm';
import { getReviews } from '@/lib/api';
import { Star, MessageSquare } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ReviewsPage() {
    const reviews = await getReviews(true);

    return (
        <main className="min-h-screen relative">
            <Scene />

            <div className="relative z-10">
                <div className="max-w-6xl mx-auto px-4 md:px-8 py-16">
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <Star className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                            <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white drop-shadow-sm">Customer Reviews</h1>
                        </div>
                        <p className="text-gray-900 dark:text-gray-300 text-lg font-medium drop-shadow-sm">
                            See what our readers are saying about AI News Hub
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8 mb-12">
                        {/* Review Form */}
                        <div className="lg:col-span-1">
                            <ReviewForm />
                        </div>

                        {/* Reviews List */}
                        <div className="lg:col-span-2">
                            {reviews.length === 0 ? (
                                <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-12 text-center border border-gray-200 dark:border-white/20 shadow-lg">
                                    <MessageSquare className="w-16 h-16 text-gray-500 dark:text-gray-500 mx-auto mb-4" />
                                    <p className="text-gray-700 dark:text-gray-400 text-lg">No reviews yet. Be the first to review!</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {reviews.map((review, index) => (
                                        <ReviewCard key={review.id} review={review} index={index} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

