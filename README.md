# Podcast App

A cross-platform podcast app built with Expo + React Native.

Current core features:
- Category and podcast browsing
- Episode details and playback
- Background audio playback
- Mini player + full player
- Download queue with progress
- Offline mode restrictions for playback
- Basic unit test coverage for critical flows

## Setup Instructions

### 1. Prerequisites

- Node.js (recommended LTS)
- npm
- Xcode + iOS Simulator (for iOS)
- Android Studio + Android Emulator (for Android)
- Expo CLI via `npx`

### 2. Install dependencies

```bash
npm install
```

### 3. Run the app

```bash
# Start Metro
npx expo start

# Run native builds
npx expo run:ios
npx expo run:android
```

### 4. Run lint

```bash
npm run lint
```

### 5. Run unit tests

```bash
npm test -- --runInBand
```

## Technical Decisions

### Why Expo + React Native

- Fast cross-platform iteration for iOS and Android
- Strong ecosystem for audio, file system, router, and native modules
- Easy native build flow using `expo run:*`

### Why Zustand for state management

- Minimal API and low boilerplate
- Easy to split by domain (`player-store`, `download-store`, `settings-store`)
- Works well with persisted slices via MMKV

### Why React Query for server/data fetching

- Unified async state handling (`loading`, `error`, `success`)
- Built-in caching and stale-time control
- Cleaner screens with fewer manual loading/error flags

### Why `expo-av` for playback

- Mature playback API for streaming and local files
- Supports progress updates and background behavior
- Integrated with iOS audio mode and Android service-compatible behavior

Note: `expo-av` is currently used as stable app behavior baseline in this project.

### Why `expo-file-system` for downloads

- Native-friendly download API with resumable support
- Stores files in app documents directory for offline playback
- Download queue and progress can be persisted and restored

### Why MMKV persistence

- Fast local key-value storage
- Reliable persisted state for player/download/settings
- Good fit for frequently updated mobile state

### Offline playback policy

- If offline mode is enabled: only downloaded episodes are playable
- If offline mode is disabled: streaming is allowed when internet is available
- If internet is unavailable and episode is not downloaded: playback is blocked with clear toast feedback

## Architecture Description

The app follows a feature-first structure with clear domain boundaries.

### High-level layers

1. Route layer (`app/`)
- Expo Router entry points
- Tab and stack route composition

2. Feature layer (`src/features/`)
- Screen-level UI and feature components
- Domain-specific interaction logic

3. Service layer (`src/services/`)
- Audio playback orchestration
- Download queue orchestration
- Data fetching abstractions

4. State layer (`src/store/`)
- `player-store`: active episode, queue, playback status, progress
- `download-store`: queued/downloading/downloaded states
- `settings-store`: user toggles like offline mode

5. Shared domain/util layer
- `src/entities/`: app types and mock content
- `src/utils/`: time formatting, toast helpers
- `components/`: reusable UI primitives

### Important flows

#### Playback flow

1. User taps Play from details or player screen.
2. `audioService.playEpisode()` resolves source:
- local file when downloaded
- stream URL when allowed and online
3. Service updates `player-store` with active episode + progress.
4. UI reads store state and updates full player and mini player.

#### Download flow

1. User queues single episode or full podcast.
2. `downloadQueueService` processes queue sequentially.
3. `download-store` receives progress updates.
4. On completion, item is marked `downloaded` and available for offline playback.

#### Offline mode flow

1. User toggles Offline mode from Downloads screen.
2. Playback path checks mode + download status + network availability.
3. Non-playable episodes are blocked with clear feedback.

## Key Files

- `app/_layout.tsx`: root app providers and shell
- `app/(tabs)/_layout.tsx`: tabs configuration
- `src/services/audio/audio-service.ts`: playback engine integration
- `src/services/downloads/download-queue.ts`: queue + download orchestration
- `src/store/player-store.ts`: player state machine
- `src/store/download-store.ts`: download state machine
- `src/store/settings-store.ts`: app settings state
- `src/features/player/screens/player-screen.tsx`: full player screen
- `src/features/downloads/screens/downloads-screen.tsx`: download management UI
- `src/features/podcasts/screens/podcast-details-screen.tsx`: episode list + actions
- `src/__tests__/core-functions.test.ts`: baseline unit tests

## Current Test Scope

The current unit test suite validates critical logic:
- duration guard behavior in `player-store`
- download completion state in `download-store`
- offline mode playback restriction in `audio-service`
- no-internet streaming guard in `audio-service`

## Future Improvements

- Expand tests for download queue edge cases
- Add integration tests for player and downloads screens
- Add automatic network listener to react instantly to connectivity changes
- Add analytics and structured logging for playback/download errors
