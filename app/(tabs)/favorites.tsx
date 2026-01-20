// Favorites Screen - Premium design with animations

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
import Animated, {
    FadeInDown,
    FadeInUp,
    FadeOut,
    Layout,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import { EmptyState } from '@/components/empty-state';
import { HandbagCard } from '@/components/handbag-card';
import { LoadingIndicator } from '@/components/loading-indicator';
import { SearchBar } from '@/components/search-bar';
import { useFavoritesContext } from '@/context/favorites-context';
import { Handbag } from '@/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ClearButton: React.FC<{ onPress: () => void }> = ({ onPress }) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
        scale.value = withSpring(0.92, { damping: 15, stiffness: 400 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    };

    return (
        <AnimatedPressable
            style={[styles.clearButton, animatedStyle]}
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <Ionicons name="trash-outline" size={16} color="#ff6b6b" />
            <Text style={styles.clearButtonText}>Clear All</Text>
        </AnimatedPressable>
    );
};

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
            '🗑️ Clear All Favorites',
            'This will remove all items from your favorites. Are you sure?',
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

    const renderItem = ({ item, index }: { item: Handbag; index: number }) => (
        <Animated.View
            entering={FadeInDown.delay(index * 50).duration(400).springify()}
            exiting={FadeOut.duration(300)}
            layout={Layout.springify()}
        >
            <HandbagCard
                handbag={item}
                isFavorite={isFavorite(item.id)}
                onPress={() => handlePressHandbag(item)}
                onToggleFavorite={() => handleToggleFavorite(item)}
                index={index}
            />
        </Animated.View>
    );

    if (loading) {
        return (
            <View style={styles.container}>
                <LoadingIndicator text="Loading favorites..." />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                {/* Header */}
                <Animated.View
                    style={styles.header}
                    entering={FadeInUp.duration(600).springify()}
                >
                    <View style={styles.headerTop}>
                        <View>
                            <Text style={styles.title}>Favorites</Text>
                            <View style={styles.countRow}>
                                <Ionicons name="heart" size={14} color="#ff6b6b" />
                                <Text style={styles.subtitle}>
                                    {favorites.length} {favorites.length === 1 ? 'item' : 'items'} saved
                                </Text>
                            </View>
                        </View>
                        {favorites.length > 0 && <ClearButton onPress={handleClearAll} />}
                    </View>
                </Animated.View>

                {/* Search Bar */}
                {favorites.length > 0 && (
                    <Animated.View entering={FadeInUp.delay(100).duration(500).springify()}>
                        <SearchBar
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Search your favorites..."
                        />
                    </Animated.View>
                )}

                {/* Favorites Grid */}
                {favorites.length === 0 ? (
                    <Animated.View
                        style={styles.emptyContainer}
                        entering={FadeInUp.delay(200).duration(600).springify()}
                    >
                        <View style={styles.emptyIconContainer}>
                            <Ionicons name="heart-outline" size={80} color="#ddd" />
                        </View>
                        <Text style={styles.emptyTitle}>No favorites yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Browse our collection and tap the heart{'\n'}icon to save your favorites
                        </Text>
                        <Pressable
                            style={styles.exploreButton}
                            onPress={() => router.push('/')}
                        >
                            <Text style={styles.exploreButtonText}>Explore Collection</Text>
                            <Ionicons name="arrow-forward" size={18} color="#fff" />
                        </Pressable>
                    </Animated.View>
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9ff',
    },
    safeArea: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: '#1a1a2e',
        letterSpacing: -0.5,
    },
    countRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
    },
    clearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#ffe0e0',
        shadowColor: '#ff6b6b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    clearButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#ff6b6b',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 120,
        paddingTop: 8,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingBottom: 80,
    },
    emptyIconContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: '#f8f8ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1a1a2e',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    exploreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#6366f1',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 16,
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 6,
    },
    exploreButtonText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#fff',
    },
});
