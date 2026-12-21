import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

interface QueueItem {
  id: string;
  path: string;
  body: unknown;
}

const KEY = 'glowlog.offlineQueue';

async function readQueue(): Promise<QueueItem[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as QueueItem[]) : [];
}

async function writeQueue(items: QueueItem[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}

export async function enqueue(path: string, body: unknown): Promise<void> {
  const items = await readQueue();
  items.push({ id: `${Date.now()}`, path, body });
  await writeQueue(items);
}

export async function flushQueue(): Promise<void> {
  const items = await readQueue();
  const remaining: QueueItem[] = [];
  for (const item of items) {
    try {
      await api(item.path, { method: 'POST', body: JSON.stringify(item.body) });
    } catch {
      remaining.push(item);
    }
  }
  await writeQueue(remaining);
}
