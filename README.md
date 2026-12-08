# ChemiGo — Discovery Lab v2

ChemiGo dirombak menjadi aplikasi belajar kimia dengan laboratorium 3D, karakter yang bisa berjalan, objek yang dapat diklik, lima eksperimen stoikiometri, studio molekul, dan empat permainan. Frontend memakai HTML/CSS/JavaScript dan Three.js lokal; backend tetap PHP/MySQL dari aplikasi awal.

## Cara mencoba

Ekstrak seluruh ZIP dan buka `chemigo-immersive/index.html`. Demo langsung terbuka tanpa login. Folder `assets` harus tetap di sebelah `index.html`; membuka file HTML sendirian tidak cukup.

Untuk server lokal, dari folder `chemigo-immersive` jalankan `php -S localhost:8080` lalu buka `http://localhost:8080`. Demo tidak membutuhkan MySQL. Login, leaderboard, dan riwayat akun membutuhkan database dan konfigurasi server.

## Kontrol

- **Orbit:** seret dengan mouse/satu jari untuk putar kamera; scroll/cubit dua jari untuk zoom.
- **Jelajah:** berjalan memakai WASD atau tombol panah; seret untuk mengubah arah pandang. Pada perangkat sentuh tersedia joystick analog: geser dari pusat lingkaran untuk menentukan arah dan kecepatan, lalu lepaskan untuk berhenti. Karakter berakselerasi dan berbelok secara halus, memiliki animasi kaki/tangan, dan penghalang meja/alat.
- Klik label atau objek stasiun untuk membuka aktivitas. Kamera bergerak mendekati stasiun.
- **Kamera:** kembali ke sudut awal.
- Tombol musik mengaktifkan efek suara; awalnya mati. Suara eksperimen, jawaban, dan langkah disintesis di browser tanpa file audio eksternal.
- **Otomatis/Detail tinggi/Seimbang/Mode ringan:** mode otomatis memilih ringan untuk scene berukuran kecil. Pada layar besar, kualitas turun bertahap bila frame rate rendah selama beberapa periode pengamatan. Preset Seimbang mempertahankan bayangan dengan resolusi lebih rendah. Mode ringan mengurangi resolusi dan mematikan bayangan. Pilihan disimpan di perangkat.
- Tombol layar penuh tersedia pada aplikasi yang dibuka sendiri. Pada demo di percakapan gunakan tombol perluas milik tampilan.

## Laboratorium dan materi

Ruang 3D memiliki meja utama, jendela, rak botol, timbangan digital, kaca reaktor dengan material transmisi/refleksi, pipa kondensor, mikroskop, laptop, notebook, tanaman, kursi, dan lampu. Bayangan aktif pada detail tinggi. Dinding/atap memakai cutaway agar pandangan dari luar tidak tertutup.

Lima model reaksi:

| Eksperimen | Persamaan | Model perhitungan |
| --- | --- | --- |
| Besi dan belerang | Fe + S → FeS | Fe 56, S 32, FeS 88 g/mol |
| Netralisasi | HCl + NaOH → NaCl + H₂O | 36,5 + 40 = 58,5 + 18 g/mol |
| Komposisi air | 2H₂ + O₂ → 2H₂O | 4 + 32 = 36 g per satuan reaksi |
| Magnesium oksida | 2Mg + O₂ → 2MgO | 48 + 32 = 80 g per satuan reaksi |
| Kalsium karbonat | CaCO₃ → CaO + CO₂ | 100 = 56 + 44 g/mol |

Isi massa zat murni, lalu jalankan reaksi. Sistem menghitung derajat reaksi dari nilai minimum `massa/(Mr × koefisien)`, menentukan pereaksi pembatas, menghitung massa produk, dan menampilkan sisa pereaksi. Semua massa dihitung dalam sistem tertutup. Hasil selesai memberi 15 XP.

Contoh: Fe 56 g dan S 16 g menghasilkan FeS 44 g serta Fe 28 g yang tersisa. Total akhir 72 g sama dengan total awal 72 g.

Molecule Studio memuat 10 formula dan komposisi Ar/Mr dari aplikasi awal. Materi menjelaskan Lavoisier, Proust, Dalton, Gay-Lussac, dan Avogadro. Model CO/CO₂ dapat dibandingkan untuk Dalton.

## Permainan

- **ChemiJump 2D (v7):** platformer kartun (`assets/jump2d.js`, Canvas 2D, semua aset digambar di kode). Monyet ilmuwan melompat ke gelas jawaban A–D: klik gelas, tombol 1–4, atau ← → + Spasi (tombol sentuh di HP). HUD: hati, skor, level, timer detik, tombol jeda. Render 3D dihentikan sementara selama ChemiJump agar ringan.
- **Match Formula:** cocokkan rumus dan nama pada dua kolom platform 3D; tiga ronde berisi lima pasangan dan tiga nyawa.
- **Setarakan Reaksi (v7):** 6 reaksi (level 1–3), atur koefisien dengan tombol +/−, tabel jumlah atom kiri/kanan diperbarui langsung; koefisien harus paling sederhana. Petunjuk setelah 3 percobaan, jawaban setelah 5.
- **Rakit Molekul (v7):** 6 senyawa; tahap 1 susun atom sesuai nama/petunjuk (model 3D muncul di arena), tahap 2 hitung Mr.
- **Sortir Hukum (v7):** 12 kartu pernyataan/contoh dikelompokkan ke Lavoisier, Proust, Dalton, atau Gay-Lussac; 12 detik per kartu, bonus sisa waktu dan combo.
- Molecular Mass dan Speed Challenge dihapus dari menu (kodenya masih ada; mekanismenya sama dengan ChemiJump).

Pilihan dapat diklik pada objek 3D atau tombol HTML yang bisa diakses keyboard. Jawaban disertai pembahasan. Bank 102 pertanyaan dari aplikasi awal dipertahankan. Kuis per topik tersedia dari Materi. Progres mencatat XP, level, streak, jawaban, eksperimen, riwayat, dan rekor permainan.

## Akun dan hosting PHP/MySQL

1. Buat database dan user MySQL pada hosting, lalu berikan izin ke database.
2. Pada instalasi baru, impor `schema.sql` melalui phpMyAdmin. Pada instalasi lama dengan schema yang sama, jangan impor ulang.
3. Isi DB_HOST, DB_NAME, DB_USER, DB_PASS dan SECRET_KEY di `config.php` sesuai petunjuk komentar file. Gunakan konfigurasi hosting milik sendiri.
4. Upload semua isi folder `chemigo-immersive`, termasuk `assets`, ke satu folder hosting.
5. Buka `index.html`. Dari avatar kanan atas, daftar/masuk memakai nama, kode kelas, dan PIN 4–6 angka.
6. Panel guru tetap tersedia di `guru.html`, memakai backend `teacher_auth.php` dan `admin.php` yang disertakan.

Endpoint siswa tetap: `auth.php`, `progress.php`, `leaderboard.php`, `history.php`, `profile.php`. URL API otomatis mengikuti folder aplikasi. Frontend utama baru memakai auth, progress, leaderboard, dan history. `profile.php` dan panel guru disertakan dari sumber awal. Panel siswa baru tidak membawa formulir foto/edit profil lama.

Demo dan progres akun disimpan pada kunci terpisah di perangkat. Login memuat progres server terlebih dahulu; demo tidak diunggah ke akun. Riwayat serta jumlah eksperimen lokal tambahan dipisahkan per nama/kode kelas. Jika sinkronisasi gagal, progres lokal tetap ada dan statusnya ditampilkan.

Saat mengganti versi lama, cadangkan file/database. Ganti `index.html`, tambahkan folder `assets`, dan pertahankan konfigurasi database yang sudah digunakan. Tidak ada migrasi schema untuk versi ini.

## Struktur

- `index.html`: shell aplikasi.
- `assets/chemigo.css`: desain responsif.
- `assets/engine.js`: satu renderer WebGL, ruang lab, avatar, kamera, objek, partikel dan arena permainan.
- `assets/app.js`: eksperimen, materi, permainan, audio, progres, akun dan integrasi API.
- `assets/chemistry-data.js`: bank soal dan formula awal.
- `assets/three.min.js`: Three.js 0.160.0, lokal; lisensi MIT di `assets/THREE-LICENSE.txt`.
- `assets/shell.html`: sumber shell untuk preview dan pengembangan.
- PHP, SQL, `.htaccess`, `guru.html`: backend/panel guru dari aplikasi sumber.

Font Google bersifat opsional; jika koneksi font gagal, aplikasi memakai font sistem. Mesin 3D tidak memerlukan CDN pada versi ZIP.

## Batasan visual dan model

Objek statis berulang seperti botol, kabinet, dan daun dikelompokkan menggunakan instancing. Komponen yang dianimasikan atau dapat diklik tetap terpisah. Kamera orbit dan kamera mengikuti karakter memakai peredaman gerakan; alat yang ditunjuk mendapat penanda visual.

Ini ruang 3D stylized dengan interaksi waktu nyata, audio, partikel, dan animasi; bukan ruang empat dimensi atau grafis fotorealistis Unreal. Browser memerlukan WebGL dan akselerasi grafis. Kamera jelajah adalah kamera orang ketiga yang mengikuti avatar, bukan perspektif mata karakter.

Perhitungan eksperimen menggunakan massa atom relatif pendekatan tingkat sekolah, reaksi ideal yang berlangsung tuntas, dan sistem tertutup. Efek warna, bentuk alat, gelembung, nyala, dan durasi bersifat ilustratif; bukan prediksi sifat bahan maupun mesin kinetika reaksi. Netralisasi menghitung massa zat terlarut murni tanpa massa air pelarut. Model tidak dimaksudkan sebagai instruksi percobaan fisik.

Model bola/ikatan adalah representasi pembelajaran; jarak dan sudut bukan geometri terukur. Senyawa ionik ditampilkan sebagai model formula, bukan molekul diskret. Bank soal awal dipertahankan, bukan audit ulang seluruh kurikulum.

## Validasi

Diuji dengan Chromium dan renderer WebGL SwiftShader pada browser nyata:

- Inisialisasi scene dan tampilan lab tanpa error JavaScript.
- Lima reaksi: massa produk + sisa = massa awal; kasus Fe 56/S 16 menghasilkan FeS 44 dan Fe sisa 28.
- Interaksi input massa, animasi reaksi hingga selesai, hasil dan XP.
- Berjalan memakai keyboard; posisi avatar berubah.
- Pilihan ChemiJump, skor dan pindah soal.
- Pasangan Match Formula dan skor.
- Jawaban Molecular Mass dan skor.
- Speed Challenge habis waktu dan pengurangan nyawa.
- Ganti formula studio, tampilan progres dan pemulihan progres setelah reload.
- Layout desktop dan mobile 390 px tanpa overflow horizontal.
- Demo inline: renderer WebGL aktif dan pilihan lewat label 3D dapat diklik.
- Alur login/sinkronisasi diuji terhadap respons PHP tiruan: XP demo terpisah dari XP akun dan payload sinkronisasi mengikuti progres akun.

Login/PHP/MySQL produksi belum diuji dengan database live milik pengguna. Screenshot dan pengujian browser mencakup render 3D aktual; kemampuan frame rate akan berbeda sesuai GPU perangkat.

## Perubahan v2

- Joystick analog untuk kontrol sentuh, termasuk pelepasan/cancel agar karakter tidak terus berjalan.
- Gerak karakter dengan akselerasi, pengereman, dan putaran halus; kamera memakai peredaman gerakan.
- Efek langkah dan penanda alat saat mouse/fokus menunjuk objek.
- Instancing untuk mengurangi panggilan render objek statis berulang.
- Empat pilihan kualitas dengan mode otomatis adaptif.
- Timer mengakumulasi waktu dari frame yang dilewati pada mode ringan; hitung mundur tetap mengikuti waktu berlalu.
- Input dan gerak direset saat tab tidak aktif.

## Main melalui komputer lab
Klik komputer atau label Challenge Zone untuk membuat karakter berjalan melalui lorong lab, mendekati keyboard, lalu mengetik. Pilih permainan setelah status komputer siap. Saat permainan berjalan, tampilan kecil tetap menunjukkan karakter memainkan komputer secara langsung. Menu Permainan tetap membuka permainan langsung tanpa menggerakkan karakter. Berpindah ke menu lain membatalkan perjalanan karakter. Fitur ini diuji dengan emulasi layar sentuh 390 px, masuk permainan, menjawab soal, pembatalan perjalanan, dan akses menu langsung.

### Perbaikan kontrol v3.1
WASD/panah otomatis mengaktifkan Jelajah saat berada di lab, tanpa perlu memilih tombol terlebih dahulu. Menekan arah membatalkan perjalanan ke komputer; posisi karakter dilepaskan dari area meja agar tidak terjebak tabrakan. Input teks dan permainan tidak mengambil kontrol jalan. Pengujian: WASD dari awal, panah setelah mengetik, pembatalan perjalanan, menu permainan langsung.

### Interaksi lab v3.2
Karakter otomatis berjalan ke Reaction Lab, Molecule Studio, komputer, atau Learning Archive saat station/menu terkait dipilih. Rute memakai lorong di luar meja tengah. Molecule Studio kini menampilkan model senyawa pada hologram di lab agar karakter tetap terlihat. Menu membuka panel langsung tanpa menunggu; WASD/panah mengambil alih gerakan dan membatalkan perjalanan otomatis.

## Bank soal
Bank aktif ada di `assets/bank-soal.js`: 4 bank (materi, ChemiJump, Petualangan Miko, Atom Arena) × 600 soal = 2.400 soal. Tiap bank berisi 150 soal per hukum (Lavoisier, Proust, Dalton, Gay-Lussac & Avogadro), campuran soal konsep dan hitungan, tingkat kesulitan 1–3, lengkap dengan kunci, petunjuk, dan pembahasan langkah demi langkah. Isi soal tidak ada yang kembar di seluruh bank, walaupun pembuka ceritanya berbeda. Bank dibuat ulang dengan `python3 tools/gen_bank.py assets/bank-soal.js`; semua angka dihitung otomatis supaya kuncinya selalu benar.

Pemilihan soal: soal yang sudah keluar di game mana pun tidak muncul lagi sampai semua soal di kumpulan itu habis (disimpan di perangkat). Kalau siswa masuk dengan akun kelas, `slot.php` memberi nomor urut siswa di kelas itu, sehingga siswa sekelas yang bermain bersamaan mendapat soal berbeda. `slot.php` hanya membaca tabel `users`, jadi tidak perlu tabel baru.

## Keterbacaan dan timer v4.1
Pada layar HP, soal dan jawaban tampil sebelum arena 3D. Font soal 21 px pada HP / 23 px desktop; opsi 15 px. Sisa waktu tampil sebagai angka detik di dekat soal dan HUD arena, menjadi merah saat tersisa ≤5 detik. Timer berhenti setelah jawaban dipilih dan direset untuk soal berikutnya. Semua permainan soal memakai 10/20/25 detik sesuai level 1/2/3. Match Formula tidak memiliki timer. Diuji di emulasi 390×844 dan desktop 1280×820.

### Perlindungan warna teks v4.2
Warna judul, soal, dan label permainan dikunci terang, termasuk text-fill, agar gaya heading/strong dari tampilan penyemat tidak membuat teks hitam pada latar gelap. Angka timer tetap gelap di badge terang. Diuji dengan CSS host yang memaksa heading/strong hitam.

### Soal cerita kreator v4.3
24 soal hitungan dikemas ulang dalam skenario fiktif Windah Basudara, penonton, atau kru streaming: minuman, es, jus, soda, balon, nutrisi, soda kue dan cangkang telur. Cerita tidak mengklaim kejadian, kutipan, kebiasaan nyata atau dukungan tokoh. Total tetap 300; ID, nilai numerik, kunci dan pembahasan dipertahankan.

### Timer cepat v4.4
Semua soal bertimer: level 1 = 10 detik, level 2 = 20 detik, level 3 = 25 detik. Berlaku pada ChemiJump, Speed Challenge, kuis, dan Molecular Mass. Match Formula tetap tanpa timer.

## Chemistry Escape Room v5
Permainan kelima memakai lab 3D sebagai ruang misi: pulihkan reaktor (neraca massa), hologram (Mr), dan komputer (perhitungan gas), lalu buka pintu keluar. Tiga soal dipilih acak dari kumpulan keterampilan terkait dan pilihan jawaban diacak. Klik alat atau tombol misi untuk menggerakkan karakter ke station; WASD/panah tetap tersedia.

Timer 3 menit berlaku untuk seluruh misi, berbeda dari timer 10/20/25 detik permainan soal biasa. Jawaban salah mengurangi 10 detik dan dapat dicoba lagi. Petunjuk menampilkan pembahasan dengan pengurangan hadiah 5 XP per station. Hadiah berhasil = maksimum 15 atau 60 − 5 × petunjuk − 2 × kesalahan. Progres tiga kunci, animasi pintu terbuka, badge, riwayat dan XP disimpan. Timeout tidak memberi XP; siswa mendapat pembahasan dan bisa mengulang dengan soal acak.

## Chemistry Adventure v6 — Discovery Island
Permainan keenam menambahkan pulau luar ruangan 620 × 620 unit dengan kampus, kota, hutan/sensor air, kawasan industri, dan Sky Parkour. Kelima plaza terhubung oleh jalan dan satu jembatan sungai. Ada pegunungan pantai, pepohonan, bangunan, NPC yang bergerak, terminal bercahaya dan 29 token atom. Ini dunia pemain tunggal; bukan integrasi Roblox atau multiplayer.

Kontrol desktop: WASD/panah, Shift untuk lari, Space untuk lompat, E untuk terminal terdekat, seret untuk arah kamera. Kontrol sentuh: joystick, seret kamera, tombol Lari dan Lompat. Tombol Peta/minimap beralih ke kamera yang memperlihatkan seluruh pulau; Kembali atau tombol arah mengembalikan kamera karakter. Arahkan pada jurnal menjalankan karakter melalui jalan utama; input arah mengambil alih. Portal cepat hanya tersedia setelah wilayah dikunjungi dalam radius 32 unit. Terminal misi harus didekati dalam radius 8 unit.

Kecepatan jalan 3,6 unit/detik, lari 7,2 unit/detik. Melintasi 600 unit tanpa lari secara teoritis sekitar 2 menit 47 detik; rute jalan antarkawasan dapat lebih panjang. Ini perkiraan dari ukuran dunia dan kecepatan, bukan pengukuran waktu pengguna pada setiap perangkat.

Misi kampus: ambil 2 H dan 1 O lalu pilih rakitan H₂O. Misi kota (Lavoisier), sensor air (Proust/Ar-Mr), dan industri (Gay-Lussac) masing-masing dua soal acak dari bank. Sky Parkour membutuhkan lima checkpoint berurutan sebelum dua soal Dalton. Gravitasi, impuls lompat, permukaan platform, batas pulau, bangunan, dan sungai memiliki pemeriksaan tabrakan. Sungai dilalui lewat jembatan. Tidak ada timer saat eksplorasi maupun misi Adventure. Jawaban salah dapat dicoba lagi; jawaban benar menampilkan pembahasan.

Hadiah 20 XP per misi, 2 XP ketika menemukan masing-masing empat wilayah baru, dan bonus 50 XP sekali setelah lima misi selesai. Selesaikan ulang terminal tidak memberikan XP tambahan. Badge dan riwayat diberikan pada penyelesaian seluruh pulau. Token, tas atom, wilayah, checkpoint dan misi tersimpan lokal per akun/perangkat; XP dan badge akun memakai sinkronisasi API yang sudah ada. Posisi mulai kembali di kampus ketika masuk lagi. Dua soal misi yang belum selesai dipilih ulang saat masuk ulang; misi selesai tidak diulang untuk hadiah.

Dunia dibuat saat mode Adventure pertama dibuka. Pohon memakai InstancedMesh per kelompok; kelompok detail jauh disembunyikan berdasarkan kualitas (bukan unduhan aset secara streaming). Cahaya dunia memakai material sederhana tanpa shadow map untuk menjaga beban. Kamera peta mengaktifkan semua kawasan. Perangkat tetap memerlukan WebGL; emulasi sentuh bukan jaminan performa semua HP.

Validasi: browser 390×844, WASD nyata, tombol lompat/lari, portal terkunci, tabrakan sungai dan jembatan, pengumpulan token fisik, rakitan benar/salah, delapan soal misi, hadiah sekali, penyimpanan/resume, kamera peta, lima rute melalui fisika, dan lima lompatan ke platform dengan impuls/gravitasi. Escape Room tetap dapat dimulai setelah Adventure. Tidak ada error JavaScript pada alur uji.

## Keterbacaan menyeluruh v6.1
Perlindungan warna diperluas ke seluruh elemen teks, termasuk paragraf, label, tombol, deskripsi, HUD dan popup Adventure. Latar panel/popup dan opsi dikunci gelap dengan teks terang; tombol mint dan badge timer memakai teks gelap pada latar terang. Text-fill dikunci mengikuti foreground, termasuk ketika host memakai aturan warna hitam !important. Pengujian browser menyuntikkan aturan hitam untuk heading, paragraf, span, label, tombol dan ikon, lalu memeriksa semua menu/game, popup perakitan, dan popup soal; tidak ada elemen teks terlihat yang menjadi hitam murni. Pasangan warna tombol utama dan timer juga diperiksa.

## Alur misi dan peta v6.2
Tombol Ke misi selalu aktif: jika jauh, karakter berjalan lewat jalan utama dan popup misi terbuka setelah tiba; jika dekat, langsung membuka popup. Saat berjalan tombol berubah menjadi Batalkan perjalanan; WASD/joystick juga membatalkan perjalanan. Arahkan pada jurnal/peta kini memiliki perilaku tiba-lalu-buka yang sama. Pada misi kampus tersedia Cari atom H dan O: karakter mengambil token fisik yang masih diperlukan, lalu kembali ke terminal untuk memilih rakitan. Pengambilan tidak langsung menyelesaikan misi.

Tujuan aktif dan jarak lurus ke terminal tampil di HUD, dengan ringkasan misi aktif di jurnal. Setelah selesai, tujuan berpindah ke misi pertama yang belum selesai; urutan yang disarankan kampus, kota, hutan, industri, parkour. Pengguna tetap bebas memilih kawasan lain. Tujuan disimpan bersama progres lokal. Peta kini membuka popup atlas dengan nama kawasan, jalan/jembatan, rute ke tujuan, posisi pemain, tanda centang selesai, ring misi aktif dan legenda. Klik penanda kawasan atau tombol Jalan untuk memilih dan mendatangi misi; portal hanya tampil untuk wilayah yang ditemukan. Kamera seluruh pulau 3D tersedia lewat tombol tersendiri. Label peta menyesuaikan lebar canvas agar terbaca di HP. Jurnal/peta menampilkan 2/2 untuk misi soal yang sudah selesai, termasuk setelah masuk ulang.

Validasi tambahan: klik tombol dari jauh, tiba dan membuka popup, pengambilan 2 H + 1 O melalui fisika, rakitan, tujuan berikutnya, tanda selesai/aktif pada atlas, misi dua soal, portal, pembatalan keyboard, status dan tujuan setelah masuk ulang, pemilihan penanda peta, serta layout 320 px. Pengujian warna dengan CSS pemaksa teks hitam tetap lolos.

## v7 — Tema terang

Tema diganti menjadi terang: latar #f4faf9, warna utama teal logo #0d9488, aksen amber #f59e0b. Override ada di akhir `assets/chemigo.css` (blok "v7"). Latar ruang 3D dan arena di `assets/engine.js` ikut dicerahkan. Dashboard guru memakai palet yang sama.

## v7.1 — Petualangan Miko & lab realistis
- **Petualangan Miko** (`assets/adventure2d.js`) menggantikan Chemistry Adventure 3D: platformer 2D dengan 4 dunia sesuai 4 hukum dasar kimia — Lavoisier (Laboratorium Timbangan), Proust (Hutan Kristal), Dalton (Gua, lava), Gay-Lussac & Avogadro (Dunia Gas, pulau melayang). Kumpulkan atom, hindari bahaya dan slime, bawa ke reaktor, jawab soal dari bank soal. Bintang per dunia tersimpan; dunia berikutnya terbuka bertahap.
- Lab 3D: tabel periodik, papan tulis hukum dasar, lemari asam, pancuran darurat, APAR, poster aturan lab, pembakar Bunsen, rak tabung reaksi, kacamata pelindung, rak buku. Label stasiun berbahasa Indonesia.
- Area kiri tidak lagi kosong: setelah permainan selesai kembali ke tampilan lab; Rakit Molekul menampilkan molekul 3D sesuai atom yang dirakit.

## v7.2 — Ramah semua layar
- Tampilan menyesuaikan otomatis untuk HP tegak, HP miring, tablet/iPad, dan laptop. Area game di HP mengisi layar; di HP miring menu dibuat tipis dan panel soal pindah ke samping.
- Semua game memakai baris atas yang sama: skor, level/info, dan timer (⏱ + angka) sejajar di samping tombol jeda, jadi soal dan Miko tidak tertutup.
- Soal panjang tidak terpotong: kalau tidak muat, pembuka cerita dibuang dulu dan isi soal tetap utuh. Angka perbandingan seperti 7 : 4 tidak dipisah antar baris.
- Escape Room bisa dimulai lagi (sebelumnya macet karena soal Mr dicari di topik yang salah).
- Kotak masuk/daftar ringkas di HP miring; petunjuk kamera 3D menyesuaikan layar sentuh.

## Konfigurasi database (repo GitHub)

`config.php` tidak disertakan di repo karena berisi kredensial. Salin `config.example.php` menjadi `config.php`, lalu isi nama/user/password database, `SECRET_KEY`, dan `ADMIN_SECRET` dengan nilai milik server sendiri.
