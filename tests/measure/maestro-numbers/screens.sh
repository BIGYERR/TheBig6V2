#!/bin/bash
# The numbers check's reads (MIGRATION.md section 3.3, decision 23): each screen of one app opened by its flow
# (<app>-<screen>.yaml), read by `maestro hierarchy` at the top and after each of three swipes down
# (<app>-scroll.yaml), into <out>/<app>-<screen>-<n>.json. Then measure/maestro-numbers_compare.mjs compares them.
#   bash measure/maestro-numbers/screens.sh <udid> <expo|old> <out folder>
# The Expo app must hold the seeded state, and for old, measure/maestro-numbers_server.mjs must be serving it.
set -u
D=$1 APP=$2 OUT=$3
HERE=$(cd "$(dirname "$0")" && pwd)
export MAESTRO_CLI_NO_ANALYTICS=1
[ -z "${JAVA_HOME:-}" ] && [ -d /opt/homebrew/opt/openjdk@17 ] && export JAVA_HOME=/opt/homebrew/opt/openjdk@17
mkdir -p "$OUT"
for s in week day2 day4 progress programs; do
  maestro --device "$D" test "$HERE/$APP-$s.yaml" > "$OUT/$APP-$s.log" 2>&1 || { echo "$APP $s: its flow failed, $OUT/$APP-$s.log"; exit 1; }
  for n in 0 1 2 3; do
    [ $n -gt 0 ] && { maestro --device "$D" test "$HERE/$APP-scroll.yaml" >> "$OUT/$APP-$s.log" 2>&1 || exit 1; }
    maestro --device "$D" hierarchy > "$OUT/$APP-$s-$n.json" 2>> "$OUT/$APP-$s.log" || exit 1
  done
  echo "$APP $s: 4 reads"
done
