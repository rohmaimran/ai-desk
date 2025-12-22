'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { submitReview } from '@/lib/api';

export default function ReviewForm({ onSuccess }: { onSuccess?: () => void }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        rating: 0,
        comment: '',
    });
    const [hoveredRating, setHoveredRating] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (formData.rating === 0) {
            setError('Please select a rating');
            return;
        }

        if (!formData.name || !formData.email || !formData.comment) {
            setError('Please fill in all fields');
            return;
        }

        setSubmitting(true);
        try {
            const result = await submitReview(formData);
            if (result) {
                setSuccess(true);
                setFormData({ name: '', email: '', rating: 0, comment: '' });
                if (onSuccess) {
                    onSuccess();
                }
            } else {
                setError('Failed to submit review. Please try again.');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-gray-200 dark:border-white/20 shadow-lg">
            <h3 className="text-2xl font-bold text-black dark:text-white mb-6">Write a Review</h3>

            {error && (
                <div className="mb-4 p-4 bg-red-50 dark:bg-red-500/20 border border-red-200 dark:border-red-500/50 rounded-lg text-red-700 dark:text-red-300">
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-4 p-4 bg-green-50 dark:bg-green-500/20 border border-green-200 dark:border-green-500/50 rounded-lg text-green-700 dark:text-green-300">
                    Thank you for your review! It has been submitted successfully.
                </div>
            )}

            <div className="space-y-4">
                <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Name</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:border-purple-500 dark:focus:border-purple-500"
                        placeholder="Your name"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Email</label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:border-purple-500 dark:focus:border-purple-500"
                        placeholder="your@email.com"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Rating</label>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                                key={rating}
                                type="button"
                                onClick={() => setFormData({ ...formData, rating })}
                                onMouseEnter={() => setHoveredRating(rating)}
                                onMouseLeave={() => setHoveredRating(0)}
                                className="p-1"
                            >
                                <Star
                                    className={`w-8 h-8 transition-colors ${
                                        rating <= (hoveredRating || formData.rating)
                                            ? 'text-yellow-400 fill-yellow-400'
                                            : 'text-gray-400 dark:text-gray-600'
                                    }`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-2">Comment</label>
                    <textarea
                        value={formData.comment}
                        onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:border-purple-500 dark:focus:border-purple-500 resize-none"
                        placeholder="Share your thoughts..."
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 dark:hover:from-purple-500 dark:hover:to-indigo-500 rounded-lg text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
            </div>
        </form>
    );
}

