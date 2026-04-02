const mockMmkvMemory = new Map<string, string>();

jest.mock('react-native-mmkv', () => ({
    createMMKV: () => ({
        getString: (key: string) => mockMmkvMemory.get(key),
        set: (key: string, value: string) => {
            mockMmkvMemory.set(key, value);
        },
        remove: (key: string) => {
            mockMmkvMemory.delete(key);
        },
    }),
}));
