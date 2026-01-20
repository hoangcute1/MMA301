// Enhanced Search bar component with animations

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

const AnimatedView = Animated.createAnimatedComponent(View);

export const SearchBar: React.FC<SearchBarProps> = ({
    value,
    onChangeText,
    placeholder = 'Search handbags...',
}) => {
    const focusScale = useSharedValue(1);
    const focusBorderWidth = useSharedValue(1);

    const animatedContainerStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: focusScale.value }],
            borderWidth: focusBorderWidth.value,
        };
    });

    const handleFocus = () => {
        focusScale.value = withSpring(1.02, { damping: 15, stiffness: 300 });
        focusBorderWidth.value = withTiming(2, { duration: 200 });
    };

    const handleBlur = () => {
        focusScale.value = withSpring(1, { damping: 15, stiffness: 300 });
        focusBorderWidth.value = withTiming(1, { duration: 200 });
    };

    return (
        <View style={styles.container}>
            <AnimatedView style={[styles.searchContainer, animatedContainerStyle]}>
                <View style={styles.iconContainer}>
                    <Ionicons name="search" size={20} color="#6366f1" />
                </View>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#aaa"
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />
                {value.length > 0 && (
                    <Pressable
                        onPress={() => onChangeText('')}
                        style={styles.clearButton}
                        hitSlop={10}
                    >
                        <View style={styles.clearButtonInner}>
                            <Ionicons name="close" size={14} color="#fff" />
                        </View>
                    </Pressable>
                )}
            </AnimatedView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingHorizontal: 4,
        height: 52,
        borderColor: '#e8e8ff',
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#f0f0ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#1a1a2e',
        fontWeight: '500',
    },
    clearButton: {
        padding: 8,
    },
    clearButtonInner: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
