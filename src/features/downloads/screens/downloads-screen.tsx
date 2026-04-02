import { FlatList, StyleSheet, Switch, Text, View } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

// import { podcastRepository } from '@/src/repositories/podcast-repository';
import { useDownloadStore } from '@/src/store/download-store';
import { useSettingsStore } from '@/src/store/settings-store';
import { useQuery } from '@tanstack/react-query';
import { fetchEpisode } from '@/src/services/data/fetchData';
import { showInfoToast } from '@/src/utils/toast';

function QueueItem({ episodeId }: { episodeId: string }) {
  const { data } = useQuery({
    queryKey: ['episode', episodeId],
    queryFn: () => fetchEpisode(episodeId),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <View style={styles.itemCard}>
      <Text style={styles.itemTitle}>{data?.title ?? episodeId}</Text>
      <Text style={styles.itemMeta}>Queued</Text>
    </View>
  );
}

function DownloadedItem({ downloadRecord }: { downloadRecord: { episodeId: string; localUri: string; progress: number; status: string } }) {
  const { data: episode } = useQuery({
    queryKey: ['episode', downloadRecord.episodeId],
    queryFn: () => fetchEpisode(downloadRecord.episodeId),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <View style={styles.itemCard}>
      <Text style={styles.itemTitle}>{episode?.title ?? downloadRecord.episodeId}</Text>
      <Text style={styles.itemPath} numberOfLines={2}>{downloadRecord.localUri}</Text>
      <Text style={styles.itemMeta}>{downloadRecord.status} - {Math.round(downloadRecord.progress * 100)}%</Text>
      <View style={styles.infoRow}>
        <Text style={styles.infoText}>File saved in app folder (Documents)</Text>
      </View>
    </View>
  );
}

export function DownloadsScreen() {
  const downloads = useDownloadStore((state) => state.downloads);
  const queue = useDownloadStore((state) => state.queue);
  const offlineMode = useSettingsStore((state) => state.offlineMode);
  const setOfflineMode = useSettingsStore((state) => state.setOfflineMode);

  const downloadedItems = Object.values(downloads);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Downloads</Text>
      <View style={styles.offlineCard}>
        <View>
          <Text style={styles.offlineTitle}>Offline mode</Text>
          <Text style={styles.offlineMeta}>When enabled, only downloaded episodes can play.</Text>
        </View>
        <Switch value={offlineMode} onValueChange={setOfflineMode} />
      </View>

      <Text style={styles.sectionTitle}>Queue ({queue.length})</Text>
      {queue.length === 0 ? <Text style={styles.emptyText}>No queued downloads.</Text> : null}
      <FlatList
        data={queue}
        keyExtractor={(item) => item}
        contentContainerStyle={queue.length === 0 ? undefined : styles.queueList}
        renderItem={({ item }) => <QueueItem episodeId={item} />}
      />

      <Text style={styles.sectionTitle}>Downloaded</Text>
      {downloadedItems.length === 0 ? <Text style={styles.emptyText}>No downloaded episodes yet.</Text> : null}
      <FlatList
        data={downloadedItems}
        keyExtractor={(item) => item.episodeId}
        contentContainerStyle={styles.downloadedList}
        renderItem={({ item }) => (
          <DownloadedItem downloadRecord={item} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FB',
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#121A28',
    marginBottom: 16,
  },
  offlineCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  offlineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#172132',
  },
  offlineMeta: {
    marginTop: 4,
    color: '#5E6878',
    maxWidth: 250,
  },
  sectionTitle: {
    marginTop: 6,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#172132',
  },
  emptyText: {
    color: '#66748A',
    marginBottom: 8,
  },
  itemCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 8,
  },
  itemTitle: {
    color: '#172132',
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPath: {
    fontSize: 11,
    color: '#8B95A5',
    marginBottom: 4,
  },
  itemMeta: {
    marginTop: 0,
    marginBottom: 8,
    color: '#5E6878',
    fontSize: 12,
  },
  infoRow: {
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  infoText: {
    color: '#999',
    fontSize: 11,
  },
  queueList: {
    paddingBottom: 8,
  },
  downloadedList: {
    paddingBottom: 120,
  },
});
