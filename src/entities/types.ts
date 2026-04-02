export type DownloadStatus = 'not_downloaded' | 'downloading' | 'downloaded';
export type ListeningStatus = 'not_started' | 'in_progress' | 'completed';

export interface Category {
    id: string;
    name: string;
    podcastCount: number;
    podcasts: Podcast[];
}

export interface Podcast {
    id: string;
    categoryId: string;
    name: string;
    totalDurationSec: number;
    episodes: Episode[];
}

export interface Episode {
    id: string;
    podcastId: string;
    title: string;
    durationSec: number;
    streamUrl: string;
    listeningProgressSec: number;
    isCompleted: boolean;
    downloadStatus: DownloadStatus;
    localUri?: string;
    listeningStatus?: ListeningStatus;
}

export interface DownloadRecord {
    episodeId: string;
    localUri: string;
    progress: number;
    status: DownloadStatus;
    updatedAt: number;
}
