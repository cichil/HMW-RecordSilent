/* global recordSilentAPI */
(() => {
  'use strict';

  const VIRTUAL_CAM_ID = '__virtual_test_camera__';

  // DOM References
  const el = {
    btnAboutBrand: document.getElementById('btnAboutBrand'),
    brandVersionBadge: document.getElementById('brandVersionBadge'),
    brandUpdatePill: document.getElementById('brandUpdatePill'),
    brandUpdateVer: document.getElementById('brandUpdateVer'),
    footerVersionText: document.getElementById('footerVersionText'),
    btnOpenUpdater: document.getElementById('btnOpenUpdater'),
    topUpdateBtnLabel: document.getElementById('topUpdateBtnLabel'),
    btnSidebarToggle: document.getElementById('btnSidebarToggle'),
    btnOpenFolderTop: document.getElementById('btnOpenFolderTop'),
    btnHideTray: document.getElementById('btnHideTray'),

    recStatusPill: document.getElementById('recStatusPill'),
    recStatusText: document.getElementById('recStatusText'),
    sessionStatePill: document.getElementById('sessionStatePill'),
    sessionStateText: document.getElementById('sessionStateText'),
    powerShieldPill: document.getElementById('powerShieldPill'),

    btnCommandPalette: document.getElementById('btnCommandPalette'),
    btnFocusToggle: document.getElementById('btnFocusToggle'),
    iconFocusMax: document.getElementById('iconFocusMax'),
    iconFocusMin: document.getElementById('iconFocusMin'),
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    iconMoon: document.getElementById('iconMoon'),
    iconSun: document.getElementById('iconSun'),
    btnPropertiesToggle: document.getElementById('btnPropertiesToggle'),

    leftSidebar: document.getElementById('leftSidebar'),
    tabBtnRecordings: document.getElementById('tabBtnRecordings'),
    recCountBadge: document.getElementById('recCountBadge'),
    tabBtnLogs: document.getElementById('tabBtnLogs'),
    paneRecordings: document.getElementById('paneRecordings'),
    paneLogs: document.getElementById('paneLogs'),
    btnRefreshRecordings: document.getElementById('btnRefreshRecordings'),
    recordingsList: document.getElementById('recordingsList'),
    btnClearLog: document.getElementById('btnClearLog'),
    activityLog: document.getElementById('activityLog'),

    cameraPreview: document.getElementById('cameraPreview'),
    hudRecDot: document.getElementById('hudRecDot'),
    timerDisplay: document.getElementById('timerDisplay'),
    micIcon: document.getElementById('micIcon'),
    micMeterFill: document.getElementById('micMeterFill'),
    fileSizeDisplay: document.getElementById('fileSizeDisplay'),
    streamSpecDisplay: document.getElementById('streamSpecDisplay'),

    previewPausedOverlay: document.getElementById('previewPausedOverlay'),
    btnResumePreview: document.getElementById('btnResumePreview'),
    noCameraOverlay: document.getElementById('noCameraOverlay'),
    noCameraTitle: document.getElementById('noCameraTitle'),
    noCameraMessage: document.getElementById('noCameraMessage'),
    btnRetryCamera: document.getElementById('btnRetryCamera'),
    btnUseVirtualCamera: document.getElementById('btnUseVirtualCamera'),

    btnRecordToggle: document.getElementById('btnRecordToggle'),
    recordBtnLabel: document.getElementById('recordBtnLabel'),
    btnPauseToggle: document.getElementById('btnPauseToggle'),
    pauseBtnLabel: document.getElementById('pauseBtnLabel'),
    btnRecordAndLock: document.getElementById('btnRecordAndLock'),
    recordAndLockLabel: document.getElementById('recordAndLockLabel'),
    btnMirrorToggle: document.getElementById('btnMirrorToggle'),
    btnTogglePreview: document.getElementById('btnTogglePreview'),
    btnLockOnly: document.getElementById('btnLockOnly'),

    rightInspector: document.getElementById('rightInspector'),
    btnRefreshDevices: document.getElementById('btnRefreshDevices'),
    cameraSelect: document.getElementById('cameraSelect'),
    micSelect: document.getElementById('micSelect'),
    chkRecordAudio: document.getElementById('chkRecordAudio'),
    resolutionSelect: document.getElementById('resolutionSelect'),
    fpsSelect: document.getElementById('fpsSelect'),
    formatSelect: document.getElementById('formatSelect'),
    splitSelect: document.getElementById('splitSelect'),

    chkMinimizeOnClose: document.getElementById('chkMinimizeOnClose'),
    chkAutoPausePreview: document.getElementById('chkAutoPausePreview'),
    chkAllowMonitorOff: document.getElementById('chkAllowMonitorOff'),

    outputDirDisplay: document.getElementById('outputDirDisplay'),
    btnChangeFolder: document.getElementById('btnChangeFolder'),
    btnOpenFolder: document.getElementById('btnOpenFolder'),

    cmdPaletteBackdrop: document.getElementById('cmdPaletteBackdrop'),
    cmdSearchInput: document.getElementById('cmdSearchInput'),
    cmdResultsList: document.getElementById('cmdResultsList'),

    aboutModalBackdrop: document.getElementById('aboutModalBackdrop'),
    btnCloseAbout: document.getElementById('btnCloseAbout'),
    btnOkAbout: document.getElementById('btnOkAbout'),
    btnCheckUpdateFromAbout: document.getElementById('btnCheckUpdateFromAbout'),

    updateModalBackdrop: document.getElementById('updateModalBackdrop'),
    updCurrentVerLabel: document.getElementById('updCurrentVerLabel'),
    btnCloseUpdateModal: document.getElementById('btnCloseUpdateModal'),
    updateModalBody: document.getElementById('updateModalBody'),
    btnOpenGitHubReleases: document.getElementById('btnOpenGitHubReleases'),
    btnSkipUpdateVersion: document.getElementById('btnSkipUpdateVersion'),
    btnSkipUpdateLabel: document.getElementById('btnSkipUpdateLabel'),
    btnShowDownloadedUpdate: document.getElementById('btnShowDownloadedUpdate'),
    btnCancelUpdateDownload: document.getElementById('btnCancelUpdateDownload'),
    btnPrimaryUpdateAction: document.getElementById('btnPrimaryUpdateAction'),
    btnPrimaryUpdateLabel: document.getElementById('btnPrimaryUpdateLabel'),

    updateNotifyCard: document.getElementById('updateNotifyCard'),
    btnDismissUpdateCard: document.getElementById('btnDismissUpdateCard'),
    updateNotifyTitle: document.getElementById('updateNotifyTitle'),
    updateNotifyDesc: document.getElementById('updateNotifyDesc'),
    btnOpenUpdateFromCard: document.getElementById('btnOpenUpdateFromCard'),
    btnLaterUpdateCard: document.getElementById('btnLaterUpdateCard'),

    toastBanner: document.getElementById('toastBanner'),
    toastText: document.getElementById('toastText'),
    toastActionBtn: document.getElementById('toastActionBtn'),

    playerModalBackdrop: document.getElementById('playerModalBackdrop'),
    playerTitleText: document.getElementById('playerTitleText'),
    playerMetaText: document.getElementById('playerMetaText'),
    btnClosePlayerModal: document.getElementById('btnClosePlayerModal'),
    playerVideoWrap: document.getElementById('playerVideoWrap'),
    builtinVideoPlayer: document.getElementById('builtinVideoPlayer'),
    playerCurrentTime: document.getElementById('playerCurrentTime'),
    playerTotalTime: document.getElementById('playerTotalTime'),
    playerSeekSlider: document.getElementById('playerSeekSlider'),
    btnPlayerPlayPause: document.getElementById('btnPlayerPlayPause'),
    playerPlayPauseLabel: document.getElementById('playerPlayPauseLabel'),
    btnPlayerRewind: document.getElementById('btnPlayerRewind'),
    btnPlayerForward: document.getElementById('btnPlayerForward'),
    btnPlayerMute: document.getElementById('btnPlayerMute'),
    playerMuteIcon: document.getElementById('playerMuteIcon'),
    playerVolumeSlider: document.getElementById('playerVolumeSlider'),
    playerSpeedSelect: document.getElementById('playerSpeedSelect'),
    btnPlayerFullscreen: document.getElementById('btnPlayerFullscreen'),
    btnPlayerPrev: document.getElementById('btnPlayerPrev'),
    btnPlayerNext: document.getElementById('btnPlayerNext'),
    btnPlayerShowFolder: document.getElementById('btnPlayerShowFolder'),
    btnPlayerOpenExternal: document.getElementById('btnPlayerOpenExternal'),
    btnPlayerDone: document.getElementById('btnPlayerDone')
  };

  // Runtime State
  const state = {
    config: null,
    theme: 'light',
    sidebarOpen: true,
    propertiesOpen: true,
    focusMode: false,
    activeStream: null,
    virtualCamCleanup: null,
    mediaRecorder: null,
    isRecording: false,
    isPaused: false,
    isRotatingSegment: false,
    partNumber: 1,
    recordingStartedAt: 0,
    segmentStartedAt: 0,
    pausedAccumulatedMs: 0,
    pauseStartedAt: 0,
    bytesWrittenTotal: 0,
    bytesAtLockStart: 0,
    lockStartedAt: 0,
    isScreenLocked: false,
    isWindowVisible: true,
    isWindowFocused: true,
    manualPreviewOff: false,
    autoPreviewOff: false,
    writeChain: Promise.resolve(),
    timerInterval: null,
    audioCtx: null,
    analyser: null,
    meterInterval: null,
    toastTimer: null,
    cmdActiveIdx: 0,
    filteredCommands: [],

    // Auto-Update State
    appVersion: '1.0.0',
    updateChecking: false,
    updateInfo: null,
    updateDownloading: false,
    updateProgress: null,
    updateDownloadedPath: null,
    updateError: null,
    updateCardDismissed: false,

    // Built-in Player State
    cameraInitSeq: 0,
    recordingsCache: [],
    playerCurrentPath: null,
    playerDurationSec: 0,
    playerIsProbingDuration: false,
    playerIsScrubbing: false
  };

  // ============================================================================
  // Formatting, Toast & Activity Log Helpers
  // ============================================================================
  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  function formatShortTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return h > 0 ? `${String(h).padStart(2, '0')}:${m}:${s}` : `${m}:${s}`;
  }

  function showToast(msg, durationMs = 2800, action = null) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    el.toastText.textContent = msg;

    if (action && action.label && typeof action.onClick === 'function') {
      el.toastActionBtn.textContent = action.label;
      el.toastActionBtn.onclick = () => {
        el.toastBanner.classList.add('hidden');
        action.onClick();
      };
      el.toastActionBtn.classList.remove('hidden');
    } else {
      el.toastActionBtn.classList.add('hidden');
      el.toastActionBtn.onclick = null;
    }

    el.toastBanner.classList.remove('hidden');
    state.toastTimer = setTimeout(() => {
      el.toastBanner.classList.add('hidden');
    }, durationMs);
  }

  function logEvent(message, level = 'info') {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const row = document.createElement('div');
    row.className = `log-entry ${level}`;

    const timeEl = document.createElement('span');
    timeEl.className = 'log-time';
    timeEl.textContent = timeStr;

    const msgEl = document.createElement('div');
    msgEl.textContent = message;

    row.appendChild(timeEl);
    row.appendChild(msgEl);
    el.activityLog.appendChild(row);

    while (el.activityLog.children.length > 100) {
      el.activityLog.removeChild(el.activityLog.firstChild);
    }
    el.activityLog.scrollTop = el.activityLog.scrollHeight;
  }

  function resolveRecorderMime(formatKey, withAudio) {
    const candidatesByKey = {
      'webm-vp8': withAudio
        ? ['video/webm;codecs=vp8,opus', 'video/webm']
        : ['video/webm;codecs=vp8', 'video/webm'],
      'webm-vp9': withAudio
        ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
        : ['video/webm;codecs=vp9', 'video/webm'],
      'webm-h264': withAudio
        ? ['video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
        : ['video/webm;codecs=h264', 'video/webm;codecs=vp8', 'video/webm'],
      'mp4-h264': withAudio
        ? ['video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
        : ['video/webm;codecs=h264', 'video/webm;codecs=vp8', 'video/webm']
    };

    const list = candidatesByKey[formatKey] || candidatesByKey['webm-vp8'];
    for (const mime of list) {
      if (MediaRecorder.isTypeSupported(mime)) {
        const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
        return { mimeType: mime, extension: ext };
      }
    }
    return { mimeType: 'video/webm', extension: 'webm' };
  }

  // ============================================================================
  // Theme, Panels & Focus Mode (PDFReader UX Parity)
  // ============================================================================
  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    el.iconMoon.classList.toggle('hidden', state.theme === 'dark');
    el.iconSun.classList.toggle('hidden', state.theme !== 'dark');
  }

  function toggleTheme() {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    savePartialConfig({ theme: next });
    showToast(next === 'dark' ? 'Mode Gelap diaktifkan' : 'Mode Terang (Soft Pastel) diaktifkan');
  }

  function syncPanelsVisibility() {
    const showLeft = state.sidebarOpen && !state.focusMode;
    const showRight = state.propertiesOpen && !state.focusMode;

    el.leftSidebar.classList.toggle('hidden', !showLeft);
    el.rightInspector.classList.toggle('hidden', !showRight);

    el.btnSidebarToggle.classList.toggle('active', showLeft);
    el.btnPropertiesToggle.classList.toggle('active', showRight);
    el.btnFocusToggle.classList.toggle('active', state.focusMode);
    el.iconFocusMax.classList.toggle('hidden', state.focusMode);
    el.iconFocusMin.classList.toggle('hidden', !state.focusMode);
  }

  function switchSidebarTab(tab) {
    const isRec = tab === 'recordings';
    el.tabBtnRecordings.classList.toggle('active', isRec);
    el.tabBtnLogs.classList.toggle('active', !isRec);
    el.paneRecordings.classList.toggle('hidden', !isRec);
    el.paneLogs.classList.toggle('hidden', isRec);
  }

  // ============================================================================
  // Virtual Test Camera (setInterval-driven so it NEVER pauses during Win+L!)
  // ============================================================================
  function createVirtualCameraStream(width, height, fps, includeAudio) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    let frame = 0;
    const drawFrame = () => {
      frame += 1;
      const now = new Date();

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#15161b');
      grad.addColorStop(0.55, '#1e2436');
      grad.addColorStop(1, '#263850');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Moving pastel sky/mint bar proving live unthrottled frames
      const barX = (frame * 6) % width;
      ctx.fillStyle = 'rgba(207, 227, 255, 0.22)';
      ctx.fillRect(barX, 0, Math.max(16, Math.round(width * 0.045)), height);

      // HMW Projects Header
      ctx.fillStyle = '#ffd8c2';
      ctx.font = `800 ${Math.round(height * 0.048)}px Inter, Segoe UI, sans-serif`;
      ctx.fillText('HMW RECORDSILENT • HMW PROJECTS (VIRTUAL CAMERA)', Math.round(width * 0.06), Math.round(height * 0.16));

      // Live Timestamp
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.round(height * 0.11)}px Consolas, monospace`;
      ctx.fillText(
        now.toLocaleTimeString('id-ID', { hour12: false }) + '.' + String(now.getMilliseconds()).padStart(3, '0'),
        Math.round(width * 0.06),
        Math.round(height * 0.36)
      );

      ctx.font = `700 ${Math.round(height * 0.043)}px Consolas, monospace`;
      ctx.fillStyle = '#d3f5e3';
      const modeText = state.isScreenLocked
        ? 'STATUS: LAYAR PC TERKUNCI (Win+L) — TETAP MEREKAM'
        : (!state.isWindowVisible
          ? 'STATUS: TERSEMBUNYI DI SYSTEM TRAY — TETAP MEREKAM'
          : (!state.isWindowFocused ? 'STATUS: APLIKASI LAIN AKTIF — TETAP MEREKAM' : 'STATUS: JENDELA AKTIF'));
      ctx.fillText(modeText, Math.round(width * 0.06), Math.round(height * 0.50));

      ctx.fillStyle = '#cfe3ff';
      ctx.fillText(`Frame #${frame}  |  ${width}x${height} @ ${fps} FPS`, Math.round(width * 0.06), Math.round(height * 0.60));
    };

    drawFrame();
    const intervalId = setInterval(drawFrame, Math.max(16, Math.round(1000 / fps)));
    const stream = canvas.captureStream(fps);

    const cleanup = () => {
      clearInterval(intervalId);
    };

    return { stream, cleanup };
  }

  // ============================================================================
  // Audio Level Meter
  // ============================================================================
  function stopAudioMeter() {
    if (state.meterInterval) {
      clearInterval(state.meterInterval);
      state.meterInterval = null;
    }
    if (state.audioCtx) {
      state.audioCtx.close().catch(() => {});
      state.audioCtx = null;
      state.analyser = null;
    }
    el.micMeterFill.style.width = '0%';
  }

  function startAudioMeter(stream) {
    stopAudioMeter();
    const audioTracks = stream.getAudioTracks();
    if (!audioTracks.length || !el.chkRecordAudio.checked) {
      el.micIcon.textContent = 'OFF';
      return;
    }

    el.micIcon.textContent = 'MIC';
    try {
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      state.audioCtx = audioCtx;
      state.analyser = analyser;

      state.meterInterval = setInterval(() => {
        if (!state.isWindowVisible || state.isScreenLocked || state.manualPreviewOff || state.autoPreviewOff) {
          return;
        }
        analyser.getByteTimeDomainData(dataArray);
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const norm = (dataArray[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        const pct = Math.min(100, Math.round(rms * 280));
        el.micMeterFill.style.width = `${pct}%`;
      }, 90);
    } catch (_) {}
  }

  // ============================================================================
  // Device Enumeration & Camera Acquisition
  // ============================================================================
  async function enumerateDevicesList() {
    const prevCam = el.cameraSelect.value;
    const prevMic = el.micSelect.value;

    // Ensure Virtual Camera option is always present immediately even while Windows probes USB devices
    if (el.cameraSelect.options.length === 0) {
      const virtInit = document.createElement('option');
      virtInit.value = VIRTUAL_CAM_ID;
      virtInit.textContent = 'Kamera Virtual (Uji Coba Lock/BG)';
      el.cameraSelect.appendChild(virtInit);
    }

    let devices = [];
    try {
      devices = await Promise.race([
        navigator.mediaDevices.enumerateDevices(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Waktu pindai USB kamera habis (kamera sedang dipakai aplikasi lain)')), 4500)
        )
      ]);
    } catch (err) {
      logEvent(`Info perangkat: ${err.message}`, 'warn');
    }

    const currentCamAfterAwait = el.cameraSelect.value || prevCam;

    const cameras = devices.filter((d) => d.kind === 'videoinput');
    const mics = devices.filter((d) => d.kind === 'audioinput');

    el.cameraSelect.innerHTML = '';
    if (cameras.length === 0) {
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = '— Tidak ada kamera fisik —';
      el.cameraSelect.appendChild(placeholder);
    } else {
      cameras.forEach((cam, idx) => {
        const opt = document.createElement('option');
        opt.value = cam.deviceId;
        opt.textContent = cam.label || `Kamera USB / Webcam #${idx + 1}`;
        el.cameraSelect.appendChild(opt);
      });
    }

    const virtOpt = document.createElement('option');
    virtOpt.value = VIRTUAL_CAM_ID;
    virtOpt.textContent = 'Kamera Virtual (Uji Coba Lock/BG)';
    el.cameraSelect.appendChild(virtOpt);

    if (currentCamAfterAwait && Array.from(el.cameraSelect.options).some((o) => o.value === currentCamAfterAwait)) {
      el.cameraSelect.value = currentCamAfterAwait;
    } else if (cameras.length > 0) {
      el.cameraSelect.value = cameras[0].deviceId;
    } else {
      el.cameraSelect.value = '';
    }

    el.micSelect.innerHTML = '';
    if (mics.length === 0) {
      const noneOpt = document.createElement('option');
      noneOpt.value = '';
      noneOpt.textContent = 'Mikrofon tidak ditemukan';
      el.micSelect.appendChild(noneOpt);
    } else {
      mics.forEach((mic, idx) => {
        const opt = document.createElement('option');
        opt.value = mic.deviceId;
        opt.textContent = mic.label || `Mikrofon #${idx + 1}`;
        el.micSelect.appendChild(opt);
      });
      if (prevMic && Array.from(el.micSelect.options).some((o) => o.value === prevMic)) {
        el.micSelect.value = prevMic;
      }
    }

    return { cameras, mics };
  }

  function stopCurrentStream() {
    stopAudioMeter();
    if (state.virtualCamCleanup) {
      state.virtualCamCleanup();
      state.virtualCamCleanup = null;
    }
    if (state.activeStream) {
      state.activeStream.getTracks().forEach((t) => t.stop());
      state.activeStream = null;
    }
    el.cameraPreview.srcObject = null;
  }

  async function initCameraStream({ preferVirtual = false } = {}) {
    if (state.isRecording) return false;

    const mySeq = ++state.cameraInitSeq;
    stopCurrentStream();
    el.noCameraOverlay.classList.add('hidden');

    const [targetW, targetH] = (el.resolutionSelect.value || '1280x720').split('x').map(Number);
    const targetFps = Number(el.fpsSelect.value) || 30;
    const wantAudio = el.chkRecordAudio.checked;

    let selectedCamId = preferVirtual ? VIRTUAL_CAM_ID : el.cameraSelect.value;

    if (!selectedCamId && !preferVirtual) {
      const { cameras } = await enumerateDevicesList();
      if (mySeq !== state.cameraInitSeq) return false;
      selectedCamId = cameras.length > 0 ? cameras[0].deviceId : '';
    }

    if (selectedCamId === VIRTUAL_CAM_ID) {
      const { stream, cleanup } = createVirtualCameraStream(targetW, targetH, targetFps, wantAudio);
      state.activeStream = stream;
      state.virtualCamCleanup = cleanup;
      attachStreamToPreview(stream);
      startAudioMeter(stream);
      el.streamSpecDisplay.textContent = `Virtual ${targetW}×${targetH} • ${targetFps}fps`;
      logEvent(`Kamera Virtual HMW siap (${targetW}×${targetH} @ ${targetFps}fps).`, 'info');
      return true;
    }

    const videoConstraints = {
      width: { ideal: targetW },
      height: { ideal: targetH },
      frameRate: { ideal: targetFps }
    };
    if (selectedCamId) {
      videoConstraints.deviceId = { exact: selectedCamId };
    }

    const audioConstraints = wantAudio
      ? (el.micSelect.value ? { deviceId: { exact: el.micSelect.value } } : true)
      : false;

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: audioConstraints
        });
      } catch (firstErr) {
        if (mySeq !== state.cameraInitSeq) return false;
        if (wantAudio) {
          logEvent(`Mikrofon tidak tersedia (${firstErr.name}), membuka kamera tanpa mikrofon...`, 'warn');
          stream = await navigator.mediaDevices.getUserMedia({
            video: selectedCamId ? { deviceId: { ideal: selectedCamId } } : true,
            audio: false
          });
        } else {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
      }

      if (mySeq !== state.cameraInitSeq) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }

      state.activeStream = stream;
      await enumerateDevicesList();

      const vTrack = stream.getVideoTracks()[0];
      const settings = vTrack ? vTrack.getSettings() : {};
      const actualW = settings.width || targetW;
      const actualH = settings.height || targetH;
      const actualFps = settings.frameRate ? Math.round(settings.frameRate) : targetFps;
      el.streamSpecDisplay.textContent = `${actualW}×${actualH} • ${actualFps}fps`;

      if (vTrack) {
        vTrack.addEventListener('ended', () => {
          handleUnexpectedTrackEnd();
        });
      }

      attachStreamToPreview(stream);
      startAudioMeter(stream);
      logEvent(`Kamera aktif: ${vTrack ? vTrack.label : 'Webcam'} (${actualW}×${actualH} @ ${actualFps}fps)`, 'success');
      return true;
    } catch (err) {
      if (mySeq !== state.cameraInitSeq) return false;
      el.streamSpecDisplay.textContent = 'Kamera Off';
      el.noCameraOverlay.classList.remove('hidden');
      el.noCameraTitle.textContent = 'Kamera Fisik Tidak Terdeteksi';
      el.noCameraMessage.textContent =
        `Status perangkat: ${err.name}. Colokkan webcam USB atau klik "Uji Coba Kamera Virtual" untuk langsung menguji perekaman background & lock screen.`;
      logEvent(`Kamera fisik belum terdeteksi (${err.name}).`, 'warn');
      return false;
    }
  }

  function attachStreamToPreview(stream) {
    el.cameraPreview.srcObject = stream;
    syncPreviewRenderingState();
  }

  function syncPreviewRenderingState() {
    const shouldAutoPause = Boolean(
      state.config &&
      state.config.autoPausePreviewInBackground &&
      state.isRecording &&
      (!state.isWindowVisible || !state.isWindowFocused || state.isScreenLocked)
    );

    state.autoPreviewOff = shouldAutoPause;
    const pausePreviewNow = state.manualPreviewOff || state.autoPreviewOff;

    if (pausePreviewNow) {
      if (!el.cameraPreview.paused) {
        el.cameraPreview.pause();
      }
      el.previewPausedOverlay.classList.remove('hidden');
      el.btnTogglePreview.classList.add('active');
    } else {
      el.previewPausedOverlay.classList.add('hidden');
      el.btnTogglePreview.classList.remove('active');
      if (state.activeStream && el.cameraPreview.paused) {
        el.cameraPreview.play().catch(() => {});
      }
    }
  }

  // ============================================================================
  // Crash-Safe Direct-to-Disk Recording Engine
  // ============================================================================
  async function startRecording({ partNumber = 1 } = {}) {
    if (state.isRecording && !state.isRotatingSegment) return false;

    if (!state.activeStream || state.activeStream.getVideoTracks().every((t) => t.readyState === 'ended')) {
      const ok = await initCameraStream({
        preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID
      });
      if (!ok || !state.activeStream) {
        showToast('Pilih atau sambungkan kamera terlebih dahulu');
        return false;
      }
    }

    const hasAudioTrack = state.activeStream.getAudioTracks().length > 0 && el.chkRecordAudio.checked;
    state.activeStream.getAudioTracks().forEach((t) => {
      t.enabled = el.chkRecordAudio.checked;
    });

    const { mimeType, extension } = resolveRecorderMime(el.formatSelect.value, hasAudioTrack);
    const fileSession = await recordSilentAPI.startRecordingFile({ extension, partNumber });

    if (!fileSession || !fileSession.ok) {
      showToast('Gagal membuat file rekaman di folder tujuan');
      return false;
    }

    let recorder;
    try {
      recorder = new MediaRecorder(state.activeStream, {
        mimeType,
        videoBitsPerSecond: el.resolutionSelect.value === '1920x1080' ? 4_500_000 : 2_500_000
      });
    } catch (_) {
      recorder = new MediaRecorder(state.activeStream);
    }

    state.mediaRecorder = recorder;
    state.isRecording = true;
    state.isPaused = false;
    state.partNumber = partNumber;

    if (partNumber === 1) {
      state.recordingStartedAt = Date.now();
      state.pausedAccumulatedMs = 0;
      state.bytesWrittenTotal = 0;
    }
    state.segmentStartedAt = Date.now();
    state.writeChain = Promise.resolve();

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        const blob = event.data;
        state.writeChain = state.writeChain
          .then(async () => {
            const ab = await blob.arrayBuffer();
            const res = await recordSilentAPI.writeRecordingChunk(new Uint8Array(ab));
            if (res && res.ok) {
              if (state.partNumber === 1) {
                state.bytesWrittenTotal = res.bytesWritten;
              } else {
                state.bytesWrittenTotal += ab.byteLength;
              }
              if (state.isWindowVisible && !state.isScreenLocked) {
                el.fileSizeDisplay.textContent = formatBytes(state.bytesWrittenTotal);
              }
            }
          })
          .catch((err) => {
            console.error('Chunk write error:', err);
          });
      }
    };

    recorder.start(1000);

    // Watchdog: if microphone audio driver stalls WebmMuxer (0 bytes after 2.4s), auto-fallback to video-only stream
    if (hasAudioTrack) {
      setTimeout(() => {
        if (
          state.isRecording &&
          !state.isPaused &&
          state.mediaRecorder === recorder &&
          state.bytesWrittenTotal === 0
        ) {
          logEvent('Sinyal mikrofon tertahan — beralih otomatis ke rekaman video tanpa audio agar file tetap tersimpan.', 'warn');
          const videoOnlyStream = new MediaStream(state.activeStream.getVideoTracks());
          try {
            recorder.stop();
          } catch {}
          const fallbackMime = resolveRecorderMime(el.formatSelect.value, false).mimeType;
          let fbRec;
          try {
            fbRec = new MediaRecorder(videoOnlyStream, { mimeType: fallbackMime, videoBitsPerSecond: 2_500_000 });
          } catch {
            fbRec = new MediaRecorder(videoOnlyStream);
          }
          fbRec.ondataavailable = recorder.ondataavailable;
          state.mediaRecorder = fbRec;
          fbRec.start(1000);
        }
      }, 2400);
    }

    startRecordingTimerLoop();
    updateRecordingUI();
    syncPreviewRenderingState();

    if (partNumber === 1) {
      showToast(`Merekam: ${fileSession.fileName}`);
    }
    logEvent(`Merekam ke ${fileSession.fileName} (${mimeType})`, 'record');
    return true;
  }

  async function rotateSegment() {
    if (!state.isRecording || state.isRotatingSegment) return;
    state.isRotatingSegment = true;

    const prevRecorder = state.mediaRecorder;
    if (prevRecorder && prevRecorder.state !== 'inactive') {
      await new Promise((resolve) => {
        prevRecorder.addEventListener('stop', resolve, { once: true });
        prevRecorder.stop();
      });
    }

    await state.writeChain;
    const summary = await recordSilentAPI.stopRecordingFile();
    logEvent(`Segmen #${state.partNumber} tersimpan (${formatBytes(summary.bytesWritten)}).`, 'success');

    await startRecording({ partNumber: state.partNumber + 1 });
    state.isRotatingSegment = false;
    refreshRecordingsList();
  }

  async function stopRecording() {
    if (!state.isRecording || state.isRotatingSegment) return;

    stopRecordingTimerLoop();

    const recorder = state.mediaRecorder;
    state.mediaRecorder = null;

    if (recorder && recorder.state !== 'inactive') {
      await new Promise((resolve) => {
        recorder.addEventListener('stop', resolve, { once: true });
        recorder.stop();
      });
    }

    await state.writeChain;
    const summary = await recordSilentAPI.stopRecordingFile();

    state.isRecording = false;
    state.isPaused = false;

    updateRecordingUI();
    syncPreviewRenderingState();
    await refreshRecordingsList();

    showToast(
      `Rekaman disimpan (${formatBytes(summary.bytesWritten)})`,
      5500,
      summary.filePath
        ? {
            label: '▶ Putar Sekarang',
            onClick: () => openBuiltinVideoPlayer(summary.filePath)
          }
        : null
    );
    logEvent(`Selesai & tersimpan (${formatBytes(summary.bytesWritten)}): ${summary.filePath}`, 'success');
  }

  async function togglePauseRecording() {
    if (!state.isRecording || !state.mediaRecorder) return;

    if (!state.isPaused && state.mediaRecorder.state === 'recording') {
      state.mediaRecorder.pause();
      state.isPaused = true;
      state.pauseStartedAt = Date.now();
      await recordSilentAPI.setPauseState(true);
      showToast('Rekaman dijeda');
      logEvent('Rekaman dijeda sementara.', 'warn');
    } else if (state.isPaused && state.mediaRecorder.state === 'paused') {
      state.mediaRecorder.resume();
      state.isPaused = false;
      state.pausedAccumulatedMs += Date.now() - state.pauseStartedAt;
      await recordSilentAPI.setPauseState(false);
      showToast('Rekaman dilanjutkan');
      logEvent('Rekaman dilanjutkan kembali.', 'record');
    }
    updateRecordingUI();
  }

  async function handleUnexpectedTrackEnd() {
    if (!state.isRecording || state.isRotatingSegment) return;
    logEvent('Koneksi USB kamera terputus mendadak — mencoba menyambung ulang...', 'warn');

    state.isRotatingSegment = true;
    try {
      if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
        await new Promise((resolve) => {
          state.mediaRecorder.addEventListener('stop', resolve, { once: true });
          state.mediaRecorder.stop();
        });
      }
      await state.writeChain;
      await recordSilentAPI.stopRecordingFile();

      await new Promise((r) => setTimeout(r, 1500));
      state.isRecording = false;
      const reopened = await initCameraStream({
        preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID
      });
      if (reopened) {
        await startRecording({ partNumber: state.partNumber + 1 });
        logEvent('Kamera tersambung kembali dan rekaman dilanjutkan otomatis!', 'success');
      }
    } finally {
      state.isRotatingSegment = false;
    }
  }

  function startRecordingTimerLoop() {
    stopRecordingTimerLoop();
    state.timerInterval = setInterval(() => {
      if (!state.isRecording) return;

      const now = Date.now();
      const activePauseMs = state.isPaused ? (now - state.pauseStartedAt) : 0;
      const elapsedMs = now - state.recordingStartedAt - state.pausedAccumulatedMs - activePauseMs;

      if (state.isWindowVisible && !state.isScreenLocked) {
        el.timerDisplay.textContent = formatDuration(elapsedMs);
      }

      const splitMinutes = Number(el.splitSelect.value) || 0;
      if (splitMinutes > 0 && !state.isPaused && !state.isRotatingSegment) {
        if (now - state.segmentStartedAt >= splitMinutes * 60 * 1000) {
          rotateSegment();
        }
      }
    }, 500);
  }

  function stopRecordingTimerLoop() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  // ============================================================================
  // UI State & Recent Recordings List
  // ============================================================================
  function updateRecordingUI() {
    const lockDuringRec = [
      el.cameraSelect,
      el.micSelect,
      el.resolutionSelect,
      el.fpsSelect,
      el.formatSelect,
      el.btnChangeFolder
    ];
    lockDuringRec.forEach((c) => {
      c.disabled = state.isRecording;
    });

    el.btnPauseToggle.disabled = !state.isRecording;

    if (state.isRecording) {
      el.btnRecordToggle.classList.add('is-recording');
      el.recordBtnLabel.textContent = 'Hentikan';
      el.recordAndLockLabel.textContent = 'Kunci PC Sekarang';
      el.powerShieldPill.classList.remove('hidden');

      if (state.isPaused) {
        el.recStatusPill.className = 'status-capsule paused';
        el.recStatusText.textContent = 'DIJEDA';
        el.hudRecDot.classList.remove('active');
        el.pauseBtnLabel.textContent = 'Lanjutkan';
      } else {
        el.recStatusPill.className = 'status-capsule recording';
        el.recStatusText.textContent = 'SEDANG MEREKAM';
        el.hudRecDot.classList.add('active');
        el.pauseBtnLabel.textContent = 'Jeda';
      }
    } else {
      el.btnRecordToggle.classList.remove('is-recording');
      el.recordBtnLabel.textContent = 'Mulai Rekam';
      el.recordAndLockLabel.textContent = 'Rekam & Kunci PC';
      el.recStatusPill.className = 'status-capsule idle';
      el.recStatusText.textContent = 'SIAP MEREKAM';
      el.hudRecDot.classList.remove('active');
      el.powerShieldPill.classList.add('hidden');
      el.pauseBtnLabel.textContent = 'Jeda';
      el.timerDisplay.textContent = '00:00:00';
      el.fileSizeDisplay.textContent = '0.0 MB';
    }
  }

  function updateSessionBadge() {
    if (state.isScreenLocked) {
      el.sessionStateText.textContent = 'Layar Terkunci (Win+L)';
    } else if (!state.isWindowVisible) {
      el.sessionStateText.textContent = 'Di System Tray';
    } else if (!state.isWindowFocused) {
      el.sessionStateText.textContent = 'Aplikasi Lain Aktif';
    } else {
      el.sessionStateText.textContent = 'Jendela Aktif';
    }
  }

  async function refreshRecordingsList() {
    const files = await recordSilentAPI.listRecordings();
    state.recordingsCache = Array.isArray(files) ? files : [];
    el.recordingsList.innerHTML = '';
    el.recCountBadge.textContent = String(state.recordingsCache.length);

    if (state.recordingsCache.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Belum ada rekaman tersimpan.';
      el.recordingsList.appendChild(empty);
      return;
    }

    const chipThemes = ['sky', 'mint', 'peach'];

    state.recordingsCache.forEach((f, idx) => {
      const item = document.createElement('div');
      item.className = 'rec-card-item';
      item.title = 'Klik untuk memutar langsung di dalam aplikasi';
      item.addEventListener('click', () => openBuiltinVideoPlayer(f.path));

      const chip = document.createElement('div');
      chip.className = `rec-chip-icon ${chipThemes[idx % 3]}`;
      chip.textContent = '▶';

      const meta = document.createElement('div');
      meta.className = 'rec-meta';

      const name = document.createElement('div');
      name.className = 'rec-name';
      name.title = f.path;
      name.textContent = f.name;

      const sub = document.createElement('div');
      sub.className = 'rec-sub';
      const dateStr = new Date(f.modifiedAt).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
      sub.textContent = `${formatBytes(f.sizeBytes)} • ${dateStr}`;

      meta.appendChild(name);
      meta.appendChild(sub);

      const actions = document.createElement('div');
      actions.className = 'rec-actions';

      const btnFolder = document.createElement('button');
      btnFolder.type = 'button';
      btnFolder.className = 'mini-icon-btn';
      btnFolder.title = 'Tampilkan di File Explorer';
      btnFolder.textContent = '📂';
      btnFolder.addEventListener('click', (e) => {
        e.stopPropagation();
        recordSilentAPI.showInFolder(f.path);
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'mini-icon-btn danger';
      btnDel.title = 'Hapus file rekaman';
      btnDel.textContent = '✕';
      btnDel.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (state.playerCurrentPath === f.path) {
          closeBuiltinVideoPlayer();
        }
        const res = await recordSilentAPI.deleteRecording(f.path);
        if (res && res.ok) {
          showToast(`Dihapus: ${f.name}`);
          refreshRecordingsList();
        }
      });

      actions.appendChild(btnFolder);
      actions.appendChild(btnDel);

      item.appendChild(chip);
      item.appendChild(meta);
      item.appendChild(actions);
      el.recordingsList.appendChild(item);
    });
  }

  // ============================================================================
  // Built-in Video Player (Plays Both .webm & .mp4 Directly Inside App!)
  // ============================================================================
  function syncPlayerNavButtons() {
    const idx = state.recordingsCache.findIndex((r) => r.path === state.playerCurrentPath);
    el.btnPlayerPrev.disabled = idx <= 0;
    el.btnPlayerNext.disabled = idx < 0 || idx >= state.recordingsCache.length - 1;
  }

  async function openBuiltinVideoPlayer(filePath) {
    if (!filePath) return;
    const info = await recordSilentAPI.getRecordingPlayUrl(filePath);
    if (!info || !info.ok) {
      showToast(info && info.error ? info.error : 'Gagal memuat file rekaman');
      return;
    }

    state.playerCurrentPath = info.filePath;
    state.playerDurationSec = info.estimatedDurationSec > 0 ? info.estimatedDurationSec : 0;
    state.playerIsProbingDuration = false;
    state.playerIsScrubbing = false;

    el.playerTitleText.textContent = info.fileName;
    el.playerTitleText.title = info.filePath;
    const dateStr = new Date(info.modifiedAt).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    el.playerMetaText.textContent = `${formatBytes(info.sizeBytes)} • ${dateStr}`;

    el.playerCurrentTime.textContent = '00:00';
    el.playerTotalTime.textContent = state.playerDurationSec > 0
      ? formatShortTime(state.playerDurationSec)
      : '--:--';
    el.playerSeekSlider.value = '0';
    el.playerPlayPauseLabel.textContent = '⏸ Jeda';

    syncPlayerNavButtons();
    el.playerModalBackdrop.classList.remove('hidden');

    const v = el.builtinVideoPlayer;
    v.pause();
    v.playbackRate = Number(el.playerSpeedSelect.value) || 1;
    v.src = info.fileUrl;
    v.load();
  }

  function closeBuiltinVideoPlayer() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    const v = el.builtinVideoPlayer;
    v.pause();
    v.removeAttribute('src');
    v.load();
    state.playerCurrentPath = null;
    state.playerIsProbingDuration = false;
    el.playerModalBackdrop.classList.add('hidden');
  }

  function togglePlayerPlayPause() {
    const v = el.builtinVideoPlayer;
    if (!state.playerCurrentPath) return;
    if (v.paused || v.ended) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }

  function stepPlayerRecording(delta) {
    const idx = state.recordingsCache.findIndex((r) => r.path === state.playerCurrentPath);
    const next = state.recordingsCache[idx + delta];
    if (next) {
      openBuiltinVideoPlayer(next.path);
    }
  }

  function bindBuiltinPlayerEvents() {
    const v = el.builtinVideoPlayer;

    v.addEventListener('loadedmetadata', () => {
      const resTag = v.videoWidth && v.videoHeight ? ` • ${v.videoWidth}×${v.videoHeight}` : '';
      if (resTag && !el.playerMetaText.textContent.includes('×')) {
        el.playerMetaText.textContent += resTag;
      }

      if (Number.isFinite(v.duration) && v.duration > 0 && v.duration < 1e9) {
        state.playerDurationSec = v.duration;
        el.playerTotalTime.textContent = formatShortTime(v.duration);
      }
      v.playbackRate = Number(el.playerSpeedSelect.value) || 1;
      v.play().catch(() => {});
    });

    v.addEventListener('durationchange', () => {
      if (!state.playerIsProbingDuration && Number.isFinite(v.duration) && v.duration > 0 && v.duration < 1e9) {
        state.playerDurationSec = v.duration;
        el.playerTotalTime.textContent = formatShortTime(v.duration);
      }
    });

    v.addEventListener('timeupdate', () => {
      if (state.playerIsProbingDuration || state.playerIsScrubbing) return;
      const cur = v.currentTime || 0;
      if (cur > state.playerDurationSec && cur < 1e9) {
        state.playerDurationSec = cur;
        el.playerTotalTime.textContent = formatShortTime(cur);
      }
      el.playerCurrentTime.textContent = formatShortTime(cur);
      if (state.playerDurationSec > 0) {
        const ratio = Math.min(1, Math.max(0, cur / state.playerDurationSec));
        el.playerSeekSlider.value = String(Math.round(ratio * 1000));
      }
    });

    v.addEventListener('play', () => {
      el.playerPlayPauseLabel.textContent = '⏸ Jeda';
    });

    v.addEventListener('pause', () => {
      if (!state.playerIsProbingDuration) {
        el.playerPlayPauseLabel.textContent = '▶ Putar';
      }
    });

    v.addEventListener('ended', () => {
      el.playerPlayPauseLabel.textContent = '↻ Putar Ulang';
      el.playerSeekSlider.value = '1000';
    });

    v.addEventListener('error', () => {
      showToast('Gagal mendekode file video ini.');
    });

    v.addEventListener('click', togglePlayerPlayPause);
    v.addEventListener('dblclick', () => el.btnPlayerFullscreen.click());

    el.btnPlayerPlayPause.addEventListener('click', togglePlayerPlayPause);

    el.btnPlayerRewind.addEventListener('click', () => {
      v.currentTime = Math.max(0, (v.currentTime || 0) - 5);
    });

    el.btnPlayerForward.addEventListener('click', () => {
      const cap = state.playerDurationSec > 0 ? state.playerDurationSec : (v.currentTime || 0) + 5;
      v.currentTime = Math.min(cap, (v.currentTime || 0) + 5);
    });

    el.playerSeekSlider.addEventListener('input', () => {
      state.playerIsScrubbing = true;
      if (state.playerDurationSec > 0) {
        const previewSec = (Number(el.playerSeekSlider.value) / 1000) * state.playerDurationSec;
        el.playerCurrentTime.textContent = formatShortTime(previewSec);
      }
    });

    el.playerSeekSlider.addEventListener('change', () => {
      if (state.playerDurationSec > 0) {
        v.currentTime = (Number(el.playerSeekSlider.value) / 1000) * state.playerDurationSec;
      }
      state.playerIsScrubbing = false;
    });

    el.btnPlayerMute.addEventListener('click', () => {
      v.muted = !v.muted;
      el.playerMuteIcon.textContent = v.muted || v.volume === 0 ? '🔇' : '🔊';
    });

    el.playerVolumeSlider.addEventListener('input', () => {
      v.volume = Number(el.playerVolumeSlider.value);
      v.muted = v.volume === 0;
      el.playerMuteIcon.textContent = v.muted ? '🔇' : '🔊';
    });

    el.playerSpeedSelect.addEventListener('change', () => {
      v.playbackRate = Number(el.playerSpeedSelect.value) || 1;
    });

    el.btnPlayerFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        el.playerVideoWrap.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    el.btnPlayerPrev.addEventListener('click', () => stepPlayerRecording(-1));
    el.btnPlayerNext.addEventListener('click', () => stepPlayerRecording(1));

    el.btnPlayerShowFolder.addEventListener('click', () => {
      if (state.playerCurrentPath) {
        recordSilentAPI.showInFolder(state.playerCurrentPath);
      }
    });

    el.btnPlayerOpenExternal.addEventListener('click', async () => {
      if (!state.playerCurrentPath) return;
      v.pause();
      const res = await recordSilentAPI.openFileExternal(state.playerCurrentPath);
      if (!res || !res.ok) {
        const ext = state.playerCurrentPath.split('.').pop().toUpperCase();
        showToast(
          `Windows belum memiliki aplikasi eksternal untuk .${ext} — silakan tonton langsung di pemutar bawaan ini.`,
          4500
        );
      }
    });

    el.btnClosePlayerModal.addEventListener('click', closeBuiltinVideoPlayer);
    el.btnPlayerDone.addEventListener('click', closeBuiltinVideoPlayer);
    el.playerModalBackdrop.addEventListener('click', (e) => {
      if (e.target === el.playerModalBackdrop) closeBuiltinVideoPlayer();
    });
  }

  // ============================================================================
  // Command Palette (Ctrl+K — PDFReader Signature Feature)
  // ============================================================================
  function getCommandDefinitions() {
    return [
      {
        title: state.isRecording ? 'Hentikan Rekaman Kamera' : 'Mulai Rekam Kamera',
        desc: 'Mulai atau simpan rekaman aktif ke disk',
        kbd: 'Ctrl+Shift+R',
        chip: 'peach',
        run: () => (state.isRecording ? stopRecording() : startRecording())
      },
      {
        title: 'Rekam & Kunci Layar PC Sekarang',
        desc: 'Pastikan kamera merekam lalu kunci sesi Windows (Win+L)',
        kbd: 'Ctrl+Shift+L',
        chip: 'sky',
        run: () => el.btnRecordAndLock.click()
      },
      {
        title: 'Sembunyikan ke System Tray',
        desc: 'Jalankan perekaman di background tanpa jendela di taskbar',
        kbd: 'Ctrl+Shift+H',
        chip: 'mint',
        run: () => recordSilentAPI.hideToTray()
      },
      {
        title: state.theme === 'dark' ? 'Ganti ke Mode Terang (Soft Pastel)' : 'Ganti ke Mode Gelap',
        desc: 'Ubah tema antarmuka Soft Pastel Glassmorphism',
        kbd: 'Tema',
        chip: 'sky',
        run: () => toggleTheme()
      },
      {
        title: state.focusMode ? 'Keluar dari Mode Fokus' : 'Aktifkan Mode Fokus Kamera',
        desc: 'Sembunyikan panel kiri & kanan agar tampilan kamera maksimal',
        kbd: 'Ctrl+Shift+F',
        chip: 'mint',
        run: () => {
          state.focusMode = !state.focusMode;
          syncPanelsVisibility();
        }
      },
      {
        title: state.manualPreviewOff ? 'Tampilkan Preview Kamera' : 'Matikan Preview (Hemat CPU)',
        desc: 'Hentikan render layar tanpa menghentikan perekaman file',
        kbd: 'CPU',
        chip: 'peach',
        run: () => {
          state.manualPreviewOff = !state.manualPreviewOff;
          syncPreviewRenderingState();
        }
      },
      {
        title: 'Gunakan Kamera Virtual HMW (Uji Coba)',
        desc: 'Uji perekaman background & lock screen tanpa webcam fisik',
        kbd: 'Test',
        chip: 'mint',
        run: async () => {
          if (state.isRecording) {
            showToast('Hentikan rekaman aktif terlebih dahulu');
            return;
          }
          await enumerateDevicesList();
          el.cameraSelect.value = VIRTUAL_CAM_ID;
          initCameraStream({ preferVirtual: true });
        }
      },
      {
        title: 'Putar Hasil Rekaman Terakhir',
        desc: state.recordingsCache.length > 0
          ? `Tonton langsung: ${state.recordingsCache[0].name}`
          : 'Belum ada rekaman tersimpan',
        kbd: 'Play',
        chip: 'sky',
        run: () => {
          if (state.recordingsCache.length > 0) {
            openBuiltinVideoPlayer(state.recordingsCache[0].path);
          } else {
            showToast('Belum ada hasil rekaman untuk diputar');
          }
        }
      },
      {
        title: 'Buka Folder Hasil Rekaman',
        desc: state.config ? state.config.outputDir : 'Videos\\RecordSilent',
        kbd: 'Folder',
        chip: 'sky',
        run: () => recordSilentAPI.openOutputDir()
      },
      {
        title: 'Periksa Pembaruan Otomatis (GitHub Releases)',
        desc: state.updateInfo && state.updateInfo.hasUpdate
          ? `Versi baru v${state.updateInfo.latestVersion} tersedia untuk diunduh!`
          : `Cek rilis terbaru HMW RecordSilent (saat ini v${state.appVersion})`,
        kbd: 'Update',
        chip: 'mint',
        run: () => openUpdateModalAndCheck()
      },
      {
        title: 'Tentang HMW RecordSilent — HMW Projects',
        desc: 'Informasi versi, lisensi, dan daftar shortcut aplikasi',
        kbd: 'Info',
        chip: 'peach',
        run: () => el.aboutModalBackdrop.classList.remove('hidden')
      }
    ];
  }

  function openCommandPalette() {
    el.cmdPaletteBackdrop.classList.remove('hidden');
    el.cmdSearchInput.value = '';
    state.cmdActiveIdx = 0;
    renderCommandResults('');
    setTimeout(() => el.cmdSearchInput.focus(), 20);
  }

  function closeCommandPalette() {
    el.cmdPaletteBackdrop.classList.add('hidden');
  }

  function renderCommandResults(query) {
    const q = (query || '').trim().toLowerCase();
    const all = getCommandDefinitions();
    state.filteredCommands = q
      ? all.filter((c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q))
      : all;

    if (state.cmdActiveIdx >= state.filteredCommands.length) {
      state.cmdActiveIdx = 0;
    }

    el.cmdResultsList.innerHTML = '';
    state.filteredCommands.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-result-row ${idx === state.cmdActiveIdx ? 'is-active' : ''}`;

      const icon = document.createElement('span');
      icon.className = `popover-icon-chip ${cmd.chip}`;
      icon.textContent = '✦';

      const textWrap = document.createElement('div');
      textWrap.className = 'cmd-row-text';

      const t = document.createElement('div');
      t.className = 'cmd-row-title';
      t.textContent = cmd.title;

      const d = document.createElement('div');
      d.className = 'cmd-row-desc';
      d.textContent = cmd.desc;

      textWrap.appendChild(t);
      textWrap.appendChild(d);

      const kbd = document.createElement('kbd');
      kbd.className = 'cmd-kbd';
      kbd.textContent = cmd.kbd;

      btn.appendChild(icon);
      btn.appendChild(textWrap);
      btn.appendChild(kbd);

      btn.addEventListener('click', () => {
        closeCommandPalette();
        cmd.run();
      });

      el.cmdResultsList.appendChild(btn);
    });
  }

  // ============================================================================
  // Auto-Update Center & Notification Card (GitHub Releases + SHA-256)
  // ============================================================================
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSpeed(bps) {
    if (!bps || bps <= 0) return '';
    if (bps < 1024 * 1024) return `${(bps / 1024).toFixed(0)} KB/dtk`;
    return `${(bps / (1024 * 1024)).toFixed(1)} MB/dtk`;
  }

  function formatReleaseDate(iso) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function syncUpdateHeaderAndToast() {
    const info = state.updateInfo;
    const hasUpd = Boolean(info && info.hasUpdate);

    if (hasUpd) {
      el.brandVersionBadge.classList.add('hidden');
      el.brandUpdatePill.classList.remove('hidden');
      el.brandUpdateVer.textContent = `v${info.latestVersion}`;
      el.btnOpenUpdater.classList.add('primary');
      el.topUpdateBtnLabel.textContent = `Update v${info.latestVersion}`;
    } else {
      el.brandVersionBadge.classList.remove('hidden');
      el.brandVersionBadge.textContent = `v${state.appVersion}`;
      el.brandUpdatePill.classList.add('hidden');
      el.btnOpenUpdater.classList.remove('primary');
      el.topUpdateBtnLabel.textContent = 'Update';
    }

    const skipped = state.config ? state.config.skippedUpdateVersion : '';
    const isModalOpen = !el.updateModalBackdrop.classList.contains('hidden');
    if (hasUpd && !state.updateCardDismissed && !isModalOpen && info.latestVersion !== skipped) {
      el.updateNotifyTitle.textContent = `HMW RecordSilent v${info.latestVersion} sudah rilis!`;
      const sizeStr = info.asset && info.asset.sizeBytes ? ` • Ukuran ${formatBytes(info.asset.sizeBytes)}` : '';
      el.updateNotifyDesc.textContent = `Versi Anda saat ini v${info.currentVersion}${sizeStr}.`;
      el.updateNotifyCard.classList.remove('hidden');
    } else {
      el.updateNotifyCard.classList.add('hidden');
    }
  }

  function renderUpdateModal() {
    el.updCurrentVerLabel.textContent = `v${state.appVersion}`;
    const info = state.updateInfo;

    el.btnSkipUpdateVersion.classList.add('hidden');
    el.btnShowDownloadedUpdate.classList.add('hidden');
    el.btnCancelUpdateDownload.classList.add('hidden');
    el.btnPrimaryUpdateAction.disabled = false;

    if (state.updateChecking) {
      el.updateModalBody.innerHTML = `
        <div class="update-state-box">
          <div class="spin-loader"></div>
          <div style="font-weight: 800; font-size: 14px;">Memeriksa pembaruan terbaru di GitHub...</div>
          <div style="font-size: 12px; color: var(--text-secondary);">Menghubungi repositori resmi HMW Projects (<code>cichil/HMW-RecordSilent</code>).</div>
        </div>
      `;
      el.btnPrimaryUpdateAction.disabled = true;
      el.btnPrimaryUpdateLabel.textContent = 'Memeriksa...';
      return;
    }

    if (info && info.status === 'offline') {
      el.updateModalBody.innerHTML = `
        <div class="update-state-box">
          <span class="popover-icon-chip peach" style="width: 42px; height: 42px;">⚡</span>
          <div style="font-weight: 800; font-size: 14px;">Tidak Terhubung ke Internet</div>
          <div style="font-size: 12px; color: var(--text-secondary); max-width: 390px;">
            ${escapeHtml(info.errorMessage || 'HMW RecordSilent tetap bekerja 100% secara offline.')}
          </div>
        </div>
      `;
      el.btnPrimaryUpdateLabel.textContent = 'Coba Periksa Lagi';
      return;
    }

    if (info && info.hasUpdate) {
      const dateStr = info.publishedAt ? `<div>Dirilis ${escapeHtml(formatReleaseDate(info.publishedAt))}</div>` : '';
      const assetStr = info.asset
        ? `<div style="font-weight: 700; color: var(--text-primary); margin-top: 2px;">${escapeHtml(info.asset.fileName)} (${formatBytes(info.asset.sizeBytes)})</div>`
        : '';

      const notesHtml = info.releaseNotes
        ? `
          <div class="update-notes-box">
            <div style="font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 5px;">
              Apa yang Baru di v${escapeHtml(info.latestVersion)}
            </div>
            <pre class="update-notes-pre">${escapeHtml(info.releaseNotes)}</pre>
          </div>
        `
        : '';

      let progressHtml = '';
      if (state.updateDownloading && state.updateProgress) {
        const p = state.updateProgress;
        const speed = p.bytesPerSecond > 0 ? ` • ${formatSpeed(p.bytesPerSecond)}` : '';
        progressHtml = `
          <div class="update-progress-box">
            <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 700;">
              <span>Mengunduh pembaruan... (${p.percent}%)</span>
              <span style="color: var(--text-secondary);">${formatBytes(p.transferredBytes)} / ${formatBytes(p.totalBytes)}${speed}</span>
            </div>
            <div class="update-progress-track">
              <div class="update-progress-fill" style="width: ${Math.max(4, p.percent)}%;"></div>
            </div>
          </div>
        `;
      }

      let readyHtml = '';
      if (state.updateDownloadedPath && !state.updateDownloading) {
        const modeDesc = info.isPortableMode
          ? 'Klik Pasang & Mulai Ulang untuk mengganti file Portable .exe otomatis dan langsung membuka versi baru.'
          : 'Klik Pasang & Mulai Ulang untuk menutup aplikasi dan menjalankan Setup Installer versi baru.';
        readyHtml = `
          <div class="update-ready-box">
            <span style="font-size: 16px; font-weight: 900;">✓</span>
            <div style="flex: 1; font-size: 12px;">
              <div style="font-weight: 800;">Unduhan selesai &amp; checksum SHA-256 terverifikasi!</div>
              <div style="opacity: 0.86; margin-top: 2px;">${modeDesc}</div>
            </div>
          </div>
        `;
      }

      const recWarningHtml = state.updateDownloadedPath && state.isRecording
        ? `
          <div style="padding: 9px 12px; border-radius: 14px; background: var(--peach); color: #15161b; font-size: 11.5px; font-weight: 600;">
            ⚠ Kamera sedang merekam — rekaman aktif akan disimpan otomatis ke disk terlebih dahulu sebelum aplikasi memulai ulang.
          </div>
        `
        : '';

      const errHtml = state.updateError
        ? `<div style="padding: 9px 12px; border-radius: 14px; background: var(--danger-soft); color: var(--danger); font-size: 12px; font-weight: 600;">${escapeHtml(state.updateError)}</div>`
        : '';

      const pendingBuildHtml = !info.asset && !state.updateDownloadedPath
        ? `
          <div style="padding: 10px 13px; border-radius: 14px; background: var(--sky); color: #15161b; font-size: 12px;">
            Rilis <strong>v${escapeHtml(info.latestVersion)}</strong> terdeteksi, namun file <code>.exe</code> sedang dibangun oleh GitHub Actions (2–4 menit). Silakan periksa ulang sebentar lagi.
          </div>
        `
        : '';

      el.updateModalBody.innerHTML = `
        <div class="update-version-banner">
          <div>
            <div style="font-size: 10.5px; font-weight: 800; color: var(--text-secondary);">VERSI BARU TERSEDIA</div>
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: 15px; font-weight: 900;">
              <span style="opacity: 0.6;">v${escapeHtml(state.appVersion)}</span>
              <span>→</span>
              <span style="background: var(--mint); color: #15161b; padding: 2px 10px; border-radius: 9999px;">v${escapeHtml(info.latestVersion)}</span>
            </div>
          </div>
          <div style="text-align: right; font-size: 11.5px; color: var(--text-secondary);">
            ${dateStr}
            ${assetStr}
          </div>
        </div>
        ${notesHtml}
        ${progressHtml}
        ${readyHtml}
        ${recWarningHtml}
        ${pendingBuildHtml}
        ${errHtml}
      `;

      if (state.updateDownloading) {
        el.btnCancelUpdateDownload.classList.remove('hidden');
        el.btnPrimaryUpdateAction.disabled = true;
        el.btnPrimaryUpdateLabel.textContent = 'Mengunduh...';
      } else if (state.updateDownloadedPath) {
        el.btnShowDownloadedUpdate.classList.remove('hidden');
        el.btnPrimaryUpdateLabel.textContent = '🚀 Pasang & Mulai Ulang';
      } else if (info.asset) {
        el.btnSkipUpdateVersion.classList.remove('hidden');
        el.btnSkipUpdateLabel.textContent = `Lewati v${info.latestVersion}`;
        el.btnPrimaryUpdateLabel.textContent = `⬇ Unduh Update (${formatBytes(info.asset.sizeBytes)})`;
      } else {
        el.btnPrimaryUpdateLabel.textContent = 'Periksa Ulang';
      }
      return;
    }

    const storeText = info && info.isWindowsStore
      ? `Anda menggunakan <strong>v${escapeHtml(state.appVersion)}</strong> edisi Microsoft Store. Pembaruan berikutnya dikelola otomatis melalui Microsoft Store.`
      : `Anda sudah menggunakan <strong>v${escapeHtml(state.appVersion)}</strong> (rilis terbaru dari <strong>HMW Projects</strong>).`;

    const errBox = state.updateError
      ? `<div style="margin-top: 8px; padding: 8px 12px; border-radius: 14px; background: var(--danger-soft); color: var(--danger); font-size: 12px; font-weight: 600;">${escapeHtml(state.updateError)}</div>`
      : '';

    el.updateModalBody.innerHTML = `
      <div class="update-state-box">
        <span class="popover-icon-chip mint" style="width: 44px; height: 44px; font-size: 18px;">✓</span>
        <div style="font-weight: 800; font-size: 15px;">
          ${info && info.isWindowsStore ? 'Edisi Microsoft Store' : 'HMW RecordSilent Sudah Versi Terbaru!'}
        </div>
        <div style="font-size: 12px; color: var(--text-secondary); max-width: 390px;">${storeText}</div>
        ${errBox}
      </div>
    `;
    el.btnPrimaryUpdateLabel.textContent = 'Periksa Pembaruan';
  }

  async function runCheckForUpdates({ silent = false } = {}) {
    if (state.updateChecking) return;
    state.updateChecking = true;
    state.updateError = null;
    if (!silent) renderUpdateModal();

    try {
      const res = await recordSilentAPI.checkForUpdates();
      state.updateInfo = res;
      if (res && res.status === 'error' && !silent) {
        state.updateError = res.errorMessage || 'Gagal memeriksa pembaruan.';
      }
      if (res && res.hasUpdate) {
        logEvent(`Versi baru HMW RecordSilent v${res.latestVersion} tersedia di GitHub Releases!`, 'success');
      }
    } catch (err) {
      if (!silent) {
        state.updateError = err.message || 'Gagal memeriksa pembaruan.';
      }
    } finally {
      state.updateChecking = false;
      syncUpdateHeaderAndToast();
      if (!el.updateModalBackdrop.classList.contains('hidden')) {
        renderUpdateModal();
      }
    }
  }

  function openUpdateModalAndCheck() {
    el.aboutModalBackdrop.classList.add('hidden');
    el.updateModalBackdrop.classList.remove('hidden');
    syncUpdateHeaderAndToast();
    renderUpdateModal();
    if (!state.updateDownloading && !state.updateDownloadedPath) {
      runCheckForUpdates({ silent: false });
    }
  }

  async function startDownloadUpdate() {
    if (!state.updateInfo || !state.updateInfo.asset || state.updateDownloading) return;
    state.updateDownloading = true;
    state.updateError = null;
    state.updateProgress = { percent: 0, transferredBytes: 0, totalBytes: state.updateInfo.asset.sizeBytes, bytesPerSecond: 0 };
    renderUpdateModal();

    const res = await recordSilentAPI.downloadUpdate(state.updateInfo.asset);
    state.updateDownloading = false;

    if (res && res.downloaded && res.filePath) {
      state.updateDownloadedPath = res.filePath;
      showToast('Unduhan update selesai & terverifikasi SHA-256!');
      logEvent(`Update v${state.updateInfo.latestVersion} berhasil diunduh & diverifikasi SHA-256.`, 'success');
    } else if (res && !res.cancelled) {
      state.updateError = res.error || 'Gagal mengunduh file pembaruan.';
    }
    renderUpdateModal();
  }

  async function installUpdateNow() {
    if (!state.updateDownloadedPath) return;
    if (state.isRecording) {
      showToast('Menyimpan rekaman aktif sebelum update...');
      await stopRecording();
    }
    const res = await recordSilentAPI.installUpdate(state.updateDownloadedPath);
    if (res && !res.started && res.error) {
      state.updateError = res.error;
      renderUpdateModal();
    }
  }

  // ============================================================================
  // Event Bindings & Bootstrap
  // ============================================================================
  async function savePartialConfig(partial) {
    state.config = await recordSilentAPI.setConfig(partial);
  }

  function bindEvents() {
    // Brand & Modals
    el.btnAboutBrand.addEventListener('click', () => {
      if (state.updateInfo && state.updateInfo.hasUpdate) {
        openUpdateModalAndCheck();
      } else {
        el.aboutModalBackdrop.classList.remove('hidden');
      }
    });
    el.btnOpenUpdater.addEventListener('click', openUpdateModalAndCheck);
    el.btnCheckUpdateFromAbout.addEventListener('click', openUpdateModalAndCheck);
    el.btnCloseAbout.addEventListener('click', () => el.aboutModalBackdrop.classList.add('hidden'));
    el.btnOkAbout.addEventListener('click', () => el.aboutModalBackdrop.classList.add('hidden'));
    el.aboutModalBackdrop.addEventListener('click', (e) => {
      if (e.target === el.aboutModalBackdrop) el.aboutModalBackdrop.classList.add('hidden');
    });

    // Update Center Modal & Notification Card Events
    el.btnCloseUpdateModal.addEventListener('click', () => {
      if (!state.updateDownloading) el.updateModalBackdrop.classList.add('hidden');
    });
    el.updateModalBackdrop.addEventListener('click', (e) => {
      if (e.target === el.updateModalBackdrop && !state.updateDownloading) {
        el.updateModalBackdrop.classList.add('hidden');
      }
    });
    el.btnOpenGitHubReleases.addEventListener('click', () => {
      const url = (state.updateInfo && state.updateInfo.releaseUrl) || 'https://github.com/cichil/HMW-RecordSilent/releases';
      recordSilentAPI.openExternalUrl(url);
    });
    el.btnSkipUpdateVersion.addEventListener('click', async () => {
      if (state.updateInfo && state.updateInfo.latestVersion) {
        await savePartialConfig({ skippedUpdateVersion: state.updateInfo.latestVersion });
        el.updateModalBackdrop.classList.add('hidden');
        syncUpdateHeaderAndToast();
        showToast(`Notifikasi v${state.updateInfo.latestVersion} dilewati`);
      }
    });
    el.btnShowDownloadedUpdate.addEventListener('click', () => {
      if (state.updateDownloadedPath) recordSilentAPI.showInFolder(state.updateDownloadedPath);
    });
    el.btnCancelUpdateDownload.addEventListener('click', async () => {
      await recordSilentAPI.cancelUpdateDownload();
      state.updateDownloading = false;
      renderUpdateModal();
      showToast('Unduhan pembaruan dibatalkan');
    });
    el.btnPrimaryUpdateAction.addEventListener('click', () => {
      if (state.updateDownloading) return;
      if (state.updateDownloadedPath) {
        installUpdateNow();
      } else if (state.updateInfo && state.updateInfo.hasUpdate && state.updateInfo.asset) {
        startDownloadUpdate();
      } else {
        runCheckForUpdates({ silent: false });
      }
    });

    el.btnDismissUpdateCard.addEventListener('click', () => {
      state.updateCardDismissed = true;
      syncUpdateHeaderAndToast();
    });
    el.btnLaterUpdateCard.addEventListener('click', () => {
      state.updateCardDismissed = true;
      syncUpdateHeaderAndToast();
    });
    el.btnOpenUpdateFromCard.addEventListener('click', () => {
      el.updateNotifyCard.classList.add('hidden');
      el.updateModalBackdrop.classList.remove('hidden');
      renderUpdateModal();
    });

    if (recordSilentAPI.onUpdateProgress) {
      recordSilentAPI.onUpdateProgress((prog) => {
        state.updateProgress = prog;
        if (!el.updateModalBackdrop.classList.contains('hidden')) {
          renderUpdateModal();
        }
      });
    }
    if (recordSilentAPI.onOpenUpdaterShortcut) {
      recordSilentAPI.onOpenUpdaterShortcut(() => {
        openUpdateModalAndCheck();
      });
    }

    // Command Palette
    el.btnCommandPalette.addEventListener('click', openCommandPalette);
    el.cmdPaletteBackdrop.addEventListener('click', (e) => {
      if (e.target === el.cmdPaletteBackdrop) closeCommandPalette();
    });
    el.cmdSearchInput.addEventListener('input', () => {
      state.cmdActiveIdx = 0;
      renderCommandResults(el.cmdSearchInput.value);
    });

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (el.cmdPaletteBackdrop.classList.contains('hidden')) {
          openCommandPalette();
        } else {
          closeCommandPalette();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        state.focusMode = !state.focusMode;
        syncPanelsVisibility();
        return;
      }

      if (!el.cmdPaletteBackdrop.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          closeCommandPalette();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (state.filteredCommands.length) {
            state.cmdActiveIdx = (state.cmdActiveIdx + 1) % state.filteredCommands.length;
            renderCommandResults(el.cmdSearchInput.value);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (state.filteredCommands.length) {
            state.cmdActiveIdx = (state.cmdActiveIdx - 1 + state.filteredCommands.length) % state.filteredCommands.length;
            renderCommandResults(el.cmdSearchInput.value);
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = state.filteredCommands[state.cmdActiveIdx];
          if (chosen) {
            closeCommandPalette();
            chosen.run();
          }
        }
      } else if (!el.playerModalBackdrop.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          closeBuiltinVideoPlayer();
        } else if (e.key === ' ') {
          e.preventDefault();
          togglePlayerPlayPause();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          el.btnPlayerRewind.click();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          el.btnPlayerForward.click();
        }
      } else if (e.key === 'Escape') {
        el.aboutModalBackdrop.classList.add('hidden');
        if (!state.updateDownloading) {
          el.updateModalBackdrop.classList.add('hidden');
        }
      }
    });

    // Topbar toggles
    el.btnThemeToggle.addEventListener('click', toggleTheme);

    el.btnSidebarToggle.addEventListener('click', () => {
      if (state.focusMode) state.focusMode = false;
      state.sidebarOpen = !state.sidebarOpen;
      syncPanelsVisibility();
      savePartialConfig({ sidebarOpen: state.sidebarOpen });
    });

    el.btnPropertiesToggle.addEventListener('click', () => {
      if (state.focusMode) state.focusMode = false;
      state.propertiesOpen = !state.propertiesOpen;
      syncPanelsVisibility();
      savePartialConfig({ propertiesOpen: state.propertiesOpen });
    });

    el.btnFocusToggle.addEventListener('click', () => {
      state.focusMode = !state.focusMode;
      syncPanelsVisibility();
      showToast(state.focusMode ? 'Mode Fokus aktif' : 'Mode Fokus dimatikan');
    });

    el.tabBtnRecordings.addEventListener('click', () => switchSidebarTab('recordings'));
    el.tabBtnLogs.addEventListener('click', () => switchSidebarTab('logs'));
    el.btnClearLog.addEventListener('click', () => {
      el.activityLog.innerHTML = '';
      logEvent('Log aktivitas dibersihkan.', 'info');
    });

    // Recording & Lock Controls
    el.btnRecordToggle.addEventListener('click', () => {
      if (state.isRecording) stopRecording();
      else startRecording();
    });

    el.btnPauseToggle.addEventListener('click', togglePauseRecording);

    el.btnRecordAndLock.addEventListener('click', async () => {
      if (!state.isRecording) {
        const started = await startRecording();
        if (!started) return;
        showToast('Mengunci layar PC — kamera tetap merekam...');
        logEvent('Mengunci layar PC dalam 1 detik — rekaman tetap aktif.', 'info');
        setTimeout(() => recordSilentAPI.lockScreenNow(), 900);
      } else {
        logEvent('Mengunci layar PC — rekaman tetap berjalan di background.', 'info');
        recordSilentAPI.lockScreenNow();
      }
    });

    el.btnHideTray.addEventListener('click', () => recordSilentAPI.hideToTray());
    el.btnLockOnly.addEventListener('click', () => recordSilentAPI.lockScreenNow());
    el.btnOpenFolderTop.addEventListener('click', () => recordSilentAPI.openOutputDir());
    el.btnOpenFolder.addEventListener('click', () => recordSilentAPI.openOutputDir());

    el.btnMirrorToggle.addEventListener('click', () => {
      const mirrored = !el.cameraPreview.classList.contains('mirrored');
      el.cameraPreview.classList.toggle('mirrored', mirrored);
      el.btnMirrorToggle.classList.toggle('active', mirrored);
      savePartialConfig({ mirrorPreview: mirrored });
    });

    el.btnTogglePreview.addEventListener('click', () => {
      state.manualPreviewOff = !state.manualPreviewOff;
      syncPreviewRenderingState();
    });

    el.btnResumePreview.addEventListener('click', () => {
      state.manualPreviewOff = false;
      state.autoPreviewOff = false;
      el.previewPausedOverlay.classList.add('hidden');
      if (state.activeStream) {
        el.cameraPreview.play().catch(() => {});
      }
    });

    el.btnRetryCamera.addEventListener('click', () => initCameraStream({ preferVirtual: false }));
    el.btnUseVirtualCamera.addEventListener('click', async () => {
      await enumerateDevicesList();
      el.cameraSelect.value = VIRTUAL_CAM_ID;
      initCameraStream({ preferVirtual: true });
    });

    el.btnRefreshDevices.addEventListener('click', async () => {
      await enumerateDevicesList();
      if (!state.isRecording) {
        initCameraStream({ preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID });
      }
      showToast('Daftar perangkat diperbarui');
    });

    el.cameraSelect.addEventListener('change', () => {
      initCameraStream({ preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID });
    });
    el.micSelect.addEventListener('change', () => {
      initCameraStream({ preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID });
    });

    el.chkRecordAudio.addEventListener('change', () => {
      const enabled = el.chkRecordAudio.checked;
      savePartialConfig({ recordAudio: enabled });
      if (state.activeStream) {
        state.activeStream.getAudioTracks().forEach((t) => {
          t.enabled = enabled;
        });
      }
      if (!state.isRecording) {
        initCameraStream({ preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID });
      }
    });

    el.resolutionSelect.addEventListener('change', () => {
      savePartialConfig({ resolution: el.resolutionSelect.value });
      initCameraStream({ preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID });
    });

    el.fpsSelect.addEventListener('change', () => {
      savePartialConfig({ fps: Number(el.fpsSelect.value) });
      initCameraStream({ preferVirtual: el.cameraSelect.value === VIRTUAL_CAM_ID });
    });

    el.formatSelect.addEventListener('change', () => {
      savePartialConfig({ format: el.formatSelect.value });
    });

    el.splitSelect.addEventListener('change', () => {
      savePartialConfig({ splitMinutes: Number(el.splitSelect.value) });
    });

    el.chkMinimizeOnClose.addEventListener('change', () => {
      savePartialConfig({ minimizeToTrayOnClose: el.chkMinimizeOnClose.checked });
    });

    el.chkAutoPausePreview.addEventListener('change', () => {
      savePartialConfig({ autoPausePreviewInBackground: el.chkAutoPausePreview.checked });
      syncPreviewRenderingState();
    });

    el.chkAllowMonitorOff.addEventListener('change', () => {
      savePartialConfig({ keepDisplayOn: !el.chkAllowMonitorOff.checked });
    });

    el.btnChangeFolder.addEventListener('click', async () => {
      const res = await recordSilentAPI.selectOutputDir();
      if (!res.canceled) {
        el.outputDirDisplay.textContent = res.outputDir;
        el.outputDirDisplay.title = res.outputDir;
        refreshRecordingsList();
        showToast('Folder penyimpanan diperbarui');
      }
    });

    el.btnRefreshRecordings.addEventListener('click', refreshRecordingsList);

    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', async () => {
        logEvent('Perubahan perangkat USB audio/video terdeteksi.', 'info');
        await enumerateDevicesList();
      });
    }

    // IPC Events from Main Process
    recordSilentAPI.onToggleRecordingShortcut(() => {
      if (state.isRecording) stopRecording();
      else startRecording();
    });

    recordSilentAPI.onWindowVisibility(({ visible }) => {
      state.isWindowVisible = visible;
      updateSessionBadge();
      syncPreviewRenderingState();

      if (!visible && state.isRecording) {
        logEvent('Disembunyikan ke System Tray — kamera tetap merekam penuh.', 'info');
      } else if (visible && state.isRecording) {
        el.fileSizeDisplay.textContent = formatBytes(state.bytesWrittenTotal);
      }
    });

    recordSilentAPI.onWindowFocus(({ focused }) => {
      const changed = state.isWindowFocused !== focused;
      state.isWindowFocused = focused;
      updateSessionBadge();
      syncPreviewRenderingState();

      if (changed && !focused && state.isRecording && state.isWindowVisible && !state.isScreenLocked) {
        logEvent(`Buka aplikasi lain — kamera tetap merekam (${formatBytes(state.bytesWrittenTotal)}).`, 'info');
      }
    });

    recordSilentAPI.onPowerEvent((evt) => {
      if (evt.type === 'lock-screen') {
        state.isScreenLocked = true;
        state.lockStartedAt = Date.now();
        state.bytesAtLockStart = state.bytesWrittenTotal;
        updateSessionBadge();
        syncPreviewRenderingState();
        logEvent(evt.message, state.isRecording ? 'record' : 'info');
      } else if (evt.type === 'unlock-screen') {
        const lockedDurationSec = state.lockStartedAt
          ? Math.round((Date.now() - state.lockStartedAt) / 1000)
          : 0;
        const deltaBytes = Math.max(0, state.bytesWrittenTotal - state.bytesAtLockStart);
        state.isScreenLocked = false;
        updateSessionBadge();
        syncPreviewRenderingState();

        if (state.isRecording) {
          el.fileSizeDisplay.textContent = formatBytes(state.bytesWrittenTotal);
          const msg = `Layar dibuka — terekam ${formatBytes(deltaBytes)} selama ${lockedDurationSec} dtk saat PC terkunci!`;
          showToast(msg, 4000);
          logEvent(msg, 'success');
          switchSidebarTab('logs');
        } else {
          logEvent(evt.message, 'info');
        }
      } else {
        logEvent(evt.message, 'warn');
      }
    });

    recordSilentAPI.onPrepareQuit(async () => {
      if (state.isRecording) {
        await stopRecording();
      }
    });
  }

  async function bootstrap() {
    if (recordSilentAPI.getAppVersion) {
      try {
        state.appVersion = await recordSilentAPI.getAppVersion();
      } catch {}
    }
    el.brandVersionBadge.textContent = `v${state.appVersion}`;
    el.footerVersionText.textContent = `v${state.appVersion}`;

    state.config = await recordSilentAPI.getConfig();

    applyTheme(state.config.theme || 'light');
    state.sidebarOpen = state.config.sidebarOpen !== false;
    state.propertiesOpen = state.config.propertiesOpen !== false;

    el.resolutionSelect.value = state.config.resolution || '1280x720';
    el.fpsSelect.value = String(state.config.fps || 30);
    el.formatSelect.value = ['webm-vp8', 'webm-vp9', 'webm-h264'].includes(state.config.format)
      ? state.config.format
      : 'webm-vp8';
    el.splitSelect.value = String(state.config.splitMinutes || 0);
    el.chkRecordAudio.checked = state.config.recordAudio !== false;
    el.chkMinimizeOnClose.checked = state.config.minimizeToTrayOnClose !== false;
    el.chkAutoPausePreview.checked = state.config.autoPausePreviewInBackground !== false;
    el.chkAllowMonitorOff.checked = !state.config.keepDisplayOn;

    const mirrored = state.config.mirrorPreview !== false;
    el.cameraPreview.classList.toggle('mirrored', mirrored);
    el.btnMirrorToggle.classList.toggle('active', mirrored);

    el.outputDirDisplay.textContent = state.config.outputDir;
    el.outputDirDisplay.title = state.config.outputDir;

    bindEvents();
    bindBuiltinPlayerEvents();
    syncPanelsVisibility();
    updateRecordingUI();
    updateSessionBadge();
    await refreshRecordingsList();

    logEvent('HMW RecordSilent (HMW Projects) siap digunakan.', 'info');

    await enumerateDevicesList();
    if (state.cameraInitSeq === 0) {
      await initCameraStream({ preferVirtual: false });
    }

    // Background silent auto-update check 3.5 seconds after startup
    if (state.config.autoCheckUpdates !== false) {
      setTimeout(() => {
        runCheckForUpdates({ silent: true });
      }, 3500);
    }
  }

  bootstrap();
})();
