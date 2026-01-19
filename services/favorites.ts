// AsyncStorage service for managing favorites

import { Handbag } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@handbag_favorites';

export const getFavorites = async (): Promise<Handbag[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
        console.error('Error getting favorites:', error);
        return [];
    }
};

export const addFavorite = async (handbag: Handbag): Promise<boolean> => {
    try {
        const favorites = await getFavorites();

        // Check if already exists
        const exists = favorites.some(fav => fav.id === handbag.id);
        if (exists) {
            return false;
        }

        const newFavorites = [...favorites, handbag];
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
        return true;
    } catch (error) {
        console.error('Error adding favorite:', error);
        return false;
    }
};

export const removeFavorite = async (id: string): Promise<boolean> => {
    try {
        const favorites = await getFavorites();
        const newFavorites = favorites.filter(fav => fav.id !== id);
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
        return true;
    } catch (error) {
        console.error('Error removing favorite:', error);
        return false;
    }
};

export const clearFavorites = async (): Promise<boolean> => {
    try {
        await AsyncStorage.removeItem(FAVORITES_KEY);
        return true;
    } catch (error) {
        console.error('Error clearing favorites:', error);
        return false;
    }
};

export const isFavorite = async (id: string): Promise<boolean> => {
    try {
        const favorites = await getFavorites();
        return favorites.some(fav => fav.id === id);
    } catch (error) {
        console.error('Error checking favorite:', error);
        return false;
    }
};
