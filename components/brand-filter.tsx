// Animated Brand filter component with smooth transitions

import { Brand, BRANDS } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface BrandFilterProps {
    selectedBrand: Brand;
    onSelectBrand: (brand: Brand) => void;
}

const BrandButton: React.FC<{
    brand: Brand;
    isSelected: boolean;
    onPress: () => void;
}> = ({ brand, isSelected, onPress }) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
        };
    });

    const handlePressIn = () => {
        scale.value = withSpring(0.92, { damping: 15, stiffness: 400 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    };

    const getBrandIcon = (brand: Brand): keyof typeof Ionicons.glyphMap => {
        switch (brand) {
            case 'All': return 'apps';
            case 'Bvlgari': return 'diamond';
            case 'Michael Kors': return 'star';
            case 'Burberry': return 'shield';
            case 'Ferragamo': return 'ribbon';
            case 'Fendi': return 'sparkles';
            default: return 'bag';
        }
    };

    return (
        <AnimatedPressable
            style={[
                styles.brandButton,
                isSelected && styles.selectedBrand,
                animatedStyle,
            ]}
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <Ionicons
                name={getBrandIcon(brand)}
                size={14}
                color={isSelected ? '#fff' : '#6366f1'}
            />
            <Text style={[styles.brandText, isSelected && styles.selectedBrandText]}>
                {brand}
            </Text>
        </AnimatedPressable>
    );
};

export const BrandFilter: React.FC<BrandFilterProps> = ({ selectedBrand, onSelectBrand }) => {
    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {BRANDS.map((brand) => (
                    <BrandButton
                        key={brand}
                        brand={brand}
                        isSelected={selectedBrand === brand}
                        onPress={() => onSelectBrand(brand)}
                    />
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 12,
        backgroundColor: 'transparent',
    },
    scrollContent: {
        paddingHorizontal: 16,
        gap: 10,
    },
    brandButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 16,
        backgroundColor: '#f0f0ff',
        borderWidth: 1.5,
        borderColor: '#e0e0ff',
    },
    selectedBrand: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    brandText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6366f1',
    },
    selectedBrandText: {
        color: '#fff',
    },
});
