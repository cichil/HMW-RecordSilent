const {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
  powerSaveBlocker,
  powerMonitor,
  globalShortcut,
  dialog,
  shell,
  session
} = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');
const zlib = require('zlib');
const { execFile } = require('child_process');
const {
  GITHUB_RELEASES_WEB_URL,
  checkForAppUpdates,
  downloadUpdateAsset,
  cancelActiveUpdateDownload,
  applyDownloadedUpdateAndRestart
} = require('./updateService');

// ============================================================================
// CRITICAL: Prevent Chromium from throttling or suspending camera capture when:
// 1. User switches to another full-screen app (window occluded)
// 2. Window is minimized or hidden to System Tray
// 3. Windows screen is locked (Win+L / WTS_SESSION_LOCK)
// ============================================================================
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch(
  'disable-features',
  'CalculateNativeWinOcclusion,IntensiveWakeUpThrottling,TimeoutHangingVideoCaptureStarts'
);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// ============================================================================
// Pure-JS PNG Icon Generator & Official HMW Brand Icon Loader
// ============================================================================
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function resolveAppIconPath() {
  const candidates = [
    path.join(__dirname, '..', 'resources', 'icon.ico'),
    path.join(process.resourcesPath || '', 'icon.ico'),
    path.join(__dirname, '..', 'resources', 'icon.png')
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function createStatusIcon(state = 'idle', size = 32) {
  if (state === 'idle') {
    const iconPath = resolveAppIconPath();
    if (iconPath) {
      const img = nativeImage.createFromPath(iconPath);
      if (!img.isEmpty()) {
        return img.resize({ width: size, height: size });
      }
    }
  }

  // Dynamic tray status badges matching HMW Pastel & Ink palette
  const palettes = {
    idle: {
      outer: [21, 22, 27],      // HMW Ink #15161b
      ring: [79, 140, 214],     // HMW Sky
      inner: [63, 174, 122],    // HMW Mint
      core: [255, 255, 255]
    },
    recording: {
      outer: [127, 29, 29],     // Deep red
      ring: [217, 72, 72],      // HMW Danger Red
      inner: [248, 113, 113],   // Soft red
      core: [255, 255, 255]
    },
    paused: {
      outer: [120, 53, 15],
      ring: [232, 138, 90],     // HMW Peach Deep
      inner: [255, 216, 194],   // HMW Peach
      core: [21, 22, 27]
    }
  };
  const pal = palettes[state] || palettes.idle;
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const maxR = size / 2 - 1;

  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) {
    const rowOffset = y * (1 + size * 4);
    raw[rowOffset] = 0;
    for (let x = 0; x < size; x++) {
      const px = rowOffset + 1 + x * 4;
      const dist = Math.hypot(x - cx, y - cy);

      if (dist > maxR + 0.7) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
      } else {
        const edgeAlpha = dist > maxR - 0.5
          ? Math.max(0, Math.min(255, Math.round((maxR + 0.7 - dist) / 1.2 * 255)))
          : 255;

        let color = pal.outer;
        if (dist < maxR * 0.26) {
          color = pal.core;
        } else if (dist < maxR * 0.58) {
          color = pal.inner;
        } else if (dist > maxR * 0.72 && dist <= maxR * 0.92) {
          color = pal.ring;
        }

        raw[px] = color[0];
        raw[px + 1] = color[1];
        raw[px + 2] = color[2];
        raw[px + 3] = edgeAlpha;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const compressed = zlib.deflateSync(raw);
  const pngBuffer = Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);

  return nativeImage.createFromBuffer(pngBuffer);
}

// ============================================================================
// Application State & Persistent Configuration
// ============================================================================
let mainWindow = null;
let tray = null;
let isQuitting = false;
let powerBlockerId = null;

const recordingSession = {
  active: false,
  paused: false,
  fd: null,
  filePath: null,
  bytesWritten: 0,
  chunksCount: 0,
  startedAt: null,
  isScreenLocked: false
};

function assertTrustedIpcSender(event) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    if (isQuitting) return false;
    throw new Error('Jendela utama sudah ditutup.');
  }
  if (event.sender !== mainWindow.webContents) {
    throw new Error('Pengirim IPC tidak diotorisasi.');
  }
  return true;
}

function getConfigPath() {
  return path.join(app.getPath('userData'), 'config.json');
}

function getDefaultOutputDir() {
  return path.join(app.getPath('videos'), 'RecordSilent');
}

function loadConfig() {
  const defaults = {
    theme: 'light', // Matches PDFReader default Soft Pastel Glassmorphism theme
    sidebarOpen: true,
    propertiesOpen: true,
    autoCheckUpdates: true,
    skippedUpdateVersion: '',
    outputDir: getDefaultOutputDir(),
    minimizeToTrayOnClose: true,
    startMinimized: false,
    keepDisplayOn: false,
    autoPausePreviewInBackground: true,
    resolution: '1280x720',
    fps: 30,
    format: 'webm-vp8',
    recordAudio: true,
    splitMinutes: 0,
    mirrorPreview: true
  };
  try {
    const cfgPath = getConfigPath();
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      return { ...defaults, ...parsed };
    }
  } catch (err) {
    console.error('Failed to load config:', err);
  }
  return defaults;
}

function saveConfig(partial) {
  const current = loadConfig();
  const updated = { ...current, ...partial };
  try {
    fs.mkdirSync(path.dirname(getConfigPath()), { recursive: true });
    fs.writeFileSync(getConfigPath(), JSON.stringify(updated, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save config:', err);
  }
  return updated;
}

// ============================================================================
// Power Blocker Management
// ============================================================================
function startPowerProtection(keepDisplayOn = false) {
  stopPowerProtection();
  const mode = keepDisplayOn ? 'prevent-display-sleep' : 'prevent-app-suspension';
  powerBlockerId = powerSaveBlocker.start(mode);
  return { id: powerBlockerId, mode, active: powerSaveBlocker.isStarted(powerBlockerId) };
}

function stopPowerProtection() {
  if (powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId)) {
    powerSaveBlocker.stop(powerBlockerId);
  }
  powerBlockerId = null;
}

// ============================================================================
// Crash-Safe File Writer Helpers
// ============================================================================
function formatTimestampForFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}

function closeRecordingFileSafe() {
  if (recordingSession.fd !== null) {
    try {
      fs.fsyncSync(recordingSession.fd);
    } catch (_) {}
    try {
      fs.closeSync(recordingSession.fd);
    } catch (_) {}
    recordingSession.fd = null;
  }
}

// ============================================================================
// System Tray & Global Shortcuts
// ============================================================================
function updateTrayState() {
  if (!tray) return;

  const state = recordingSession.active
    ? (recordingSession.paused ? 'paused' : 'recording')
    : 'idle';

  try {
    tray.setImage(createStatusIcon(state, 32));
  } catch (_) {}

  const statusLabel = recordingSession.active
    ? (recordingSession.paused ? 'DIJEDA (Paused)' : 'SEDANG MEREKAM (Background Aktif)')
    : 'Siap Merekam (Idle)';

  try {
    tray.setToolTip(`HMW RecordSilent (HMW Projects) — ${statusLabel}`);
  } catch (_) {}

  const contextMenu = Menu.buildFromTemplate([
    {
      label: `HMW RecordSilent • ${statusLabel}`,
      enabled: false
    },
    {
      label: 'Produk dari HMW Projects',
      enabled: false
    },
    { type: 'separator' },
    {
      label: recordingSession.active ? '⏹ Hentikan Rekaman (Ctrl+Shift+R)' : '⏺ Mulai Rekam (Ctrl+Shift+R)',
      click: () => {
        sendToRenderer('shortcut:toggle-recording');
      }
    },
    {
      label: '🔒 Kunci Layar PC & Tetap Rekam (Ctrl+Shift+L)',
      click: () => {
        lockWorkstation();
      }
    },
    { type: 'separator' },
    {
      label: mainWindow && mainWindow.isVisible()
        ? '⬇ Sembunyikan ke System Tray (Ctrl+Shift+H)'
        : '🖥 Tampilkan Jendela Aplikasi (Ctrl+Shift+H)',
      click: () => {
        toggleWindowVisibility();
      }
    },
    {
      label: '📂 Buka Folder Hasil Rekaman',
      click: () => {
        const cfg = loadConfig();
        fs.mkdirSync(cfg.outputDir, { recursive: true });
        shell.openPath(cfg.outputDir);
      }
    },
    {
      label: '🔄 Periksa Pembaruan Aplikasi',
      click: () => {
        showMainWindow();
        sendToRenderer('shortcut:open-updater');
      }
    },
    { type: 'separator' },
    {
      label: '❌ Keluar Aplikasi',
      click: () => {
        requestSafeQuit();
      }
    }
  ]);

  try {
    tray.setContextMenu(contextMenu);
  } catch (_) {}
}

function createTray() {
  try {
    tray = new Tray(createStatusIcon('idle', 32));
    updateTrayState();

    tray.on('double-click', () => {
      showMainWindow();
    });
  } catch (err) {
    console.warn('Tray init skipped:', err.message);
  }
}

function showMainWindow() {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
  sendToRenderer('window:visibility', { visible: true });
  updateTrayState();
}

function hideMainWindowToTray() {
  if (!mainWindow) return;
  mainWindow.hide();
  sendToRenderer('window:visibility', { visible: false });
  updateTrayState();

  if (tray) {
    try {
      tray.displayBalloon({
        iconType: 'info',
        title: 'HMW RecordSilent — HMW Projects',
        content: recordingSession.active
          ? 'Kamera tetap merekam di background! Tekan Ctrl+Shift+H untuk menampilkan jendela.'
          : 'Aplikasi tetap aktif di System Tray. Tekan Ctrl+Shift+R untuk mulai merekam.'
      });
    } catch (_) {}
  }
}

function toggleWindowVisibility() {
  if (!mainWindow) return;
  if (mainWindow.isVisible() && !mainWindow.isMinimized()) {
    hideMainWindowToTray();
  } else {
    showMainWindow();
  }
}

function lockWorkstation() {
  if (process.platform === 'win32') {
    execFile('rundll32.exe', ['user32.dll,LockWorkStation'], (err) => {
      if (err) {
        console.error('Failed to lock workstation:', err);
      }
    });
  }
}

function sendToRenderer(channel, payload = {}) {
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
    mainWindow.webContents.send(channel, payload);
  }
}

function requestSafeQuit() {
  isQuitting = true;
  if (recordingSession.active && mainWindow && !mainWindow.isDestroyed()) {
    sendToRenderer('app:prepare-quit');
    setTimeout(() => {
      closeRecordingFileSafe();
      stopPowerProtection();
      app.quit();
    }, 1200);
  } else {
    closeRecordingFileSafe();
    stopPowerProtection();
    app.quit();
  }
}

function registerShortcuts() {
  globalShortcut.unregisterAll();

  globalShortcut.register('CommandOrControl+Shift+R', () => {
    sendToRenderer('shortcut:toggle-recording');
  });

  globalShortcut.register('CommandOrControl+Shift+H', () => {
    toggleWindowVisibility();
  });

  globalShortcut.register('CommandOrControl+Shift+L', () => {
    lockWorkstation();
  });
}

// ============================================================================
// Main Window Creation
// ============================================================================
function createMainWindow() {
  const cfg = loadConfig();
  fs.mkdirSync(cfg.outputDir, { recursive: true });
  const appIconPath = resolveAppIconPath();

  mainWindow = new BrowserWindow({
    width: 1220,
    height: 800,
    minWidth: 920,
    minHeight: 620,
    title: 'HMW RecordSilent — by HMW Projects',
    backgroundColor: cfg.theme === 'dark' ? '#0d0f15' : '#fbfcff',
    icon: appIconPath || createStatusIcon('idle', 64),
    show: !cfg.startMinimized,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // CRITICAL: keeps MediaStream + MediaRecorder running at full framerate in background/tray/lock!
      backgroundThrottling: false
    }
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    const allowed = ['media', 'mediaKeySystem', 'notifications', 'display-capture'];
    callback(allowed.includes(permission));
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    const allowed = ['media', 'mediaKeySystem', 'notifications', 'display-capture'];
    return allowed.includes(permission);
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  if (process.argv.includes('--self-test')) {
    runAutomatedSelfTest();
  }

  mainWindow.on('minimize', () => {
    sendToRenderer('window:visibility', { visible: false, minimized: true });
  });

  mainWindow.on('restore', () => {
    sendToRenderer('window:visibility', { visible: true, minimized: false });
  });

  mainWindow.on('focus', () => {
    sendToRenderer('window:focus', { focused: true });
  });

  mainWindow.on('blur', () => {
    sendToRenderer('window:focus', { focused: false });
  });

  mainWindow.on('close', (event) => {
    const currentCfg = loadConfig();
    if (!isQuitting && (recordingSession.active || currentCfg.minimizeToTrayOnClose)) {
      event.preventDefault();
      hideMainWindowToTray();
    }
  });
}

function runAutomatedSelfTest() {
  setTimeout(() => {
    console.error('SELF_TEST_HARD_TIMEOUT');
    process.exit(2);
  }, 18000).unref();

  const rendererErrors = [];
  mainWindow.webContents.on('console-message', (_e, level, message) => {
    if (level >= 3) {
      rendererErrors.push(message);
    }
  });

  mainWindow.webContents.once('did-finish-load', async () => {
    try {
      await new Promise((r) => setTimeout(r, 900));

      const brandingCheck = await mainWindow.webContents.executeJavaScript(`
        (async () => {
          const themeBefore = document.documentElement.getAttribute('data-theme');
          document.getElementById('btnThemeToggle').click();
          const themeAfter = document.documentElement.getAttribute('data-theme');
          document.getElementById('btnThemeToggle').click();

          const sel = document.getElementById('cameraSelect');
          for (let i = 0; i < 40; i++) {
            if (sel.querySelector('option[value="__virtual_test_camera__"]')) break;
            await new Promise(r => setTimeout(r, 100));
          }
          sel.value = '__virtual_test_camera__';
          sel.dispatchEvent(new Event('change'));
          await new Promise(r => setTimeout(r, 450));
          document.getElementById('btnRecordToggle').click();

          return {
            title: document.title,
            hasHmwProjectsText: document.body.innerText.toLowerCase().includes('hmw projects'),
            themeBefore,
            themeAfter
          };
        })()
      `);

      await new Promise((r) => setTimeout(r, 1200));
      const bytesBeforeHide = recordingSession.bytesWritten;
      const powerActiveWhileRec = powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId);
      const trayIconValid = !createStatusIcon('recording', 32).isEmpty();

      mainWindow.hide();
      sendToRenderer('window:visibility', { visible: false });

      await new Promise((r) => setTimeout(r, 2500));
      const bytesWhileHidden = recordingSession.bytesWritten;
      const savedPath = recordingSession.filePath;

      await mainWindow.webContents.executeJavaScript(`
        document.getElementById('btnRecordToggle').click();
      `);
      await new Promise((r) => setTimeout(r, 900));

      // Test 1: Direct playback of newly recorded file via clicking top .rec-card-item
      const newFilePlayback = await mainWindow.webContents.executeJavaScript(`
        (async () => {
          const topCard = document.querySelector('.rec-card-item');
          if (!topCard) return { ok: false, reason: 'no_card' };
          topCard.click();
          await new Promise(r => setTimeout(r, 950));
          const v = document.getElementById('builtinVideoPlayer');
          const res = {
            ok: v.readyState >= 2 && v.videoWidth > 0 && !v.error,
            readyState: v.readyState,
            width: v.videoWidth,
            height: v.videoHeight,
            duration: v.duration,
            totalLabel: document.getElementById('playerTotalTime').textContent,
            err: v.error ? v.error.message : null
          };
          document.getElementById('btnClosePlayerModal').click();
          return res;
        })()
      `);

      // Test 2: If there is another existing user recording (e.g. .webm), verify it plays too (read-only!)
      const existingWebmPlayback = await mainWindow.webContents.executeJavaScript(`
        (async () => {
          const cards = document.querySelectorAll('.rec-card-item');
          if (cards.length < 2) return { skipped: true, ok: true };
          cards[1].click();
          await new Promise(r => setTimeout(r, 950));
          const v = document.getElementById('builtinVideoPlayer');
          const res = {
            ok: v.readyState >= 2 && v.videoWidth > 0 && !v.error,
            title: document.getElementById('playerTitleText').textContent,
            readyState: v.readyState,
            width: v.videoWidth,
            height: v.videoHeight,
            duration: v.duration,
            totalLabel: document.getElementById('playerTotalTime').textContent,
            err: v.error ? v.error.message : null
          };
          document.getElementById('btnClosePlayerModal').click();
          return res;
        })()
      `);

      await new Promise((r) => setTimeout(r, 250));

      let fileSizeOnDisk = 0;
      let magicHex = '';
      if (savedPath && fs.existsSync(savedPath)) {
        const stat = fs.statSync(savedPath);
        fileSizeOnDisk = stat.size;
        const headerBuf = Buffer.alloc(8);
        const rfd = fs.openSync(savedPath, 'r');
        fs.readSync(rfd, headerBuf, 0, 8, 0);
        fs.closeSync(rfd);
        magicHex = headerBuf.toString('hex');
        fs.unlinkSync(savedPath);
      }

      const validContainer =
        magicHex.startsWith('1a45dfa3') || magicHex.slice(8, 16) === '66747970';

      const passed =
        trayIconValid &&
        powerActiveWhileRec &&
        brandingCheck.hasHmwProjectsText &&
        brandingCheck.themeBefore !== brandingCheck.themeAfter &&
        bytesWhileHidden > bytesBeforeHide &&
        fileSizeOnDisk > 5000 &&
        validContainer &&
        newFilePlayback.ok &&
        existingWebmPlayback.ok &&
        rendererErrors.length === 0;

      console.log('SELF_TEST_RESULT:', JSON.stringify({
        passed,
        brandingCheck,
        trayIconValid,
        powerActiveWhileRec,
        bytesBeforeHide,
        bytesWhileHidden,
        bytesGainedWhileHidden: bytesWhileHidden - bytesBeforeHide,
        fileSizeOnDisk,
        magicHex,
        newFilePlayback,
        existingWebmPlayback,
        rendererErrors
      }));

      isQuitting = true;
      app.exit(passed ? 0 : 1);
    } catch (err) {
      console.error('SELF_TEST_EXCEPTION:', err);
      isQuitting = true;
      app.exit(1);
    }
  });
}

// ============================================================================
// Single Instance Lock & Lifecycle
// ============================================================================
const isSelfTestMode = process.argv.includes('--self-test');
if (isSelfTestMode) {
  app.setPath('userData', path.join(os.tmpdir(), `hmw-recordsilent-selftest-${process.pid}`));
}

const gotSingleLock = isSelfTestMode ? true : app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMainWindow();
  });

  app.whenReady().then(() => {
    createTray();
    createMainWindow();
    registerShortcuts();

    powerMonitor.on('lock-screen', () => {
      recordingSession.isScreenLocked = true;
      sendToRenderer('system:power-event', {
        type: 'lock-screen',
        timestamp: Date.now(),
        message: 'Layar PC terkunci (Win+L) — kamera tetap merekam di background.'
      });
    });

    powerMonitor.on('unlock-screen', () => {
      recordingSession.isScreenLocked = false;
      sendToRenderer('system:power-event', {
        type: 'unlock-screen',
        timestamp: Date.now(),
        message: 'Layar PC dibuka kembali — perekaman tetap berjalan normal.'
      });
    });

    powerMonitor.on('suspend', () => {
      if (recordingSession.fd !== null) {
        try {
          fs.fsyncSync(recordingSession.fd);
        } catch (_) {}
      }
      sendToRenderer('system:power-event', {
        type: 'suspend',
        timestamp: Date.now(),
        message: 'Sistem masuk mode Sleep/Hibernate — buffer rekaman telah diamankan ke disk.'
      });
    });

    powerMonitor.on('resume', () => {
      sendToRenderer('system:power-event', {
        type: 'resume',
        timestamp: Date.now(),
        message: 'Sistem bangun dari Sleep — memeriksa status stream kamera.'
      });
    });
  });
}

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  cancelActiveUpdateDownload();
  closeRecordingFileSafe();
  stopPowerProtection();
});

// ============================================================================
// IPC Handlers
// ============================================================================
ipcMain.handle('app:version', (event) => {
  assertTrustedIpcSender(event);
  return app.getVersion();
});

ipcMain.handle('update:check', async (event) => {
  assertTrustedIpcSender(event);
  return checkForAppUpdates();
});

ipcMain.handle('update:download', async (event, asset) => {
  assertTrustedIpcSender(event);
  return downloadUpdateAsset({
    asset,
    onProgress: (progress) => {
      sendToRenderer('update:progress', progress);
    }
  });
});

ipcMain.handle('update:cancel', (event) => {
  assertTrustedIpcSender(event);
  cancelActiveUpdateDownload();
  return { ok: true };
});

ipcMain.handle('update:install', async (event, downloadedFilePath) => {
  assertTrustedIpcSender(event);
  return applyDownloadedUpdateAndRestart({
    downloadedFilePath,
    onBeforeQuit: () => {
      isQuitting = true;
      closeRecordingFileSafe();
      stopPowerProtection();
    }
  });
});

ipcMain.handle('shell:open-external', async (event, rawUrl) => {
  assertTrustedIpcSender(event);
  const target = typeof rawUrl === 'string' && rawUrl.trim() ? rawUrl.trim() : GITHUB_RELEASES_WEB_URL;
  try {
    const parsed = new URL(target);
    const allowed =
      (parsed.protocol === 'https:' && (parsed.hostname === 'github.com' || parsed.hostname.endsWith('.github.com'))) ||
      parsed.protocol === 'ms-windows-store:';
    if (allowed) {
      await shell.openExternal(target);
      return { ok: true };
    }
  } catch {}
  return { ok: false };
});
ipcMain.handle('config:get', (event) => {
  assertTrustedIpcSender(event);
  return loadConfig();
});

ipcMain.handle('config:set', (event, partial) => {
  assertTrustedIpcSender(event);
  const updated = saveConfig(partial);
  if (mainWindow && !mainWindow.isDestroyed() && Object.prototype.hasOwnProperty.call(partial, 'theme')) {
    mainWindow.setBackgroundColor(updated.theme === 'dark' ? '#0d0f15' : '#fbfcff');
  }
  if (recordingSession.active && Object.prototype.hasOwnProperty.call(partial, 'keepDisplayOn')) {
    startPowerProtection(updated.keepDisplayOn);
  }
  return updated;
});

ipcMain.handle('dialog:select-output-dir', async (event) => {
  assertTrustedIpcSender(event);
  const cfg = loadConfig();
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Pilih Folder Penyimpanan Video Rekaman — HMW RecordSilent',
    defaultPath: cfg.outputDir,
    properties: ['openDirectory', 'createDirectory']
  });
  if (!result.canceled && result.filePaths && result.filePaths[0]) {
    const updated = saveConfig({ outputDir: result.filePaths[0] });
    return { canceled: false, outputDir: updated.outputDir };
  }
  return { canceled: true, outputDir: cfg.outputDir };
});

ipcMain.handle('recording:start', (event, options = {}) => {
  assertTrustedIpcSender(event);
  closeRecordingFileSafe();

  const cfg = loadConfig();
  const outDir = cfg.outputDir || getDefaultOutputDir();
  fs.mkdirSync(outDir, { recursive: true });

  const ext = (options.extension || 'webm').replace(/^\./, '');
  const partSuffix = options.partNumber && options.partNumber > 1 ? `_part${options.partNumber}` : '';
  const fileName = `HMW_REC_${formatTimestampForFilename()}${partSuffix}.${ext}`;
  const filePath = path.join(outDir, fileName);

  const fd = fs.openSync(filePath, 'w');
  const powerInfo = startPowerProtection(Boolean(cfg.keepDisplayOn));

  recordingSession.active = true;
  recordingSession.paused = false;
  recordingSession.fd = fd;
  recordingSession.filePath = filePath;
  recordingSession.bytesWritten = 0;
  recordingSession.chunksCount = 0;
  recordingSession.startedAt = Date.now();

  updateTrayState();

  return {
    ok: true,
    filePath,
    fileName,
    startedAt: recordingSession.startedAt,
    powerProtection: powerInfo
  };
});

ipcMain.handle('recording:chunk', (event, chunkData) => {
  assertTrustedIpcSender(event);
  if (!recordingSession.active || recordingSession.fd === null) {
    return { ok: false, error: 'No active recording session' };
  }

  const buf = Buffer.from(chunkData);
  if (buf.length > 0) {
    fs.writeSync(recordingSession.fd, buf);
    recordingSession.bytesWritten += buf.length;
    recordingSession.chunksCount += 1;

    if (recordingSession.chunksCount % 5 === 0) {
      try {
        fs.fsyncSync(recordingSession.fd);
      } catch (_) {}
    }
  }

  return {
    ok: true,
    bytesWritten: recordingSession.bytesWritten,
    chunksCount: recordingSession.chunksCount
  };
});

ipcMain.handle('recording:pause-state', (event, { paused }) => {
  assertTrustedIpcSender(event);
  recordingSession.paused = Boolean(paused);
  updateTrayState();
  return { ok: true, paused: recordingSession.paused };
});

ipcMain.handle('recording:stop', (event) => {
  assertTrustedIpcSender(event);
  const summary = {
    ok: true,
    filePath: recordingSession.filePath,
    bytesWritten: recordingSession.bytesWritten,
    chunksCount: recordingSession.chunksCount,
    durationMs: recordingSession.startedAt ? Date.now() - recordingSession.startedAt : 0
  };

  const closedPath = recordingSession.filePath;
  const written = recordingSession.bytesWritten;
  closeRecordingFileSafe();

  // Never leave behind an empty 0-byte file if stopped immediately or encoder failed
  if (closedPath && written === 0 && fs.existsSync(closedPath)) {
    try {
      fs.unlinkSync(closedPath);
    } catch (_) {}
  }

  recordingSession.active = false;
  recordingSession.paused = false;
  recordingSession.startedAt = null;

  stopPowerProtection();
  updateTrayState();

  return summary;
});

ipcMain.handle('recordings:list', (event) => {
  assertTrustedIpcSender(event);
  const cfg = loadConfig();
  const outDir = cfg.outputDir || getDefaultOutputDir();
  if (!fs.existsSync(outDir)) return [];

  const entries = fs.readdirSync(outDir, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && /\.(webm|mp4|mkv)$/i.test(e.name))
    .map((e) => {
      const fullPath = path.join(outDir, e.name);
      const stat = fs.statSync(fullPath);
      return {
        name: e.name,
        path: fullPath,
        sizeBytes: stat.size,
        modifiedAt: stat.mtimeMs
      };
    })
    .filter((item) => item.sizeBytes > 128)
    .sort((a, b) => b.modifiedAt - a.modifiedAt)
    .slice(0, 30);

  return files;
});

ipcMain.handle('recordings:delete', (event, filePath) => {
  assertTrustedIpcSender(event);
  const cfg = loadConfig();
  const outDir = path.resolve(cfg.outputDir || getDefaultOutputDir()).toLowerCase();
  const resolved = path.resolve(filePath || '');
  if (resolved.toLowerCase().startsWith(outDir) && fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
    return { ok: true };
  }
  return { ok: false };
});

function estimateWebmDurationSec(filePath, fileSize) {
  if (!/\.webm$/i.test(filePath) || fileSize < 64) return 0;
  try {
    const readLen = Math.min(fileSize, 512 * 1024);
    const buf = Buffer.alloc(readLen);
    const fd = fs.openSync(filePath, 'r');
    fs.readSync(fd, buf, 0, readLen, fileSize - readLen);
    fs.closeSync(fd);

    let lastClusterPos = -1;
    for (let i = buf.length - 16; i >= 0; i--) {
      if (buf[i] === 0x1f && buf[i + 1] === 0x43 && buf[i + 2] === 0xb6 && buf[i + 3] === 0x75) {
        lastClusterPos = i;
        break;
      }
    }
    if (lastClusterPos < 0) return 0;

    let clusterMs = 0;
    for (let j = lastClusterPos + 4; j < Math.min(buf.length - 6, lastClusterPos + 20); j++) {
      if (buf[j] === 0xe7) {
        const len = buf[j + 1] & 0x7f;
        if (len >= 1 && len <= 4) {
          for (let k = 0; k < len; k++) {
            clusterMs = clusterMs * 256 + buf[j + 2 + k];
          }
          break;
        }
      }
    }
    // Add ~1.0s tail estimate for blocks inside final cluster
    return clusterMs > 0 ? Math.max(1, (clusterMs + 900) / 1000) : 0;
  } catch {
    return 0;
  }
}

ipcMain.handle('recordings:play-url', (event, filePath) => {
  assertTrustedIpcSender(event);
  if (!filePath || typeof filePath !== 'string') {
    return { ok: false, error: 'Path file kosong.' };
  }
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    return { ok: false, error: 'File rekaman tidak ditemukan di disk.' };
  }
  const stat = fs.statSync(resolved);
  const estimatedDurationSec = estimateWebmDurationSec(resolved, stat.size);
  return {
    ok: true,
    fileUrl: pathToFileURL(resolved).href,
    fileName: path.basename(resolved),
    filePath: resolved,
    sizeBytes: stat.size,
    modifiedAt: stat.mtimeMs,
    estimatedDurationSec
  };
});

ipcMain.handle('shell:open-file', async (event, filePath) => {
  assertTrustedIpcSender(event);
  if (filePath && fs.existsSync(filePath)) {
    const errMessage = await shell.openPath(filePath);
    if (errMessage) {
      return { ok: false, error: errMessage };
    }
    return { ok: true };
  }
  return { ok: false, error: 'File tidak ditemukan.' };
});

ipcMain.handle('shell:show-in-folder', (event, filePath) => {
  assertTrustedIpcSender(event);
  if (filePath && fs.existsSync(filePath)) {
    shell.showItemInFolder(filePath);
    return { ok: true };
  }
  const cfg = loadConfig();
  fs.mkdirSync(cfg.outputDir, { recursive: true });
  shell.openPath(cfg.outputDir);
  return { ok: true };
});

ipcMain.handle('shell:open-output-dir', async (event) => {
  assertTrustedIpcSender(event);
  const cfg = loadConfig();
  fs.mkdirSync(cfg.outputDir, { recursive: true });
  await shell.openPath(cfg.outputDir);
  return { ok: true };
});

ipcMain.handle('window:hide-to-tray', (event) => {
  assertTrustedIpcSender(event);
  hideMainWindowToTray();
  return { ok: true };
});

ipcMain.handle('system:lock-screen', (event) => {
  assertTrustedIpcSender(event);
  lockWorkstation();
  return { ok: true };
});

ipcMain.handle('app:quit', (event) => {
  assertTrustedIpcSender(event);
  requestSafeQuit();
  return { ok: true };
});
