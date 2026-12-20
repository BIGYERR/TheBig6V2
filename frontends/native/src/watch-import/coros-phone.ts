// The phone's half of Sign in to COROS (D354, coros-account.ts): the Keychain (expo-secure-store), iOS's sign in
// sheet (expo-web-browser, ASWebAuthenticationSession) and the bytes and hash PKCE needs (expo-crypto), asked for
// once, when the bundle loads. A build without them has no sign in, and the import reads as it did before D354.
import type { CorosDeps } from './coros-account';

function find(): CorosDeps | null {
  try {
    // Asked for here and nowhere else, inside the try: a build whose native half is missing throws as a package loads.
    /* eslint-disable @typescript-eslint/no-require-imports */
    const Secure = require('expo-secure-store') as typeof import('expo-secure-store');
    const Browser = require('expo-web-browser') as typeof import('expo-web-browser');
    const Crypto = require('expo-crypto') as typeof import('expo-crypto');
    /* eslint-enable @typescript-eslint/no-require-imports */
    // This phone only, never synced or in a backup; readable after the first unlock, as a read Health wakes the app for may run locked.
    const opts = { keychainAccessible: Secure.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
    return {
      keys: {
        get: (k) => Secure.getItemAsync(k, opts),
        set: (k, v) => Secure.setItemAsync(k, v, opts),
        del: (k) => Secure.deleteItemAsync(k, opts),
      },
      fetch: (url, init) => fetch(url, init),
      open: async (url, back) => {
        const r = await Browser.openAuthSessionAsync(url, back, { preferEphemeralSession: false });
        return r.type === 'success' ? r.url : null;
      },
      random: (n) => Crypto.getRandomBytes(n),
      sha256: (s) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, s, { encoding: Crypto.CryptoEncoding.BASE64 }),
      now: () => Date.now(),
    };
  } catch {
    return null;
  }
}

/** The phone's COROS account, or null where this build has none. */
export const COROS_PHONE: CorosDeps | null = find();
