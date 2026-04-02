import { useMemo } from 'react';

import { useDownloadStore } from '@/src/store/download-store';
import { useSettingsStore } from '@/src/store/settings-store';

export function useOfflineGuard(episodeId?: string): {
  canStream: boolean;
  hasLocalFile: boolean;
  shouldBlockPlayback: boolean;
} {
  const offlineMode = useSettingsStore((state) => state.offlineMode);
  const downloads = useDownloadStore((state) => state.downloads);

  return useMemo(() => {
    if (!episodeId) {
      return {
        canStream: !offlineMode,
        hasLocalFile: false,
        shouldBlockPlayback: offlineMode,
      };
    }

    const record = downloads[episodeId];
    const hasLocalFile = record?.status === 'downloaded' && !!record.localUri;
    const canStream = !offlineMode;

    return {
      canStream,
      hasLocalFile,
      shouldBlockPlayback: offlineMode && !hasLocalFile,
    };
  }, [downloads, episodeId, offlineMode]);
}
