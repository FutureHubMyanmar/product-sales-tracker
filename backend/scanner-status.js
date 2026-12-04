const { execFile } = require('node:child_process');
const { join } = require('node:path');
const { promisify } = require('node:util');

const run = promisify(execFile);
let cached;
let pending;

async function readStatus(instanceId) {
  try {
    const pnputil = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'pnputil.exe');
    const { stdout } = await run(pnputil, ['/enum-devices', '/connected', '/instanceid', instanceId], {
      timeout: 3000,
      windowsHide: true,
    });
    const connected = stdout.split(/\r?\n/).some(line =>
      line.slice(line.indexOf(':') + 1).trim().toUpperCase() === instanceId.toUpperCase(),
    );
    return connected ? 'connected' : 'disconnected';
  } catch {
    return 'unavailable';
  }
}

async function scannerStatus() {
  const instanceId = process.env.BARCODE_SCANNER_INSTANCE_ID?.trim();
  if (!instanceId) return 'unconfigured';
  if (process.platform !== 'win32') return 'unavailable';
  if (cached && cached.expiresAt > Date.now()) return cached.status;
  if (!pending) {
    pending = readStatus(instanceId).then(status => {
      cached = { status, expiresAt: Date.now() + 3000 };
      return status;
    }).finally(() => { pending = undefined; });
  }
  return pending;
}

module.exports = { scannerStatus };
