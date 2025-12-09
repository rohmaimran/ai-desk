import { getAllNews } from '@/lib/api';
import Scene from '@/components/Scene';
import NewsCarousel from '@/components/NewsCarousel';
import NewsCard from '@/components/NewsCard';
import { Sparkles, TrendingUp } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  const news = await getAllNews();

  return (
    <main className="min-h-screen relative">
      {/* 3D Background */}
      <Scene />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="pt-8 pb-6 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-8 h-8 text-purple-400" />
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                AI News Hub
              </h1>
            </div>
            <p className="text-gray-300 text-lg ml-11">
              Stay updated with the latest artificial intelligence news and breakthroughs
            </p>
          </div>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 pb-16">
          {/* Featured Carousel */}
          {news.length > 0 && (
            <section className="mb-12">
              <NewsCarousel news={news} />
            </section>
          )}

          {/* Latest News Section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl md:text-3xl font-bold text-white">
                Latest News
              </h2>
            </div>

            {news.length === 0 ? (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 text-center border border-white/20">
                <p className="text-gray-300 text-lg">
                  Loading latest AI news... Please wait.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {news.map((item, index) => (
                  <NewsCard key={item.id} news={item} index={index} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/10 mt-16">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
            <div className="text-center text-gray-400">
              <p className="mb-2">Powered by OpenAI Agents & Next.js</p>
              <p className="text-sm">Updates automatically every hour</p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
