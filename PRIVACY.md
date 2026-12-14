# Privacy Policy — HMW RecordSilent

**Last updated:** December 2026  
**Project:** HMW RecordSilent (`https://github.com/cichil/HMW-RecordSilent`)  
**Developer / Publisher:** HMW Projects

## 1. Local & Offline Camera / Audio Recording (Zero Media Collection)
**HMW RecordSilent** captures video from the user's selected webcam and optional audio from the user's selected microphone **exclusively when initiated by the user**, saving all recorded `.webm` / `.mp4` files **100% locally** on the user's Windows PC (default: `Videos\RecordSilent`).

- No video frames, audio streams, thumbnails, filenames, or personal data are ever uploaded, transmitted, or shared with **HMW Projects** or any third-party server.
- No analytics, tracking pixels, crash telemetry, or user profiling services are embedded in the application.

## 2. Network Activity Disclosure (GitHub Releases Update Check)
This program transfers zero personal or recorded media data over the network. The **only** network requests performed by the standalone desktop application (disabled in Microsoft Store builds, where updates are managed directly by Microsoft Store) are:
1. **Update Check:** Querying the public GitHub Releases API (`https://api.github.com/repos/cichil/HMW-RecordSilent/releases`) to check whether a newer version of **HMW RecordSilent** is available.
2. **User-Initiated Update Download:** Downloading the official SHA-256 verified release installer/executable from GitHub (`https://github.com` / `*.githubusercontent.com`) **only when explicitly triggered by the user**.

If the device is offline, the application continues to operate 100% normally without network access.

## 3. Local Configuration Storage
The application stores user preferences solely on the user's local machine (`%APPDATA%\hmw-recordsilent\config.json`), including output folder path, resolution/format settings, UI theme preference (Light / Dark), and skipped update version preference.

---

## Ringkasan Bahasa Indonesia
**HMW RecordSilent** (oleh **HMW Projects**) memproses dan menyimpan seluruh rekaman kamera serta mikrofon **100% secara lokal (offline)** di komputer pengguna tanpa mengunggah video, suara, atau telemetri apa pun ke server luar. Satu-satunya koneksi jaringan pada edisi standalone hanyalah pengecekan versi rilis terbaru ke API publik **GitHub Releases** (`github.com/cichil/HMW-RecordSilent/releases`) serta pengunduhan pembaruan terverifikasi `SHA-256` apabila diminta langsung oleh pengguna.
