import { AppLanguage } from './types';
import { getAllNativeStringsForLang } from './nativeRegistry';

const DB_NAME = 'cyberland_i18n_cache_v1';
const STORE_NAME = 'translations';

interface QueueItem {
  text: string;
  resolvers: Array<(translated: string) => void>;
}

const memoryCaches = new Map<string, Map<string, string>>();
const loadedBuckets = new Set<string>();
const loadingPromises = new Map<string, Promise<void>>();
const nativeSkipSets = new Map<AppLanguage, Set<string>>();

let activeRequests = 0;
const translatingListeners = new Set<(busy: boolean) => void>();

function notifyBusyState(): void {
  const busy = activeRequests > 0;
  for (const listener of translatingListeners) {
    listener(busy);
  }
}

export function subscribeTranslatingState(listener: (busy: boolean) => void): () => void {
  translatingListeners.add(listener);
  listener(activeRequests > 0);
  return () => {
    translatingListeners.delete(listener);
  };
}

function getBucketKey(lang: AppLanguage, bilingual: boolean): string {
  return `${lang}:${bilingual ? 'bi' : 'std'}`;
}

function getMemoryCache(bucketKey: string): Map<string, string> {
  let map = memoryCaches.get(bucketKey);
  if (!map) {
    map = new Map<string, string>();
    memoryCaches.set(bucketKey, map);
  }
  return map;
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

let dbPromise: Promise<IDBDatabase | null> | null = null;
function getDb(): Promise<IDBDatabase | null> {
  if (!dbPromise) {
    dbPromise = openCacheDb();
  }
  return dbPromise;
}

export async function warmTranslationCache(lang: AppLanguage, bilingual: boolean): Promise<void> {
  if (lang === 'fr') return;
  const bucketKey = getBucketKey(lang, bilingual);
  if (loadedBuckets.has(bucketKey)) return;

  const existing = loadingPromises.get(bucketKey);
  if (existing) return existing;

  const task = (async () => {
    const db = await getDb();
    if (!db) {
      loadedBuckets.add(bucketKey);
      return;
    }
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(bucketKey);
        req.onsuccess = () => {
          const data = req.result as Record<string, string> | undefined;
          if (data && typeof data === 'object') {
            const mem = getMemoryCache(bucketKey);
            for (const [k, v] of Object.entries(data)) {
              if (typeof v === 'string') mem.set(k, v);
            }
          }
          loadedBuckets.add(bucketKey);
          resolve();
        };
        req.onerror = () => {
          loadedBuckets.add(bucketKey);
          resolve();
        };
      } catch {
        loadedBuckets.add(bucketKey);
        resolve();
      }
    });
  })();

  loadingPromises.set(bucketKey, task);
  try {
    await task;
  } finally {
    loadingPromises.delete(bucketKey);
  }
}

const persistTimers = new Map<string, number>();

function schedulePersistBucket(bucketKey: string): void {
  if (typeof window === 'undefined') return;
  const existing = persistTimers.get(bucketKey);
  if (existing !== undefined) {
    window.clearTimeout(existing);
  }
  const timer = window.setTimeout(async () => {
    persistTimers.delete(bucketKey);
    const db = await getDb();
    if (!db) return;
    const mem = getMemoryCache(bucketKey);
    // Keep at most 12,000 entries per language bucket in IndexedDB
    const entries = Array.from(mem.entries()).slice(-12_000);
    const serialized: Record<string, string> = Object.fromEntries(entries);
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(serialized, bucketKey);
    } catch {
      // Ignore storage quota errors
    }
  }, 600);
  persistTimers.set(bucketKey, timer);
}

function getNativeSkipSet(lang: AppLanguage): Set<string> {
  let set = nativeSkipSets.get(lang);
  if (!set) {
    set = getAllNativeStringsForLang(lang);
    nativeSkipSets.set(lang, set);
  }
  return set;
}

const PURE_TECHNICAL_PATTERN =
  /^(?:[\d\s.,:%+\-–—/\\|·•★☆✓✗×()[\]{}<>#@!?=*'"]+|[0-9]{1,3}(?:\.[0-9]{1,3}){3}(?:\/\d{1,2})?(?::\d{1,5})?|(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}|https?:\/\/\S+|\/[a-z0-9._\-/]+|[A-Z]:\\[^\s]+|[\w.-]+@[\w.-]+\.[a-z]{2,}|\+?\d+\s*(?:XP|ms|Mbps|Gbps|KB|MB|GB|TB|Hz|GHz|px|rem|%|s|min|h)|[A-Z0-9][A-Z0-9/_.\-+]{0,14})$/;

const CLI_COMMAND_PREFIX_PATTERN =
  /^(?:\$\s+|#\s+|>\s+|PS>\s+|sudo\s+|nmap\s+|tcpdump\s+|tshark\s+|kubectl\s+|docker\s+|iptables\s+|nft\s+|ip\s+(?:a|addr|route|link|neigh)\b|ping\s+|traceroute\s+|tracert\s+|dig\s+|nslookup\s+|curl\s+|wget\s+|ssh\s+|scp\s+|chmod\s+|chown\s+|systemctl\s+|journalctl\s+|grep\s+|awk\s+|sed\s+|cat\s+\/|ls\s+-|netstat\s+|ss\s+-|openssl\s+|git\s+|npm\s+|npx\s+|terraform\s+|ansible(?:-playbook)?\s+|SELECT\s+|INSERT\s+|UPDATE\s+|DELETE\s+|GET\s+\/|POST\s+\/|PUT\s+\/|PATCH\s+\/|HTTP\/1\.[01]|HTTP\/2|alert\s+(?:tcp|udp|http|dns|tls)\s+)/i;

const ARABIC_SCRIPT_REGEX = /[\u0600-\u06FF]/;

const BRAND_AND_KEEP_SET = new Set([
  'Cyberland',
  'CYBERLAND',
  'Français',
  'English',
  'Español',
  'Deutsch',
  'العربية',
  'FR',
  'EN',
  'ES',
  'DE',
  'AR',
  'Ctrl+K',
  '⌘K',
  'Esc',
  'Enter',
]);

export function shouldTranslateText(raw: string, targetLang: AppLanguage): boolean {
  if (targetLang === 'fr') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 2) return false;
  if (BRAND_AND_KEEP_SET.has(trimmed)) return false;

  // Must contain at least two letters
  const letters = trimmed.match(/[A-Za-zÀ-ÖØ-öø-ÿ\u0600-\u06FF]/g);
  if (!letters || letters.length < 2) return false;

  // Already in Arabic script when target is Arabic
  if (targetLang === 'ar' && ARABIC_SCRIPT_REGEX.test(trimmed)) {
    return false;
  }

  // Already localized natively via uiTranslations or courseTranslations
  if (getNativeSkipSet(targetLang).has(trimmed)) {
    return false;
  }

  // Skip pure numbers, IPs, URLs, paths, emails, short acronyms, and CLI commands
  if (PURE_TECHNICAL_PATTERN.test(trimmed)) return false;
  if (CLI_COMMAND_PREFIX_PATTERN.test(trimmed)) return false;

  return true;
}

export function getCachedTranslation(
  text: string,
  lang: AppLanguage,
  bilingual: boolean
): string | undefined {
  if (lang === 'fr') return text;
  const trimmed = text.trim();
  const bucketKey = getBucketKey(lang, bilingual);
  return getMemoryCache(bucketKey).get(trimmed);
}

interface BucketQueue {
  pending: Map<string, QueueItem>;
  inFlight: Map<string, Promise<string>>;
  flushTimer: number | null;
}

const bucketQueues = new Map<string, BucketQueue>();

function getQueue(bucketKey: string): BucketQueue {
  let q = bucketQueues.get(bucketKey);
  if (!q) {
    q = {
      pending: new Map(),
      inFlight: new Map(),
      flushTimer: null,
    };
    bucketQueues.set(bucketKey, q);
  }
  return q;
}

const activeControllers = new Map<string, Set<AbortController>>();

export function cancelPendingTranslationsExcept(activeLang: AppLanguage): void {
  for (const [bucketKey, controllers] of activeControllers.entries()) {
    if (!bucketKey.startsWith(`${activeLang}:`)) {
      for (const ctrl of controllers) {
        ctrl.abort();
      }
      controllers.clear();
    }
  }
  for (const [bucketKey, queue] of bucketQueues.entries()) {
    if (!bucketKey.startsWith(`${activeLang}:`)) {
      if (queue.flushTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(queue.flushTimer);
        queue.flushTimer = null;
      }
      for (const item of queue.pending.values()) {
        for (const resolve of item.resolvers) {
          resolve(item.text);
        }
      }
      queue.pending.clear();
      queue.inFlight.clear();
    }
  }
}

async function sendTranslationBatch(
  bucketKey: string,
  texts: string[],
  lang: AppLanguage,
  bilingual: boolean
): Promise<string[]> {
  activeRequests += 1;
  notifyBusyState();
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  if (controller) {
    let set = activeControllers.get(bucketKey);
    if (!set) {
      set = new Set();
      activeControllers.set(bucketKey, set);
    }
    set.add(controller);
  }
  const timeoutId =
    controller && typeof window !== 'undefined'
      ? window.setTimeout(() => controller.abort(), 15_000)
      : null;
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        targetLang: lang,
        texts,
        bilingual,
      }),
      signal: controller?.signal,
    });
    if (!res.ok) {
      return texts;
    }
    const data = (await res.json()) as { ok?: boolean; translations?: unknown };
    if (data.ok && Array.isArray(data.translations) && data.translations.length === texts.length) {
      return data.translations.map((item, idx) =>
        typeof item === 'string' && item.trim().length > 0 ? item : texts[idx]
      );
    }
    return texts;
  } catch {
    return texts;
  } finally {
    if (timeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(timeoutId);
    }
    if (controller) {
      activeControllers.get(bucketKey)?.delete(controller);
    }
    activeRequests = Math.max(0, activeRequests - 1);
    notifyBusyState();
  }
}

async function flushQueue(bucketKey: string, lang: AppLanguage, bilingual: boolean): Promise<void> {
  const queue = getQueue(bucketKey);
  queue.flushTimer = null;

  if (queue.pending.size === 0) return;

  const items = Array.from(queue.pending.values());
  queue.pending.clear();

  // Chunk into optimal batches (max 35 items or 9,000 chars per request)
  const chunks: QueueItem[][] = [];
  let currentChunk: QueueItem[] = [];
  let currentChars = 0;

  for (const item of items) {
    if (
      currentChunk.length >= 35 ||
      (currentChunk.length > 0 && currentChars + item.text.length > 9000)
    ) {
      chunks.push(currentChunk);
      currentChunk = [];
      currentChars = 0;
    }
    currentChunk.push(item);
    currentChars += item.text.length;
  }
  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  const mem = getMemoryCache(bucketKey);

  // Run up to 3 chunks concurrently for fast full-page translation
  const CONCURRENCY = 3;
  let cursor = 0;

  const runWorker = async () => {
    while (cursor < chunks.length) {
      const chunkIndex = cursor++;
      const chunk = chunks[chunkIndex];
      const texts = chunk.map((c) => c.text);
      const translated = await sendTranslationBatch(bucketKey, texts, lang, bilingual);

      let didWrite = false;
      for (let i = 0; i < chunk.length; i++) {
        const src = chunk[i].text;
        const dst = translated[i] ?? src;
        if (dst !== src) {
          mem.set(src, dst);
          didWrite = true;
        }
        for (const resolve of chunk[i].resolvers) {
          resolve(dst);
        }
        queue.inFlight.delete(src);
      }
      if (didWrite) {
        schedulePersistBucket(bucketKey);
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, () => runWorker()));
}

export function requestTextTranslation(
  rawText: string,
  lang: AppLanguage,
  bilingual: boolean
): Promise<string> {
  if (lang === 'fr') return Promise.resolve(rawText);
  const trimmed = rawText.trim();
  if (!shouldTranslateText(trimmed, lang)) {
    return Promise.resolve(rawText);
  }

  const bucketKey = getBucketKey(lang, bilingual);
  const mem = getMemoryCache(bucketKey);
  const cached = mem.get(trimmed);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }

  const queue = getQueue(bucketKey);
  const existingPromise = queue.inFlight.get(trimmed);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = new Promise<string>((resolve) => {
    const pendingItem = queue.pending.get(trimmed);
    if (pendingItem) {
      pendingItem.resolvers.push(resolve);
    } else {
      queue.pending.set(trimmed, {
        text: trimmed,
        resolvers: [resolve],
      });
    }

    if (queue.flushTimer === null && typeof window !== 'undefined') {
      queue.flushTimer = window.setTimeout(() => {
        void flushQueue(bucketKey, lang, bilingual);
      }, 45);
    }
  });

  queue.inFlight.set(trimmed, promise);
  return promise;
}

export async function translateTextNow(
  text: string,
  lang: AppLanguage,
  bilingual = false
): Promise<string> {
  if (lang === 'fr' || !text.trim()) return text;
  await warmTranslationCache(lang, bilingual);
  return requestTextTranslation(text, lang, bilingual);
}
