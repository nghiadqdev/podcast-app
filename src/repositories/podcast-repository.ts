// import { categories, episodes, podcasts } from '@/src/entities/mock-data';
// import { Category, Episode, Podcast } from '@/src/entities/types';

// const byId = <T extends { id: string }>(items: T[]) =>
//   items.reduce<Record<string, T>>((acc, item) => {
//     acc[item.id] = item;
//     return acc;
//   }, {});

// const podcastById = byId(podcasts);
// const episodeById = byId(episodes);

// export const podcastRepository = {
//   getCategories(): Category[] {
//     return categories;
//   },

//   getPodcastsByCategory(categoryId: string): Podcast[] {
//     return podcasts.filter((item) => item.categoryId === categoryId);
//   },

//   getPodcast(podcastId: string): Podcast | undefined {
//     return podcastById[podcastId];
//   },

//   getEpisodesByPodcast(podcastId: string): Episode[] {
//     return episodes.filter((item) => item.podcastId === podcastId);
//   },

//   getEpisode(episodeId: string): Episode | undefined {
//     return episodeById[episodeId];
//   },
// };
