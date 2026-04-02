import { create } from 'zustand';

import { STORAGE_KEYS } from '@/src/constants/storage-keys';
import { ListeningStatus } from '@/src/entities/types';
import { getJson, setJson } from '@/src/store/mmkv';

// type ProgressByEpisode = Record<string>;

// Quản lý tiến độ nghe theo từng episode để có thể resume và đồng bộ giữa các màn hình.
interface ProgressState {
//   progressByEpisode: ProgressByEpisode;
//   setProgress: (episodeId: string, positionSec: number, durationSec: number) => void;
//   getProgress: (episodeId: string) => EpisodeProgress | undefined;
//   getListeningStatus: (episodeId: string) => ListeningStatus;
}

// const initialProgress = getJson<ProgressByEpisode>(STORAGE_KEYS.episodeProgress, {});

// export const useProgressStore = create<ProgressState>((set, get) => ({
//   progressByEpisode: initialProgress,
//   setProgress: (episodeId, positionSec, durationSec) => {
//     set((state) => {
//       const next = {
//         ...state.progressByEpisode,
//         [episodeId]: {
//           episodeId,
//           positionSec,
//           durationSec,
//           updatedAt: Date.now(),
//         },
//       };

//       setJson(STORAGE_KEYS.episodeProgress, next);
//       return { progressByEpisode: next };
//     });
//   },
//   getProgress: (episodeId) => get().progressByEpisode[episodeId],
//   getListeningStatus: (episodeId) => {
//     const progress = get().progressByEpisode[episodeId];
//     if (!progress || progress.positionSec <= 0) {
//       return 'not-started';
//     }
//     if (progress.durationSec > 0 && progress.positionSec >= progress.durationSec - 5) {
//       return 'completed';
//     }
//     return 'in-progress';
//   },
// }));
