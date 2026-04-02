import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { QueryState } from '@/src/components/query-state';
import { Podcast } from '@/src/entities/types';
import { useGlobalProgress } from '@/src/hooks/use-global-progress';
import { fetchPodcastsByCategory } from '@/src/services/data/fetchData';
import { ratio } from '@/src/utils/time';
import { useQuery } from '@tanstack/react-query';

interface PodcastListScreenProps {
  categoryId: string;
}

function ProgressRow({ value }: { value: number }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${value * 100}%` }]} />
    </View>
  );
}

function PodcastItem({ podcast }: { podcast: Podcast }) {
  const progress = useGlobalProgress(podcast.episodes ?? []);
  const listenedRatio = ratio(progress.listenedSec, podcast.totalDurationSec);

  return (
    <Link href={`/podcast/${podcast.id}`} asChild>
      <Pressable style={styles.card}>
        <Text style={styles.cardTitle}>{podcast.name}</Text>
        <Text style={styles.cardMeta}>Total {Math.ceil(podcast.totalDurationSec / 60)} min</Text>
        <Text style={styles.cardMeta}>Remaining {Math.ceil(progress.remainingSec / 60)} min</Text>
        <ProgressRow value={listenedRatio} />
      </Pressable>
    </Link>
  );
}

export function PodcastListScreen({ categoryId }: PodcastListScreenProps) {
  const { data = [], isPending, error, refetch, isRefetching } = useQuery<Podcast[], Error>({
    queryKey: ['podcasts', categoryId],
    queryFn: () => fetchPodcastsByCategory(categoryId),
    enabled: !!categoryId,
    staleTime: 5 * 60 * 1000,
  });

  if (isPending) {
    return <QueryState title="Podcasts" message="Loading podcasts..." variant="loading" />;
  }

  if (error) {
    return (
      <QueryState
        title="Podcasts"
        message="Failed to load podcasts. Please try again."
        variant="error"
        retryLabel={isRefetching ? 'Retrying...' : 'Try Again'}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Podcasts</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <QueryState
            title="Podcasts"
            message="No podcasts in this category."
            variant="empty"
            containerStyle={styles.emptyState}
          />
        }
        renderItem={({ item }) => <PodcastItem podcast={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F8',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  title: {
    fontSize: 26,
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
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    gap: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1F2B',
  },
  cardMeta: {
    color: '#5E6878',
  },
  progressTrack: {
    marginTop: 8,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#E7EBF1',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2A6EF0',
    borderRadius: 999,
  },
});
