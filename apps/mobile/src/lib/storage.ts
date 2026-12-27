import { createMMKV } from 'react-native-mmkv'

// A small, very fast key-value store, saved in a file on the phone (native C++ code).
// Reads and writes are synchronous: no await needed.
export const storage = createMMKV({ id: 'expense-tracker' })

// React Query's persister expects AsyncStorage's shape (getItem / setItem / removeItem).
// MMKV names its methods differently, so this adapter just maps the names.
export const queryCacheStorage = {
  getItem: (key: string) => storage.getString(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => {
    storage.remove(key)
  }
}
