import Scene from '@/components/Scene';
import ContactForm from '@/components/ContactForm';
import { Mail, MessageSquare, Send } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function ContactPage() {
    return (
        <main className="min-h-screen relative">
            <Scene />

            <div className="relative z-10">
                <div className="max-w-4xl mx-auto px-4 md:px-8 py-16">
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <MessageSquare className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                            <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white drop-shadow-sm">Contact Us</h1>
                        </div>
                        <p className="text-gray-900 dark:text-gray-300 text-lg font-medium drop-shadow-sm">
                            Have a question or feedback? We'd love to hear from you!
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Contact Info */}
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-gray-200 dark:border-white/20 shadow-lg">
                                <Mail className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-4" />
                                <h3 className="text-xl font-bold text-black dark:text-white mb-2 drop-shadow-sm">Get in Touch</h3>
                                <p className="text-gray-800 dark:text-gray-300">
                                    Fill out the form and we'll get back to you as soon as possible.
                                </p>
                            </div>

                            <div className="bg-white dark:bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-gray-200 dark:border-white/20 shadow-lg">
                                <Send className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-4" />
                                <h3 className="text-xl font-bold text-black dark:text-white mb-2 drop-shadow-sm">Response Time</h3>
                                <p className="text-gray-700 dark:text-gray-300">
                                    We typically respond within 24-48 hours.
                                </p>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div>
                            <ContactForm />
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

