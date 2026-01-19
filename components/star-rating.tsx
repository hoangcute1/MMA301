// Star rating display component

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface StarRatingProps {
    rating: number;
    size?: number;
    showNumber?: boolean;
    color?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
    rating,
    size = 16,
    showNumber = false,
    color = '#FFD700',
}) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
        <View style={styles.container}>
            {[...Array(fullStars)].map((_, index) => (
                <Ionicons key={`full-${index}`} name="star" size={size} color={color} />
            ))}
            {hasHalfStar && <Ionicons name="star-half" size={size} color={color} />}
            {[...Array(emptyStars)].map((_, index) => (
                <Ionicons key={`empty-${index}`} name="star-outline" size={size} color={color} />
            ))}
            {showNumber && (
                <Text style={[styles.ratingText, { fontSize: size * 0.9 }]}>
                    {rating.toFixed(1)}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    ratingText: {
        marginLeft: 6,
        color: '#666',
        fontWeight: '600',
    },
});
