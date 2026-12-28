import { useEffect, useState } from 'react';

function readStoredValue<T>(key: string, initialValue: T): T {
  if (typeof window === 'undefined') return initialValue;
  try {
    const saved = window.localStorage.getItem(key);
    if (!saved) return initialValue;
    return JSON.parse(saved) as T;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [prevKey, setPrevKey] = useState(key);
  const [value, setValue] = useState<T>(() => readStoredValue(key, initialValue));

  if (key !== prevKey) {
    setPrevKey(key);
    setValue(readStoredValue(key, initialValue));
  }

  useEffect(() => {
    if (key !== prevKey) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [key, prevKey, value]);

  return [value, setValue];
}
