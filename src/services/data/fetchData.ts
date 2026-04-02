import { categories } from "@/src/entities/mock-data";
import { Category, Episode, Podcast } from "@/src/entities/types";

export const fetchCategories = async (): Promise<Category[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(categories);
        }, 500);
    });
};

export const fetchPodcastsByCategory = async (categoryId: string): Promise<Podcast[]> => {
    return new Promise((resolve: (podcasts: Podcast[]) => void) => {
        setTimeout(() => {
            const category = categories.find((item) => item.id === categoryId);
            resolve(category?.podcasts ?? []);
        }, 500);
    });
};

export const fetchPodcast = async (podcastId: string): Promise<Podcast | undefined> => {
    return new Promise((resolve: (podcast: Podcast | undefined) => void) => {
        setTimeout(() => {
            for (const category of categories) {
                const podcast = category.podcasts.find((item) => item.id === podcastId);
                if (podcast) {
                    resolve(podcast);
                    return;
                }
            }
            resolve(undefined);
        }, 500);
    });
};

export const fetchEpisodesByPodcast = async (podcastId: string): Promise<Episode[]> => {
    return new Promise((resolve: (episodes: Episode[]) => void) => {
        setTimeout(() => {
            for (const category of categories) {
                const podcast = category.podcasts.find((item) => item.id === podcastId);
                if (podcast) {
                    resolve(podcast.episodes);
                    return;
                }
            }
            resolve([]);
        }, 500);
    });
};

export const fetchEpisode = async (episodeId: string): Promise<Episode | undefined> => {
    return new Promise((resolve: (episode: Episode | undefined) => void) => {
        setTimeout(() => {
            for (const category of categories) {
                for (const podcast of category.podcasts) {
                    const episode = podcast.episodes.find((item) => item.id === episodeId);
                    if (episode) {
                        resolve(episode);
                        return;
                    }
                }
            }
            resolve(undefined);
        }, 500);
    });
};
