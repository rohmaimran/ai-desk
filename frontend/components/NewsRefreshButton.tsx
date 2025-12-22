'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export default function NewsRefreshButton() {
    const [refreshing, setRefreshing] = useState(false);
    const router = useRouter();

    const handleRefresh = async () => {
        setRefreshing(true);
        
        try {
            // Trigger backend refresh (this starts background fetch)
            console.log('Triggering news refresh...');
            const refreshResponse = await fetch(`${API_BASE_URL}/news/refresh`, {
                method: 'POST',
            });
            
            if (!refreshResponse.ok) {
                throw new Error('Failed to trigger refresh');
            }
            
            console.log('Refresh triggered, waiting for news to be fetched...');
            
            // Poll for news updates - wait up to 2 minutes
            let attempts = 0;
            const maxAttempts = 24; // 24 * 5 seconds = 2 minutes
            
            const checkForNews = setInterval(async () => {
                attempts++;
                
                try {
                    const statusResponse = await fetch(`${API_BASE_URL}/news/status`, {
                        cache: 'no-store',
                    });
                    
                    if (statusResponse.ok) {
                        const status = await statusResponse.json();
                        
                        // If we have news, refresh the page
                        if (status.total_items > 0) {
                            console.log(`News available! Found ${status.total_items} items. Refreshing page...`);
                            clearInterval(checkForNews);
                            setRefreshing(false);
                            router.refresh();
                            return;
                        }
                    }
                    
                    // If max attempts reached, refresh anyway
                    if (attempts >= maxAttempts) {
                        console.log('Max wait time reached. Refreshing page...');
                        clearInterval(checkForNews);
                        setRefreshing(false);
                        router.refresh();
                    }
                } catch (error) {
                    console.error('Error checking news status:', error);
                    if (attempts >= maxAttempts) {
                        clearInterval(checkForNews);
                        setRefreshing(false);
                        router.refresh();
                    }
                }
            }, 5000); // Check every 5 seconds
            
        } catch (error) {
            console.error('Error triggering refresh:', error);
            setRefreshing(false);
            // Still refresh the page to show current state
            router.refresh();
        }
    };

    return (
        <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 disabled:opacity-50 text-white rounded-lg transition-colors"
            aria-label="Refresh news"
        >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh News'}
        </button>
    );
}

