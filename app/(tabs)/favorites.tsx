// Favorites Screen - List of saved favorite handbags

import { EmptyState } from '@/components/empty-state';
import { HandbagCard } from '@/components/handbag-card';
import { LoadingIndicator } from '@/components/loading-indicator';
import { SearchBar } from '@/components/search-bar';
import { useFavoritesContext } from '@/context/favorites-context';
import { Handbag } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function FavoritesScreen() {
    const router = useRouter();
    const {
        favorites,
        loading,
        removeFromFavorites,
        clearAllFavorites,
        isFavorite,
    } = useFavoritesContext();

    const [searchQuery, setSearchQuery] = useState('');

    // Filter favorites by search query
    const filteredFavorites = useMemo(() => {
        if (!searchQuery.trim()) {
            return favorites;
        }

        const query = searchQuery.toLowerCase();
        return favorites.filter(hb =>
            hb.handbagName.toLowerCase().includes(query) ||
            hb.brand.toLowerCase().includes(query) ||
            hb.category.toLowerCase().includes(query)
        );
    }, [favorites, searchQuery]);

    const handleToggleFavorite = async (handbag: Handbag) => {
        await removeFromFavorites(handbag.id);
    };

    const handlePressHandbag = (handbag: Handbag) => {
        router.push(`/detail/${handbag.id}`);
    };

    const handleClearAll = () => {
        if (favorites.length === 0) return;

        Alert.alert(
            'Clear All Favorites',
            'Are you sure you want to remove all favorites? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        await clearAllFavorites();
                    },
                },
            ]
        );
    };

    const renderItem = ({ item }: { item: Handbag }) => (
        <HandbagCard
            handbag={item}
            isFavorite={isFavorite(item.id)}
            onPress={() => handlePressHandbag(item)}
            onToggleFavorite={() => handleToggleFavorite(item)}
        />
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <LoadingIndicator text="Loading favorites..." />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Favorites</Text>
                    <Text style={styles.subtitle}>
                        {favorites.length} {favorites.length === 1 ? 'item' : 'items'} saved
                    </Text>
                </View>
                {favorites.length > 0 && (
                    <Pressable style={styles.clearButton} onPress={handleClearAll}>
                        <Ionicons name="trash-outline" size={20} color="#e74c3c" />
                        <Text style={styles.clearButtonText}>Clear All</Text>
                    </Pressable>
                )}
            </View>

            {/* Search Bar */}
            {favorites.length > 0 && (
                <SearchBar
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search favorites..."
                />
            )}

            {/* Favorites Grid */}
            {favorites.length === 0 ? (
                <EmptyState
                    icon="heart-outline"
                    title="No favorites yet"
                    subtitle="Browse our collection and tap the heart icon to save your favorites"
                />
            ) : filteredFavorites.length === 0 ? (
                <EmptyState
                    icon="search-outline"
                    title="No matching favorites"
                    subtitle="Try a different search term"
                />
            ) : (
                <FlatList
                    data={filteredFavorites}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fafafa',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 8,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    clearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#fff',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e74c3c',
    },
    clearButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#e74c3c',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
});
