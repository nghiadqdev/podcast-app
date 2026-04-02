# Podcast App Architecture

This structure is feature-first with shared domain, state, and services.

## Folder Layout

src/
- entities/
  - types.ts: core domain models (Category, Podcast, Episode, Progress, DownloadRecord)
  - mock-data.ts: temporary in-memory data source
- repositories/
  - podcast-repository.ts: read API for categories, podcasts, episodes
- store/
  - player-store.ts: single global player state for entire app
  - progress-store.ts: global listening progress per episode (persisted)
  - download-store.ts: download status map + sequential queue (persisted)
  - settings-store.ts: offline mode toggle
- services/
  - audio/audio-service.ts: playback, seek, next/prev, background mode setup, progress sync
  - downloads/download-queue.ts: queue processor, no duplicate enqueue, progress updates
  - storage/mmkv.ts: persistence helpers
- features/
  - categories/screens/categories-screen.tsx
  - podcasts/screens/podcast-list-screen.tsx
  - podcasts/screens/podcast-details-screen.tsx
  - player/screens/player-screen.tsx
  - player/components/mini-player.tsx
  - downloads/screens/downloads-screen.tsx
  - offline/use-offline-guard.ts
- hooks/
  - use-global-progress.ts: podcast-level aggregated progress
- constants/
  - storage-keys.ts
- utils/
  - time.ts

app/
- (tabs)/index.tsx: categories entry
- (tabs)/explore.tsx: downloads and offline tab
- category/[categoryId]/index.tsx: podcast list route
- podcast/[podcastId]/index.tsx: podcast details route
- player.tsx: fullscreen player route
- _layout.tsx: stack config + global miniplayer mount

## How Requirements Map

1. Podcast Categories
- Implemented in categories screen + category route.

2. Podcast List
- Implemented in podcast-list screen with global progress bar and remaining time.

3. Podcast Details
- Implemented in podcast-details screen with:
  - Play from first incomplete episode
  - Play specific episode
  - Per-episode listening/download status
  - Download single or full podcast

4. Player (Key Element)
- Fullscreen: player-screen (play/pause, seek, next/prev)
- Miniplayer: global component mounted in root layout
- Single global state: player-store

5. Streaming + Global Listening Progress
- Stream by default via episode streamUrl
- Resume from stored position in audio-service
- Progress persisted in progress-store and visible across all screens

6. Downloads (Offline - Key Element)
- Sequential queue in download-queue service
- No duplicate enqueue in download-store
- Status support: not-downloaded/downloading/downloaded
- If local file exists, audio-service prioritizes local playback

7. Offline Mode
- Manual toggle in settings-store and downloads screen
- Guard hook available in features/offline/use-offline-guard.ts
- Playback should be blocked for non-downloaded episodes when offline mode is on

## Next Implementation Notes

- Replace mock repository data with real API.
- Add network state integration (NetInfo) for automatic online/offline detection.
- Add richer player controls (slider, speed, skip intro).
- Add retry and cancel support for downloads.
