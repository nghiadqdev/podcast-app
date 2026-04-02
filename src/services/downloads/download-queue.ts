import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

// import { podcastRepository } from '@/src/repositories/podcast-repository';
import { fetchEpisode, fetchEpisodesByPodcast } from '@/src/services/data/fetchData';
import { useDownloadStore } from '@/src/store/download-store';
import { showErrorToast, showSuccessToast } from '@/src/utils/toast';

class DownloadQueueService {
    private isRunning = false;

    enqueueEpisode(episodeId: string): void {
        useDownloadStore.getState().enqueueEpisode(episodeId);
        void this.processQueue();
    }

    enqueuePodcast(podcastId: string): void {
        void (async () => {
            const episodes = await fetchEpisodesByPodcast(podcastId);
            const enqueueEpisode = useDownloadStore.getState().enqueueEpisode;

            for (const episode of episodes) {
                enqueueEpisode(episode.id);
            }

            await this.processQueue();
        })();
    }

    private async processQueue(): Promise<void> {
        if (this.isRunning) {
            return;
        }

        this.isRunning = true;

        try {
            while (true) {
                const nextEpisodeId = useDownloadStore.getState().dequeueEpisode();
                if (!nextEpisodeId) {
                    break;
                }

                await this.downloadEpisode(nextEpisodeId);
            }
        } finally {
            this.isRunning = false;
        }
    }

    private getDownloadDir(): string | null {
        return FileSystem.documentDirectory;
    }

    private async downloadEpisode(episodeId: string): Promise<void> {
        const episode = await fetchEpisode(episodeId);
        if (!episode) {
            console.warn('[DownloadQueueService] Episode not found:', episodeId);
            return;
        }

        const baseDir = this.getDownloadDir();
        if (!baseDir) {
            console.error('[DownloadQueueService] No directory available');
            return;
        }

        // Create 'Podcasts' folder for organized downloads
        const outputUri = `${baseDir}Podcasts/${episodeId}.mp3`;
        const outputDir = `${baseDir}Podcasts`;

        console.log('[DownloadQueueService] Starting download:', {
            episodeId,
            title: episode.title,
            streamUrl: episode.streamUrl,
            outputUri,
        });

        try {
            const dirInfo = await FileSystem.getInfoAsync(outputDir);
            console.log('[DownloadQueueService] Directory info:', { outputDir, exists: dirInfo.exists });
            
            if (!dirInfo.exists) {
                console.log('[DownloadQueueService] Creating directory:', outputDir);
                await FileSystem.makeDirectoryAsync(outputDir, { intermediates: true });
            }
        } catch (error) {
            console.error('[DownloadQueueService] Failed to setup directory:', error);
            showErrorToast('Failed to setup download folder.');
            useDownloadStore.getState().setDownloadProgress(episodeId, 0, outputUri);
            return;
        }

        try {
            useDownloadStore.getState().setDownloadProgress(episodeId, 0, outputUri);

            console.log('[DownloadQueueService] Creating download resumable for:', episode.title);
            const resumable = FileSystem.createDownloadResumable(
                episode.streamUrl,
                outputUri,
                {},
                (event) => {
                    const progress = event.totalBytesExpectedToWrite
                        ? event.totalBytesWritten / event.totalBytesExpectedToWrite
                        : 0;
                    console.log('[DownloadQueueService] Download progress:', {
                        episodeId,
                        progress: Math.round(progress * 100) + '%',
                        bytesWritten: event.totalBytesWritten,
                        bytesExpected: event.totalBytesExpectedToWrite,
                    });
                    useDownloadStore.getState().setDownloadProgress(episodeId, progress, outputUri);
                }
            );

            console.log('[DownloadQueueService] Starting download...');
            const result = await resumable.downloadAsync();

            const finalUri = result?.uri ?? outputUri;
            const finalInfo = await FileSystem.getInfoAsync(finalUri);

            if (finalInfo.exists) {
                console.log('[DownloadQueueService] Download completed:', { episodeId, uri: finalUri });
                useDownloadStore.getState().markDownloaded(episodeId, finalUri);
                showSuccessToast(episode.title + ': downloaded successfully.');
                return;
            }

            console.warn('[DownloadQueueService] Download result is empty or file missing:', {
                result,
                finalUri,
            });
        } catch (error) {
            showErrorToast(episode.title + ' failed to download. Please try again.');
            console.error('[DownloadQueueService] Failed to download episode', {
                episodeId,
                streamUrl: episode.streamUrl,
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined,
            });
        }

        console.log('[DownloadQueueService] Clearing progress for:', episodeId);
        useDownloadStore.getState().setDownloadProgress(episodeId, 0, outputUri);
    }
}

export const downloadQueueService = new DownloadQueueService();
