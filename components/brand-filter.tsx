// Brand filter component - horizontal scrollable list

import { Brand, BRANDS } from '@/types';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface BrandFilterProps {
    selectedBrand: Brand;
    onSelectBrand: (brand: Brand) => void;
}

export const BrandFilter: React.FC<BrandFilterProps> = ({ selectedBrand, onSelectBrand }) => {
    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {BRANDS.map((brand) => (
                    <Pressable
                        key={brand}
                        style={[
                            styles.brandButton,
                            selectedBrand === brand && styles.selectedBrand,
                        ]}
                        onPress={() => onSelectBrand(brand)}
                    >
                        <Text
                            style={[
                                styles.brandText,
                                selectedBrand === brand && styles.selectedBrandText,
                            ]}
                        >
                            {brand}
                        </Text>
                    </Pressable>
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
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 25,
        backgroundColor: '#f0f0f0',
        borderWidth: 1.5,
        borderColor: '#e0e0e0',
    },
    selectedBrand: {
        backgroundColor: '#1a1a2e',
        borderColor: '#1a1a2e',
    },
    brandText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    selectedBrandText: {
        color: '#fff',
    },
});
