# HMW RecordSilent v1.0.0 — oleh HMW Projects

Aplikasi desktop Windows (**HMW RecordSilent**, produk dari **HMW Projects**) berbasis **Electron** dengan antarmuka **Soft Pastel & Ink `#15161b` Glassmorphism** yang ringkas dan modern (Header 1 Baris, Panel Bento `.glass` bertekstur `.grain`, Kapsul Kontrol Bawah, *Command Palette* `Ctrl+K`, Mode Fokus, dan **Auto-Update GitHub Releases**) agar **kamera tetap merekam tanpa terputus** walaupun membuka aplikasi lain, masuk ke System Tray, atau saat layar PC dikunci (**`Win + L`**) secara **100% lokal (offline)**.

## Fitur Lengkap

- **Antarmuka Soft Pastel Glassmorphism (Mode Terang & Mode Gelap)**: Kanvas `#fbfcff` *pastel radial mesh* (*peach, sky, mint*), permukaan kaca buram `.glass` & `.glass-deep` dengan tekstur `.grain`, serta kontrol kapsul `rounded-full` beraksen tinta `#15161b`.
- **Tetap Merekam Saat Buka Aplikasi Lain & Masuk System Tray**: Menonaktifkan pembatasan *background renderer* Windows (`CalculateNativeWinOcclusion`, `disable-renderer-backgrounding`, dan `backgroundThrottling: false`) sehingga rekaman tetap berjalan pada FPS penuh saat tertutup aplikasi layar penuh atau disembunyikan ke System Tray.
- **Tetap Merekam Saat Layar PC Dikunci (`Win + L`)**: Mengaktifkan `powerSaveBlocker` (`prevent-app-suspension`) agar CPU dan port USB webcam tetap menyala walaupun layar terkunci dan monitor mati untuk menghemat daya, lengkap dengan tombol 1-klik **Rekam & Kunci PC**.
- **Crash-Safe Direct-to-Disk Streaming**: Setiap potongan rekaman (tiap 1 detik) langsung ditulis dan di-*flush* ke folder `Videos\RecordSilent` (`HMW_REC_YYYY-MM-DD_HH-mm-ss.webm`/`.mp4`) sehingga hemat RAM dan aman dari kerusakan file.
- **Auto-Update Terverifikasi SHA-256**: Memeriksa pembaruan otomatis dari **GitHub Releases**, mengunduh di dalam aplikasi dengan bilah progres *real-time*, memverifikasi integritas kriptografi `SHA-256`, serta mendukung **1-klik Pasang & Mulai Ulang** (baik mode Setup Installer maupun penggantian Portable `.exe` otomatis).
- **Command Palette (`Ctrl+K`), Mode Fokus (`Ctrl+Shift+F`) & Shortcut Global**:
  - `Ctrl + K` — Pencarian cepat semua fitur (*Command Palette*).
  - `Ctrl + Shift + F` — Mode Fokus Kamera (sembunyikan panel samping).
  - `Ctrl + Shift + R` — Mulai / Hentikan rekaman dari aplikasi mana saja.
  - `Ctrl + Shift + H` — Sembunyikan / Tampilkan jendela aplikasi (System Tray).
  - `Ctrl + Shift + L` — Kunci layar PC (`Win + L`) sambil tetap merekam.

## Menjalankan, Memaketkan & Merilis Pembaruan Otomatis

```bash
npm start                  # Menjalankan aplikasi desktop HMW RecordSilent
npm test                   # Menjalankan pengujian otomatis end-to-end
npm run package:win        # Memaketkan Windows Setup Installer (.exe) + Portable (.exe) di folder release/
npm run package:store      # Memaketkan berkas Microsoft Store (.appx / MSIX) di folder release/
```

### Cara Merilis Update Versi Baru agar Pengguna Ter-update Otomatis
Setiap kali Anda menaikkan versi di `package.json` dan melakukan `git push` ke GitHub, **GitHub Actions** (`.github/workflows/release.yml`) otomatis membangun `Setup.exe`, `Portable.exe`, `Store.appx`, dan `SHA256SUMS.txt` lalu menerbitkannya ke **GitHub Releases**:

```bash
npm run version:patch      # Menaikkan versi (mis. 1.0.0 -> 1.0.1) + membuat git tag otomatis
git push && git push --tags
```

## Download / Unduh Rilis Resmi (Windows x64)
- **Halaman Unduhan Terbaru (Setup Installer & Portable `.exe`):** https://github.com/cichil/HMW-RecordSilent/releases

## Privasi & Lisensi
- **Privacy Policy:** [PRIVACY.md](PRIVACY.md) — Seluruh rekaman kamera dan mikrofon disimpan **100% secara lokal offline** tanpa mengunggah media atau telemetri pengguna.
- **License:** Open-source di bawah [MIT License](LICENSE) — Copyright © 2026 **HMW Projects**.
