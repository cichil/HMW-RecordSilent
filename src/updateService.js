const { app, shell } = require('electron');
const crypto = require('crypto');
const fsp = require('fs/promises');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { spawn } = require('child_process');

const GITHUB_REPO_OWNER = 'cichil';
const GITHUB_REPO_NAME = 'HMW-RecordSilent';
const GITHUB_RELEASES_LATEST_URL = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases/latest`;
const GITHUB_RELEASES_LIST_URL = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases?per_page=8`;
const GITHUB_RELEASES_WEB_URL = `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases`;

const ALLOWED_DOWNLOAD_HOSTS = new Set([
  'github.com',
  'api.github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
  'codeload.github.com'
]);

function isAllowedUpdateDownloadUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      ALLOWED_DOWNLOAD_HOSTS.has(host) ||
      host.endsWith('.githubusercontent.com') ||
      host.endsWith('.github.com')
    );
  } catch {
    return false;
  }
}

function parseSha256Digest(raw) {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().toLowerCase();
  const hex = trimmed.startsWith('sha256:') ? trimmed.slice(7).trim() : trimmed;
  return /^[a-f0-9]{64}$/.test(hex) ? hex : undefined;
}

function parseSha256SumsFile(sumsText, targetFileName) {
  if (!sumsText || !targetFileName) return undefined;
  const needle = targetFileName.trim().toLowerCase();
  for (const rawLine of sumsText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^([a-fA-F0-9]{64})\s+\*?(.+)$/);
    if (!match) continue;
    const hash = match[1].toLowerCase();
    const filePart = match[2].trim().replace(/^.*[\\/]/, '').toLowerCase();
    if (filePart === needle) return hash;
  }
  return undefined;
}

function parseSemver(raw) {
  const cleaned = String(raw || '').trim().replace(/^v/i, '');
  const [corePart, ...preParts] = cleaned.split('-');
  const nums = corePart.split('.').map((n) => {
    const parsed = parseInt(n, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });
  return {
    major: nums[0] ?? 0,
    minor: nums[1] ?? 0,
    patch: nums[2] ?? 0,
    prerelease: preParts.join('-').trim()
  };
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;
  if (!pa.prerelease && pb.prerelease) return 1;
  if (pa.prerelease && !pb.prerelease) return -1;
  return pa.prerelease.localeCompare(pb.prerelease);
}

function pickBestWindowsAsset(assets, preference = 'installer') {
  if (!Array.isArray(assets) || assets.length === 0) return undefined;
  const exeAssets = assets.filter(
    (a) =>
      typeof a.name === 'string' &&
      a.name.toLowerCase().endsWith('.exe') &&
      typeof a.browser_download_url === 'string' &&
      isAllowedUpdateDownloadUrl(a.browser_download_url)
  );
  if (exeAssets.length === 0) return undefined;

  const preferred =
    preference === 'installer'
      ? exeAssets.find((a) => /hmw-recordsilent.*setup\.exe$/i.test(a.name)) ||
        exeAssets.find((a) => /setup\.exe$/i.test(a.name)) ||
        exeAssets.find((a) => /hmw-recordsilent.*portable\.exe$/i.test(a.name)) ||
        exeAssets[0]
      : exeAssets.find((a) => /hmw-recordsilent.*portable\.exe$/i.test(a.name)) ||
        exeAssets.find((a) => /portable\.exe$/i.test(a.name)) ||
        exeAssets.find((a) => /hmw-recordsilent.*setup\.exe$/i.test(a.name)) ||
        exeAssets[0];

  const sha256 = parseSha256Digest(preferred.digest);
  return {
    fileName: preferred.name,
    downloadUrl: preferred.browser_download_url,
    sizeBytes: Number(preferred.size) || 0,
    ...(sha256 ? { sha256 } : {})
  };
}

function buildPortableUpdateBatchScript({
  downloadedExePath,
  currentPortableExePath,
  targetFinalExePath,
  pidToWait
}) {
  const esc = (s) => s.replace(/%/g, '%%');
  const dl = esc(downloadedExePath);
  const curr = esc(currentPortableExePath);
  const finalTarget = esc(targetFinalExePath);
  const isSamePath = currentPortableExePath.toLowerCase() === targetFinalExePath.toLowerCase();

  return [
    '@echo off',
    'chcp 65001 >nul',
    'setlocal',
    `set "DL=${dl}"`,
    `set "CURR=${curr}"`,
    `set "FINAL=${finalTarget}"`,
    'set /a TRIES=0',
    ':WAIT_EXIT',
    `tasklist /FI "PID eq ${pidToWait}" 2>nul | find "${pidToWait}" >nul`,
    'if not errorlevel 1 (',
    '  set /a TRIES+=1',
    '  if %TRIES% LSS 40 (',
    '    timeout /t 1 /nobreak >nul',
    '    goto WAIT_EXIT',
    '  )',
    ')',
    'timeout /t 1 /nobreak >nul',
    'set /a CTRIES=0',
    ':COPY_LOOP',
    'copy /Y "%DL%" "%FINAL%" >nul 2>&1',
    'if errorlevel 1 (',
    '  set /a CTRIES+=1',
    '  if %CTRIES% LSS 15 (',
    '    timeout /t 1 /nobreak >nul',
    '    goto COPY_LOOP',
    '  )',
    '  start "" "%DL%"',
    '  goto CLEANUP',
    ')',
    ...(isSamePath ? [] : ['del /F /Q "%CURR%" >nul 2>&1']),
    'start "" "%FINAL%"',
    'del /F /Q "%DL%" >nul 2>&1',
    ':CLEANUP',
    'del /F /Q "%~f0" >nul 2>&1',
    ''
  ].join('\r\n');
}

function fetchJsonHttps(url, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': `HMW-RecordSilent/${app.getVersion()} (Windows; HMW Projects)`,
          Accept: 'application/vnd.github+json'
        },
        timeout: timeoutMs
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          if (!isAllowedUpdateDownloadUrl(res.headers.location)) {
            reject(new Error('Redirect host tidak diizinkan.'));
            return;
          }
          fetchJsonHttps(res.headers.location, timeoutMs).then(resolve, reject);
          return;
        }

        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if (status < 200 || status >= 300) {
            reject(new Error(`HTTP ${status}: ${text.slice(0, 180)}`));
            return;
          }
          try {
            resolve(JSON.parse(text));
          } catch {
            reject(new Error('Respons server pembaruan bukan JSON valid.'));
          }
        });
      }
    );

    req.on('timeout', () => req.destroy(new Error('Waktu pemeriksaan pembaruan habis (timeout).')));
    req.on('error', (err) => reject(err));
  });
}

function fetchTextHttps(url, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': `HMW-RecordSilent/${app.getVersion()} (Windows; HMW Projects)`,
          Accept: 'text/plain, application/octet-stream, */*'
        },
        timeout: timeoutMs
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          if (!isAllowedUpdateDownloadUrl(res.headers.location)) {
            reject(new Error('Redirect host tidak diizinkan.'));
            return;
          }
          fetchTextHttps(res.headers.location, timeoutMs).then(resolve, reject);
          return;
        }
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if (status < 200 || status >= 300) {
            reject(new Error(`HTTP ${status}`));
            return;
          }
          resolve(text);
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Timeout')));
    req.on('error', (err) => reject(err));
  });
}

function computeFileSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', (err) => reject(err));
    stream.on('end', () => resolve(hash.digest('hex').toLowerCase()));
  });
}

let activeDownloadAbort = null;
let lastDownloadedFilePath = null;
let lastVerifiedDownloadSha256 = null;

function getUpdateRuntimeMode() {
  if (Boolean(process.windowsStore)) {
    return { isPortable: false, isWindowsStore: true };
  }
  const portablePath = process.env.PORTABLE_EXECUTABLE_FILE;
  if (portablePath && fs.existsSync(portablePath)) {
    return { isPortable: true, isWindowsStore: false, portableExePath: portablePath };
  }
  return { isPortable: false, isWindowsStore: false };
}

async function checkForAppUpdates() {
  const currentVersion = app.getVersion();
  const checkedAt = Date.now();
  const runtime = getUpdateRuntimeMode();

  // Patuhi kebijakan Microsoft Store 10.2.5 bila berjalan sebagai paket Store
  if (runtime.isWindowsStore) {
    return {
      status: 'up-to-date',
      currentVersion,
      latestVersion: currentVersion,
      hasUpdate: false,
      releaseUrl: 'ms-windows-store://downloadsandupdates',
      checkedAt,
      isPortableMode: false,
      isWindowsStore: true
    };
  }

  try {
    let release = null;
    try {
      release = await fetchJsonHttps(GITHUB_RELEASES_LATEST_URL);
    } catch {
      const list = await fetchJsonHttps(GITHUB_RELEASES_LIST_URL);
      if (Array.isArray(list)) {
        release = list.find((r) => !r.draft && !r.prerelease) || list.find((r) => !r.draft) || null;
      }
    }

    if (!release || !release.tag_name) {
      return {
        status: 'up-to-date',
        currentVersion,
        latestVersion: currentVersion,
        hasUpdate: false,
        releaseUrl: GITHUB_RELEASES_WEB_URL,
        checkedAt,
        isPortableMode: runtime.isPortable
      };
    }

    const latestVersion = release.tag_name.replace(/^v/i, '').trim();
    const hasUpdate = compareSemver(latestVersion, currentVersion) > 0;
    const asset = pickBestWindowsAsset(
      release.assets,
      runtime.isPortable ? 'portable' : 'installer'
    );

    if (hasUpdate && asset && !asset.sha256 && Array.isArray(release.assets)) {
      const sumsAsset = release.assets.find(
        (a) =>
          typeof a.name === 'string' &&
          /^sha256sums\.txt$/i.test(a.name) &&
          typeof a.browser_download_url === 'string' &&
          isAllowedUpdateDownloadUrl(a.browser_download_url)
      );
      if (sumsAsset && sumsAsset.browser_download_url) {
        try {
          const sumsText = await fetchTextHttps(sumsAsset.browser_download_url);
          const parsedSha = parseSha256SumsFile(sumsText, asset.fileName);
          if (parsedSha) asset.sha256 = parsedSha;
        } catch {
          // Lanjutkan bila SHA256SUMS.txt belum tersedia
        }
      }
    }

    return {
      status: hasUpdate ? 'update-available' : 'up-to-date',
      currentVersion,
      latestVersion,
      releaseName: release.name || `HMW RecordSilent v${latestVersion}`,
      releaseNotes: (release.body || '').trim(),
      publishedAt: release.published_at,
      releaseUrl: release.html_url || `${GITHUB_RELEASES_WEB_URL}/tag/v${latestVersion}`,
      hasUpdate,
      asset,
      checkedAt,
      isPortableMode: runtime.isPortable
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isOffline =
      /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ENETUNREACH|ETIMEDOUT|timeout|network/i.test(message);

    return {
      status: isOffline ? 'offline' : 'error',
      currentVersion,
      latestVersion: currentVersion,
      hasUpdate: false,
      releaseUrl: GITHUB_RELEASES_WEB_URL,
      checkedAt,
      isPortableMode: runtime.isPortable,
      errorMessage: isOffline
        ? 'Tidak terhubung ke internet. HMW RecordSilent tetap dapat digunakan 100% offline.'
        : `Gagal memeriksa pembaruan: ${message}`
    };
  }
}

function cancelActiveUpdateDownload() {
  if (activeDownloadAbort) {
    activeDownloadAbort.cancel();
    activeDownloadAbort = null;
  }
}

function sanitizeExeFileName(rawName) {
  const base = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '-');
  return base.toLowerCase().endsWith('.exe') ? base : `${base}.exe`;
}

async function downloadUpdateAsset({ asset, onProgress }) {
  if (!asset || !isAllowedUpdateDownloadUrl(asset.downloadUrl)) {
    return {
      downloaded: false,
      error: 'URL unduhan tidak berasal dari server rilis GitHub resmi.'
    };
  }

  cancelActiveUpdateDownload();

  const runtime = getUpdateRuntimeMode();
  const safeName = sanitizeExeFileName(asset.fileName);
  const targetDir = runtime.isPortable
    ? path.join(app.getPath('temp'), 'hmw-recordsilent-updates')
    : path.join(app.getPath('downloads'), 'HMW-RecordSilent-Updates');

  await fsp.mkdir(targetDir, { recursive: true });
  const finalPath = path.join(targetDir, safeName);
  const partPath = `${finalPath}.part`;

  try {
    await fsp.rm(partPath, { force: true });
  } catch {}

  return new Promise((resolve) => {
    let cancelled = false;
    let settled = false;
    let currentReq = null;
    let writeStream = null;

    const finish = (res) => {
      if (settled) return;
      settled = true;
      activeDownloadAbort = null;
      resolve(res);
    };

    activeDownloadAbort = {
      cancel: () => {
        cancelled = true;
        try {
          if (currentReq) currentReq.destroy();
        } catch {}
        try {
          if (writeStream) writeStream.destroy();
        } catch {}
        fsp.rm(partPath, { force: true }).catch(() => {});
        finish({ downloaded: false, cancelled: true });
      }
    };

    const startGet = (urlStr, redirectsLeft) => {
      if (cancelled) return;
      if (redirectsLeft < 0) {
        finish({ downloaded: false, error: 'Terlalu banyak pengalihan URL unduhan.' });
        return;
      }

      currentReq = https.get(
        urlStr,
        {
          headers: {
            'User-Agent': `HMW-RecordSilent/${app.getVersion()} (Windows; HMW Projects)`,
            Accept: 'application/octet-stream'
          },
          timeout: 30000
        },
        (res) => {
          if (cancelled) {
            res.resume();
            return;
          }

          const status = res.statusCode || 0;
          if (status >= 300 && status < 400 && res.headers.location) {
            res.resume();
            const nextUrl = res.headers.location;
            if (!isAllowedUpdateDownloadUrl(nextUrl)) {
              finish({ downloaded: false, error: 'Host pengalihan unduhan tidak dipercaya.' });
              return;
            }
            startGet(nextUrl, redirectsLeft - 1);
            return;
          }

          if (status < 200 || status >= 300) {
            res.resume();
            finish({ downloaded: false, error: `Server menolak unduhan (HTTP ${status}).` });
            return;
          }

          const headerLen = Number(res.headers['content-length']) || 0;
          const totalBytes = headerLen > 0 ? headerLen : asset.sizeBytes;
          let transferredBytes = 0;
          const startedAt = Date.now();
          let lastEmitAt = 0;
          const sha256Hasher = crypto.createHash('sha256');
          const expectedSha256 = parseSha256Digest(asset.sha256);

          writeStream = fs.createWriteStream(partPath);

          res.on('data', (chunk) => {
            if (cancelled) return;
            sha256Hasher.update(chunk);
            transferredBytes += chunk.length;
            const now = Date.now();
            if (now - lastEmitAt >= 120 || (totalBytes > 0 && transferredBytes >= totalBytes)) {
              lastEmitAt = now;
              const elapsedSec = Math.max(0.15, (now - startedAt) / 1000);
              const bytesPerSecond = Math.round(transferredBytes / elapsedSec);
              const percent =
                totalBytes > 0
                  ? Math.min(99, Math.round((transferredBytes / totalBytes) * 100))
                  : 0;
              if (onProgress) {
                onProgress({ percent, transferredBytes, totalBytes, bytesPerSecond });
              }
            }
          });

          res.on('error', (err) => {
            if (writeStream) writeStream.destroy();
            fsp.rm(partPath, { force: true }).catch(() => {});
            finish({ downloaded: false, error: `Koneksi unduhan terputus: ${err.message}` });
          });

          writeStream.on('error', (err) => {
            fsp.rm(partPath, { force: true }).catch(() => {});
            finish({ downloaded: false, error: `Gagal menyimpan file pembaruan: ${err.message}` });
          });

          writeStream.on('finish', async () => {
            if (cancelled) return;
            try {
              const stat = await fsp.stat(partPath);
              if (stat.size < 1024 * 512) {
                throw new Error('Ukuran file pembaruan terlalu kecil / rusak.');
              }
              if (totalBytes > 0 && Math.abs(stat.size - totalBytes) > 4096) {
                throw new Error('Ukuran file yang diunduh tidak cocok dengan server.');
              }

              // Validasi magic header Windows PE executable ("MZ")
              const fh = await fsp.open(partPath, 'r');
              const magic = Buffer.alloc(2);
              await fh.read(magic, 0, 2, 0);
              await fh.close();
              if (magic[0] !== 0x4d || magic[1] !== 0x5a) {
                throw new Error('File yang diunduh bukan aplikasi Windows (.exe) yang valid.');
              }

              // Verifikasi integritas SHA-256
              const computedSha256 = sha256Hasher.digest('hex').toLowerCase();
              if (expectedSha256 && computedSha256 !== expectedSha256) {
                throw new Error(
                  'Verifikasi integritas kriptografi SHA-256 gagal! File pembaruan ditolak demi keamanan.'
                );
              }

              await fsp.rm(finalPath, { force: true });
              await fsp.rename(partPath, finalPath);
              lastDownloadedFilePath = finalPath;
              lastVerifiedDownloadSha256 = computedSha256;

              if (onProgress) {
                onProgress({
                  percent: 100,
                  transferredBytes: stat.size,
                  totalBytes: stat.size,
                  bytesPerSecond: 0
                });
              }

              finish({ downloaded: true, filePath: finalPath });
            } catch (verifyErr) {
              await fsp.rm(partPath, { force: true }).catch(() => {});
              finish({
                downloaded: false,
                error: verifyErr instanceof Error ? verifyErr.message : 'Verifikasi file gagal.'
              });
            }
          });

          res.pipe(writeStream);
        }
      );

      currentReq.on('timeout', () => {
        if (currentReq) currentReq.destroy(new Error('Unduhan terhenti (timeout).'));
      });
      currentReq.on('error', (err) => {
        if (!cancelled) {
          finish({ downloaded: false, error: `Gagal mengunduh pembaruan: ${err.message}` });
        }
      });
    };

    startGet(asset.downloadUrl, 5);
  });
}

async function applyDownloadedUpdateAndRestart({ downloadedFilePath, onBeforeQuit } = {}) {
  if (
    !lastDownloadedFilePath ||
    !lastVerifiedDownloadSha256 ||
    (downloadedFilePath &&
      path.resolve(downloadedFilePath).toLowerCase() !==
        path.resolve(lastDownloadedFilePath).toLowerCase())
  ) {
    return {
      started: false,
      mode: 'portable-replace',
      error: 'Otorisasi keamanan pembaruan tidak valid. Silakan unduh ulang pembaruan resmi.'
    };
  }

  const filePath = lastDownloadedFilePath;
  if (!fs.existsSync(filePath)) {
    return {
      started: false,
      mode: 'portable-replace',
      error: 'File pembaruan tidak ditemukan. Silakan unduh ulang.'
    };
  }

  // Anti-TOCTOU SHA-256 re-verification right before execution
  try {
    const currentHash = await computeFileSha256(filePath);
    if (currentHash !== lastVerifiedDownloadSha256) {
      await fsp.rm(filePath, { force: true }).catch(() => {});
      lastDownloadedFilePath = null;
      lastVerifiedDownloadSha256 = null;
      return {
        started: false,
        mode: 'portable-replace',
        error: 'Integritas file pembaruan berubah (SHA-256 tidak cocok). Eksekusi dibatalkan.'
      };
    }
  } catch {
    return {
      started: false,
      mode: 'portable-replace',
      error: 'Gagal memverifikasi ulang integritas SHA-256 file pembaruan.'
    };
  }

  const runtime = getUpdateRuntimeMode();

  if (runtime.isPortable && runtime.portableExePath) {
    const portableDir = path.dirname(runtime.portableExePath);
    const oldBaseName = path.basename(runtime.portableExePath);
    const newBaseName = path.basename(filePath);

    const isVersionedDefaultName = /^hmw-recordsilent-\d+\.\d+\.\d+.*-portable\.exe$/i.test(
      oldBaseName
    );
    const finalTargetPath = isVersionedDefaultName
      ? path.join(portableDir, newBaseName)
      : runtime.portableExePath;

    const scriptDir = path.join(app.getPath('temp'), 'hmw-recordsilent-updates');
    await fsp.mkdir(scriptDir, { recursive: true });
    const scriptPath = path.join(scriptDir, `apply-update-${Date.now()}.cmd`);

    const scriptContent = buildPortableUpdateBatchScript({
      downloadedExePath: filePath,
      currentPortableExePath: runtime.portableExePath,
      targetFinalExePath: finalTargetPath,
      pidToWait: process.pid
    });

    await fsp.writeFile(scriptPath, scriptContent, 'utf8');

    const child = spawn('cmd.exe', ['/c', scriptPath], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    });
    child.unref();

    if (onBeforeQuit) await onBeforeQuit();
    setTimeout(() => {
      app.exit(0);
    }, 250);

    return {
      started: true,
      mode: 'portable-replace',
      launchedPath: finalTargetPath
    };
  }

  // Installed NSIS Setup mode
  try {
    const child = spawn(filePath, [], {
      detached: true,
      stdio: 'ignore'
    });
    child.unref();
  } catch {
    const openErr = await shell.openPath(filePath);
    if (openErr) {
      shell.showItemInFolder(filePath);
      return {
        started: false,
        mode: 'launch-new-exe',
        launchedPath: filePath,
        error: `Tidak dapat meluncurkan installer otomatis (${openErr}). Folder file telah dibuka.`
      };
    }
  }

  if (onBeforeQuit) await onBeforeQuit();
  setTimeout(() => {
    app.exit(0);
  }, 350);

  return {
    started: true,
    mode: 'launch-new-exe',
    launchedPath: filePath
  };
}

module.exports = {
  GITHUB_REPO_OWNER,
  GITHUB_REPO_NAME,
  GITHUB_RELEASES_WEB_URL,
  isAllowedUpdateDownloadUrl,
  compareSemver,
  checkForAppUpdates,
  downloadUpdateAsset,
  cancelActiveUpdateDownload,
  applyDownloadedUpdateAndRestart
};
