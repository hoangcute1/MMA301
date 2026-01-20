// Animated Loading indicator component

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

interface LoadingIndicatorProps {
    text?: string;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ text = 'Loading...' }) => {
    const rotation = useSharedValue(0);
    const scale = useSharedValue(1);

    React.useEffect(() => {
        rotation.value = withRepeat(
            withTiming(360, { duration: 1500, easing: Easing.linear }),
            -1,
            false
        );
        scale.value = withRepeat(
            withSequence(
                withTiming(1.1, { duration: 750 }),
                withTiming(1, { duration: 750 })
            ),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { rotate: `${rotation.value}deg` },
            { scale: scale.value },
        ],
    }));

    return (
        <View style={styles.container}>
            <View style={styles.loaderContainer}>
                <Animated.View style={[styles.loader, animatedStyle]}>
                    <View style={styles.loaderInner}>
                        <Ionicons name="bag" size={28} color="#6366f1" />
                    </View>
                </Animated.View>
            </View>
            <Text style={styles.text}>{text}</Text>
            <View style={styles.dotsContainer}>
                {[0, 1, 2].map((i) => (
                    <AnimatedDot key={i} delay={i * 200} />
                ))}
            </View>
        </View>
    );
};

const AnimatedDot: React.FC<{ delay: number }> = ({ delay }) => {
    const opacity = useSharedValue(0.3);

    React.useEffect(() => {
        opacity.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 400 }),
                withTiming(0.3, { duration: 400 })
            ),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return <Animated.View style={[styles.dot, animatedStyle]} />;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: 'transparent',
    },
    loaderContainer: {
        width: 80,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    loader: {
        width: 70,
        height: 70,
        borderRadius: 35,
        borderWidth: 3,
        borderColor: '#e8e8ff',
        borderTopColor: '#6366f1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderInner: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#f0f0ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        fontSize: 16,
        color: '#666',
        fontWeight: '600',
        marginBottom: 12,
    },
    dotsContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#6366f1',
    },
});
