// Detail Screen - Full handbag info with feedback/ratings

import { LoadingIndicator } from '@/components/loading-indicator';
import { StarRating } from '@/components/star-rating';
import { useFavoritesContext } from '@/context/favorites-context';
import { fetchHandbagById, generateMockFeedback } from '@/services/api';
import { Feedback, Handbag } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function DetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { isFavorite, addToFavorites, removeFromFavorites } = useFavoritesContext();

    const [handbag, setHandbag] = useState<Handbag | null>(null);
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRatingFilter, setSelectedRatingFilter] = useState<number | null>(null);

    useEffect(() => {
        const loadData = async () => {
            if (!id) return;

            try {
                const data = await fetchHandbagById(id);
                if (data) {
                    setHandbag(data);
                    setFeedback(generateMockFeedback(id));
                }
            } catch (error) {
                console.error('Error loading handbag:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const handleToggleFavorite = async () => {
        if (!handbag) return;

        if (isFavorite(handbag.id)) {
            await removeFromFavorites(handbag.id);
        } else {
            await addToFavorites(handbag);
        }
    };

    // Calculate rating statistics
    const ratingStats = useMemo(() => {
        const stats: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        feedback.forEach(f => {
            stats[f.rating] = (stats[f.rating] || 0) + 1;
        });

        const total = feedback.length;
        const average = total > 0
            ? feedback.reduce((sum, f) => sum + f.rating, 0) / total
            : 0;

        return { stats, total, average };
    }, [feedback]);

    // Filter feedback by selected rating
    const filteredFeedback = useMemo(() => {
        if (selectedRatingFilter === null) {
            return feedback;
        }
        return feedback.filter(f => f.rating === selectedRatingFilter);
    }, [feedback, selectedRatingFilter]);

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <LoadingIndicator text="Loading details..." />
            </SafeAreaView>
        );
    }

    if (!handbag) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Handbag not found</Text>
                    <Pressable onPress={() => router.back()}>
                        <Text style={styles.backLink}>Go back</Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        );
    }

    const discountPrice = handbag.cost * (1 - handbag.percentOff);
    const percentOff = Math.round(handbag.percentOff * 100);
    const isItemFavorite = isFavorite(handbag.id);

    return (
        <>
            <Stack.Screen
                options={{
                    title: '',
                    headerTransparent: true,
                    headerLeft: () => (
                        <Pressable onPress={() => router.back()} style={styles.headerButton}>
                            <Ionicons name="arrow-back" size={24} color="#1a1a2e" />
                        </Pressable>
                    ),
                    headerRight: () => (
                        <Pressable onPress={handleToggleFavorite} style={styles.headerButton}>
                            <Ionicons
                                name={isItemFavorite ? 'heart' : 'heart-outline'}
                                size={24}
                                color={isItemFavorite ? '#e74c3c' : '#1a1a2e'}
                            />
                        </Pressable>
                    ),
                }}
            />
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                {/* Image */}
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: handbag.uri }}
                        style={styles.image}
                        contentFit="cover"
                        transition={300}
                    />
                    {percentOff > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-{percentOff}%</Text>
                        </View>
                    )}
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {/* Brand & Gender */}
                    <View style={styles.brandRow}>
                        <Text style={styles.brand}>{handbag.brand}</Text>
                        <View style={styles.genderBadge}>
                            <Ionicons
                                name={handbag.gender ? 'female' : 'male'}
                                size={16}
                                color={handbag.gender ? '#e84393' : '#0984e3'}
                            />
                            <Text style={[styles.genderText, { color: handbag.gender ? '#e84393' : '#0984e3' }]}>
                                {handbag.gender ? 'Women' : 'Men'}
                            </Text>
                        </View>
                    </View>

                    {/* Name */}
                    <Text style={styles.name}>{handbag.handbagName}</Text>

                    {/* Category */}
                    <Text style={styles.category}>{handbag.category}</Text>

                    {/* Price */}
                    <View style={styles.priceContainer}>
                        <Text style={styles.discountPrice}>${discountPrice.toFixed(2)}</Text>
                        <Text style={styles.originalPrice}>${handbag.cost.toFixed(2)}</Text>
                        <View style={styles.saveBadge}>
                            <Text style={styles.saveText}>Save ${(handbag.cost - discountPrice).toFixed(2)}</Text>
                        </View>
                    </View>

                    {/* Colors */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Available Colors</Text>
                        <View style={styles.colorRow}>
                            {handbag.color.map((color, index) => (
                                <View key={index} style={styles.colorChip}>
                                    <Text style={styles.colorText}>{color}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider} />

                    {/* Ratings Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Customer Reviews</Text>

                        {/* Rating Overview */}
                        <View style={styles.ratingOverview}>
                            <View style={styles.ratingLeft}>
                                <Text style={styles.averageRating}>{ratingStats.average.toFixed(1)}</Text>
                                <StarRating rating={ratingStats.average} size={20} />
                                <Text style={styles.totalReviews}>{ratingStats.total} reviews</Text>
                            </View>

                            {/* Rating Distribution */}
                            <View style={styles.ratingDistribution}>
                                {[5, 4, 3, 2, 1].map((star) => (
                                    <Pressable
                                        key={star}
                                        style={[
                                            styles.ratingBar,
                                            selectedRatingFilter === star && styles.selectedRatingBar,
                                        ]}
                                        onPress={() => setSelectedRatingFilter(
                                            selectedRatingFilter === star ? null : star
                                        )}
                                    >
                                        <Text style={styles.starNum}>{star}</Text>
                                        <Ionicons name="star" size={12} color="#FFD700" />
                                        <View style={styles.barContainer}>
                                            <View
                                                style={[
                                                    styles.barFill,
                                                    {
                                                        width: `${(ratingStats.stats[star] / ratingStats.total) * 100}%`,
                                                    },
                                                ]}
                                            />
                                        </View>
                                        <Text style={styles.barCount}>{ratingStats.stats[star]}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>

                        {/* Filter indicator */}
                        {selectedRatingFilter !== null && (
                            <View style={styles.filterIndicator}>
                                <Text style={styles.filterText}>
                                    Showing {selectedRatingFilter}-star reviews
                                </Text>
                                <Pressable onPress={() => setSelectedRatingFilter(null)}>
                                    <Text style={styles.clearFilter}>Clear</Text>
                                </Pressable>
                            </View>
                        )}

                        {/* Review List */}
                        <View style={styles.reviewList}>
                            {filteredFeedback.map((review) => (
                                <View key={review.id} style={styles.reviewCard}>
                                    <View style={styles.reviewHeader}>
                                        <View style={styles.reviewUser}>
                                            <View style={styles.avatar}>
                                                <Text style={styles.avatarText}>
                                                    {review.userName.charAt(0)}
                                                </Text>
                                            </View>
                                            <Text style={styles.userName}>{review.userName}</Text>
                                        </View>
                                        <StarRating rating={review.rating} size={14} />
                                    </View>
                                    <Text style={styles.reviewComment}>{review.comment}</Text>
                                    <Text style={styles.reviewDate}>
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    imageContainer: {
        width: width,
        height: width,
        backgroundColor: '#f8f8f8',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    discountBadge: {
        position: 'absolute',
        top: 60,
        left: 16,
        backgroundColor: '#e74c3c',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    discountText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    headerButton: {
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 20,
        padding: 8,
    },
    content: {
        padding: 20,
    },
    brandRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    brand: {
        fontSize: 14,
        fontWeight: '600',
        color: '#888',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    genderBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#f8f8f8',
        borderRadius: 12,
    },
    genderText: {
        fontSize: 12,
        fontWeight: '600',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: 6,
        lineHeight: 30,
    },
    category: {
        fontSize: 14,
        color: '#888',
        marginBottom: 16,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
    },
    discountPrice: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    originalPrice: {
        fontSize: 18,
        color: '#999',
        textDecorationLine: 'line-through',
    },
    saveBadge: {
        backgroundColor: '#d4edda',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    saveText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#155724',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a2e',
        marginBottom: 12,
    },
    colorRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    colorChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderRadius: 20,
    },
    colorText: {
        fontSize: 13,
        color: '#333',
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 12,
    },
    ratingOverview: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 16,
    },
    ratingLeft: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingRight: 20,
        borderRightWidth: 1,
        borderRightColor: '#eee',
    },
    averageRating: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    totalReviews: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    ratingDistribution: {
        flex: 1,
        gap: 4,
    },
    ratingBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: 4,
        borderRadius: 4,
    },
    selectedRatingBar: {
        backgroundColor: '#fff8e1',
    },
    starNum: {
        fontSize: 12,
        color: '#666',
        width: 12,
    },
    barContainer: {
        flex: 1,
        height: 8,
        backgroundColor: '#eee',
        borderRadius: 4,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        backgroundColor: '#FFD700',
        borderRadius: 4,
    },
    barCount: {
        fontSize: 12,
        color: '#666',
        width: 20,
        textAlign: 'right',
    },
    filterIndicator: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#fff8e1',
        borderRadius: 8,
        marginBottom: 12,
    },
    filterText: {
        fontSize: 13,
        color: '#666',
    },
    clearFilter: {
        fontSize: 13,
        fontWeight: '600',
        color: '#e74c3c',
    },
    reviewList: {
        gap: 12,
    },
    reviewCard: {
        backgroundColor: '#f8f8f8',
        borderRadius: 12,
        padding: 14,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    reviewUser: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    userName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    reviewComment: {
        fontSize: 14,
        color: '#555',
        lineHeight: 20,
        marginBottom: 8,
    },
    reviewDate: {
        fontSize: 12,
        color: '#999',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 18,
        color: '#666',
        marginBottom: 12,
    },
    backLink: {
        fontSize: 16,
        color: '#0984e3',
        fontWeight: '600',
    },
});
