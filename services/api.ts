// API service for fetching handbags from MockAPI

import { Feedback, Handbag } from '@/types';

const API_BASE_URL = 'https://696df309d7bacd2dd7151671.mockapi.io';

// In-memory cache for handbags
let handbagCache: Handbag[] | null = null;

export const fetchHandbags = async (): Promise<Handbag[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/handbags`);
        if (!response.ok) {
            throw new Error('Failed to fetch handbags');
        }
        const data = await response.json();
        // Add index-based IDs if not present
        const handbagsWithIds = data.map((item: Handbag, index: number) => ({
            ...item,
            id: item.id || String(index + 1),
        }));
        // Cache the data
        handbagCache = handbagsWithIds;
        return handbagsWithIds;
    } catch (error) {
        console.error('Error fetching handbags:', error);
        throw error;
    }
};

export const fetchHandbagById = async (id: string): Promise<Handbag | null> => {
    try {
        // First try to find in cache
        if (handbagCache) {
            const cached = handbagCache.find(h => h.id === id);
            if (cached) {
                return cached;
            }
        }

        // If not in cache, fetch all handbags first
        const allHandbags = await fetchHandbags();
        const handbag = allHandbags.find(h => h.id === id);

        if (handbag) {
            return handbag;
        }

        // Try by index (1-based)
        const index = parseInt(id, 10) - 1;
        if (index >= 0 && index < allHandbags.length) {
            return allHandbags[index];
        }

        return null;
    } catch (error) {
        console.error('Error fetching handbag:', error);
        return null;
    }
};

// Clear cache (call when needed)
export const clearHandbagCache = () => {
    handbagCache = null;
};

// Mock feedback data - in real app, this would come from API
export const generateMockFeedback = (handbagId: string): Feedback[] => {
    const names = ['Sarah M.', 'Jennifer L.', 'Emily R.', 'Amanda K.', 'Michelle T.', 'Lisa W.', 'Jessica P.'];
    const comments = [
        'Absolutely love this bag! The quality is amazing.',
        'Perfect size for everyday use. Highly recommend!',
        'Beautiful design, exactly as pictured.',
        'Great value for the price. Very satisfied.',
        'Stunning craftsmanship. Gets compliments everywhere!',
        'The leather is so soft and luxurious.',
        'Fast shipping and excellent packaging.',
        'My new favorite accessory!',
        'Exceeded my expectations in every way.',
        'Worth every penny. Premium quality!',
    ];

    // Use consistent random based on handbagId for repeatability
    const seed = handbagId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const pseudoRandom = (n: number) => ((seed * (n + 1) * 9301 + 49297) % 233280) / 233280;

    const feedbackCount = Math.floor(pseudoRandom(0) * 5) + 3; // 3-7 feedbacks
    const feedbacks: Feedback[] = [];

    for (let i = 0; i < feedbackCount; i++) {
        feedbacks.push({
            id: `feedback-${handbagId}-${i}`,
            handbagId,
            userId: `user-${i}`,
            userName: names[Math.floor(pseudoRandom(i * 2) * names.length)],
            rating: Math.floor(pseudoRandom(i * 3) * 3) + 3, // 3-5 stars
            comment: comments[Math.floor(pseudoRandom(i * 5) * comments.length)],
            createdAt: new Date(Date.now() - pseudoRandom(i * 7) * 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
    }

    return feedbacks;
};
