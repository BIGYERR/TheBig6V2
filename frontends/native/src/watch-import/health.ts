// Apple Health as this build holds it (MIGRATION.md phase 4; D292 Amendment 1): the HealthKit package
// (@kingstinct/react-native-healthkit) behind the import's own calls (health-bridge.ts), asked for once, when the
// bundle loads. A build without the package, a device with no Health, or a lookup that throws has no import: no
// Your watch block on Bugs and nothing read, as run-recorder/gps.ts leaves a build with no recorder.
import { type HealthBridge, type HealthCalls, healthOver } from './health-bridge';

function find(): HealthBridge | null {
  try {
    // Asked for here and nowhere else, inside the try: a build whose native half is missing throws as the package loads.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const kit = require('@kingstinct/react-native-healthkit') as unknown as HealthCalls;
    return kit && typeof kit.isHealthDataAvailable === 'function' ? healthOver(kit) : null;
  } catch {
    return null;
  }
}

/** Health, or null where this build or this device has none. */
export const HEALTH: HealthBridge | null = find();
