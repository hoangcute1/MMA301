// Favorites Context for sharing favorites state across screens

import { useFavorites } from '@/hooks/use-favorites';
import { Handbag } from '@/types';
import React, { createContext, ReactNode, useContext } from 'react';

interface FavoritesContextType {
    favorites: Handbag[];
    loading: boolean;
    addToFavorites: (handbag: Handbag) => Promise<boolean>;
    removeFromFavorites: (id: string) => Promise<boolean>;
    clearAllFavorites: () => Promise<boolean>;
    isFavorite: (id: string) => boolean;
    refreshFavorites: () => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

interface FavoritesProviderProps {
    children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
    const favoritesHook = useFavorites();

    return (
        <FavoritesContext.Provider value={favoritesHook}>
            {children}
        </FavoritesContext.Provider>
    );
};

export const useFavoritesContext = (): FavoritesContextType => {
    const context = useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error('useFavoritesContext must be used within a FavoritesProvider');
    }
    return context;
};
