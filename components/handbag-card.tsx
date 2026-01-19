// Handbag card component for list display

import { Handbag } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface HandbagCardProps {
    handbag: Handbag;
    isFavorite: boolean;
    onPress: () => void;
    onToggleFavorite: () => void;
}

export const HandbagCard: React.FC<HandbagCardProps> = ({
    handbag,
    isFavorite,
    onPress,
    onToggleFavorite,
}) => {
    const discountPrice = handbag.cost * (1 - handbag.percentOff);
    const percentOff = Math.round(handbag.percentOff * 100);

    return (
        <Pressable style={styles.card} onPress={onPress}>
            {/* Discount Badge */}
            {percentOff > 0 && (
                <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{percentOff}%</Text>
                </View>
            )}

            {/* Favorite Button */}
            <Pressable style={styles.favoriteButton} onPress={onToggleFavorite}>
                <Ionicons
                    name={isFavorite ? 'heart' : 'heart-outline'}
                    size={24}
                    color={isFavorite ? '#e74c3c' : '#666'}
                />
            </Pressable>

            {/* Image */}
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: handbag.uri }}
                    style={styles.image}
                    contentFit="cover"
                    transition={300}
                />
            </View>

            {/* Content */}
            <View style={styles.content}>
                {/* Brand & Gender */}
                <View style={styles.brandRow}>
                    <Text style={styles.brand}>{handbag.brand}</Text>
                    <Ionicons
                        name={handbag.gender ? 'female' : 'male'}
                        size={16}
                        color={handbag.gender ? '#e84393' : '#0984e3'}
                    />
                </View>

                {/* Name */}
                <Text style={styles.name} numberOfLines={2}>
                    {handbag.handbagName}
                </Text>

                {/* Category */}
                <Text style={styles.category}>{handbag.category}</Text>

                {/* Price */}
                <View style={styles.priceRow}>
                    <Text style={styles.discountPrice}>${discountPrice.toFixed(2)}</Text>
                    <Text style={styles.originalPrice}>${handbag.cost.toFixed(2)}</Text>
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    imageContainer: {
        width: '100%',
        height: CARD_WIDTH,
        backgroundColor: '#f8f8f8',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    discountBadge: {
        position: 'absolute',
        top: 10,
        left: 10,
        backgroundColor: '#e74c3c',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        zIndex: 10,
    },
    discountText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    favoriteButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 20,
        padding: 6,
        zIndex: 10,
    },
    content: {
        padding: 12,
    },
    brandRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    brand: {
        fontSize: 12,
        fontWeight: '600',
        color: '#888',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    name: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1a1a2e',
        marginBottom: 4,
        lineHeight: 18,
    },
    category: {
        fontSize: 11,
        color: '#999',
        marginBottom: 8,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    discountPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    originalPrice: {
        fontSize: 13,
        color: '#999',
        textDecorationLine: 'line-through',
    },
});
