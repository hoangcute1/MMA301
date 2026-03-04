// Home Screen - Premium design with animations

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import Animated, {
    FadeInDown,
    FadeInUp,
    Layout,
} from "react-native-reanimated";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

import { BrandFilter } from "@/components/brand-filter";
import { EmptyState } from "@/components/empty-state";
import { HandbagCard } from "@/components/handbag-card";
import { LoadingIndicator } from "@/components/loading-indicator";
import { SearchBar } from "@/components/search-bar";
import { useFavoritesContext } from "@/context/favorites-context";
import { fetchHandbags } from "@/services/api";
import { Brand, Handbag } from "@/types";

export default function HomeScreen() {
  const router = useRouter();
  const { isFavorite, addToFavorites, removeFromFavorites, favorites } =
    useFavoritesContext();

  const insets = useSafeAreaInsets();

  const [handbags, setHandbags] = useState<Handbag[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<Brand>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const loadHandbags = async () => {
    try {
      const data = await fetchHandbags();
      const sorted = data.sort((a, b) => b.cost - a.cost);
      setHandbags(sorted);
    } catch (error) {
      console.error("Error loading handbags:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadHandbags();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadHandbags();
  };

  const filteredHandbags = useMemo(() => {
    let result = handbags;

    if (selectedBrand !== "All") {
      result = result.filter((hb) => hb.brand === selectedBrand);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (hb) =>
          hb.handbagName.toLowerCase().includes(query) ||
          hb.brand.toLowerCase().includes(query) ||
          hb.category.toLowerCase().includes(query),
      );
    }

    return result;
  }, [handbags, selectedBrand, searchQuery]);

  const handleToggleFavorite = async (handbag: Handbag) => {
    if (isFavorite(handbag.id)) {
      await removeFromFavorites(handbag.id);
    } else {
      await addToFavorites(handbag);
    }
  };

  const handlePressHandbag = (handbag: Handbag) => {
    router.push(`/detail/${handbag.id}`);
  };

  const renderItem = ({ item, index }: { item: Handbag; index: number }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 50)
        .duration(400)
        .springify()}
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
        <LoadingIndicator text="Loading collection..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        {/* Header */}
        <Animated.View
          style={styles.header}
          entering={FadeInUp.duration(600).springify()}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Welcome back 👋</Text>
              <Text style={styles.title}>Discover</Text>
            </View>
            <View style={styles.headerBadge}>
              <Ionicons name="heart" size={18} color="#ff6b6b" />
              <Text style={styles.badgeText}>{favorites.length}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>Premium Handbags Collection</Text>
        </Animated.View>

        {/* Search Bar */}
        <Animated.View entering={FadeInUp.delay(100).duration(500).springify()}>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
        </Animated.View>

        {/* Brand Filter */}
        <Animated.View entering={FadeInUp.delay(200).duration(500).springify()}>
          <BrandFilter
            selectedBrand={selectedBrand}
            onSelectBrand={setSelectedBrand}
          />
        </Animated.View>

        {/* Results count */}
        <Animated.View
          style={styles.resultsRow}
          entering={FadeInUp.delay(300).duration(500).springify()}
        >
          <Text style={styles.resultsText}>
            {filteredHandbags.length}{" "}
            {filteredHandbags.length === 1 ? "item" : "items"} found
          </Text>
          <View style={styles.sortBadge}>
            <Ionicons name="arrow-down" size={12} color="#6366f1" />
            <Text style={styles.sortText}>Price</Text>
          </View>
        </Animated.View>

        {/* Handbags Grid */}
        {filteredHandbags.length === 0 ? (
          <EmptyState
            icon="bag-outline"
            title="No handbags found"
            subtitle="Try adjusting your search or filter"
          />
        ) : (
          <FlatList
            data={filteredHandbags}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: 120 + insets.bottom },
            ]}
            columnWrapperStyle={styles.columnWrapper}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#6366f1"
                colors={["#6366f1"]}
              />
            }
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9ff",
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: {
    fontSize: 14,
    color: "#888",
    marginBottom: 4,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#1a1a2e",
    letterSpacing: -0.5,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a1a2e",
  },
  subtitle: {
    fontSize: 15,
    color: "#888",
    marginTop: 4,
  },
  resultsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 13,
    color: "#888",
    fontWeight: "500",
  },
  sortBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#f0f0ff",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  sortText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6366f1",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
});
