'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Category } from '@/types/news';
import { getCategories } from '@/lib/api';

interface CategoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CategoryDrawer({ isOpen, onClose }: CategoryDrawerProps) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            loadCategories();
        }
    }, [isOpen]);

    async function loadCategories() {
        setLoading(true);
        try {
            const cats = await getCategories();
            setCategories(cats);
        } catch (error) {
            console.error('Error loading categories:', error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 bottom-0 w-80 bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:to-indigo-900 border-r border-gray-200 dark:border-white/10 z-50 overflow-y-auto shadow-xl"
                    >
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-black dark:text-white">Categories</h2>
                                <button
                                    onClick={onClose}
                                    className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors p-2"
                                    aria-label="Close drawer"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Categories List */}
                            {loading ? (
                                <div className="space-y-3">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <div key={i} className="h-12 bg-gray-100 dark:bg-white/10 rounded-lg animate-pulse" />
                                    ))}
                                </div>
                            ) : categories.length === 0 ? (
                                <p className="text-gray-700 dark:text-gray-400">No categories available</p>
                            ) : (
                                <div className="space-y-2">
                                    {categories.map((category) => (
                                        <Link
                                            key={category.slug}
                                            href={`/news/category/${category.slug}`}
                                            onClick={onClose}
                                            className="block px-4 py-3 bg-gray-50 dark:bg-white/10 hover:bg-gray-100 dark:hover:bg-white/20 rounded-lg transition-colors border border-gray-200 dark:border-white/10"
                                        >
                                            <h3 className="text-black dark:text-white font-semibold mb-1">{category.name}</h3>
                                            {category.description && (
                                                <p className="text-gray-700 dark:text-gray-400 text-sm">{category.description}</p>
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

