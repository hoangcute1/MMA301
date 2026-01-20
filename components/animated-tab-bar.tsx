// Custom Animated Tab Bar Component

import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TabButtonProps {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
    isFocused: boolean;
    onPress: () => void;
    onLongPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({
    label,
    icon,
    activeIcon,
    isFocused,
    onPress,
    onLongPress,
}) => {
    const scale = useSharedValue(1);
    const translateY = useSharedValue(0);

    React.useEffect(() => {
        if (isFocused) {
            translateY.value = withSpring(-4, { damping: 12, stiffness: 300 });
        } else {
            translateY.value = withSpring(0, { damping: 12, stiffness: 300 });
        }
    }, [isFocused]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { scale: scale.value },
                { translateY: translateY.value },
            ],
        };
    });

    const handlePressIn = () => {
        scale.value = withSpring(0.9, { damping: 15, stiffness: 400 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    };

    return (
        <AnimatedPressable
            style={[styles.tabButton, animatedStyle]}
            onPress={onPress}
            onLongPress={onLongPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <View style={[styles.iconContainer, isFocused && styles.iconContainerActive]}>
                <Ionicons
                    name={isFocused ? activeIcon : icon}
                    size={24}
                    color={isFocused ? '#fff' : '#888'}
                />
            </View>
            <Text style={[styles.label, isFocused && styles.labelActive]}>
                {label}
            </Text>
            {isFocused && <View style={styles.indicator} />}
        </AnimatedPressable>
    );
};

export const AnimatedTabBar: React.FC<BottomTabBarProps> = ({
    state,
    descriptors,
    navigation,
}) => {
    const tabConfig: Record<string, { icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }> = {
        index: { icon: 'home-outline', activeIcon: 'home' },
        favorites: { icon: 'heart-outline', activeIcon: 'heart' },
    };

    return (
        <View style={styles.container}>
            <View style={styles.tabBar}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label = options.title || route.name;
                    const isFocused = state.index === index;

                    // Skip hidden routes
                    if (options.href === null) return null;

                    const config = tabConfig[route.name] || { icon: 'apps-outline', activeIcon: 'apps' };

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    return (
                        <TabButton
                            key={route.key}
                            label={label === 'index' ? 'Home' : label.charAt(0).toUpperCase() + label.slice(1)}
                            icon={config.icon}
                            activeIcon={config.activeIcon}
                            isFocused={isFocused}
                            onPress={onPress}
                            onLongPress={onLongPress}
                        />
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: 20,
        paddingHorizontal: 24,
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 28,
        paddingVertical: 8,
        paddingHorizontal: 16,
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 12,
        justifyContent: 'space-around',
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    iconContainerActive: {
        backgroundColor: '#6366f1',
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 4,
    },
    label: {
        fontSize: 11,
        fontWeight: '600',
        color: '#888',
        marginTop: 4,
    },
    labelActive: {
        color: '#6366f1',
    },
    indicator: {
        position: 'absolute',
        bottom: 0,
        width: 24,
        height: 3,
        backgroundColor: '#6366f1',
        borderRadius: 2,
    },
});
