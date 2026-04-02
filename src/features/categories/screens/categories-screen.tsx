import { fetchCategories } from '@/src/services/data/fetchData';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { QueryState } from '@/src/components/query-state';

// import { podcastRepository } from '@/src/repositories/podcast-repository';

export function CategoriesScreen() {
  const { data = [], isPending, error, refetch, isRefetching } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
  });

  if (isPending) {
    return <QueryState title="Podcast Categories" message="Loading..." variant="loading" />;
  }

  if (error) {
    return (
      <QueryState
        title="Podcast Categories"
        message="Failed to load categories. Please try again."
        variant="error"
        retryLabel={isRefetching ? 'Retrying...' : 'Try Again'}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Podcast Categories</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <QueryState
            title="Podcast Categories"
            message="No podcast categories available."
            variant="empty"
            containerStyle={styles.emptyState}
          />
        }
        renderItem={({ item }) => (
          <Link href={`/category/${item.id}`} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardMeta}>{item.podcastCount} podcasts</Text>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: '#131A22',
  },
  list: {
    gap: 12,
    paddingBottom: 120,
  },
  emptyState: {
    minHeight: 260,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1F2B',
  },
  cardMeta: {
    marginTop: 4,
    color: '#5E6878',
  },
});
