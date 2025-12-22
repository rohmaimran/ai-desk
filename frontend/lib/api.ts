import { NewsItem, Category, Review, ContactSubmission, AboutContent } from '@/types/news';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export type NewsResponse = {
    news: NewsItem[];
    error: string | null;
};

export async function getAllNews(): Promise<NewsResponse> {
    try {
        console.log(`Fetching news from: ${API_BASE_URL}/news`);
        
        // Create AbortController for timeout (10 seconds should be enough for cached data)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        try {
            const response = await fetch(`${API_BASE_URL}/news`, {
                cache: 'no-store',
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`Failed to fetch news: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            return { news: data, error: null };
        } catch (fetchError: any) {
            clearTimeout(timeoutId);
            if (fetchError.name === 'AbortError') {
                // Timeout occurred - return empty array instead of throwing
                // This means backend is still fetching news in background
                console.warn('Request timeout: Backend is still fetching news. Returning empty array.');
                return { 
                    news: [], 
                    error: 'News is being fetched in the background. Please refresh the page in a moment.' 
                };
            }
            // For other errors, return empty array with error message
            console.error('Error fetching news:', fetchError);
            return { 
                news: [], 
                error: fetchError instanceof Error ? fetchError.message : 'Failed to fetch news. Make sure the backend is running.' 
            };
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        return { 
            news: [], 
            error: error instanceof Error ? error.message : 'Unknown error occurred. Make sure the backend is running at http://127.0.0.1:8000' 
        };
    }
}

export async function getNewsById(id: string): Promise<NewsItem | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/news/${id}`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching news by ID:', error);
        return null;
    }
}

export async function getNewsByCategory(category: string): Promise<NewsItem[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/news/category/${encodeURIComponent(category)}`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            return [];
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching news by category:', error);
        return [];
    }
}

export async function getCategories(): Promise<Category[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            return [];
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
}

export async function getReviews(approvedOnly: boolean = true): Promise<Review[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/reviews?approved_only=${approvedOnly}`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            return [];
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching reviews:', error);
        return [];
    }
}

export async function submitReview(review: { name: string; email: string; rating: number; comment: string }): Promise<Review | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(review),
        });

        if (!response.ok) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('Error submitting review:', error);
        return null;
    }
}

export async function submitContact(contact: { name: string; email: string; subject?: string; message: string }): Promise<ContactSubmission | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contact),
        });

        if (!response.ok) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('Error submitting contact form:', error);
        return null;
    }
}

export async function getAbout(): Promise<AboutContent | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/about`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching about content:', error);
        return null;
    }
}
