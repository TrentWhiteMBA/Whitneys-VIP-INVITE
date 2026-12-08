let cachedBlobUrl: string | null = null;
let blobPromise: Promise<string | null> | null = null;

/**
 * Fetches the silent faststart MP4 once via normal browser fetch (avoiding iOS AVPlayer
 * out-of-process 206 Partial Content byte-range failures on published/standalone proxies)
 * and shares an instant in-memory Blob URL across components.
 */
export function getGoldenAppleBlobUrl(): Promise<string | null> {
  if (cachedBlobUrl) {
    return Promise.resolve(cachedBlobUrl);
  }
  if (blobPromise) {
    return blobPromise;
  }

  blobPromise = fetch('/golden-apple.mp4', { credentials: 'same-origin' })
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load video');
      return res.blob();
    })
    .then((blob) => {
      cachedBlobUrl = URL.createObjectURL(blob);
      return cachedBlobUrl;
    })
    .catch(() => null);

  return blobPromise;
}
