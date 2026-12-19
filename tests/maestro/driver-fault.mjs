// Whether a failed flow failed in Maestro's link to the simulator, not in the app (tests/maestro/run.mjs).
//
// On CI's fresh Mac the first run of Maestro's iOS driver can outlast its start-up wait, and a flow run after that
// can find the driver gone (pipeline run 49206424893: first-program wrote no result at all, and life-happens failed
// in 4 s on "Device became unreachable"; no step of either flow had run). Such a failure says nothing about the app,
// and the driver has to be started again before the flow's second try (maestro/second-try.mjs). A flow whose result
// names anything else (a step that did not find what it looked for) has its second try on the driver as it stands.

/** The driver's own errors, as Maestro 2.13.0 names them in a flow's JUnit result. */
export const DRIVER_ERRORS = [
  'IOSDriverTimeoutException',
  'DeviceUnreachableException',
  'XCUITestServerError$Unreachable',
];

/**
 * True when a failed flow's JUnit result (its text, or null when Maestro wrote none) shows the driver failed
 * before or under the flow: no result written, or a result whose failure names one of the driver's errors.
 * @param {string | null} junit
 */
export function driverFault(junit) {
  if (junit === null) return true;
  return DRIVER_ERRORS.some((e) => junit.includes(e));
}
