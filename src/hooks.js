import { useSyncExternalStore } from 'react';
import { subscribe, store } from './store';

// Re-render whenever playback state changes; the snapshot is the store's
// version counter, bumped on every emit (layers, pause, saved, start, ...).
export function usePlayback() {
  return useSyncExternalStore(
    subscribe,
    () => store.version,
    () => 0
  );
}
