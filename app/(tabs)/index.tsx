// Home Screen - Handbag listing with brand filter and search

import { BrandFilter } from '@/components/brand-filter';
import { EmptyState } from '@/components/empty-state';
import { HandbagCard } from '@/components/handbag-card';
import { LoadingIndicator } from '@/components/loading-indicator';
import { SearchBar } from '@/components/search-bar';
import { useFavoritesContext } from '@/context/favorites-context';
import { fetchHandbags } from '@/services/api';
import { Brand, Handbag } from '@/types';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavoritesContext();

  const [handbags, setHandbags] = useState<Handbag[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<Brand>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const loadHandbags = async () => {
    try {
      const data = await fetchHandbags();
      // Sort by cost descending
      const sorted = data.sort((a, b) => b.cost - a.cost);
      setHandbags(sorted);
    } catch (error) {
      console.error('Error loading handbags:', error);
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

  // Filter handbags by brand and search query
  const filteredHandbags = useMemo(() => {
    let result = handbags;

    // Filter by brand
    if (selectedBrand !== 'All') {
      result = result.filter(hb => hb.brand === selectedBrand);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(hb =>
        hb.handbagName.toLowerCase().includes(query) ||
        hb.brand.toLowerCase().includes(query) ||
        hb.category.toLowerCase().includes(query)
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

  const renderItem = ({ item }: { item: Handbag }) => (
    <HandbagCard
      handbag={item}
      isFavorite={isFavorite(item.id)}
      onPress={() => handlePressHandbag(item)}
      onToggleFavorite={() => handleToggleFavorite(item)}
    />
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingIndicator text="Loading handbags..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.subtitle}>Premium Handbags Collection</Text>
      </View>

      {/* Search Bar */}
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      {/* Brand Filter */}
      <BrandFilter selectedBrand={selectedBrand} onSelectBrand={setSelectedBrand} />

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
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
});
