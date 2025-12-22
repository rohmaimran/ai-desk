'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

interface NewsStatus {
    total_items: number;
    sources: string[];
    has_fallback_data: boolean;
    likely_real_data: boolean;
    latest_timestamp?: string;
}

export default function NewsPolling() {
    const router = useRouter();
    const lastNewsCountRef = useRef<number | null>(null);
    const lastTimestampRef = useRef<string | null>(null);
    const hasRefreshedRef = useRef(false);

    useEffect(() => {
        // Initial check - get current news count
        const checkInitialNews = async () => {
            let timeoutId: NodeJS.Timeout | null = null;
            const controller = new AbortController();
            
            try {
                timeoutId = setTimeout(() => {
                    if (!controller.signal.aborted) {
                        controller.abort();
                    }
                }, 5000); // 5 second timeout
                
                const response = await fetch(`${API_BASE_URL}/news/status`, {
                    cache: 'no-store',
                    signal: controller.signal,
                });
                
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }
                if (response.ok) {
                    const status: NewsStatus = await response.json();
                    console.log(`[NewsPolling] Initial check: ${status.total_items} items, timestamp: ${status.latest_timestamp || 'none'}`);
                    lastNewsCountRef.current = status.total_items;
                    lastTimestampRef.current = status.latest_timestamp || null;
                    
                    // If we already have news on initial load, mark as refreshed
                    if (status.total_items > 0) {
                        hasRefreshedRef.current = true;
                        console.log(`[NewsPolling] News already available on load`);
                    }
                } else {
                    console.warn(`[NewsPolling] Initial status check returned ${response.status}`);
                }
            } catch (error: any) {
                // Clean up timeout if still active
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }
                
                // Handle errors gracefully - don't break the component
                if (error.name === 'AbortError' || error.name === 'TimeoutError') {
                    console.warn('[NewsPolling] Initial check timeout. Will retry on next poll.');
                } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
                    console.warn('[NewsPolling] Initial check network error. Backend may be unavailable. Will retry on next poll.');
                } else {
                    console.error('[NewsPolling] Error checking initial news status:', error);
                }
            }
        };

        checkInitialNews();

        // Poll for news updates every 5 seconds (more frequent for better responsiveness)
        const pollInterval = setInterval(async () => {
            let timeoutId: NodeJS.Timeout | null = null;
            const controller = new AbortController();
            
            try {
                timeoutId = setTimeout(() => {
                    if (!controller.signal.aborted) {
                        controller.abort();
                    }
                }, 5000); // 5 second timeout
                
                const response = await fetch(`${API_BASE_URL}/news/status`, {
                    cache: 'no-store',
                    signal: controller.signal,
                });
                
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }
                
                if (response.ok) {
                    const status: NewsStatus = await response.json();
                    const currentCount = status.total_items;
                    const currentTimestamp = status.latest_timestamp || null;
                    
                    // Check if news count changed or timestamp changed
                    const countChanged = lastNewsCountRef.current !== null && 
                                        currentCount !== lastNewsCountRef.current;
                    const timestampChanged = lastTimestampRef.current !== null && 
                                            currentTimestamp !== null &&
                                            currentTimestamp !== lastTimestampRef.current;
                    
                    // Debug logging
                    if (currentCount !== lastNewsCountRef.current || timestampChanged) {
                        console.log(`[NewsPolling] Status check: count=${currentCount} (was ${lastNewsCountRef.current}), timestamp changed=${timestampChanged}`);
                    }
                    
                    // If we have news
                    if (currentCount > 0) {
                        // If count changed (0 -> N or N -> M), refresh
                        if (countChanged) {
                            console.log(`[NewsPolling] ✅ News count changed from ${lastNewsCountRef.current} to ${currentCount}. Refreshing page...`);
                            lastNewsCountRef.current = currentCount;
                            lastTimestampRef.current = currentTimestamp;
                            hasRefreshedRef.current = true;
                            router.refresh();
                        }
                        // If timestamp changed (same count but new content), refresh
                        else if (timestampChanged && lastNewsCountRef.current === currentCount && currentCount > 0) {
                            console.log(`[NewsPolling] ✅ News timestamp changed (new content). Refreshing page...`);
                            lastNewsCountRef.current = currentCount;
                            lastTimestampRef.current = currentTimestamp;
                            hasRefreshedRef.current = true;
                            router.refresh();
                        }
                        // First time we see news (was 0, now > 0)
                        else if (lastNewsCountRef.current === 0 && currentCount > 0) {
                            console.log(`[NewsPolling] ✅ News available for first time! Found ${currentCount} items. Refreshing page...`);
                            lastNewsCountRef.current = currentCount;
                            lastTimestampRef.current = currentTimestamp;
                            hasRefreshedRef.current = true;
                            router.refresh();
                        }
                        // If we haven't refreshed yet and have news, refresh once
                        else if (!hasRefreshedRef.current && currentCount > 0) {
                            console.log(`[NewsPolling] ✅ Initial news detected: ${currentCount} items. Refreshing page...`);
                            lastNewsCountRef.current = currentCount;
                            lastTimestampRef.current = currentTimestamp;
                            hasRefreshedRef.current = true;
                            router.refresh();
                        }
                    } else {
                        // Update refs even if no news yet
                        if (lastNewsCountRef.current !== currentCount) {
                            lastNewsCountRef.current = currentCount;
                            lastTimestampRef.current = currentTimestamp;
                        }
                    }
                } else {
                    // Response not OK - log but don't break polling
                    console.warn(`[NewsPolling] Status endpoint returned ${response.status}. Will retry on next poll.`);
                }
            } catch (error: any) {
                // Clean up timeout if still active
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }
                
                // Handle different types of errors gracefully
                if (error.name === 'AbortError' || error.name === 'TimeoutError') {
                    console.warn('[NewsPolling] Request timeout. Will retry on next poll.');
                } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
                    console.warn('[NewsPolling] Network error. Backend may be unavailable. Will retry on next poll.');
                } else {
                    console.error('[NewsPolling] Error polling for news updates:', error);
                }
                // Don't break the polling interval - continue polling
            }
        }, 5000); // Poll every 5 seconds (more frequent)

        return () => clearInterval(pollInterval);
    }, [router]);

    // This component doesn't render anything visible
    return null;
}

