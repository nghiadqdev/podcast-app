import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DownloadRecord } from '@/src/entities/types';
import { zustandStorage } from '@/src/store/mmkv';

type DownloadMap = Record<string, DownloadRecord>;

// Quản lý toàn bộ trạng thái tải xuống: danh sách file đã tải, hàng đợi tải tuần tự và item đang tải.
interface DownloadState {
    downloads: DownloadMap;
    queue: string[];
    activeEpisodeId?: string;

    // Cập nhật tiến trình tải hiện tại của một episode (0 -> 1), kèm localUri tạm nếu có.
    setDownloadProgress: (episodeId: string, progress: number, localUri?: string) => void;
    // Đánh dấu episode đã tải xong hoàn toàn và lưu đường dẫn local để phát offline.
    markDownloaded: (episodeId: string, localUri: string) => void;
    // Thêm episode vào hàng đợi tải tuần tự, tránh trùng lặp.
    enqueueEpisode: (episodeId: string) => void;
    // Lấy episode đầu hàng đợi để xử lý tải tiếp theo.
    dequeueEpisode: () => string | undefined;
    // Kiểm tra episode đã nằm trong queue chưa.
    isQueued: (episodeId: string) => boolean;
}

export const useDownloadStore = create<DownloadState>()(
    persist(
        (set, get) => ({
            downloads: {},
            queue: [],
            activeEpisodeId: undefined,
            setDownloadProgress: (episodeId, progress, localUri) => {
                set((state) => {
                    const existing = state.downloads[episodeId];
                    const record: DownloadRecord = {
                        episodeId,
                        localUri: localUri ?? existing?.localUri ?? '',
                        progress,
                        status: 'downloading',
                        updatedAt: Date.now(),
                    };

                    return {
                        downloads: {
                            ...state.downloads,
                            [episodeId]: record,
                        },
                        activeEpisodeId: episodeId,
                    };
                });
            },
            markDownloaded: (episodeId, localUri) => {
                set((state) => {
                    const record: DownloadRecord = {
                        episodeId,
                        localUri,
                        progress: 1,
                        status: 'downloaded',
                        updatedAt: Date.now(),
                    };

                    return {
                        downloads: {
                            ...state.downloads,
                            [episodeId]: record,
                        },
                        activeEpisodeId: undefined,
                    };
                });
            },
            enqueueEpisode: (episodeId) => {
                set((state) => {
                    if (state.queue.includes(episodeId) || state.downloads[episodeId]?.status === 'downloaded') {
                        return state;
                    }

                    return {
                        queue: [...state.queue, episodeId],
                    };
                });
            },
            dequeueEpisode: () => {
                const queue = get().queue;
                if (queue.length === 0) {
                    return undefined;
                }

                const [first, ...rest] = queue;
                set({ queue: rest, activeEpisodeId: first });
                return first;
            },
            isQueued: (episodeId) => get().queue.includes(episodeId),
        }),
        {
            name: 'download-store',
            storage: createJSONStorage(() => zustandStorage),
            partialize: (state) => ({
                downloads: state.downloads,
                queue: state.queue,
                activeEpisodeId: state.activeEpisodeId,
            }),
        }
    )
);
