import { useLocalSearchParams } from 'expo-router';

import { PodcastListScreen } from '@/src/features/podcasts/screens/podcast-list-screen';

export default function CategoryPodcastsRoute() {
  const params = useLocalSearchParams<{ categoryId: string }>();

  return <PodcastListScreen categoryId={params.categoryId ?? ''} />;
}
