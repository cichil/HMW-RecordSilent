const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'release', 'store-listing-assets');

const mockConfig = {
  theme: 'light',
  sidebarOpen: true,
  propertiesOpen: true,
  outputDir: 'C:\\Users\\User\\Videos\\RecordSilent',
  minimizeToTrayOnClose: true,
  keepDisplayOn: false,
  autoPausePreviewInBackground: true,
  resolution: '1280x720',
  fps: 30,
  format: 'webm-vp8',
  recordAudio: true,
  splitMinutes: 0,
  mirrorPreview: false
};

ipcMain.handle('config:get', () => mockConfig);
ipcMain.handle('config:set', (_e, partial) => Object.assign(mockConfig, partial));
ipcMain.handle('recordings:list', () => [
  {
    name: 'HMW_REC_2026-12-15_09-30-12.webm',
    path: 'C:\\Users\\User\\Videos\\RecordSilent\\HMW_REC_2026-12-15_09-30-12.webm',
    sizeBytes: 48_620_544,
    modifiedAt: Date.now() - 1800_000
  },
  {
    name: 'HMW_REC_2026-12-15_08-15-00.mp4',
    path: 'C:\\Users\\User\\Videos\\RecordSilent\\HMW_REC_2026-12-15_08-15-00.mp4',
    sizeBytes: 112_440_120,
    modifiedAt: Date.now() - 5400_000
  },
  {
    name: 'HMW_REC_2026-12-14_21-04-45.webm',
    path: 'C:\\Users\\User\\Videos\\RecordSilent\\HMW_REC_2026-12-14_21-04-45.webm',
    sizeBytes: 26_190_300,
    modifiedAt: Date.now() - 43200_000
  }
]);
ipcMain.handle('recording:start', () => ({
  ok: true,
  fileName: 'HMW_REC_2026-12-15_10-00-00.webm',
  filePath: 'C:\\Users\\User\\Videos\\RecordSilent\\HMW_REC_2026-12-15_10-00-00.webm',
  startedAt: Date.now()
}));
ipcMain.handle('recording:chunk', () => ({ ok: true, bytesWritten: 18_450_900, chunksCount: 14 }));
ipcMain.handle('recording:stop', () => ({ ok: true, bytesWritten: 18_450_900 }));
ipcMain.handle('recording:pause-state', () => ({ ok: true }));

app.whenReady().then(async () => {
  fs.mkdirSync(outDir, { recursive: true });

  const win = new BrowserWindow({
    width: 1366,
    height: 768,
    show: false,
    frame: false,
    backgroundColor: '#fbfcff',
    webPreferences: {
      preload: path.join(rootDir, 'src', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      offscreen: true
    }
  });

  await win.loadFile(path.join(rootDir, 'src', 'renderer', 'index.html'));
  // Wait until initial camera enumeration & stream open completes
  await new Promise((r) => setTimeout(r, 2400));

  // Switch to HMW Virtual Camera stream for clean Store preview graphics
  await win.webContents.executeJavaScript(`
    (async () => {
      const sel = document.getElementById('cameraSelect');
      sel.value = '__virtual_test_camera__';
      sel.dispatchEvent(new Event('change'));
      await new Promise(r => setTimeout(r, 700));
    })()
  `);

  // 1. Light Soft Pastel Glassmorphism
  const img1 = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, '01-Mode-Terang-Soft-Pastel.png'), img1.toPNG());

  // 2. Active Recording State + Anti-Sleep Shield
  await win.webContents.executeJavaScript(`
    document.getElementById('btnRecordToggle').click();
  `);
  await new Promise((r) => setTimeout(r, 1300));
  const img2 = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, '02-Sedang-Merekam-Anti-Sleep.png'), img2.toPNG());

  // 3. Command Palette Ctrl+K
  await win.webContents.executeJavaScript(`
    document.getElementById('toastBanner').classList.add('hidden');
    document.getElementById('btnCommandPalette').click();
  `);
  await new Promise((r) => setTimeout(r, 450));
  const img3 = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, '03-Command-Palette-Ctrl-K.png'), img3.toPNG());

  // 4. Dark Mode + About HMW Projects Modal
  await win.webContents.executeJavaScript(`
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    document.getElementById('btnThemeToggle').click();
    document.getElementById('toastBanner').classList.add('hidden');
    document.getElementById('btnAboutBrand').click();
  `);
  await new Promise((r) => setTimeout(r, 600));
  const img4 = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, '04-Mode-Gelap-HMW-Projects.png'), img4.toPNG());

  console.log('Polished 4 Microsoft Store screenshots!');
  app.exit(0);
});
