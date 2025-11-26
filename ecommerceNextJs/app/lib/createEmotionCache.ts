import createCache from '@emotion/cache';

// Create a client-side cache, shared for the whole session of the user in the browser.
export default function createEmotionCache() {
  return createCache({ key: 'css', prepend: true });
}
