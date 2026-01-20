// Animated Handbag card component with premium styling

import { Handbag } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface HandbagCardProps {
    handbag: Handbag;
    isFavorite: boolean;
    onPress: () => void;
    onToggleFavorite: () => void;
    index?: number;
}

export const HandbagCard: React.FC<HandbagCardProps> = ({
    handbag,
    isFavorite,
    onPress,
    onToggleFavorite,
    index = 0,
}) => {
    const scale = useSharedValue(1);
    const heartScale = useSharedValue(1);
    const discountPrice = handbag.cost * (1 - handbag.percentOff);
    const percentOff = Math.round(handbag.percentOff * 100);

    const animatedCardStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
        };
    });

    const animatedHeartStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: heartScale.value }],
        };
    });

    const handlePressIn = () => {
        scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    };

    const handleFavoritePress = () => {
        heartScale.value = withSpring(1.3, { damping: 10, stiffness: 400 }, () => {
            heartScale.value = withSpring(1, { damping: 10, stiffness: 400 });
        });
        onToggleFavorite();
    };

    return (
        <AnimatedPressable
            style={[styles.card, animatedCardStyle]}
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            {/* Gradient Overlay for Image */}
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: handbag.uri }}
                    style={styles.image}
                    contentFit="cover"
                    transition={400}
                />
                <View style={styles.imageOverlay} />
            </View>

            {/* Discount Badge with gradient */}
            {percentOff > 0 && (
                <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{percentOff}%</Text>
                </View>
            )}

            {/* Animated Favorite Button */}
            <Animated.View style={[styles.favoriteButton, animatedHeartStyle]}>
                <Pressable onPress={handleFavoritePress} hitSlop={10}>
                    <Ionicons
                        name={isFavorite ? 'heart' : 'heart-outline'}
                        size={22}
                        color={isFavorite ? '#ff6b6b' : '#333'}
                    />
                </Pressable>
            </Animated.View>

            {/* Content */}
            <View style={styles.content}>
                {/* Brand & Gender */}
                <View style={styles.brandRow}>
                    <View style={styles.brandBadge}>
                        <Text style={styles.brand}>{handbag.brand}</Text>
                    </View>
                    <View style={[styles.genderBadge, { backgroundColor: handbag.gender ? '#ffeef8' : '#eef6ff' }]}>
                        <Ionicons
                            name={handbag.gender ? 'female' : 'male'}
                            size={12}
                            color={handbag.gender ? '#e84393' : '#0984e3'}
                        />
                    </View>
                </View>

                {/* Name */}
                <Text style={styles.name} numberOfLines={2}>
                    {handbag.handbagName}
                </Text>

                {/* Category with icon */}
                <View style={styles.categoryRow}>
                    <Ionicons name="pricetag-outline" size={10} color="#aaa" />
                    <Text style={styles.category}>{handbag.category}</Text>
                </View>

                {/* Price with enhanced styling */}
                <View style={styles.priceContainer}>
                    <Text style={styles.discountPrice}>${discountPrice.toFixed(0)}</Text>
                    <Text style={styles.originalPrice}>${handbag.cost.toFixed(0)}</Text>
                </View>
            </View>
        </AnimatedPressable>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
    },
    imageContainer: {
        width: '100%',
        height: CARD_WIDTH * 1.1,
        backgroundColor: '#f0f0f0',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 40,
        // Gradient effect simulation
    },
    discountBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        backgroundColor: '#ff6b6b',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        zIndex: 10,
        shadowColor: '#ff6b6b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    discountText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    favoriteButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 24,
        padding: 8,
        zIndex: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    content: {
        padding: 14,
        gap: 6,
    },
    brandRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    brandBadge: {
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    brand: {
        fontSize: 10,
        fontWeight: '700',
        color: '#6366f1',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    genderBadge: {
        padding: 5,
        borderRadius: 10,
    },
    name: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1a1a2e',
        lineHeight: 18,
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    category: {
        fontSize: 10,
        color: '#aaa',
        fontWeight: '500',
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
        marginTop: 4,
    },
    discountPrice: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1a1a2e',
    },
    originalPrice: {
        fontSize: 12,
        color: '#ccc',
        textDecorationLine: 'line-through',
        fontWeight: '500',
    },
});
