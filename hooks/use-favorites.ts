// Custom hook for managing favorites state

import * as FavoritesService from '@/services/favorites';
import { Handbag } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export const useFavorites = () => {
    const [favorites, setFavorites] = useState<Handbag[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    const loadFavorites = useCallback(async () => {
        setLoading(true);
        try {
            const data = await FavoritesService.getFavorites();
            setFavorites(data);
        } catch (error) {
            console.error('Error loading favorites:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadFavorites();
    }, [loadFavorites, refreshKey]);

    const addToFavorites = useCallback(async (handbag: Handbag): Promise<boolean> => {
        const success = await FavoritesService.addFavorite(handbag);
        if (success) {
            setFavorites(prev => [...prev, handbag]);
        }
        return success;
    }, []);

    const removeFromFavorites = useCallback(async (id: string): Promise<boolean> => {
        const success = await FavoritesService.removeFavorite(id);
        if (success) {
            setFavorites(prev => prev.filter(fav => fav.id !== id));
        }
        return success;
    }, []);

    const clearAllFavorites = useCallback(async (): Promise<boolean> => {
        const success = await FavoritesService.clearFavorites();
        if (success) {
            setFavorites([]);
        }
        return success;
    }, []);

    const isFavorite = useCallback((id: string): boolean => {
        return favorites.some(fav => fav.id === id);
    }, [favorites]);

    const refreshFavorites = useCallback(() => {
        setRefreshKey(prev => prev + 1);
    }, []);

    return {
        favorites,
        loading,
        addToFavorites,
        removeFromFavorites,
        clearAllFavorites,
        isFavorite,
        refreshFavorites,
    };
};
