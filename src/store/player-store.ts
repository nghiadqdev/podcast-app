import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './mmkv';
import { Episode } from '../entities/types';

// Quản lý player toàn cục: episode hiện tại, queue phát, trạng thái play/pause và vị trí phát.
interface PlayerState {
    currentEpisode: Episode | null;
    activePodcastId?: string;
    activeEpisodeId?: string;
    episodeQueue: string[];
    isPlaying: boolean;
    isBuffering: boolean;
    positionSec: number;
    durationSec: number;

    // Bắt đầu phát một episode cụ thể và đồng bộ trạng thái player hiện tại.
    playEpisode: (episode: Episode) => void;
    // Chuyển đổi trạng thái phát/tạm dừng ở mức state.
    togglePlayPause: () => void;
    // Cập nhật tiến độ phát hiện tại (position/duration) từ audio engine.
    updateProgress: (positionSec: number, durationSec: number) => void;
    // Thiết lập queue episode cho một podcast trước khi phát liên tục.
    setQueue: (podcastId: string, episodeIds: string[]) => void;
    // Chuyển episode đang active (thường dùng khi next/previous hoặc chọn episode cụ thể).
    setActiveEpisode: (episodeId: string) => void;
    // Gán trực tiếp trạng thái đang phát hay không.
    setPlaying: (isPlaying: boolean) => void;
    // Gán trạng thái đang tải/buffer audio để khoá các thao tác xung đột.
    setBuffering: (isBuffering: boolean) => void;
    // Gán trực tiếp vị trí phát và tổng thời lượng.
    setPosition: (positionSec: number, durationSec: number) => void;
    // Reset toàn bộ state player về mặc định.
    clearPlayer: () => void;
    // Chuyển sang episode kế tiếp trong queue và trả về id mới.
    playNext: () => string | undefined;
    // Quay về episode trước đó trong queue và trả về id mới.
    playPrevious: () => string | undefined;
}

export const usePlayerStore = create<PlayerState>()(
    persist(
        (set, get) => ({
            currentEpisode: null,
            activePodcastId: undefined,
            activeEpisodeId: undefined,
            episodeQueue: [],
            isPlaying: false,
            isBuffering: false,
            positionSec: 0,
            durationSec: 0,

            playEpisode: (episode) => {
                set({
                    currentEpisode: episode,
                    activeEpisodeId: episode.id,
                    isPlaying: true,
                    positionSec: episode.listeningProgressSec ?? 0,
                    durationSec: episode.durationSec,
                });
            },

            togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),
            updateProgress: (positionSec, durationSec) =>
                set((state) => ({
                    positionSec,
                    durationSec: durationSec > 0 ? durationSec : state.durationSec,
                })),

            setQueue: (podcastId, episodeIds) => {
                const firstEpisodeId = episodeIds[0];
                set({
                    activePodcastId: podcastId,
                    episodeQueue: episodeIds,
                    activeEpisodeId: firstEpisodeId,
                    positionSec: 0,
                    durationSec: 0,
                });
            },

            setActiveEpisode: (episodeId) =>
                set({
                    activeEpisodeId: episodeId,
                    positionSec: 0,
                    durationSec: 0,
                }),

            setPlaying: (isPlaying) => set({ isPlaying }),
            setBuffering: (isBuffering) => set({ isBuffering }),
            setPosition: (positionSec, durationSec) => set({ positionSec, durationSec }),

            clearPlayer: () =>
                set({
                    currentEpisode: null,
                    activePodcastId: undefined,
                    activeEpisodeId: undefined,
                    episodeQueue: [],
                    isPlaying: false,
                    isBuffering: false,
                    positionSec: 0,
                    durationSec: 0,
                }),

            playNext: () => {
                const { activeEpisodeId, episodeQueue } = get();
                if (!activeEpisodeId) {
                    return undefined;
                }

                const index = episodeQueue.indexOf(activeEpisodeId);
                const next = episodeQueue[index + 1];
                if (!next) {
                    return undefined;
                }

                set({ activeEpisodeId: next, positionSec: 0, durationSec: 0 });
                return next;
            },

            playPrevious: () => {
                const { activeEpisodeId, episodeQueue } = get();
                if (!activeEpisodeId) {
                    return undefined;
                }

                const index = episodeQueue.indexOf(activeEpisodeId);
                const prev = episodeQueue[index - 1];
                if (!prev) {
                    return undefined;
                }

                set({ activeEpisodeId: prev, positionSec: 0, durationSec: 0 });
                return prev;
            },
        }),
        {
            name: 'player-store',
            storage: createJSONStorage(() => zustandStorage),
            partialize: (state) => ({
                activePodcastId: state.activePodcastId,
                activeEpisodeId: state.activeEpisodeId,
                episodeQueue: state.episodeQueue,
                positionSec: state.positionSec,
                durationSec: state.durationSec,
            }),
        }
    )
);
