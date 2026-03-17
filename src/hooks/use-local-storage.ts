"use client";

/**
 * hooks/use-local-storage.ts
 *
 * SSR-safe, strictly typed localStorage hook.
 * Falls back to the initial value on the server or if storage is unavailable.
 */

import { useCallback, useEffect, useState } from "react";

type SetValue<T> = (value: T | ((prev: T) => T)) => void;

export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>] {
  const readValue = useCallback((): T => {
    if (typeof window === "undefined") return initialValue;

    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Sync with other tabs/windows
  useEffect(() => {
    function onStorageChange(event: StorageEvent): void {
      if (event.key === key) {
        setStoredValue(readValue());
      }
    }
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, [key, readValue]);

  const setValue: SetValue<T> = useCallback(
    (value) => {
      try {
        const newValue = value instanceof Function ? value(storedValue) : value;
        window.localStorage.setItem(key, JSON.stringify(newValue));
        setStoredValue(newValue);
      } catch {
        console.warn(`Failed to set localStorage key "${key}"`);
      }
    },
    [key, storedValue],
  );

  return [storedValue, setValue];
}
