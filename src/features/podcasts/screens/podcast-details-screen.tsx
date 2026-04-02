import { memo } from 'react';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { QueryState } from '@/src/components/query-state';
import { Episode, Podcast } from '@/src/entities/types';
import { fetchEpisodesByPodcast, fetchPodcast } from '@/src/services/data/fetchData';
import { downloadQueueService } from '@/src/services/downloads/download-queue';
import { audioService } from '@/src/services/audio/audio-service';
import { useDownloadStore } from '@/src/store/download-store';
import { usePlayerStore } from '@/src/store/player-store';
import { useSettingsStore } from '@/src/store/settings-store';
import { formatDuration } from '@/src/utils/time';

interface PodcastDetailsScreenProps {
    podcastId: string;
}

function EpisodeRow({
    episode,
    onPlay,
    onDownload,
}: {
    episode: Episode;
    onPlay: (episodeId: string) => void;
    onDownload: (episodeId: string) => void;
}) {
    const isCurrentEpisodePlaying = usePlayerStore(
        (state) => state.activeEpisodeId === episode.id && state.isPlaying
    );
    const isCurrentEpisodeStarted = usePlayerStore(
        (state) => state.activeEpisodeId === episode.id && state.positionSec > 0
    );
    const isBuffering = usePlayerStore(
        (state) => state.activeEpisodeId === episode.id && state.isBuffering
    );

    const downloadRecord = useDownloadStore((state) => state.downloads[episode.id]);
    const isQueued = useDownloadStore((state) => state.queue.includes(episode.id));
    const isDownloading = useDownloadStore((state) => state.activeEpisodeId === episode.id);
    const offlineMode = useSettingsStore((state) => state.offlineMode);
    const downloadStatus = downloadRecord?.status ?? episode.downloadStatus ?? 'not_downloaded';
    const isDownloaded = downloadStatus === 'downloaded';

    const listeningStatusText = isCurrentEpisodeStarted || isCurrentEpisodePlaying
        ? 'in progress'
        : (episode.listeningStatus ?? 'not started');

    const playLabel = isCurrentEpisodePlaying
        ? 'Pause'
        : (isCurrentEpisodeStarted || episode.listeningStatus === 'in_progress')
            ? 'Resume'
            : 'Play';

    const downloadLabel = downloadStatus === 'downloaded'
        ? 'Downloaded'
        : isDownloading
            ? `Downloading ${Math.round((downloadRecord?.progress ?? 0) * 100)}%`
            : isQueued
                ? 'Queued'
                : 'Download';

    const isDownloadDisabled = isDownloaded || isQueued || isDownloading;
    const isPlayDisabled = offlineMode && !isDownloaded;

    return (
        <View style={styles.episodeCard}>
            <View style={styles.episodeHeader}>
                <Text style={styles.episodeTitle}>{episode.title}</Text>
                <Text style={styles.episodeDuration}>{formatDuration(episode.durationSec)}</Text>
            </View>
            <Text style={styles.episodeMeta}>Listening: {listeningStatusText}</Text>
            <Text style={styles.episodeMeta}>Download: {downloadStatus.replace('_', ' ')}</Text>
            <View style={styles.row}>
                <Pressable
                    style={[styles.ghostButton, (isBuffering || isPlayDisabled) && styles.disabledButton]}
                    disabled={isBuffering || isPlayDisabled}
                    onPress={() => onPlay(episode.id)}>
                    <Text style={styles.ghostText}>
                        {isBuffering ? 'Loading' : isPlayDisabled ? 'Offline only' : playLabel}
                    </Text>
                </Pressable>
                <Pressable
                    style={[styles.ghostButton, isDownloadDisabled && styles.disabledButton]}
                    disabled={isDownloadDisabled}
                    onPress={() => onDownload(episode.id)}>
                    <Text style={styles.ghostText}>{downloadLabel}</Text>
                </Pressable>
            </View>
        </View>
    );
}

const MemoEpisodeRow = memo(EpisodeRow);

export function PodcastDetailsScreen({ podcastId }: PodcastDetailsScreenProps) {
    const isBuffering = usePlayerStore((state) => state.isBuffering);
    const setQueue = usePlayerStore((state) => state.setQueue);
    const downloads = useDownloadStore((state) => state.downloads);
    const queue = useDownloadStore((state) => state.queue);
    const activeDownloadEpisodeId = useDownloadStore((state) => state.activeEpisodeId);
    const offlineMode = useSettingsStore((state) => state.offlineMode);

    const {
        data: podcast,
        isPending: isPodcastPending,
        error: podcastError,
        refetch: refetchPodcast,
        isRefetching: isPodcastRefetching,
    } = useQuery<Podcast | undefined, Error>({
        queryKey: ['podcast', podcastId],
        queryFn: () => fetchPodcast(podcastId),
        enabled: !!podcastId,
        staleTime: 5 * 60 * 1000,
    });

    const {
        data: episodes = [],
        isPending: isEpisodesPending,
        error: episodesError,
        refetch: refetchEpisodes,
        isRefetching: isEpisodesRefetching,
    } = useQuery<Episode[], Error>({
        queryKey: ['episodes', podcastId],
        queryFn: () => fetchEpisodesByPodcast(podcastId),
        enabled: !!podcastId,
        staleTime: 5 * 60 * 1000,
    });

    const isPending = isPodcastPending || isEpisodesPending;
    const error = podcastError ?? episodesError;
    const isRefetching = isPodcastRefetching || isEpisodesRefetching;

    if (isPending) {
        return <QueryState title="Podcast details" message="Loading podcast..." variant="loading" />;
    }

    if (error) {
        return (
            <QueryState
                title="Podcast details"
                message="Failed to load podcast. Please try again."
                variant="error"
                retryLabel={isRefetching ? 'Retrying...' : 'Try Again'}
                onRetry={() => {
                    void refetchPodcast();
                    void refetchEpisodes();
                }}
            />
        );
    }

    if (!podcast) {
        return (
            <QueryState
                title="Podcast details"
                message="Podcast not found."
                variant="empty"
            />
        );
    }

    const firstPlayableEpisode = offlineMode
        ? episodes.find((episode) => {
            const status = downloads[episode.id]?.status ?? episode.downloadStatus ?? 'not_downloaded';
            return status === 'downloaded';
        })
        : episodes.find((episode) => {
            const status = episode.listeningStatus ?? 'not_started';
            return status !== 'completed';
        }) ?? episodes[0];

    const playFromFirstIncomplete = async () => {
        if (!firstPlayableEpisode) {
            return;
        }

        setQueue(podcast.id, episodes.map((item) => item.id));
        await audioService.playEpisode(firstPlayableEpisode.id);
    };

    const playEpisode = async (episodeId: string) => {
        const { activeEpisodeId } = usePlayerStore.getState();
        if (activeEpisodeId === episodeId) {
            await audioService.togglePlayPause();
            return;
        }

        setQueue(podcast.id, episodes.map((item) => item.id));
        await audioService.playEpisode(episodeId);
    };

    const downloadedCount = episodes.filter((episode) => {
        const status = downloads[episode.id]?.status ?? episode.downloadStatus ?? 'not_downloaded';
        return status === 'downloaded';
    }).length;
    const hasPendingDownloads = episodes.some((episode) => {
        return queue.includes(episode.id)
            || activeDownloadEpisodeId === episode.id
            || downloads[episode.id]?.status === 'downloading';
    });
    const allDownloaded = episodes.length > 0 && downloadedCount === episodes.length;
    const downloadAllLabel = allDownloaded
        ? 'Downloaded all'
        : hasPendingDownloads
            ? `Downloading ${downloadedCount}/${episodes.length}`
            : 'Download all';

    const renderEpisode = ({ item }: { item: Episode }) => (
        <MemoEpisodeRow
            episode={item}
            onPlay={(episodeId) => void playEpisode(episodeId)}
            onDownload={(episodeId) => downloadQueueService.enqueueEpisode(episodeId)}
        />
    );

    return (
        <View style={styles.container}>
            <View style={styles.headerArea}>
                <Text style={styles.title}>{podcast.name}</Text>
                <Text style={styles.subtitle}>{episodes.length} episodes</Text>
                <View style={styles.row}>
                    <Pressable
                        style={[styles.primaryButton, isBuffering && styles.disabledButton]}
                        disabled={isBuffering}
                        onPress={() => void playFromFirstIncomplete()}>
                        <Text style={styles.primaryText}>{isBuffering ? 'Loading' : 'Play'}</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.ghostButton, (isBuffering || hasPendingDownloads || allDownloaded) && styles.disabledButton]}
                        disabled={isBuffering || hasPendingDownloads || allDownloaded}
                        onPress={() => downloadQueueService.enqueuePodcast(podcastId)}>
                        <Text style={styles.ghostText}>{downloadAllLabel}</Text>
                    </Pressable>
                    <Link href="/player" asChild>
                        <Pressable style={styles.ghostButton}>
                            <Text style={styles.ghostText}>Open Player</Text>
                        </Pressable>
                    </Link>
                </View>
            </View>

            <FlatList
                data={episodes}
                keyExtractor={(item) => item.id}
                renderItem={renderEpisode}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<QueryState title="Podcast details" message="No episodes available." variant="empty" containerStyle={styles.emptyState} />}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F6F8',
    },
    headerArea: {
        paddingHorizontal: 16,
        paddingTop: 20,
        gap: 8,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#101623',
    },
    subtitle: {
        color: '#5E6878',
        marginBottom: 8,
    },
    row: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
    },
    primaryButton: {
        backgroundColor: '#2A6EF0',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    primaryText: {
        color: '#FFF',
        fontWeight: '600',
    },
    disabledButton: {
        opacity: 0.6,
    },
    ghostButton: {
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#FFF',
    },
    ghostText: {
        color: '#243144',
        fontWeight: '500',
    },
    list: {
        padding: 16,
        gap: 12,
        paddingBottom: 140,
    },
    emptyState: {
        minHeight: 220,
    },
    episodeCard: {
        backgroundColor: '#FFF',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E4E7EC',
        padding: 14,
        gap: 6,
    },
    episodeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    episodeTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: '#101623',
    },
    episodeDuration: {
        color: '#526072',
    },
    episodeMeta: {
        color: '#526072',
    },
});
