export interface NewsItem {
    id: string;
    title: string;
    link: string;
    thumbnail: string | null;
    summary: string;
    content: string;
    source: string;
    category?: string | null;
    // SEO fields
    meta_title?: string | null;
    meta_description?: string | null;
    meta_image?: string | null;
    // Additional fields
    published_date?: string | null;
    scraped_content?: string | null;
}

export interface Category {
    name: string;
    slug: string;
    description?: string | null;
}

export interface Review {
    id: string;
    name: string;
    email: string;
    rating: number;
    comment: string;
    created_at: string;
    approved: boolean;
}

export interface ContactSubmission {
    id: string;
    name: string;
    email: string;
    subject?: string | null;
    message: string;
    created_at: string;
    responded: boolean;
}

export interface AboutContent {
    title: string;
    description: string;
    mission: string;
    technology: string;
    features: string[];
}
