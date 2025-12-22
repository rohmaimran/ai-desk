'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AutoRefreshNewsProps {
    interval?: number; // Refresh interval in milliseconds (default: 5 minutes)
}

export default function AutoRefreshNews({ interval = 300000 }: AutoRefreshNewsProps) {
    const router = useRouter();

    useEffect(() => {
        // Auto-refresh news every 5 minutes (or custom interval)
        const refreshInterval = setInterval(() => {
            console.log('Auto-refreshing news...');
            router.refresh();
        }, interval);

        return () => clearInterval(refreshInterval);
    }, [router, interval]);

    return null; // This component doesn't render anything
}

