#!/usr/bin/env node
// The old app for the numbers check (MIGRATION.md section 3.3, decision 23): today's web build of the Angular app
// (frontends/app's pwa-local build, the app the athlete used before the cutover, without its native plugins),
// served on this Mac so the simulator's Safari opens it, with one more path: /__seed, a page that writes a seeded
// phone's keys into this origin's localStorage, then opens the app.
//
//   node measure/maestro-numbers_server.mjs <root> <keys.json> [port]
//
// <root> is the build (frontends/app/dist/pwa-local), <keys.json> an object of ia_ keys and their stored text, as
// the Expo app's store holds them. The seed page removes every ia_ key first. Port 4410 unless named.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { createStaticServer } from '../../frontends/app/scripts/pwa-local.mjs';

const [root, keysFile, portText] = process.argv.slice(2);
if (!root || !keysFile) { console.error('usage: maestro-numbers_server.mjs <root> <keys.json> [port]'); process.exit(2); }
const port = Number(portText || 4410);
const files = createStaticServer(resolve(root));

/** The seed page: every ia_ key removed, the phone's written, then the app opened in place of this page. */
export function seedPage(keys) {
  const json = JSON.stringify(keys).replace(/</g, '\\u003c');
  return '<!DOCTYPE html><meta charset="utf-8"><title>seed</title><script>\n'
    + 'var K=' + json + ';\n'
    + 'Object.keys(localStorage).filter(function(k){return k.indexOf("ia_")===0;}).forEach(function(k){localStorage.removeItem(k);});\n'
    + 'Object.keys(K).forEach(function(k){localStorage.setItem(k,K[k]);});\n'
    + 'location.replace("/");\n</script>';
}

createServer((req, res) => {
  if ((req.url || '').startsWith('/__seed')) {
    const keys = JSON.parse(readFileSync(keysFile, 'utf8'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(seedPage(keys));
    return;
  }
  files.emit('request', req, res);
}).listen(port, () => console.log('numbers server: http://localhost:' + port + '/ (seed at /__seed)'));
