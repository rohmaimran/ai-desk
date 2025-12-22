export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-900 dark:from-slate-900 dark:to-indigo-900">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-white mb-4">404</h1>
                <p className="text-xl text-gray-300 mb-8">News article not found</p>
                <a
                    href="/"
                    className="inline-block bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-full text-white font-semibold transition-colors"
                >
                    Back to Home
                </a>
            </div>
        </div>
    );
}
