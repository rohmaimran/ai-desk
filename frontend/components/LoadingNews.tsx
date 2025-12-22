export default function LoadingNews() {
    return (
        <div className="space-y-12">
            {/* Carousel Loading */}
            <div className="w-full h-[400px] bg-gray-200 dark:bg-white/5 animate-pulse rounded-2xl border border-gray-300 dark:border-white/10" />

            {/* Grid Loading */}
            <div className="space-y-6">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gray-300 dark:bg-white/10 rounded-full animate-pulse" />
                    <div className="w-48 h-8 bg-gray-300 dark:bg-white/10 rounded animate-pulse" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl h-[300px] animate-pulse" />
                    ))}
                </div>
            </div>
        </div>
    );
}
