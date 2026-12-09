# ChemiGo — Discovery Lab

[![Coba demo](https://img.shields.io/badge/Coba-Demo-2ea44f?style=for-the-badge&logo=github)](https://pamancode.github.io/chemigo/)
[![Lisensi MIT](https://img.shields.io/badge/Lisensi-MIT-blue?style=for-the-badge)](LICENSE)
[![Status demo](https://img.shields.io/github/actions/workflow/status/pamancode/chemigo/pages.yml?style=for-the-badge&label=Demo)](https://github.com/pamancode/chemigo/actions/workflows/pages.yml)

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-000000?logo=threedotjs&logoColor=white)
![Bank soal](https://img.shields.io/badge/bank%20soal-2.400-orange)
![Bisa di HP](https://img.shields.io/badge/HP%20%7C%20tablet%20%7C%20laptop-siap-brightgreen)

Aplikasi belajar kimia SMA tentang **hukum dasar kimia** (Lavoisier, Proust, Dalton, Gay-Lussac & Avogadro).
Ada laboratorium 3D yang bisa dijelajahi, eksperimen, materi, kuis, dan banyak game.
Bisa dimainkan tanpa login (mode demo), atau masuk dengan akun kelas supaya progres tersimpan dan muncul di papan peringkat.

**Coba versi demo:** https://pamancode.github.io/chemigo/ (semua lab dan game bisa dimainkan; login kelas dan papan peringkat butuh server PHP & MySQL sendiri).

## Isi aplikasi

**Laboratorium 3D**
- Ruang lab dengan meja, alat, tabel periodik, papan tulis, dan karakter yang bisa berjalan.
- **Orbit**: seret untuk memutar kamera, scroll atau cubit untuk zoom.
- **Jelajah**: jalan dengan WASD/panah, atau joystick di layar sentuh.
- Klik objek atau label untuk membuka Reaction Lab, Molecule Studio, papan materi, atau Challenge Zone.

**Reaction Lab**: 5 eksperimen (misalnya Fe + S → FeS). Isi massa zat, jalankan reaksi, lalu lihat pereaksi pembatas, massa produk, dan sisa pereaksi. Massa total sebelum dan sesudah reaksi selalu sama.

**Molecule Studio**: model molekul 3D beserta Ar/Mr, termasuk perbandingan CO dan CO₂ untuk Hukum Dalton.

**Materi & Uji Pemahaman**: penjelasan tiap hukum, lalu kuis 5 soal lengkap dengan petunjuk dan pembahasan.

**Game**
| Game | Isi |
| --- | --- |
| 🐵 Petualangan Miko | Platformer 4 dunia (satu dunia per hukum): kumpulkan atom, hindari bahaya, jawab soal di reaktor |
| ⚔️ Atom Arena | Pilih hero hukum kimia, kawal pasukan atom, jawab soal di kuil untuk mendapat kekuatan |
| 🧪 ChemiJump | Monyet ilmuwan melompat ke gelas jawaban A–D |
| ⚖️ Timbangan Reaksi | Setarakan reaksi sampai timbangan seimbang |
| ⚛️ Tangkap Atom | Tangkap atom yang dibutuhkan untuk membentuk senyawa |
| 🌀 Portal Hukum | Masukkan pernyataan ke portal hukum yang tepat |
| 🃏 Kartu Rumus | Cocokkan pasangan rumus dan nama |
| 🔐 Chemistry Escape Room | Buka 3 kunci lab dalam 3 menit (neraca massa, Mr, hitungan gas) |
| Lainnya | Match Formula, Rakit Molekul, Sortir Hukum, Setarakan Reaksi, Speed Challenge (lewat komputer lab) |

## Bank soal

- Ada di `assets/bank-soal.js`: 4 bank (materi, ChemiJump, Petualangan Miko, Atom Arena) × 600 soal = **2.400 soal**.
- Tiap bank berisi 150 soal per hukum, campuran soal konsep dan hitungan (tingkat 1–3), lengkap dengan kunci, petunjuk, dan pembahasan langkah demi langkah.
- **Isi soal tidak ada yang kembar**, walaupun cerita pembukanya berbeda.
- Soal yang sudah keluar di game mana pun tidak muncul lagi sampai semua soal di kumpulannya habis.
- Kalau masuk dengan akun kelas, `slot.php` memberi nomor urut siswa di kelas itu. Dengan begitu, siswa sekelas yang bermain bersamaan mendapat soal berbeda.
- Membuat ulang bank soal: `python3 tools/gen_bank.py assets/bank-soal.js`. Semua angka dihitung otomatis, jadi kunci jawabannya selalu benar.

## Tampilan di semua layar

Tampilan menyesuaikan sendiri untuk **HP tegak, HP miring, tablet/iPad, dan laptop**:
- Di HP, area game mengisi layar. Di HP miring, menu dibuat tipis dan panel soal pindah ke samping.
- Di semua game, skor, level, dan timer (⏱ + angka) sejajar di satu baris, jadi soal dan karakter tidak tertutup.
- Soal panjang tidak terpotong. Kalau tidak muat, cerita pembukanya dibuang dulu dan isi soalnya tetap utuh.

## Menjalankan di komputer sendiri

Butuh PHP. Dari folder ini jalankan:

```
php -S localhost:8080
```

lalu buka http://localhost:8080. Mode demo jalan tanpa database. Login, papan peringkat, dan riwayat butuh MySQL (lihat bagian berikut).

## Pasang di hosting (PHP + MySQL)

1. Buat database dan user MySQL di hosting (misalnya lewat cPanel).
2. Impor `schema.sql` lewat phpMyAdmin. Lakukan hanya untuk instalasi baru.
3. Salin `config.example.php` menjadi `config.php`, lalu isi nama/user/password database, `SECRET_KEY`, dan `ADMIN_SECRET` dengan milik sendiri.
4. Upload semua file (termasuk folder `assets`) ke satu folder di hosting.
5. Siswa daftar/masuk dari tombol akun kanan atas (nama, kode kelas, PIN 4–6 angka). Guru memakai `guru.html`.

`config.php` sengaja tidak ada di repo ini karena berisi password. Jangan pernah meng-upload-nya ke GitHub.

**Memperbarui versi lama:** cadangkan dulu file dan database. Timpa `index.html`, file PHP baru (misalnya `slot.php`), dan isi folder `assets`. `config.php` dan database tidak perlu diubah.

## Struktur file

| File | Isi |
| --- | --- |
| `index.html` | Halaman utama aplikasi |
| `assets/app.js` | Alur aplikasi: menu, eksperimen, materi, kuis, game, progres, akun |
| `assets/engine.js` | Lab 3D (Three.js): ruangan, karakter, kamera, arena |
| `assets/jump2d.js` | ChemiJump dan gambar bersama (Miko, teks soal) |
| `assets/games2d.js` | Timbangan Reaksi, Tangkap Atom, Portal Hukum, Kartu Rumus |
| `assets/adventure2d.js` | Petualangan Miko |
| `assets/arena2d.js` | Atom Arena |
| `assets/bank-soal.js` | Bank 2.400 soal (dibuat oleh `tools/gen_bank.py`) |
| `assets/chemistry-data.js` | Data materi, eksperimen, dan rumus |
| `assets/sfx.js` | Efek suara (dibuat di browser, tanpa file audio) |
| `assets/chemigo.css` | Tampilan dan penyesuaian layar |
| `assets/three.min.js` | Three.js 0.160.0 (lisensi MIT, lihat `assets/THREE-LICENSE.txt`) |
| `*.php`, `schema.sql` | Server: akun, progres, papan peringkat, riwayat, panel guru, `slot.php` |
| `guru.html` | Panel guru |
| `tools/gen_bank.py` | Pembuat bank soal |

## Catatan

- Model bola-ikatan adalah gambaran untuk belajar, bukan ukuran sudut/jarak yang sebenarnya.
- Gas pada STP memakai 0 °C, 1 atm, dan 22,4 L/mol.
- Semua tokoh dalam cerita soal (misalnya Bang Raka dan Kak Nala) adalah tokoh rekaan. Nama aplikasi seperti TikTok atau YouTube hanya latar cerita.
- Butuh browser dengan WebGL untuk lab 3D. Game 2D tetap jalan di HP yang lebih sederhana.

## Riwayat versi

- **v7.2**: ramah semua layar (HP, HP miring, tablet, laptop); bank soal 2.400 tanpa kembar; soal berbeda untuk siswa sekelas (`slot.php`); Escape Room bisa dimainkan lagi. Repo juga menyusul versi online: Timbangan Reaksi, Tangkap Atom, Portal Hukum, Kartu Rumus, Atom Arena, dan efek suara.
- **v7.1**: Petualangan Miko (platformer 4 dunia) dan lab yang lebih lengkap.
- **v7**: tema terang, ChemiJump 2D, Setarakan Reaksi, Rakit Molekul, Sortir Hukum.
- **v6**: Escape Room dan penjelajahan pulau 3D (kemudian diganti Petualangan Miko).
- **v4–v5**: bank soal acak, timer per soal, keterbacaan warna.
- **v2–v3**: lab 3D, karakter berjalan, eksperimen stoikiometri, main lewat komputer lab.

## Lisensi

Kode ChemiGo memakai lisensi [MIT](LICENSE). Three.js memakai lisensi MIT sendiri (`assets/THREE-LICENSE.txt`).
