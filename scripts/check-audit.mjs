// Release gate for production dependency advisories (§6.5, issue #38).
// Fails on any high or critical advisory that is not accepted below.
import { execFileSync } from 'node:child_process';

// Each entry needs a reason and is re-checked when the SDK is upgraded.
const ACCEPTED = {
  // decode-uri-component 0.2.x via expo-router → query-string 7. Denial of
  // service from a malformed URL handled on the user's own device. The fixed
  // release is ESM-only and the router loads it with require(); expo-router 58
  // (Expo SDK 58) drops the dependency.
  'GHSA-vcc3-ghjq-m6fr': 'expo-router on SDK 57',
  'GHSA-qr28-fpjm-wq7f': 'expo-router on SDK 57',
};

let output;
try {
  output = execFileSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
} catch (error) {
  // npm audit exits non-zero when it finds advisories; the report is on stdout.
  output = error.stdout;
}

const report = JSON.parse(output);
if (!report.vulnerabilities) {
  console.error('npm audit did not return a report:', report.message ?? report.error ?? output);
  process.exit(1);
}

const blocking = new Map();
for (const entry of Object.values(report.vulnerabilities)) {
  for (const advisory of entry.via) {
    if (typeof advisory !== 'object' || !['high', 'critical'].includes(advisory.severity)) continue;
    const id = advisory.url.split('/').pop();
    if (!(id in ACCEPTED)) blocking.set(id, `${advisory.severity} ${advisory.name}: ${advisory.title} ${advisory.url}`);
  }
}

if (blocking.size > 0) {
  console.error(`Unaccepted production advisories:\n${[...blocking.values()].join('\n')}`);
  process.exit(1);
}
console.log('No unaccepted high or critical production advisories.');
