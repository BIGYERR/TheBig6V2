// The way into the COROS app (D359 Amendment 2, docs/decisions/send-to-watch.md). COROS publishes no address for it: this
// one is what COROS's own page (s.coros.com/partner) sends an iPhone to, and it opened the app on Mario's phone.
export const COROS_APP = 'gccomcoros796://';
export const COROS_STORE = 'https://apps.apple.com/app/id1277625343';

/** Opens the COROS app, or its App Store page only where the phone refuses the address: COROS is not on it. */
export const openCorosWith = (open: (url: string) => Promise<unknown>): Promise<void> =>
  open(COROS_APP).catch(() => open(COROS_STORE)).then(() => { /* opened */ }, () => { /* neither: the taps stay on screen */ });
