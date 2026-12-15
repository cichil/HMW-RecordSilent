# Changelog — HMW RecordSilent

## v1.0.1 (2026-12-15)
- Menambahkan **Pemutar Video Bawaan (Built-in Video Player)** bergaya Glassmorphism agar seluruh hasil rekaman dapat langsung diputar di dalam aplikasi dengan sekali klik tanpa bergantung pada codec/pemutar eksternal Windows.
- Dilengkapi bilah *seek* durasi otomatis (termasuk pembacaan durasi cluster WebM instan), kontrol kecepatan putar (`0.5×` – `2.0×`), volume, layar penuh, navigasi rekaman sebelumnya/berikutnya, serta tombol **▶ Putar Sekarang** langsung pada notifikasi selesai merekam.
- Menambahkan proteksi anti-0-byte otomatis bila driver mikrofon Windows tertahan serta pembersihan file kosong otomatis.

## v1.0.0 (2026-12-15)
- Rilis perdana **HMW RecordSilent** oleh **HMW Projects**.
- Antarmuka **Soft Pastel & Ink `#15161b` Glassmorphism** (Mode Terang & Mode Gelap), *Floating Bottom Dock*, *Command Palette* (`Ctrl+K`), dan Mode Fokus (`Ctrl+Shift+F`).
- Perekaman kamera background anti-throttling saat berpindah aplikasi penuh, masuk ke System Tray (`Ctrl+Shift+H`), maupun saat layar PC dikunci (`Win+L` / `Ctrl+Shift+L`).
- Penulisan *streaming* langsung ke disk tiap detik (WebM VP8/VP9 & MP4 H.264), *Auto-Split* durasi file, *Auto-Reconnect* USB webcam, dan mode Hemat CPU otomatis.
- Sistem **Auto-Update** bawaan terhubung langsung ke GitHub Releases dengan verifikasi integritas kriptografi `SHA-256`.
