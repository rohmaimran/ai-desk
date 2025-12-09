import { NewsItem } from '@/types/news';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function getAllNews(): Promise<NewsItem[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/news`, {
            cache: 'no-store', // Always fetch fresh data
        });

        if (!response.ok) {
            throw new Error('Failed to fetch news');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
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
