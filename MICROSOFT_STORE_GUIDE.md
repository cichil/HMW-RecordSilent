# Panduan Publikasi HMW RecordSilent ke Microsoft Store

Dengan menerbitkan **HMW RecordSilent** ke **Microsoft Store**, Microsoft akan **menandatangani paket aplikasi (*code-sign*) secara otomatis**, sehingga lolos **Windows 11 Smart App Control & SmartScreen** di semua PC pengguna.

---

## Langkah 1 — Buat Produk Baru di Partner Center
1. Masuk ke https://partner.microsoft.com/dashboard (**Apps and games**).
2. Klik **New product → MSIX or PWA app**, lalu pesan nama aplikasi: **`HMW RecordSilent`**.

---

## Langkah 2 — Sesuaikan `microsoft-store.json` dengan *Product Identity* Partner Center
1. Buka menu **Product management → Product identity** di halaman aplikasi Anda pada Partner Center.
2. Salin ketiga nilai resmi dari Microsoft ke file [microsoft-store.json](microsoft-store.json):

```json
{
  "identityName": "PrefixPartnerCenterAnda.HMWRecordSilent",
  "publisher": "CN=CBA98690-EA0B-47EC-9B22-2B3F48894DFC",
  "publisherDisplayName": "Nama Publisher Resmi di Partner Center",
  "displayName": "HMW RecordSilent"
}
```

> **Penting:** `identityName`, `publisher`, dan `publisherDisplayName` wajib **sama persis karakter-per-karakternya** dengan yang tertulis di halaman *Product identity* Partner Center agar file `.appx` langsung diterima tanpa error manifest.

---

## Langkah 3 — Bangun Ulang Paket `.appx` (Bila `microsoft-store.json` Diubah)
Jalankan perintah berikut di `d:\Projects\RecordSilent`:

```powershell
npm.cmd run package:store
```

File siap unggah tersedia di:
- `release\HMW-RecordSilent-1.0.0-Store.appx`

File installer desktop standar (di luar Store) tersedia di:
- `release\HMW-RecordSilent-1.0.0-Setup.exe` *(Installer NSIS dengan shortcut Desktop & Start Menu)*
- `release\HMW-RecordSilent-1.0.0-Portable.exe` *(1-file Portable tanpa instalasi)*

---

## Langkah 4 — Unggah Paket & Catatan Sertifikasi Partner Center
1. Buat **New submission** di Partner Center.
2. Pada **Packages**, unggah `release\HMW-RecordSilent-1.0.0-Store.appx` dan centang **Windows 10/11 Desktop**.
3. Pada **Properties**:
   - **Category**: *Photo & video* (atau *Utilities & tools*)
   - **Privacy policy URL**: Tautkan URL publik file `PRIVACY.md` (wajib untuk aplikasi yang mengakses kamera/mikrofon).
   - **Notes for certification** (isi penjelasan berikut untuk kapabilitas `runFullTrust` & kamera background):
     > *"HMW RecordSilent is a 100% offline desktop webcam recorder built with Electron (`runFullTrust`) by HMW Projects. It records video/audio strictly when initiated by the user (with a visible System Tray recording indicator and Windows OS camera privacy indicator) and saves `.webm`/`.mp4` files locally to the user's Videos folder so recordings are not interrupted when switching apps or locking the workstation. You can also test without a physical webcam by clicking 'Uji Coba Kamera Virtual' inside the app."*
4. Pada **Store listings**, unggah tangkapan layar aplikasi dari folder `release\store-listing-assets\` beserta `Icon-512x512.png`, lalu klik **Submit to the Store**.
