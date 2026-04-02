import { Audio, AVPlaybackStatus } from 'expo-av';
import * as Network from 'expo-network';

import { useDownloadStore } from '@/src/store/download-store';
import { usePlayerStore } from '@/src/store/player-store';
import { useSettingsStore } from '@/src/store/settings-store';
import { showErrorToast, showInfoToast } from '@/src/utils/toast';
import { fetchEpisode } from '../data/fetchData';

class AudioService {
    private sound: Audio.Sound | null = null;

    private async canStreamAudio(): Promise<boolean> {
        try {
            const networkState = await Network.getNetworkStateAsync();
            if (!networkState.isConnected) {
                return false;
            }
            return networkState.isInternetReachable !== false;
        } catch (error) {
            console.warn('[AudioService] Unable to determine network state', error);
            return true;
        }
    }

    async configure(): Promise<void> {
        await Audio.setAudioModeAsync({
            staysActiveInBackground: true,
            playsInSilentModeIOS: true,
            interruptionModeIOS: 1,
            interruptionModeAndroid: 1,
            shouldDuckAndroid: true,
            playThroughEarpieceAndroid: false,
        });
    }

    async playEpisode(episodeId: string): Promise<void> {
        const episode = await fetchEpisode(episodeId);
        if (!episode) {
            return;
        }

        const download = useDownloadStore.getState().downloads[episodeId];
        const offlineMode = useSettingsStore.getState().offlineMode;
        const isDownloaded = download?.status === 'downloaded' && !!download.localUri;

        if (offlineMode && !isDownloaded) {
            showInfoToast('Offline mode is enabled. Download this episode first.');
            usePlayerStore.getState().setPlaying(false);
            usePlayerStore.getState().setBuffering(false);
            return;
        }

        if (!isDownloaded) {
            const canStream = await this.canStreamAudio();
            if (!canStream) {
                showInfoToast('No internet connection. Download this episode to play offline.');
                usePlayerStore.getState().setPlaying(false);
                usePlayerStore.getState().setBuffering(false);
                return;
            }
        }

        const primaryUri = isDownloaded ? download.localUri : episode.streamUrl;
        const candidateUris = isDownloaded ? [download.localUri] : [primaryUri];

        try {
            usePlayerStore.getState().setBuffering(true);
            await this.unload();

            const initialPositionMillis = Math.max(0, (episode.listeningProgressSec ?? 0) * 1000);

            let loaded = false;
            let lastError: unknown;

            for (const uri of candidateUris) {
                try {
                    const { sound } = await Audio.Sound.createAsync(
                        { uri },
                        { shouldPlay: true, positionMillis: initialPositionMillis },
                        this.onPlaybackStatusUpdate
                    );
                    this.sound = sound;
                    loaded = true;
                    break;
                } catch (error) {
                    lastError = error;
                }
            }

            if (!loaded) {
                console.error('[AudioService] Failed to play episode', {
                    episodeId,
                    candidateUris,
                    error: lastError,
                });
                showErrorToast('Error playing episode.');
                usePlayerStore.getState().setPlaying(false);
                usePlayerStore.getState().setBuffering(false);
                return;
            }

            const status = await this.sound!.getStatusAsync();
            if (status.isLoaded && status.durationMillis) {
                const durationSec = Math.floor(status.durationMillis / 1000);
                usePlayerStore.getState().setPosition(0, durationSec);
            }

            usePlayerStore.getState().playEpisode(episode);
            usePlayerStore.getState().setBuffering(false);
        } catch (error) {
            console.error('[AudioService] Unexpected playback error', { episodeId, error });
            showErrorToast('Error playing episode.');
            usePlayerStore.getState().setPlaying(false);
            usePlayerStore.getState().setBuffering(false);
        }
    }

    async togglePlayPause(): Promise<void> {
        if (!this.sound) {
            const episodeId = usePlayerStore.getState().activeEpisodeId;
            if (episodeId) {
                await this.playEpisode(episodeId);
            }
            return;
        }

        const status = await this.sound.getStatusAsync();
        if (!status.isLoaded) {
            return;
        }

        if (status.isPlaying) {
            await this.sound.pauseAsync();
            usePlayerStore.getState().setPlaying(false);
        } else {
            await this.sound.playAsync();
            usePlayerStore.getState().setPlaying(true);
        }
    }

    async seek(positionSec: number): Promise<void> {
        if (!this.sound) {
            return;
        }

        await this.sound.setPositionAsync(positionSec * 1000);
    }

    async playNext(): Promise<void> {
        const nextEpisodeId = usePlayerStore.getState().playNext();
        if (nextEpisodeId) {
            await this.playEpisode(nextEpisodeId);
        } else {
            usePlayerStore.getState().setPlaying(false);
            showInfoToast('No more episodes in the queue.');
        }
    }

    async playPrevious(): Promise<void> {
        const previousEpisodeId = usePlayerStore.getState().playPrevious();
        if (previousEpisodeId) {
            await this.playEpisode(previousEpisodeId);
        } else {
            showInfoToast('This is the first episode in the queue.');
        }
    }

    async unload(): Promise<void> {
        if (!this.sound) {
            return;
        }

        await this.sound.unloadAsync();
        this.sound = null;
    }

    async stopAndClear(): Promise<void> {
        usePlayerStore.getState().setBuffering(false);

        if (this.sound) {
            try {
                await this.sound.stopAsync();
            } catch (error) {
                console.warn('[AudioService] Failed to stop sound before clearing player', error);
            }

            await this.unload();
        }

        usePlayerStore.getState().clearPlayer();
    }

    private onPlaybackStatusUpdate = (status: AVPlaybackStatus): void => {
        if (!status.isLoaded) {
            return;
        }

        const episodeId = usePlayerStore.getState().activeEpisodeId;
        if (!episodeId) {
            return;
        }

        const positionSec = Math.floor(status.positionMillis / 1000);
        const durationSec = status.durationMillis ? Math.floor(status.durationMillis / 1000) : 0;

        usePlayerStore.getState().updateProgress(positionSec, durationSec);

        if (status.didJustFinish) {
            void this.playNext();
        }
    };
}

export const audioService = new AudioService();
