const MAX_RETRIES = 3;
const TIMEOUT_MS = 45000;
const RETRY_DELAY_MS = 4000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetch(url, options = {}, onRetry) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`Server error (${response.status}): ${text || response.statusText}`);
      }

      return response;
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err;

      const isConnectivityIssue =
        err.name === "AbortError" || err.message === "Failed to fetch" || err instanceof TypeError;

      if (!isConnectivityIssue || attempt === MAX_RETRIES) {
        throw lastError;
      }

      if (onRetry) onRetry(attempt, MAX_RETRIES);
      await sleep(RETRY_DELAY_MS * attempt);
    }
  }

  throw lastError;
}
