import { useMemo } from 'react';

// import { useProgressStore } from '@/src/store/progress-store';
import { Episode } from '../entities/types';

export function useGlobalProgress(episodes: Episode[]): {
  listenedSec: number;
  totalSec: number;
  remainingSec: number;
  completionRatio: number;
} {
//   const progressByEpisode = useProgressStore((state) => state.progressByEpisode);

  return useMemo(() => {
    let listenedSec = 0;
    let totalSec = 0;

    for (const episode of episodes) {
    //   const item = progressByEpisode[episodeId];
    //   if (!item) {
    //     continue;
    //   }
      listenedSec += episode.listeningProgressSec;
      totalSec += episode.durationSec;
    }

    const remainingSec = Math.max(0, totalSec - listenedSec);
    const completionRatio = totalSec > 0 ? listenedSec / totalSec : 0;

    return { listenedSec, totalSec, remainingSec, completionRatio };
  }, [episodes]);
}
