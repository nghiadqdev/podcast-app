import { Category, Episode, Podcast } from '@/src/entities/types';

export const categories: Category[] = [
    {
        id: 'tech', name: 'Technology', podcastCount: 2, podcasts: [
            {
                id: 'pod-1',
                categoryId: 'tech',
                name: 'AI Weekly Roundup',
                totalDurationSec: 18,
                episodes: [
                    { id: 'ep-1', podcastId: 'pod-1', title: 'State of LLM Apps', durationSec: 3, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-3s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                    { id: 'ep-2', podcastId: 'pod-1', title: 'RAG in Production', durationSec: 6, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-6s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                    { id: 'ep-3', podcastId: 'pod-1', title: 'AI Product Metrics', durationSec: 9, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-9s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                ],
            },
            {
                id: 'pod-2',
                categoryId: 'tech',
                name: 'Mobile Engineering Stories',
                totalDurationSec: 27,
                episodes: [
                    { id: 'ep-4', podcastId: 'pod-2', title: 'React Native at Scale', durationSec: 12, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-12s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                    { id: 'ep-5', podcastId: 'pod-2', title: 'Release Engineering', durationSec: 19, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-15s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                ],
            },
        ]
    },
    {
        id: 'business', name: 'Business', podcastCount: 1, podcasts: [
            {
                id: 'pod-3',
                categoryId: 'business',
                name: 'Startup Playbook',
                totalDurationSec: 15,
                episodes: [
                    { id: 'ep-6', podcastId: 'pod-3', title: 'Finding PMF', durationSec: 6, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-6s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                    { id: 'ep-7', podcastId: 'pod-3', title: 'Early Growth Loops', durationSec: 9, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-9s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                ],
            },
        ]
    },
    {
        id: 'health', name: 'Health', podcastCount: 1, podcasts: [
            {
                id: 'pod-4',
                categoryId: 'health',
                name: 'Mind and Body Notes',
                totalDurationSec: 15,
                episodes: [
                    { id: 'ep-8', podcastId: 'pod-4', title: 'Sleep Fundamentals', durationSec: 3, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-3s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                    { id: 'ep-9', podcastId: 'pod-4', title: 'Daily Recovery Habits', durationSec: 12, streamUrl: 'https://samplelib.com/lib/preview/mp3/sample-12s.mp3', downloadStatus: 'not_downloaded', listeningProgressSec: 0, isCompleted: false },
                ],
            },
        ]
    },
];
