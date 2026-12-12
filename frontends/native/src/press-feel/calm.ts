import { AccessibilityInfo } from 'react-native';

/**
 * Whether the phone asks for Reduce Motion, as the app last heard: read once when first asked, then kept in step
 * with the setting. The pill and the presses settle at once while it is on (D266 item 4).
 */
let calm = false;
let heard = false;

export function calmNow(): boolean {
  if (!heard) {
    heard = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { calm = v; }, () => {});
    AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { calm = v; });
  }
  return calm;
}
