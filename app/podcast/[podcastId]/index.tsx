import { PodcastDetailsScreen } from '@/src/features/podcasts/screens/podcast-details-screen';
import { useLocalSearchParams } from 'expo-router';


export default function PodcastDetailsRoute() {
  const params = useLocalSearchParams<{ podcastId: string }>();

  return <PodcastDetailsScreen podcastId={params.podcastId ?? ''} />;
}
