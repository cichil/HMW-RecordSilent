const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('recordSilentAPI', {
  // App Metadata & Configuration
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  getConfig: () => ipcRenderer.invoke('config:get'),
  setConfig: (partial) => ipcRenderer.invoke('config:set', partial),
  selectOutputDir: () => ipcRenderer.invoke('dialog:select-output-dir'),

  // Auto-Update (GitHub Releases + SHA-256 Verification)
  checkForUpdates: () => ipcRenderer.invoke('update:check'),
  downloadUpdate: (asset) => ipcRenderer.invoke('update:download', asset),
  cancelUpdateDownload: () => ipcRenderer.invoke('update:cancel'),
  installUpdate: (downloadedFilePath) => ipcRenderer.invoke('update:install', downloadedFilePath),
  openExternalUrl: (url) => ipcRenderer.invoke('shell:open-external', url),
  onUpdateProgress: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on('update:progress', handler);
    return () => ipcRenderer.removeListener('update:progress', handler);
  },
  onOpenUpdaterShortcut: (cb) => {
    const handler = () => cb();
    ipcRenderer.on('shortcut:open-updater', handler);
    return () => ipcRenderer.removeListener('shortcut:open-updater', handler);
  },

  // Direct-to-disk streaming recorder
  startRecordingFile: (options) => ipcRenderer.invoke('recording:start', options),
  writeRecordingChunk: (uint8Array) => ipcRenderer.invoke('recording:chunk', uint8Array),
  setPauseState: (paused) => ipcRenderer.invoke('recording:pause-state', { paused }),
  stopRecordingFile: () => ipcRenderer.invoke('recording:stop'),

  // File management
  listRecordings: () => ipcRenderer.invoke('recordings:list'),
  getRecordingPlayUrl: (filePath) => ipcRenderer.invoke('recordings:play-url', filePath),
  deleteRecording: (filePath) => ipcRenderer.invoke('recordings:delete', filePath),
  openFileExternal: (filePath) => ipcRenderer.invoke('shell:open-file', filePath),
  openFile: (filePath) => ipcRenderer.invoke('shell:open-file', filePath),
  showInFolder: (filePath) => ipcRenderer.invoke('shell:show-in-folder', filePath),
  openOutputDir: () => ipcRenderer.invoke('shell:open-output-dir'),

  // Background / Lock / Tray controls
  hideToTray: () => ipcRenderer.invoke('window:hide-to-tray'),
  lockScreenNow: () => ipcRenderer.invoke('system:lock-screen'),
  quitApp: () => ipcRenderer.invoke('app:quit'),

  // Event subscriptions from Main Process
  onToggleRecordingShortcut: (cb) => {
    const handler = () => cb();
    ipcRenderer.on('shortcut:toggle-recording', handler);
    return () => ipcRenderer.removeListener('shortcut:toggle-recording', handler);
  },
  onPowerEvent: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on('system:power-event', handler);
    return () => ipcRenderer.removeListener('system:power-event', handler);
  },
  onWindowVisibility: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on('window:visibility', handler);
    return () => ipcRenderer.removeListener('window:visibility', handler);
  },
  onWindowFocus: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on('window:focus', handler);
    return () => ipcRenderer.removeListener('window:focus', handler);
  },
  onPrepareQuit: (cb) => {
    const handler = () => cb();
    ipcRenderer.on('app:prepare-quit', handler);
    return () => ipcRenderer.removeListener('app:prepare-quit', handler);
  }
});
