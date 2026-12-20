# 🎟️ Gosok Pintar

**Main kuis, gosok hadiahnya!** Game kuis interaktif dengan kartu gosok, untuk **Android (.apk)** dan **Windows (.exe)**.

Satu kode (HTML/CSS/JS murni, tanpa build) dibungkus dengan **Capacitor** untuk Android dan **Electron** untuk Windows.

## Cara rilis (otomatis ke GitHub Release)

1. Upload isi folder ini ke repo GitHub.
2. Di **Settings → Secrets and variables → Actions** buat 2 secret:
   | Secret | Isi |
   |---|---|
   | `GH_PAT` | Personal Access Token (classic) dengan scope **repo** |
   | `REPO_NAME` | nama repo, format `pemilik/nama-repo` |
3. Buka tab **Actions → Build & Release → Run workflow**. Tag sudah terisi `v1.0.0`.
4. Tunggu selesai. File muncul di **Releases**:
   - `GosokPintar-1.0.0.apk`
   - `GosokPintar-1.0.0-Setup.exe` (installer)
   - `GosokPintar-1.0.0-Portable.exe` (tanpa instal)

Tidak memakai `upload-artifact`: file langsung diunggah ke Release.

**Keystore Android dibuat otomatis** pada build pertama, lalu disimpan ke secret `ANDROID_KEYSTORE_B64` dan `ANDROID_KEYSTORE_PASS` memakai `GH_PAT`. Build berikutnya memakai keystore yang sama, jadi APK bisa di-update tanpa uninstall. **Jangan hapus kedua secret itu.**

Rilis versi baru: ubah `version` di `package.json`, `GP.VERSION` di `www/js/ui.js`, default tag di workflow, dan `RELEASE_NOTES.md`, atau cukup push tag `vX.Y.Z` (versi APK/EXE mengikuti tag).

## Format soal (JSON)

Setiap materi punya satu link. Mendukung Google Drive (bagikan "siapa saja yang memiliki link"), GitHub (link biasa atau raw), dan URL JSON lain.

```json
{
  "materi": "PKN",
  "soal": [
    {
      "id": "pkn-001",
      "pertanyaan": "Sila pertama Pancasila berbunyi?",
      "benar": "Ketuhanan Yang Maha Esa",
      "salah": ["Kemanusiaan yang adil dan beradab", "Persatuan Indonesia", "Keadilan sosial bagi seluruh rakyat Indonesia"]
    }
  ]
}
```

`salah` minimal 1 pilihan. Tiap game mengambil maksimal 3 pilihan salah secara acak. Soal tersimpan offline setelah diambil.

## Alur & aturan

- Pertama kali dibuka: buat **password + pertanyaan pemulihan** (disimpan sebagai hash PBKDF2 + salt).
- Password hanya diminta saat masuk **Setting**. Lupa password → jawab pertanyaan pemulihan.
- **Setting → Materi**: nama pelajaran, link soal, soal per game, waktu per soal (0 = tanpa batas), minimal % benar untuk dapat kesempatan gosok.
- **Setting → Hadiah**: nama, ikon, bobot peluang, stok, hadiah "zonk".
- Waktu habis → soal dihitung salah, lanjut ke soal berikutnya.
- Hadiah **diundi saat game selesai** (bukan saat menggosok). Kesempatan yang belum digosok tersimpan di **Riwayat**.
- Layar hasil menampilkan benar/salah, daftar soal benar dan salah beserta jawabannya.

## Pengembangan lokal

```bash
npm install
npm start                # jalankan versi desktop (Electron)
python3 -m http.server -d www 8080   # atau buka lewat browser
npm run icons            # buat ulang logo & ikon (butuh python3 + playwright + pillow)
```

Keyboard di laptop: `1-4` atau `A-D` memilih jawaban, `Enter` lanjut, `Esc` kembali, `F11` layar penuh.
