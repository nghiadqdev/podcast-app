import * as Network from 'expo-network';
import { Audio } from 'expo-av';

import { audioService } from '@/src/services/audio/audio-service';
import { fetchEpisode } from '@/src/services/data/fetchData';
import { useDownloadStore } from '@/src/store/download-store';
import { usePlayerStore } from '@/src/store/player-store';
import { useSettingsStore } from '@/src/store/settings-store';
import { showInfoToast } from '@/src/utils/toast';

jest.mock('expo-network', () => ({
    getNetworkStateAsync: jest.fn(),
}));

jest.mock('expo-av', () => ({
    Audio: {
        Sound: {
            createAsync: jest.fn(),
        },
        setAudioModeAsync: jest.fn(),
    },
}));

jest.mock('@/src/services/data/fetchData', () => ({
    fetchEpisode: jest.fn(),
}));

jest.mock('@/src/utils/toast', () => ({
    showErrorToast: jest.fn(),
    showSuccessToast: jest.fn(),
    showInfoToast: jest.fn(),
}));

const defaultEpisode = {
    id: 'ep-1',
    podcastId: 'pod-1',
    title: 'Test Episode',
    streamUrl: 'https://example.com/test.mp3',
    durationSec: 15,
    listeningProgressSec: 0,
    listeningStatus: 'not_started',
    downloadStatus: 'not_downloaded',
} as const;

describe('Core app unit tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        usePlayerStore.setState({
            currentEpisode: null,
            activePodcastId: undefined,
            activeEpisodeId: undefined,
            episodeQueue: [],
            isPlaying: false,
            isBuffering: false,
            positionSec: 0,
            durationSec: 0,
        });

        useDownloadStore.setState({
            downloads: {},
            queue: [],
            activeEpisodeId: undefined,
        });

        useSettingsStore.setState({ offlineMode: false });

        (fetchEpisode as jest.Mock).mockResolvedValue(defaultEpisode);
        (Network.getNetworkStateAsync as jest.Mock).mockResolvedValue({
            isConnected: true,
            isInternetReachable: true,
        });
    });

    it('keeps previous duration when progress update receives duration 0', () => {
        usePlayerStore.setState({ durationSec: 15, positionSec: 2 });

        usePlayerStore.getState().updateProgress(3, 0);

        const state = usePlayerStore.getState();
        expect(state.positionSec).toBe(3);
        expect(state.durationSec).toBe(15);
    });

    it('marks downloaded record and clears active download', () => {
        useDownloadStore.getState().setDownloadProgress('ep-1', 0.3, 'file:///tmp/ep-1.mp3');

        useDownloadStore.getState().markDownloaded('ep-1', 'file:///tmp/ep-1.mp3');

        const record = useDownloadStore.getState().downloads['ep-1'];
        expect(record.status).toBe('downloaded');
        expect(record.progress).toBe(1);
        expect(useDownloadStore.getState().activeEpisodeId).toBeUndefined();
    });

    it('blocks streaming when offline mode is enabled and episode is not downloaded', async () => {
        useSettingsStore.getState().setOfflineMode(true);

        await audioService.playEpisode('ep-1');

        expect(showInfoToast).toHaveBeenCalledWith('Offline mode is enabled. Download this episode first.');
        expect(Audio.Sound.createAsync).not.toHaveBeenCalled();
    });

    it('blocks streaming when internet is unavailable and episode is not downloaded', async () => {
        (Network.getNetworkStateAsync as jest.Mock).mockResolvedValue({
            isConnected: false,
            isInternetReachable: false,
        });

        await audioService.playEpisode('ep-1');

        expect(showInfoToast).toHaveBeenCalledWith('No internet connection. Download this episode to play offline.');
        expect(Audio.Sound.createAsync).not.toHaveBeenCalled();
    });
});
