import { createMMKV } from 'react-native-mmkv';
import { StateStorage } from 'zustand/middleware';

export const appStorage = createMMKV({
    id: 'podcast-app-storage',
    encryptionKey: 'hunter2',
    encryptionType: 'AES-256',
    mode: 'multi-process',
    readOnly: false,
    compareBeforeSet: false,
});

export function getJson<T>(key: string, fallback: T): T {
    const raw = appStorage.getString(key);
    if (!raw) {
        return fallback;
    }

    try {
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
}

export function setJson<T>(key: string, value: T): void {
    appStorage.set(key, JSON.stringify(value));
}

export const zustandStorage: StateStorage = {
    getItem: (name) => {
        const value = appStorage.getString(name);
        return value === undefined ? null : value;
    },
    setItem: (name, value) => {
        appStorage.set(name, value);
    },
    removeItem: (name) => {
        appStorage.remove(name);
    },
}