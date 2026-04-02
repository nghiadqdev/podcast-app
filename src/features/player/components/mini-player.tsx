import { Link } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

// import { podcastRepository } from '@/src/repositories/podcast-repository';
import { Episode } from '@/src/entities/types';
import { fetchEpisode } from '@/src/services/data/fetchData';
import { audioService } from '@/src/services/audio/audio-service';
import { usePlayerStore } from '@/src/store/player-store';
import { ratio } from '@/src/utils/time';
import { useQuery } from '@tanstack/react-query';

export function MiniPlayer() {
  const activeEpisodeId = usePlayerStore((state) => state.activeEpisodeId);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const isBuffering = usePlayerStore((state) => state.isBuffering);
  const positionSec = usePlayerStore((state) => state.positionSec);
  const durationSec = usePlayerStore((state) => state.durationSec);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const nextProgress = ratio(positionSec, durationSec);

    Animated.timing(progress, {
      toValue: nextProgress,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [durationSec, positionSec, progress]);

  const { data, isPending, error } = useQuery<Episode | undefined, Error>({
    queryKey: ['episode', activeEpisodeId],
    queryFn: () => fetchEpisode(activeEpisodeId as string),
    enabled: !!activeEpisodeId,
    staleTime: 5 * 60 * 1000,
  });

  if (!activeEpisodeId || !data || isPending || error) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Link href="/player" asChild>
        <Pressable style={styles.content}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {data.title}
          </Text>
        </Pressable>
      </Link>

      <View style={styles.actionRow}>
        <Pressable
          style={[styles.closeButton, isBuffering && styles.disabledButton]}
          disabled={isBuffering}
          onPress={() => void audioService.stopAndClear()}>
          <Text style={styles.closeButtonText}>Close</Text>
        </Pressable>

        <Pressable
          style={[styles.playButton, isBuffering && styles.disabledButton]}
          disabled={isBuffering}
          onPress={() => void audioService.togglePlayPause()}>
          <Text style={styles.playButtonText}>{isBuffering ? 'Loading' : isPlaying ? 'Pause' : 'Play'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    paddingBottom: 5,
    paddingHorizontal: 12,
    left: 12,
    right: 12,
    bottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D3DBE8',
    overflow: 'hidden',
    shadowColor: '#0B1020',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  content: {
    // paddingHorizontal: 12,
    paddingTop: 0,
    paddingBottom: 10,
    gap: 10,
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#E7EBF1',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2A6EF0',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    flex: 1,
    fontWeight: '600',
    color: '#162235',
  },
  playButton: {
    borderRadius: 8,
    backgroundColor: '#EDF2FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  closeButton: {
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  playButtonText: {
    color: '#204ECF',
    fontWeight: '600',
  },
  closeButtonText: {
    color: '#415066',
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
});
