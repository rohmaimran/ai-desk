'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sparkles, FolderTree } from 'lucide-react';
import CategoryDrawer from './CategoryDrawer';

export default function Navigation() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMounted(true);
    }, []);

    const navLinks = [
        { href: '/', label: 'Home' },
        { href: '/search', label: 'Search' },
        { href: '/about', label: 'About' },
        { href: '/contact', label: 'Contact' },
        { href: '/reviews', label: 'Reviews' },
    ];

    const isActive = (href: string) => {
        if (!mounted) return false;
        if (href === '/') {
            return pathname === '/';
        }
        return pathname?.startsWith(href);
    };

    return (
        <>
            <nav className="relative z-50 dark:bg-black/20 border-b dark:border-white/10 shadow-lg transition-colors">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2 dark:text-white dark:hover:text-purple-300 transition-colors">
                            <Sparkles className="w-6 h-6 dark:text-purple-400" />
                            <span className="text-xl font-bold">AI News Hub</span>
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`px-3 py-2 rounded-lg transition-colors ${
                                        isActive(link.href)
                                            ? 'dark:text-purple-400 dark:bg-purple-500/20 font-semibold'
                                            : 'dark:text-gray-300 dark:hover:text-white dark:hover:bg-white/10'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <button
                                onClick={() => setCategoryDrawerOpen(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg dark:bg-purple-600 dark:hover:bg-purple-500 text-white transition-colors"
                            >
                                <FolderTree className="w-4 h-4" />
                                Categories
                            </button>
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden flex items-center gap-2">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="dark:text-white p-2"
                                aria-label="Toggle menu"
                            >
                                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {mobileMenuOpen && (
                        <div className="md:hidden py-4 space-y-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`block px-4 py-2 rounded-lg transition-colors ${
                                        isActive(link.href)
                                            ? 'dark:text-purple-400 dark:bg-purple-500/20 font-semibold'
                                            : 'dark:text-gray-300 dark:hover:text-white dark:hover:bg-white/10'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <button
                                onClick={() => {
                                    setCategoryDrawerOpen(true);
                                    setMobileMenuOpen(false);
                                }}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg dark:hover:bg-purple-500 text-white transition-colors"
                            >
                                <FolderTree className="w-4 h-4" />
                                Categories
                            </button>
                        </div>
                    )}
                </div>
            </nav>

            {/* Category Drawer */}
            <CategoryDrawer isOpen={categoryDrawerOpen} onClose={() => setCategoryDrawerOpen(false)} />
        </>
    );
}

