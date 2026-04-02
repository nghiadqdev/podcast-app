import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useRef } from 'react';

import { audioService } from '@/src/services/audio/audio-service';
import { usePlayerStore } from '@/src/store/player-store';
import { formatDuration, ratio } from '@/src/utils/time';
import { fetchEpisode } from '@/src/services/data/fetchData';
import { useQuery } from '@tanstack/react-query';

export function PlayerScreen() {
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

    const { data, isPending, error } = useQuery({
        queryKey: ['episode', activeEpisodeId],
        queryFn: () => fetchEpisode(activeEpisodeId as string),
        enabled: !!activeEpisodeId,
    });

    if (!activeEpisodeId) {
        return (
            <View style={styles.container}>
                <Text style={styles.emptyText}>No active episode</Text>
            </View>
        );
    }

    if (!data || isPending || error) {
        return (
            <View style={styles.container}>
                <Text style={styles.emptyText}>Episode not found</Text>
            </View>
        );
    }

    const seekBy = async (offsetSec: number) => {
        const target = Math.max(0, positionSec + offsetSec);
        await audioService.seek(target);
    };

    const isEpisodeFinished = durationSec > 0 && positionSec >= durationSec;
    const primaryLabel = isPlaying ? 'Pause' : isEpisodeFinished ? 'Replay' : 'Play';

    const onPrimaryPress = async () => {
        if (isBuffering) {
            return;
        }

        if (isEpisodeFinished && !isPlaying) {
            await audioService.playEpisode(activeEpisodeId);
            return;
        }
        console.log('-----render-======');

        await audioService.togglePlayPause();
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{data.title}</Text>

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

            <View style={styles.timeRow}>
                <Text style={styles.timeText}>{formatDuration(positionSec)}</Text>
                <Text style={styles.timeText}>{formatDuration(durationSec)}</Text>
            </View>

            <View style={styles.controlsRow}>
                <Pressable
                    style={[styles.controlButton, isBuffering && styles.disabledButton]}
                    disabled={isBuffering}
                    onPress={() => void audioService.playPrevious()}>
                    <Text style={styles.controlText}>Prev</Text>
                </Pressable>

                <Pressable
                    style={[styles.primaryButton, isBuffering && styles.disabledButton]}
                    disabled={isBuffering}
                    onPress={() => void onPrimaryPress()}>
                    <Text style={styles.primaryText}>{primaryLabel}</Text>
                </Pressable>

                <Pressable
                    style={[styles.controlButton, isBuffering && styles.disabledButton]}
                    disabled={isBuffering}
                    onPress={() => void audioService.playNext()}>
                    <Text style={styles.controlText}>Next</Text>
                </Pressable>
            </View>

            <View style={styles.controlsRow}>
                <Pressable
                    style={[styles.controlButton, isBuffering && styles.disabledButton]}
                    disabled={isBuffering}
                    onPress={() => void seekBy(-15)}>
                    <Text style={styles.controlText}>-15s</Text>
                </Pressable>
                <Pressable
                    style={[styles.controlButton, isBuffering && styles.disabledButton]}
                    disabled={isBuffering}
                    onPress={() => void seekBy(30)}>
                    <Text style={styles.controlText}>+30s</Text>
                </Pressable>
            </View>

            {isBuffering ? (
                <View style={styles.bufferingWrap}>
                    <ActivityIndicator color="#BFD7FF" />
                    <Text style={styles.bufferingText}>Loading audio...</Text>
                </View>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0D1424',
        paddingHorizontal: 20,
        paddingTop: 80,
        gap: 22,
    },
    emptyText: {
        color: '#EAF0FF',
        fontSize: 20,
        fontWeight: '600',
    },
    title: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: '700',
    },
    progressTrack: {
        height: 8,
        borderRadius: 999,
        backgroundColor: '#31405F',
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#6CB4FF',
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    timeText: {
        color: '#AFC3E5',
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
    },
    controlButton: {
        backgroundColor: '#1D2942',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    disabledButton: {
        opacity: 0.5,
    },
    controlText: {
        color: '#E6EEFF',
        fontWeight: '600',
    },
    primaryButton: {
        backgroundColor: '#3A86FF',
        borderRadius: 12,
        paddingHorizontal: 22,
        paddingVertical: 12,
    },
    primaryText: {
        color: '#FFF',
        fontWeight: '700',
    },
    bufferingWrap: {
        marginTop: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    bufferingText: {
        color: '#BFD7FF',
    },
});
