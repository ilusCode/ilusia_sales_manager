/**
 * The photos can be kept by a separate service, the files API (ilusia-files-api, in Python), which
 * uses the same MongoDB collection. When `FILES_API_URL` says where it is, this service forwards
 * `/api/files` to it; the app keeps calling the same routes. Each request carries the key both
 * share, `INTERNAL_API_KEY`, in `X-Internal-Key`: the files API answers no one else.
 */

const TIMEOUT_MS = 30_000;

/** The header that tells the files and backups APIs the request comes from this service. */
export function internalKey(key) {
  return key ? { 'X-Internal-Key': key } : {};
}

/** The files API could not be reached, or did not answer in time. */
export class FilesApiUnavailable extends Error {}

export function createFilesApi(base, request = fetch, key = undefined) {
  const url = (id) => new URL(id ? `/api/files/${encodeURIComponent(id)}` : '/api/files', base);

  async function call(target, options = {}) {
    try {
      return await request(target, {
        ...options,
        headers: { ...options.headers, ...internalKey(key) },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new FilesApiUnavailable(error.cause?.message ?? error.message);
    }
  }

  /** Its JSON answer; if it is not JSON, an error saying what status it had. */
  async function answer(response) {
    try {
      return await response.json();
    } catch {
      return { error: `The files API answered ${response.status}.` };
    }
  }

  return {
    /** Saves a photo: the status and `{ id }`, or `{ error }`. */
    async upload(type, data) {
      const response = await call(url(), {
        method: 'POST',
        headers: { 'Content-Type': type },
        body: data,
      });
      return { status: response.status, body: await answer(response) };
    },

    /** A photo, with its type, or the status and `{ error }` when there is none. */
    async read(id) {
      const response = await call(url(id));
      if (response.status !== 200) return { status: response.status, body: await answer(response) };
      return {
        status: 200,
        type: response.headers.get('content-type'),
        data: Buffer.from(await response.arrayBuffer()),
      };
    },
  };
}
