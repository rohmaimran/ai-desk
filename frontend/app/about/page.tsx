import Scene from '@/components/Scene';
import { getAbout } from '@/lib/api';
import { Sparkles, Target, Zap, Shield, Globe } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AboutPage() {
    const about = await getAbout();

    return (
        <main className="min-h-screen relative">
            <Scene />

            <div className="relative z-10">
                <div className="max-w-4xl mx-auto px-4 md:px-8 py-16">
                    <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-12 border border-gray-200 dark:border-white/20 shadow-xl">
                        <div className="flex items-center gap-3 mb-8">
                            <Sparkles className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                            <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white drop-shadow-sm">
                                {about?.title || 'About AI News Hub'}
                            </h1>
                        </div>

                        <div className="space-y-6 text-gray-900 dark:text-gray-300 text-lg leading-relaxed">
                            <p className="text-xl text-black dark:text-white font-medium drop-shadow-sm">
                                {about?.description || 'Your comprehensive source for AI news and insights.'}
                            </p>

                            <div className="mt-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                    <h2 className="text-2xl font-bold text-black dark:text-white drop-shadow-sm">Our Mission</h2>
                                </div>
                                <p className="text-gray-900">{about?.mission || 'To provide authentic, verified AI news coverage.'}</p>
                            </div>

                            <div className="mt-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <Zap className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                    <h2 className="text-2xl font-bold text-black dark:text-white drop-shadow-sm">Technology</h2>
                                </div>
                                <p className="text-gray-900">{about?.technology || 'Built with cutting-edge AI and web technologies.'}</p>
                            </div>

                            <div className="mt-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                    <h2 className="text-2xl font-bold text-black dark:text-white drop-shadow-sm">Features</h2>
                                </div>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    {about?.features?.map((feature, index) => (
                                        <li key={index}>{feature}</li>
                                    )) || (
                                        <>
                                            <li>Real-time AI news aggregation</li>
                                            <li>Content verification and fact-checking</li>
                                            <li>Comprehensive article coverage</li>
                                            <li>SEO-optimized content</li>
                                        </>
                                    )}
                                </ul>
                            </div>

                            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-white/10">
                                <div className="flex items-center gap-2 mb-4">
                                    <Globe className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                    <h2 className="text-2xl font-bold text-black dark:text-white drop-shadow-sm">Stay Connected</h2>
                                </div>
                                <p>
                                    We're committed to bringing you the latest and most accurate AI news. 
                                    If you have questions or feedback, please{' '}
                                    <a href="/contact" className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 underline">
                                        contact us
                                    </a>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

