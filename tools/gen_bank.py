#!/usr/bin/env python3
"""Pembuat bank soal ChemiGo: 4 bank (materi, jump, adventure, arena) x 600 soal.
Setiap soal: id, q, o[4], a, e (ringkas), x (langkah lengkap: list baris), h (petunjuk), lvl, skill.
Hitungan dihitung otomatis supaya kunci jawaban selalu benar."""
import json, random, sys
from fractions import Fraction
from math import gcd

def fmt(x, nd=2):
    if isinstance(x, Fraction): x = float(x)
    r = round(x, nd)
    if abs(r - round(r)) < 1e-9: s = str(int(round(r)))
    else: s = ('%.*f' % (nd, r)).rstrip('0').rstrip('.')
    return s.replace('.', ',')

def ratio(a, b):
    fa, fb = Fraction(a).limit_denominator(1000), Fraction(b).limit_denominator(1000)
    l = fa.denominator * fb.denominator // gcd(fa.denominator, fb.denominator)
    ia, ib = int(fa * l), int(fb * l); g = gcd(ia, ib)
    return ia // g, ib // g

SUB = str.maketrans('0123456789', '₀₁₂₃₄₅₆₇₈₉')
def f(formula): return formula.translate(SUB)
SUP = str.maketrans('0123456789-', '⁰¹²³⁴⁵⁶⁷⁸⁹⁻')
def sci(m, e): return f"{fmt(m)} × 10{str(e).translate(SUP)}"

class Opts:
    """Kumpulkan opsi: (teks, alasan_salah)."""
    def __init__(self, rng, correct, unit=''):
        self.rng, self.unit = rng, unit
        self.correct = correct
        self.wrong = []
    def add(self, text, why):
        if text != self.correct and all(text != w[0] for w in self.wrong): self.wrong.append((text, why))
        return self
    def build(self, filler):
        k = 0
        while len(self.wrong) < 3:
            self.add(filler(k), 'angka ini muncul dari salah hitung; ikuti langkah di atas.'); k += 1
            if k > 50: raise RuntimeError('filler')
        wrong = self.wrong[:3]
        items = [(self.correct, None)] + wrong
        self.rng.shuffle(items)
        o = [t for t, _ in items]; a = [i for i, (t, w) in enumerate(items) if w is None][0]
        whys = [f"“{t}”: {w}" for t, w in items if w is not None]
        return o, a, whys

def num_filler(rng, val, unit, nd=2):
    def g(k):
        d = [1.5, 0.5, 2, 0.75, 1.25, 3, 0.25, 4][k % 8]
        v = val * d + (k // 8) * 1.7 + (1 if k % 3 == 0 else 0)
        return f"{fmt(v, nd)}{unit}"
    return g

# ---------------- Intro/konteks per bank ----------------
INTROS = {
 'materi': [
  "Saat praktikum IPA di sekolah,", "Di kelas, Bu Guru mendemonstrasikan:", "Saat belajar bareng teman untuk ulangan,", "Kakak kelasmu memberi soal latihan:",
  "Di laboratorium sekolah,", "Saat kerja kelompok proyek sains,", "Petugas laboratorium mencatat:", "Soal latihan ujian sekolah:", "Saat lomba olimpiade sains sekolah,",
  "Di rumah, Kakak menjelaskan PR kimia:", "Di laboratorium kampus,", "Saat ekskul KIR (Karya Ilmiah Remaja),", "Pak Guru memberi tantangan di kelas:",
  "Dalam buku catatan praktikummu tertulis:", "Saat study tour ke museum sains,", "Ayah yang bekerja di pabrik bercerita:", "Di pameran sains sekolah,",
  "Saat belajar online lewat video pembelajaran,", "Teman sebangkumu bertanya:", "Di papan tulis kelas tertulis soal:", "Saat praktikum kimia kelas 10,",
  "Laboran sekolah menyiapkan percobaan:", "Saat persiapan ujian akhir,", "Di lembar kerja siswa (LKS):", "Kelompokmu mencatat hasil percobaan:"],
 'jump': [
  "Dalam skenario fiktif, Windah Basudara saat live streaming mencoba eksperimen:", "Dalam skenario fiktif, Jerome Polin membuat konten belajar kimia:",
  "Konten TikTok #SainsChallenge yang lagi FYP:", "Di YouTube Shorts, kreator sains fiktif Kak Reaksi menunjukkan:",
  "Seorang food vlogger mengulas jajanan sambil bereksperimen:", "Video ASMR masak yang viral memperlihatkan:", "Thread viral di X membahas:",
  "Story Instagram temanmu memperlihatkan:", "Live TikTok jualan slime DIY menampilkan:", "Fans K-pop membuat lightstick DIY untuk konser:",
  "Kreator 'Bikin Sendiri' di YouTube mencoba:", "Vlog 'A Day in My Life' anak kos menunjukkan:", "Podcast sains favoritmu membahas soal ini:",
  "Komunitas cosplay menyiapkan efek asap panggung:", "Dalam skenario fiktif, Windah Basudara menantang penonton:", "Konten 'Sains vs Mitos' di Reels:",
  "Streamer fiktif @BangLabo membaca donasi berisi soal:", "Dalam skenario fiktif, Jerome Polin menantang penonton menjawab:", "Video unboxing kit sains di YouTube:",
  "Konten mukbang yang viral sambil membahas:", "Kreator edukasi fiktif @KimiaAsik membuat kuis:", "Tren 'Coba di Rumah' (dengan pengawasan) di TikTok:",
  "Live streaming fiktif 'Lab Malam Minggu' menampilkan:", "Grup WhatsApp kelas ramai membahas video ini:", "Konten Reels 'Fakta Kimia 60 Detik':",
  "Kanal sains fiktif 'Atom Kocak' di YouTube menguji:", "Dalam skenario fiktif, Windah Basudara menunggu game selesai di-download sambil iseng:",
  "Meme kimia yang viral memancing pertanyaan:", "Kreator fiktif @SlimeLab menjelaskan:", "Konten duet TikTok menjawab pertanyaan ini:"],
 'adventure': {
  'lav': ["Di Laboratorium Timbangan, Miko menemukan soal:", "Robot timbangan menantang Miko:", "Miko membuka peti di Laboratorium Timbangan:", "Sebelum menyalakan reaktor dunia 1, Miko harus menjawab:",
          "Slime penjaga timbangan bertanya pada Miko:", "Di meja timbangan emas, Miko menemukan soal:", "Miko menemukan catatan Lavoisier:", "Di lorong labu reaksi, Miko menemukan soal:"],
  'pro':  ["Di Hutan Kristal, Miko menemukan soal:", "Pohon kristal raksasa bertanya pada Miko:", "Miko memanjat jamur kristal dan menemukan:", "Sebelum menyalakan reaktor dunia 2, Miko harus menjawab:",
          "Slime hijau penjaga hutan menantang Miko:", "Di tambang garam kristal, Miko menemukan soal:", "Miko menemukan catatan Proust:", "Di sungai kristal, Miko menemukan soal:"],
  'dal':  ["Di Gua Dalton, Miko menemukan soal:", "Kelelawar penjaga gua menantang Miko:", "Miko menyalakan obor dan membaca prasasti:", "Sebelum menyalakan reaktor dunia 3, Miko harus menjawab:",
          "Slime lava menghadang Miko dengan soal:", "Di dinding gua berukir atom, Miko menemukan soal:", "Miko menemukan catatan Dalton:", "Di jembatan batu gua, Miko menemukan soal:"],
  'gay':  ["Di Dunia Gas, Miko menemukan soal:", "Balon udara raksasa membawa pesan untuk Miko:", "Miko melompat di awan dan menemukan:", "Sebelum menyalakan reaktor dunia 4, Miko harus menjawab:",
          "Slime awan menantang Miko:", "Di pulau terapung Dunia Gas, Miko menemukan soal:", "Miko menemukan catatan Avogadro:", "Di stasiun tabung gas, Miko menemukan soal:"]},
 'arena': [
  "Raja Slime menantangmu sebelum war dimulai:", "Di game MOBA, Support timmu meracik ramuan:", "Di map Minecraft survival, kamu menyiapkan ramuan:",
  "Di Roblox map 'Lab Tycoon', kamu harus menjawab:", "Saat main game battle royale, tim medis meracik:", "Di game RPG, alkemis kota memberi quest:",
  "Turnamen esports sekolah punya babak kuis kimia:", "Item 'Ramuan HP' di game RPG butuh perhitungan:", "Di game survival, crafting table meminta:",
  "Sebelum push tower, Mage timmu menghitung:", "Coach esports fiktif memberi soal pemanasan:", "Di game sandbox, kamu membangun pabrik kimia:",
  "Quest harian di game petualangan meminta:", "Boss fight terakhir hanya bisa dikalahkan dengan menjawab:", "Event spesial di game memberikan teka-teki:",
  "Guild timmu di game MMORPG berdiskusi:", "Pemain pro fiktif 'AtomKing' membagikan trik:", "Di game simulasi lab, misi berikutnya:",
  "Draft pick selesai, Tank timmu bertanya:", "Di game tower defense, menara kimia butuh:", "Loot box di game berisi soal bahan reaksi:", "Speedrunner fiktif menemukan trik kimia:"],
}
ARENA_T = {'lav': ["Kuil Lavoisier di Atom Arena bertanya:", "Hero Lavoisier sang Tank mendapat soal dari kuil:"], 'pro': ["Kuil Proust di Atom Arena bertanya:", "Hero Proust sang Mage menghitung sebelum skill:"],
           'dal': ["Kuil Dalton di Atom Arena bertanya:", "Hero Dalton sang Assassin menghitung:"], 'gay': ["Kuil Avogadro di Atom Arena bertanya:", "Hero Avogadro memakai skill gas dan bertanya:"]}


def intro(rng, bank, topic):
    L = INTROS[bank][topic] if bank == 'adventure' else INTROS[bank] + (ARENA_T[topic] * 4 if bank == 'arena' else [])
    return rng.choice(L)

LAST=[None]
def join(i, body):
    LAST[0] = body
    # gabung intro + isi. Intro berakhiran ':' -> body huruf besar; ',' -> body huruf kecil; tanpa tanda (Miko ...) -> body lanjut
    if i.endswith(':') or i.endswith('.'): return f"{i} {body[0].upper()}{body[1:]}"
    if i.endswith(','): return f"{i} {body[0].lower()}{body[1:]}"
    return f"{i} {body}"

def miko_verb(i, verb_body):
    """Intro Miko tanpa tanda baca butuh kata kerja."""
    return i

# ================= LAVOISIER =================
LAV_ITEMS = [  # (pereaksi A, pereaksi B, hasil, rumus) untuk reaksi dalam wadah tertutup
 ('magnesium', 'oksigen', 'magnesium oksida (MgO)'), ('besi', 'belerang', 'besi(II) sulfida (FeS)'), ('kalsium', 'oksigen', 'kalsium oksida (CaO)'),
 ('hidrogen', 'oksigen', 'air (H₂O)'), ('karbon', 'oksigen', 'karbon dioksida (CO₂)'), ('tembaga', 'belerang', 'tembaga sulfida'),
 ('natrium', 'klorin', 'garam dapur (NaCl)'), ('aluminium', 'oksigen', 'aluminium oksida'), ('seng', 'belerang', 'seng sulfida (ZnS)'),
 ('nitrogen', 'hidrogen', 'amonia (NH₃)')]
GAS_RELEASE = [  # (proses di wadah terbuka, gas yang lepas)
 ('tablet vitamin C effervescent dilarutkan dalam gelas air', 'CO₂'), ('cuka dicampur soda kue di gelas', 'CO₂'),
 ('batu kapur ditetesi asam klorida di gelas kimia', 'CO₂'), ('minuman soda dibiarkan terbuka', 'CO₂'),
 ('pita magnesium dimasukkan ke asam klorida', 'H₂'), ('kayu dibakar di tungku terbuka', 'CO₂ dan uap air'),
 ('permen mentos dimasukkan ke minuman soda', 'CO₂'), ('adonan roti dengan ragi didiamkan', 'CO₂'),
 ('serbuk seng dimasukkan ke larutan asam', 'H₂'), ('air dipanaskan dalam panci terbuka', 'uap air'),
 ('kapur tulis ditetesi cuka di piring', 'CO₂'), ('ragi dicampur air gula di botol tanpa tutup', 'CO₂'), ('potongan kentang dimasukkan ke larutan hidrogen peroksida (H₂O₂)', 'O₂'),
 ('es kering (CO₂ padat) diletakkan di piring', 'gas CO₂'), ('alkohol dituang ke cawan terbuka', 'uap alkohol'), ('pita magnesium dimasukkan ke cuka', 'H₂'), ('cangkang telur direndam cuka', 'CO₂')]
GAIN = [  # (logam, proses, hasil, r_logam, r_oksigen)
 ('pita magnesium', 'dibakar', 'magnesium oksida (MgO)', 3, 2), ('serbuk besi', 'dibiarkan berkarat', 'karat besi (Fe₂O₃)', 7, 3), ('kawat tembaga', 'dipanaskan di udara', 'tembaga(II) oksida (CuO)', 4, 1),
 ('serbuk aluminium', 'dibakar', 'aluminium oksida (Al₂O₃)', 9, 8), ('wol baja (besi)', 'dibakar', 'oksida besi (Fe₂O₃)', 7, 3), ('serbuk kalsium', 'dipanaskan di udara', 'kalsium oksida (CaO)', 5, 2),
 ('serbuk seng', 'dipanaskan di udara', 'seng oksida (ZnO)', 65, 16), ('pita magnesium', 'dipanaskan dalam cawan', 'magnesium oksida (MgO)', 3, 2), ('serbuk tembaga', 'dibakar', 'tembaga(II) oksida (CuO)', 4, 1)]
CLOSED_PROC = ['garam larut dalam air', 'sirup bercampur dengan air', 'potongan apel berubah cokelat', 'pisang membusuk', 'ragi memfermentasi larutan gula', 'kapur tulis ditetesi cuka', 'pita magnesium bereaksi dengan asam', 'nasi basi berjamur', 'kapur barus menyublim', 'cokelat batang meleleh', 'larutan teh mendingin', 'serbuk seng bereaksi dengan larutan asam', 'es batu mencair', 'lilin dinyalakan sampai padam sendiri', 'kertas dibakar', 'tablet effervescent larut dalam air', 'paku besi berkarat',
               'cuka bereaksi dengan soda kue', 'susu basi menggumpal', 'gula larut dalam teh', 'kembang api mini menyala', 'air mendidih menjadi uap',
               'garam larut dalam air', 'buah apel membusuk', 'kapur barus menyublim', 'baterai bekerja menyalakan lampu']

LAW = {
 'lav': "Hukum Lavoisier (kekekalan massa): dalam sistem tertutup, massa total zat sebelum reaksi sama dengan massa total sesudah reaksi. Atom tidak hilang dan tidak muncul begitu saja, hanya tersusun ulang.",
 'pro': "Hukum Proust (perbandingan tetap): satu senyawa selalu tersusun dari unsur-unsur dengan perbandingan massa yang tetap, dari mana pun asalnya dan bagaimanapun cara membuatnya.",
 'dal': "Hukum Dalton (perbandingan berganda): jika dua unsur membentuk lebih dari satu senyawa, dan massa salah satu unsur dibuat sama, maka massa unsur kedua dalam senyawa-senyawa itu berbanding sebagai bilangan bulat sederhana.",
 'gay': "Hukum Gay-Lussac: pada suhu dan tekanan sama, volume gas-gas yang bereaksi dan hasil reaksi berbanding sebagai bilangan bulat sederhana, sama dengan perbandingan koefisien reaksinya. Hipotesis Avogadro: gas bervolume sama (pada suhu & tekanan sama) mengandung jumlah molekul yang sama.",
}

def Q(o, a, q, e, steps, whys, h, lvl, skill, topic):
    x = [LAW[topic]] + steps + ["Kenapa pilihan lain salah:"] + whys
    return dict(q=q, o=o, a=a, e=e, x=x, h=h, lvl=lvl, skill=skill)

def lav_calc(rng, bank, topic):
    t = rng.randrange(7); I = intro(rng, bank, topic)
    if t in (0, 1, 4):
        F, A, B, rx, ry, N = rng.choice(COMP); P = f"{N} ({f(F)})"; kk = rng.choice([0.5, 1, 2, 3, 4, 5, 10, 1.5]) if F != 'NaCl' else rng.choice([0.1, 0.2, 0.5, 1, 2])
        a, b = rx * kk, ry * kk; c = a + b; u = ' g'
    if t == 0:  # massa produk
        body = f"{fmt(a)} g {A} direaksikan dengan {fmt(b)} g {B} dalam wadah tertutup sampai keduanya habis bereaksi. Berapa massa {P} yang terbentuk?"
        O = Opts(rng, f"{fmt(c)}{u}").add(f"{fmt(abs(a-b))}{u}", "ini hasil pengurangan; massa pereaksi justru dijumlahkan, bukan dikurangi.").add(f"{fmt(a)}{u}", f"ini hanya massa {A}; massa {B} ikut menjadi bagian produk.").add(f"{fmt(a*b)}{u}", "massa tidak dikalikan; dalam reaksi, massa pereaksi dijumlahkan.")
        o, an, wh = O.build(num_filler(rng, c, u))
        st = [f"Langkah 1: Sistem tertutup, jadi tidak ada zat yang keluar atau masuk.", f"Langkah 2: Massa produk = massa {A} + massa {B} = {fmt(a)} g + {fmt(b)} g = {fmt(c)} g.", f"Jawaban: {fmt(c)} g {P}."]
        return Q(o, an, join(I, body), f"Massa produk = jumlah massa pereaksi = {fmt(a)} + {fmt(b)} = {fmt(c)} g.", st, wh, "Dalam wadah tertutup, jumlahkan semua massa pereaksi.", 2, 'massa produk', topic)
    if t == 1:  # pereaksi yang dicari
        body = f"{fmt(a)} g {A} bereaksi habis dengan sejumlah {B} di wadah tertutup dan menghasilkan {fmt(c)} g {P}. Berapa gram {B} yang bereaksi?"
        O = Opts(rng, f"{fmt(b)}{u}").add(f"{fmt(a+c)}{u}", "massa produk sudah memuat massa kedua pereaksi; jangan dijumlahkan lagi.").add(f"{fmt(c)}{u}", f"ini massa seluruh produk, bukan massa {B} saja.").add(f"{fmt(a)}{u}", f"ini massa {A}, bukan {B}.")
        o, an, wh = O.build(num_filler(rng, b, u))
        st = ["Langkah 1: Massa sebelum reaksi = massa sesudah reaksi.", f"Langkah 2: massa {A} + massa {B} = massa {P}, jadi {fmt(a)} g + m = {fmt(c)} g.", f"Langkah 3: m = {fmt(c)} g − {fmt(a)} g = {fmt(b)} g.", f"Jawaban: {fmt(b)} g {B}."]
        return Q(o, an, join(I, body), f"Massa {B} = {fmt(c)} − {fmt(a)} = {fmt(b)} g.", st, wh, "Massa produk = jumlah massa semua pereaksi. Cari yang belum diketahui.", 2, 'pereaksi hilang', topic)
    if t == 2:  # gas lepas
        P, G = rng.choice(GAS_RELEASE); m1 = rng.choice([120, 150, 200, 250, 180, 300, 95, 140]) + rng.choice([0, 0.5, 2, 5]); d = rng.choice([1.2, 2, 2.5, 3, 4.4, 5, 6.6, 8.8]); m2 = m1 - d; u = ' g'
        body = f"{P}. Massa awal (wadah + isi) {fmt(m1)} g, setelah reaksi tinggal {fmt(m2)} g. Berapa massa {G} yang keluar ke udara?"
        O = Opts(rng, f"{fmt(d)}{u}").add(f"{fmt(m1+m2)}{u}", "massa awal dan akhir tidak dijumlahkan; selisihnyalah yang keluar.").add("0 g", "massa memang berkurang; artinya ada zat (gas) yang keluar dari wadah terbuka.").add(f"{fmt(m2)}{u}", "ini massa yang tersisa di wadah, bukan massa gas yang keluar.")
        o, an, wh = O.build(num_filler(rng, d, u))
        st = ["Langkah 1: Wadah terbuka, jadi gas hasil reaksi bisa lepas ke udara. Massa yang 'hilang' sebenarnya pindah ke udara.", f"Langkah 2: Massa gas = massa awal − massa akhir = {fmt(m1)} g − {fmt(m2)} g = {fmt(d)} g.", f"Jawaban: {fmt(d)} g {G}. Kalau gas itu ditangkap dan ditimbang, massa totalnya tetap {fmt(m1)} g, sesuai Hukum Lavoisier."]
        return Q(o, an, join(I, body), f"Gas yang lepas = {fmt(m1)} − {fmt(m2)} = {fmt(d)} g; massa total tetap kekal jika gas dihitung.", st, wh, "Penurunan massa di wadah terbuka = massa gas yang keluar.", 2, 'gas lepas', topic)
    if t == 3:  # massa bertambah
        L_, proc, R, rl, ro = rng.choice(GAIN); kk = rng.choice([0.5, 1, 2, 3, 4, 5, 0.8, 1.2]); m1 = rl * kk; d = ro * kk; m2 = m1 + d; u = ' g'
        body = f"{fmt(m1)} g {L_} {proc} sampai seluruhnya menjadi {fmt(m2)} g {R}. Berapa gram oksigen dari udara yang ikut bereaksi?"
        O = Opts(rng, f"{fmt(d)}{u}").add("0 g, karena massa harus tetap", "massa padatan memang bertambah, karena oksigen dari udara ikut bergabung. Massa total (logam + oksigen) tetaplah kekal.").add(f"{fmt(m1+m2)}{u}", "massa tidak dijumlahkan; cukup cari selisihnya.").add(f"{fmt(m2)}{u}", f"ini massa {R}, bukan massa oksigen.")
        o, an, wh = O.build(num_filler(rng, d, u))
        st = ["Langkah 1: Saat logam bereaksi di udara, oksigen dari udara ikut bergabung, sehingga padatan menjadi lebih berat.", f"Langkah 2: logam + oksigen = {R}, jadi oksigen = {fmt(m2)} g − {fmt(m1)} g = {fmt(d)} g.", f"Jawaban: {fmt(d)} g oksigen. Massa tidak 'tercipta'; massa itu berasal dari oksigen udara."]
        return Q(o, an, join(I, body), f"Pertambahan massa = oksigen yang bergabung = {fmt(m2)} − {fmt(m1)} = {fmt(d)} g.", st, wh, "Pertambahan massa berasal dari zat di udara yang ikut bereaksi.", 2, 'massa bertambah', topic)
    if t == 4:  # pereaksi sisa
        ex = rng.choice([1, 2, 3, 4, 5, 6, 8, 10]); 
        if rng.random() < .5: A2, B2 = a + ex, b; left = A
        else: A2, B2 = a, b + ex; left = B
        body = f"{fmt(A2)} g {A} dan {fmt(B2)} g {B} dimasukkan ke wadah tertutup. Setelah reaksi, terbentuk {fmt(c)} g {P} dan masih ada sisa {left}. Berapa massa {left} yang tersisa?"
        O = Opts(rng, f"{fmt(ex)}{u}").add(f"{fmt(A2+B2)}{u}", "ini massa total awal; sebagian sudah berubah menjadi produk.").add(f"{fmt(abs(A2-B2))}{u}", "selisih dua pereaksi tidak sama dengan sisa; hitung dari massa total.").add(f"{fmt(c)}{u}", "ini massa produk, bukan sisa.")
        o, an, wh = O.build(num_filler(rng, ex, u))
        st = [f"Langkah 1: Massa total awal = {fmt(A2)} g + {fmt(B2)} g = {fmt(A2+B2)} g.", f"Langkah 2: Sesudah reaksi, isi wadah = produk + sisa {left}. Massanya tetap {fmt(A2+B2)} g.", f"Langkah 3: Sisa = {fmt(A2+B2)} g − {fmt(c)} g = {fmt(ex)} g.", f"Jawaban: {fmt(ex)} g {left} tersisa."]
        return Q(o, an, join(I, body), f"Sisa = massa awal total − produk = {fmt(A2+B2)} − {fmt(c)} = {fmt(ex)} g.", st, wh, "Massa awal total = massa produk + massa pereaksi sisa.", 3, 'pereaksi sisa', topic)
    if t == 5:  # campuran / larutan
        sol = rng.choice([('air', 'gula'), ('air', 'garam'), ('teh', 'gula'), ('susu', 'cokelat bubuk'), ('air', 'sirup'), ('air', 'kopi bubuk')]); a = rng.choice([150, 200, 250, 180, 300, 120]); b = rng.choice([5, 10, 12, 15, 20, 25, 30]); m = a + b; u = ' g'
        body = f"{fmt(b)} g {sol[1]} dilarutkan ke dalam {fmt(a)} g {sol[0]} tanpa ada yang tumpah atau menguap. Berapa massa campurannya?"
        O = Opts(rng, f"{fmt(m)}{u}").add(f"{fmt(a)}{u}", f"{sol[1]} yang larut tidak hilang; hanya tidak terlihat karena tersebar di antara partikel {sol[0]}.").add(f"{fmt(a-b)}{u}", "massa zat terlarut tidak mengurangi massa pelarut.").add(f"{fmt(m+b)}{u}", f"massa {sol[1]} hanya dihitung sekali.")
        o, an, wh = O.build(num_filler(rng, m, u))
        st = [f"Langkah 1: Saat melarut, {sol[1]} terpecah menjadi partikel kecil yang tersebar. Partikelnya masih ada, hanya tidak terlihat.", f"Langkah 2: Massa campuran = {fmt(a)} g + {fmt(b)} g = {fmt(m)} g.", f"Jawaban: {fmt(m)} g."]
        return Q(o, an, join(I, body), f"Zat terlarut tidak hilang: {fmt(a)} + {fmt(b)} = {fmt(m)} g.", st, wh, "Zat yang larut tetap punya massa.", 1, 'massa campuran', topic)
    # t==6 pembakaran tertutup karbon->CO2
    k = rng.choice([1, 2, 3, 0.5, 1.5, 4, 5]); c = 12 * k; o2 = 32 * k; p = 44 * k; u = ' g'
    fuel = rng.choice(['arang', 'karbon murni', 'grafit', 'serbuk arang briket'])
    body = f"{fmt(c)} g {fuel} (karbon) dibakar sempurna dalam tabung tertutup berisi oksigen dan menghasilkan {fmt(p)} g CO₂. Berapa massa oksigen yang terpakai?"
    O = Opts(rng, f"{fmt(o2)}{u}").add(f"{fmt(c+p)}{u}", "massa karbon tidak ditambahkan ke massa CO₂; CO₂ sudah memuat massa karbon.").add(f"{fmt(c)}{u}", "ini massa karbon, bukan oksigen.").add(f"{fmt(p)}{u}", "ini massa CO₂ yang terbentuk.")
    o, an, wh = O.build(num_filler(rng, o2, u))
    st = ["Langkah 1: C + O₂ → CO₂ terjadi di tabung tertutup, jadi massa total kekal.", f"Langkah 2: massa O₂ = massa CO₂ − massa C = {fmt(p)} g − {fmt(c)} g = {fmt(o2)} g.", f"Jawaban: {fmt(o2)} g oksigen. Cek: {fmt(c)} + {fmt(o2)} = {fmt(p)} g."]
    return Q(o, an, join(I, body), f"O₂ = {fmt(p)} − {fmt(c)} = {fmt(o2)} g.", st, wh, "Massa produk = massa bahan bakar + massa oksigen.", 2, 'pembakaran', topic)

def lav_concept(rng, bank, topic):
    t = rng.randrange(4); I = intro(rng, bank, topic)
    if t == 0:
        p = rng.choice(CLOSED_PROC)
        body = f"botol tertutup rapat ditimbang, lalu di dalamnya {p}. Bagaimana massa total botol dan isinya sesudahnya?"
        O = Opts(rng, "Tetap sama").add("Berkurang", "dalam wadah tertutup tidak ada zat yang bisa keluar, jadi massa tidak berkurang.").add("Bertambah", "tidak ada zat dari luar yang masuk ke wadah tertutup.").add("Menjadi nol", "materi tidak bisa musnah; atom hanya tersusun ulang.")
        o, a, wh = O.build(lambda k: 'Tidak bisa ditentukan')
        st = [f"Langkah 1: Proses '{p}' bisa mengubah wujud atau jenis zat, tetapi atom-atomnya tetap ada di dalam botol.", "Langkah 2: Botol tertutup rapat, jadi tidak ada atom yang keluar atau masuk.", "Jawaban: massa total tetap sama."]
        return Q(o, a, join(I, body), "Di sistem tertutup tidak ada zat keluar/masuk, jadi massa total tetap.", st, wh, "Perhatikan kata 'tertutup rapat'.", 1, 'konsep', topic)
    if t == 1:
        p, g = rng.choice(GAS_RELEASE)
        body = f"{p} di atas timbangan, tanpa tutup. Mengapa angka timbangan turun?"
        O = Opts(rng, f"{g} keluar ke udara").add("Atom-atomnya musnah", "atom tidak bisa musnah dalam reaksi kimia.").add("Gas tidak punya massa", "gas punya massa; karena gasnya kabur, timbangan tidak lagi menghitungnya.").add("Timbangannya rusak", "penurunan massa ini wajar dan bisa dijelaskan secara kimia.")
        o, a, wh = O.build(lambda k: 'Massa berubah jadi energi')
        st = [f"Langkah 1: Proses ini menghasilkan {g}.", "Langkah 2: Wadah tidak ditutup, jadi gas itu lepas ke udara dan tidak ikut tertimbang.", "Langkah 3: Kalau wadah ditutup rapat, massa total akan tetap.", f"Jawaban: {g} keluar ke udara."]
        return Q(o, a, join(I, body), f"Massa turun karena {g} keluar dari wadah terbuka, bukan karena massa hilang.", st, wh, "Wadah terbuka → gas bisa keluar.", 1, 'konsep', topic)
    if t == 2:
        L_, proc, r, _, _ = rng.choice(GAIN); p = f"{L_} {proc}"
        body = f"{p} menjadi {r}. Hasilnya ternyata lebih berat daripada bahan awal. Penjelasan yang tepat adalah…"
        O = Opts(rng, "Oksigen dari udara ikut bergabung").add("Massa tercipta saat reaksi", "massa tidak bisa tercipta dari ketiadaan.").add("Hukum kekekalan massa tidak berlaku", "hukum tetap berlaku jika oksigen yang masuk ikut dihitung.").add("Abunya menyerap air hujan", "penambahan massa berasal dari oksigen yang bereaksi.")
        o, a, wh = O.build(lambda k: 'Logamnya mengembang')
        st = ["Langkah 1: Logam bereaksi dengan oksigen di udara membentuk oksida.", "Langkah 2: Atom oksigen dari udara ikut menempel, sehingga massa padatan bertambah.", "Langkah 3: Massa logam + massa oksigen = massa oksida, jadi Hukum Lavoisier tetap berlaku.", "Jawaban: oksigen dari udara ikut bergabung."]
        return Q(o, a, join(I, body), "Massa bertambah karena atom oksigen udara bergabung dengan logam.", st, wh, "Dari mana atom tambahan itu berasal?", 1, 'konsep', topic)
    stmts = [("Massa zat sebelum dan sesudah reaksi dalam sistem tertutup selalu sama", None), ("Massa zat selalu berkurang setelah reaksi", "reaksi tidak menghilangkan massa."),
             ("Volume gas berbanding bilangan bulat sederhana", "itu Hukum Gay-Lussac."), ("Perbandingan massa unsur dalam senyawa selalu tetap", "itu Hukum Proust."), ("Massa zat bertambah jika dipanaskan", "pemanasan tidak menciptakan massa.")]
    body = "pernyataan yang paling tepat menggambarkan Hukum Kekekalan Massa (Lavoisier) adalah…"
    O = Opts(rng, stmts[0][0])
    for s, w in rng.sample(stmts[1:], 4): O.add(s, w)
    o, a, wh = O.build(lambda k: '')
    st = ["Langkah 1: Lavoisier menimbang zat sebelum dan sesudah reaksi di wadah tertutup.", "Langkah 2: Ia menemukan massa totalnya selalu sama.", "Jawaban: massa sebelum = massa sesudah (sistem tertutup)."]
    return Q(o, a, join(I, body), "Lavoisier: massa sebelum reaksi = massa sesudah reaksi (sistem tertutup).", st, wh, "Kata kunci: 'kekekalan'.", 1, 'konsep', topic)

# ================= PROUST =================
COMP = [  # rumus, unsur X, unsur Y, rx, ry, nama
 ('H2O', 'hidrogen', 'oksigen', 1, 8, 'air'), ('CO2', 'karbon', 'oksigen', 3, 8, 'karbon dioksida'), ('MgO', 'magnesium', 'oksigen', 3, 2, 'magnesium oksida'),
 ('FeS', 'besi', 'belerang', 7, 4, 'besi(II) sulfida'), ('CaO', 'kalsium', 'oksigen', 5, 2, 'kapur tohor'), ('CuO', 'tembaga', 'oksigen', 4, 1, 'tembaga(II) oksida'),
 ('NH3', 'nitrogen', 'hidrogen', 14, 3, 'amonia'), ('CH4', 'karbon', 'hidrogen', 3, 1, 'metana'), ('SO2', 'belerang', 'oksigen', 1, 1, 'belerang dioksida'),
 ('Al2O3', 'aluminium', 'oksigen', 9, 8, 'aluminium oksida'), ('H2S', 'hidrogen', 'belerang', 1, 16, 'hidrogen sulfida'), ('NaCl', 'natrium', 'klorin', 46, 71, 'garam dapur'),
 ('CO', 'karbon', 'oksigen', 3, 4, 'karbon monoksida'), ('NO', 'nitrogen', 'oksigen', 7, 8, 'nitrogen monoksida'), ('SO3', 'belerang', 'oksigen', 2, 3, 'belerang trioksida'),
 ('MgS', 'magnesium', 'belerang', 3, 4, 'magnesium sulfida'), ('CaS', 'kalsium', 'belerang', 5, 4, 'kalsium sulfida'), ('NO2', 'nitrogen', 'oksigen', 7, 16, 'nitrogen dioksida'),
 ('Fe2O3', 'besi', 'oksigen', 7, 3, 'karat besi'), ('CS2', 'karbon', 'belerang', 3, 16, 'karbon disulfida'), ('H2O2', 'hidrogen', 'oksigen', 1, 16, 'hidrogen peroksida'),
 ('C2H6', 'karbon', 'hidrogen', 4, 1, 'etana'), ('C2H4', 'karbon', 'hidrogen', 6, 1, 'etena'), ('C3H8', 'karbon', 'hidrogen', 9, 2, 'propana')]
SOURCES = {'H2O': ['air sumur', 'air hujan', 'tetesan AC', 'air botol kemasan', 'es di kutub', 'air dari reaksi pembakaran'], 'CO2': ['napas manusia', 'minuman bersoda', 'knalpot motor', 'api unggun', 'ragi roti', 'gunung berapi'],
           'NaCl': ['garam tambak Madura', 'garam laut Bali', 'garam tambang Himalaya', 'garam hasil reaksi di lab', 'garam dari air mata yang mengering'], 'CaO': ['batu kapur Gunung Kidul', 'kapur tohor buatan pabrik'],
           'NH3': ['pupuk pabrik', 'cairan pembersih kaca', 'hasil pembusukan']}

def pro_calc(rng, bank, topic):
    t = rng.randrange(5); I = intro(rng, bank, topic)
    F, X, Y, rx, ry, N = rng.choice(COMP); name = f"{N} ({f(F)})"; u = ' g'
    k = rng.choice([1, 2, 3, 4, 5, 0.5, 1.5, 2.5, 6, 10]);
    if F == 'NaCl': k = rng.choice([0.1, 0.2, 0.5, 1, 2])
    mx, my = rx * k, ry * k
    if t == 0:
        body = f"perbandingan massa {X} : {Y} dalam {name} selalu {rx} : {ry}. Jika tersedia {fmt(mx)} g {X} yang ingin dihabiskan, berapa gram {Y} yang diperlukan?"
        O = Opts(rng, f"{fmt(my)}{u}").add(f"{fmt(mx*ry/rx if False else mx*rx/ry)}{u}", "perbandingannya terbalik; massa Y = massa X × (Y/X).").add(f"{fmt(mx+my)}{u}", f"ini massa {N} yang terbentuk, bukan massa {Y}.").add(f"{fmt(ry)}{u}", f"{ry} hanyalah angka perbandingan, belum dikalikan sesuai jumlah {X}.")
        o, a, wh = O.build(num_filler(rng, my, u))
        st = [f"Langkah 1: {X} : {Y} = {rx} : {ry}.", f"Langkah 2: Massa {Y} = {fmt(mx)} g × {ry}/{rx} = {fmt(my)} g.", f"Jawaban: {fmt(my)} g {Y}. Cek: {fmt(mx)} : {fmt(my)} = {rx} : {ry} ✔"]
        return Q(o, a, join(I, body), f"{Y} = {fmt(mx)} × {ry}/{rx} = {fmt(my)} g.", st, wh, "Pakai perbandingan tetap: kalikan dengan pecahan rasio.", 2, 'massa unsur kedua', topic)
    if t == 1:
        M = mx + my
        body = f"sebanyak {fmt(M)} g {name} dianalisis. Diketahui perbandingan massa {X} : {Y} = {rx} : {ry}. Berapa gram {X} di dalamnya?"
        O = Opts(rng, f"{fmt(mx)}{u}").add(f"{fmt(my)}{u}", f"ini massa {Y}, bukan {X}.").add(f"{fmt(M*rx/ry)}{u}", f"pembaginya harus jumlah perbandingan ({rx}+{ry}={rx+ry}), bukan {ry}.").add(f"{fmt(M/2)}{u}", "massa tidak dibagi rata; ikuti perbandingannya.")
        o, a, wh = O.build(num_filler(rng, mx, u))
        st = [f"Langkah 1: Jumlah bagian = {rx} + {ry} = {rx+ry}.", f"Langkah 2: Massa {X} = {rx}/{rx+ry} × {fmt(M)} g = {fmt(mx)} g.", f"Jawaban: {fmt(mx)} g {X} (dan sisanya {fmt(my)} g {Y})."]
        return Q(o, a, join(I, body), f"{X} = {rx}/{rx+ry} × {fmt(M)} = {fmt(mx)} g.", st, wh, "Bagi massa senyawa menurut jumlah bagian perbandingan.", 2, 'fraksi massa', topic)
    if t in (2, 3):
        ex = rng.choice([1, 2, 3, 4, 5, 8]) * (0.5 if k < 1 else 1);
        if F == 'NaCl': ex = rng.choice([2, 5, 10])
        excess_is_y = rng.random() < .5
        ax, ay = (mx, my + ex) if excess_is_y else (mx + ex, my)
        P = mx + my; left = Y if excess_is_y else X
        if t == 2:
            body = f"{fmt(ax)} g {X} direaksikan dengan {fmt(ay)} g {Y} membentuk {name}. Perbandingan massa {X} : {Y} = {rx} : {ry}. Berapa massa {N} maksimum yang terbentuk?"
            O = Opts(rng, f"{fmt(P)}{u}").add(f"{fmt(ax+ay)}{u}", f"tidak semua pereaksi bereaksi; ada {fmt(ex)} g {left} yang berlebih.").add(f"{fmt(ex)}{u}", "ini massa pereaksi yang tersisa.").add(f"{fmt(max(ax,ay))}{u}", "massa produk = massa X yang bereaksi + massa Y yang bereaksi.")
            o, a, wh = O.build(num_filler(rng, P, u))
            st = [f"Langkah 1: Cek kebutuhan. Untuk {fmt(ax)} g {X} dibutuhkan {fmt(ax*ry/rx)} g {Y}; tersedia {fmt(ay)} g.", f"Langkah 2: Pereaksi yang habis adalah {Y if not excess_is_y else X}. Yang bereaksi: {fmt(mx)} g {X} + {fmt(my)} g {Y}.", f"Langkah 3: Produk = {fmt(mx)} + {fmt(my)} = {fmt(P)} g; sisa {left} = {fmt(ex)} g.", f"Jawaban: {fmt(P)} g {N}."]
            return Q(o, a, join(I, body), f"Pereaksi pembatas menentukan produk: {fmt(mx)} + {fmt(my)} = {fmt(P)} g (sisa {fmt(ex)} g {left}).", st, wh, "Cari pereaksi yang habis lebih dulu (pereaksi pembatas).", 3, 'pereaksi berlebih', topic)
        body = f"{fmt(ax)} g {X} dicampur dengan {fmt(ay)} g {Y} untuk membuat {name} (perbandingan massa {X} : {Y} = {rx} : {ry}). Zat apa yang tersisa dan berapa massanya?"
        corr = f"{fmt(ex)} g {left}"; other = X if left == Y else Y
        O = Opts(rng, corr).add(f"{fmt(ex)} g {other}", f"{other} justru habis bereaksi; hitung kebutuhan masing-masing.").add("Tidak ada yang tersisa", "perbandingannya tidak pas, jadi pasti ada pereaksi yang berlebih.").add(f"{fmt(abs(ax-ay))} g {left}", "sisa bukan selisih massa awal; hitung dari perbandingan.")
        o, a, wh = O.build(lambda kk: f"{fmt(ex*(kk+2))} g {left}")
        st = [f"Langkah 1: Untuk {fmt(ax)} g {X} dibutuhkan {fmt(ax*ry/rx)} g {Y}.", f"Langkah 2: Bandingkan dengan {Y} yang tersedia ({fmt(ay)} g) untuk menentukan zat yang berlebih.", f"Langkah 3: Yang bereaksi {fmt(mx)} g {X} dan {fmt(my)} g {Y}; sisa {left} = {fmt(ex)} g.", f"Jawaban: {corr}."]
        return Q(o, a, join(I, body), f"Yang bereaksi {fmt(mx)} g {X} + {fmt(my)} g {Y}; sisa {corr}.", st, wh, "Hitung kebutuhan tiap pereaksi dengan perbandingan tetap.", 3, 'pereaksi sisa', topic)
    pct = rx / (rx + ry) * 100
    body = f"perbandingan massa {X} : {Y} dalam {name} adalah {rx} : {ry}. Berapa persen massa {X} dalam senyawa ini?"
    O = Opts(rng, f"{fmt(pct,1)}%").add(f"{fmt(100-pct,1)}%", f"ini persen massa {Y}.").add(f"{fmt(rx/ry*100,1)}%", f"pembaginya harus jumlah bagian ({rx+ry}), bukan {ry}.").add("50%", "persen massa tidak selalu dibagi dua sama rata.")
    o, a, wh = O.build(lambda kk: f"{fmt(pct+7+kk*3,1)}%")
    st = [f"Langkah 1: Jumlah bagian = {rx} + {ry} = {rx+ry}.", f"Langkah 2: % {X} = {rx}/{rx+ry} × 100% = {fmt(pct,1)}%.", f"Jawaban: {fmt(pct,1)}%. Angka ini sama untuk semua sampel {N}, dari mana pun asalnya."]
    return Q(o, a, join(I, body), f"%{X} = {rx}/{rx+ry} × 100% ≈ {fmt(pct,1)}%.", st, wh, "Persen = bagian unsur ÷ jumlah semua bagian × 100%.", 2, 'persen massa', topic)

def pro_concept(rng, bank, topic):
    t = rng.randrange(3); I = intro(rng, bank, topic)
    if t == 0:
        F = rng.choice(list(SOURCES)); c = [x for x in COMP if x[0] == F][0]; s1, s2 = rng.sample(SOURCES[F], 2)
        body = f"{c[5]} ({f(F)}) dari {s1} dibandingkan dengan dari {s2}. Perbandingan massa {c[1]} : {c[2]} keduanya…"
        O = Opts(rng, f"Sama, yaitu {c[3]} : {c[4]}").add("Berbeda, tergantung asalnya", "menurut Hukum Proust, asal senyawa tidak mengubah perbandingan massanya.").add(f"Sama, yaitu 1 : 1", f"perbandingannya memang sama, tetapi untuk {f(F)} nilainya {c[3]} : {c[4]}.").add("Berbeda, tergantung jumlah sampel", "jumlah sampel mengubah massa total, bukan perbandingannya.")
        o, a, wh = O.build(lambda k: '')
        st = [f"Langkah 1: Kedua sampel adalah senyawa yang sama: {f(F)}.", f"Langkah 2: Senyawa yang sama selalu punya perbandingan massa unsur yang tetap, yaitu {c[3]} : {c[4]}.", f"Jawaban: sama, {c[3]} : {c[4]}."]
        return Q(o, a, join(I, body), f"Senyawa sama → perbandingan massa tetap ({c[3]} : {c[4]}), dari mana pun asalnya.", st, wh, "Asal senyawa tidak memengaruhi komposisinya.", 1, 'konsep', topic)
    if t == 1:
        F, X, Y, rx, ry, N = rng.choice(COMP[:10]); k1, k2 = rng.sample([1, 2, 3, 5, 0.5], 2)
        body = f"Sampel A {f(F)} berisi {fmt(rx*k1)} g {X} dan {fmt(ry*k1)} g {Y}; sampel B berisi {fmt(rx*k2)} g {X} dan {fmt(ry*k2)} g {Y}. Kesimpulan yang tepat…"
        O = Opts(rng, "Perbandingan massanya sama, sesuai Hukum Proust").add("Sampel B senyawa yang berbeda", "massanya beda karena ukuran sampel beda; perbandingannya tetap sama.").add("Hukum Proust tidak berlaku", "justru data ini membuktikan Hukum Proust.").add("Sampel yang lebih berat lebih murni", "kemurnian tidak bisa disimpulkan dari massa total.")
        o, a, wh = O.build(lambda k: '')
        st = [f"Langkah 1: Sampel A → {fmt(rx*k1)} : {fmt(ry*k1)} = {rx} : {ry}.", f"Langkah 2: Sampel B → {fmt(rx*k2)} : {fmt(ry*k2)} = {rx} : {ry}.", "Jawaban: perbandingan sama, sesuai Hukum Proust."]
        return Q(o, a, join(I, body), f"Kedua sampel disederhanakan menjadi {rx} : {ry}, jadi sesuai Hukum Proust.", st, wh, "Sederhanakan perbandingan tiap sampel.", 2, 'konsep', topic)
    stmts = [("Perbandingan massa unsur dalam suatu senyawa selalu tetap", None), ("Massa sebelum dan sesudah reaksi sama", "itu Hukum Lavoisier."), ("Volume gas yang bereaksi berbanding bilangan bulat", "itu Hukum Gay-Lussac."),
             ("Gas bervolume sama berisi jumlah molekul sama", "itu Hipotesis Avogadro."), ("Komposisi senyawa bergantung pada cara pembuatannya", "kebalikannya: komposisi tidak bergantung cara pembuatan.")]
    body = "pernyataan yang sesuai dengan Hukum Perbandingan Tetap (Proust) adalah…"
    O = Opts(rng, stmts[0][0]); [O.add(s, w) for s, w in rng.sample(stmts[1:], 4)]
    o, a, wh = O.build(lambda k: '')
    st = ["Langkah 1: Proust meneliti senyawa dari berbagai sumber.", "Langkah 2: Ia menemukan komposisi massanya selalu sama.", "Jawaban: perbandingan massa unsur dalam senyawa selalu tetap."]
    return Q(o, a, join(I, body), "Proust: perbandingan massa unsur dalam senyawa selalu tetap.", st, wh, "Kata kunci: 'tetap'.", 1, 'konsep', topic)

# ================= DALTON =================
PAIRS = [  # A, B, senyawa1, senyawa2, massaA dasar, massaB1, massaB2
 ('karbon', 'oksigen', 'CO', 'CO2', 12, 16, 32), ('nitrogen', 'oksigen', 'NO', 'NO2', 14, 16, 32), ('nitrogen', 'oksigen', 'N2O', 'NO', 28, 16, 32),
 ('belerang', 'oksigen', 'SO2', 'SO3', 32, 32, 48), ('besi', 'oksigen', 'FeO', 'Fe2O3', 112, 32, 48), ('tembaga', 'oksigen', 'Cu2O', 'CuO', 128, 16, 32),
 ('hidrogen', 'oksigen', 'H2O', 'H2O2', 2, 16, 32), ('nitrogen', 'oksigen', 'N2O3', 'N2O5', 28, 48, 80), ('fosfor', 'klorin', 'PCl3', 'PCl5', 31, 106.5, 177.5),
 ('mangan', 'oksigen', 'MnO', 'MnO2', 55, 16, 32), ('karbon', 'hidrogen', 'C2H4', 'C2H6', 24, 4, 6), ('nitrogen', 'oksigen', 'NO', 'N2O5', 28, 32, 80),
 ('karbon', 'hidrogen', 'C2H2', 'C2H6', 24, 2, 6), ('karbon', 'hidrogen', 'C2H2', 'C2H4', 24, 2, 4), ('nitrogen', 'oksigen', 'N2O', 'N2O5', 28, 16, 80),
 ('nitrogen', 'oksigen', 'N2O', 'NO2', 28, 16, 64), ('nitrogen', 'oksigen', 'NO2', 'N2O5', 28, 64, 80), ('nitrogen', 'oksigen', 'N2O3', 'NO2', 28, 48, 64),
 ('besi', 'oksigen', 'FeO', 'Fe3O4', 168, 48, 64), ('besi', 'belerang', 'FeS', 'FeS2', 56, 32, 64), ('timbal', 'oksigen', 'PbO', 'PbO2', 207, 16, 32),
 ('kromium', 'oksigen', 'CrO', 'CrO3', 52, 16, 48), ('fosfor', 'oksigen', 'P2O3', 'P2O5', 62, 48, 80), ('klorin', 'oksigen', 'Cl2O', 'Cl2O7', 71, 16, 112),
 ('tembaga', 'belerang', 'Cu2S', 'CuS', 128, 32, 64)]

def dal_calc(rng, bank, topic):
    t = rng.randrange(3); I = intro(rng, bank, topic)
    A, B, c1, c2, mA, b1, b2 = rng.choice(PAIRS); p, q = ratio(b1, b2); u = ' g'
    k1, k2 = rng.sample([0.5, 1, 1.5, 2, 2.5, 3, 4, 0.25], 2)
    a1, B1, a2, B2 = mA * k1, b1 * k1, mA * k2, b2 * k2
    if t == 0:
        body = f"dalam senyawa I, {fmt(a1)} g {A} bergabung dengan {fmt(B1)} g {B}. Dalam senyawa II, {fmt(a2)} g {A} bergabung dengan {fmt(B2)} g {B}. Perbandingan massa {B} pada senyawa I : II (untuk massa {A} yang sama) adalah…"
        raw = ratio(B1, B2); inv = f"{q} : {p}"
        O = Opts(rng, f"{p} : {q}").add(inv, "urutannya terbalik; senyawa I ditulis lebih dulu.")
        if raw != (p, q): O.add(f"{raw[0]} : {raw[1]}", f"massa {A} di kedua senyawa belum disamakan. Massa {B} baru bisa dibandingkan setelah massa {A}-nya sama.")
        O.add("1 : 1", f"massa {B} per gram {A} di kedua senyawa berbeda, jadi perbandingannya tidak mungkin 1 : 1.")
        o, a, wh = O.build(lambda kk: [f"{p+1} : {q+1}", f"{p} : {q+2}", "2 : 5", "3 : 4"][kk % 4])
        st = [f"Langkah 1: Samakan massa {A}, misalnya menjadi 1 g.", f"Senyawa I: {B} per 1 g {A} = {fmt(B1)}/{fmt(a1)} = {fmt(B1/a1,3)} g.", f"Senyawa II: {B} per 1 g {A} = {fmt(B2)}/{fmt(a2)} = {fmt(B2/a2,3)} g.", f"Langkah 2: Bandingkan: {fmt(B1/a1,3)} : {fmt(B2/a2,3)} = {p} : {q}.", f"Jawaban: {p} : {q}, bilangan bulat sederhana sesuai Hukum Dalton (contohnya {f(c1)} dan {f(c2)})."]
        return Q(o, a, join(I, body), f"Samakan massa {A} dulu: {fmt(B1/a1,3)} : {fmt(B2/a2,3)} = {p} : {q}.", st, wh, f"Hitung massa {B} per 1 g {A} di tiap senyawa.", 3, 'normalisasi massa', topic)
    if t == 1:
        body = f"{A} dan {B} membentuk {f(c1)} dan {f(c2)}. Dalam {f(c1)}, {fmt(mA)} g {A} bergabung dengan {fmt(b1)} g {B}; dalam {f(c2)}, {fmt(mA)} g {A} bergabung dengan {fmt(b2)} g {B}. Perbandingan massa {B} pada {f(c1)} : {f(c2)} adalah…"
        O = Opts(rng, f"{p} : {q}").add(f"{q} : {p}", "urutannya terbalik.").add(f"{fmt(b1)} : {fmt(mA)}", f"ini perbandingan {B} : {A} di satu senyawa, bukan perbandingan berganda.").add("1 : 1", f"massa {B} di kedua senyawa jelas berbeda.")
        o, a, wh = O.build(lambda kk: [f"{p+1} : {q}", "2 : 5", "3 : 4", "1 : 3"][kk % 4])
        st = [f"Langkah 1: Massa {A} sudah sama ({fmt(mA)} g).", f"Langkah 2: Bandingkan massa {B}: {fmt(b1)} : {fmt(b2)} = {p} : {q}.", f"Jawaban: {p} : {q}."]
        return Q(o, a, join(I, body), f"Massa {A} sama, jadi {fmt(b1)} : {fmt(b2)} = {p} : {q}.", st, wh, f"Pastikan massa {A} sudah sama, lalu sederhanakan.", 2, 'faktor perbandingan', topic)
    body = f"dalam senyawa I, {fmt(a1)} g {A} bergabung dengan {fmt(B1)} g {B}. Senyawa II dari unsur yang sama punya perbandingan massa {B} (I : II) = {p} : {q} untuk massa {A} yang sama. Berapa gram {B} yang bergabung dengan {fmt(a1)} g {A} di senyawa II?"
    ans = B1 * q / p
    O = Opts(rng, f"{fmt(ans)}{u}").add(f"{fmt(B1*p/q)}{u}", "perbandingannya terbalik; senyawa II punya bagian " + str(q) + ".").add(f"{fmt(B1)}{u}", "ini massa di senyawa I.").add(f"{fmt(B1+ans)}{u}", "massa kedua senyawa tidak dijumlahkan.")
    o, a, wh = O.build(num_filler(rng, ans, u))
    st = [f"Langkah 1: Massa {A} sama ({fmt(a1)} g) di kedua senyawa.", f"Langkah 2: massa {B} I : II = {p} : {q}, jadi massa II = {fmt(B1)} × {q}/{p} = {fmt(ans)} g.", f"Jawaban: {fmt(ans)} g {B}."]
    return Q(o, a, join(I, body), f"{B} di senyawa II = {fmt(B1)} × {q}/{p} = {fmt(ans)} g.", st, wh, "Gunakan perbandingan berganda sebagai faktor pengali.", 3, 'massa unsur kedua', topic)

def dal_concept(rng, bank, topic):
    t = rng.randrange(3); I = intro(rng, bank, topic)
    if t == 0:
        A, B, c1, c2, *_ = rng.choice(PAIRS)
        wrong = [('H2O dan NaCl', 'unsurnya berbeda-beda; Dalton membahas dua senyawa dari dua unsur yang sama.'), ('O2 dan O3', 'keduanya unsur (alotrop), bukan senyawa dua unsur.'),
                 ('CO2 dan SO2', 'unsur pertamanya berbeda (C dan S).'), ('NaCl dan KCl', 'logamnya berbeda (Na dan K).'), ('H2 dan Cl2', 'keduanya unsur, bukan senyawa.')]
        body = "pasangan senyawa yang bisa dipakai untuk menunjukkan Hukum Perbandingan Berganda (Dalton) adalah…"
        O = Opts(rng, f"{f(c1)} dan {f(c2)}"); [O.add(f(w), y) for w, y in rng.sample(wrong, 3)]
        o, a, wh = O.build(lambda k: '')
        st = ["Langkah 1: Hukum Dalton butuh dua senyawa berbeda yang tersusun dari dua unsur yang sama.", f"Langkah 2: {f(c1)} dan {f(c2)} sama-sama tersusun dari {A} dan {B}, tetapi jumlah atomnya berbeda.", f"Jawaban: {f(c1)} dan {f(c2)}."]
        return Q(o, a, join(I, body), f"{f(c1)} dan {f(c2)}: dua senyawa dari unsur yang sama ({A} & {B}).", st, wh, "Cari dua senyawa yang unsurnya sama persis.", 1, 'konsep', topic)
    if t == 1:
        body = "CO bersifat beracun, sedangkan CO₂ kita hembuskan saat bernapas. Keduanya terdiri dari karbon dan oksigen. Untuk massa karbon yang sama, perbandingan massa oksigen CO : CO₂ adalah…"
        O = Opts(rng, "1 : 2").add("2 : 1", "CO₂ punya oksigen lebih banyak, jadi urutannya 1 : 2.").add("1 : 1", "CO₂ memiliki 2 atom O, sedangkan CO hanya 1.").add("3 : 8", "3 : 8 adalah perbandingan C : O dalam CO₂ (Hukum Proust).")
        o, a, wh = O.build(lambda k: '')
        st = ["Langkah 1: CO → 12 g C bergabung dengan 16 g O.", "Langkah 2: CO₂ → 12 g C bergabung dengan 32 g O.", "Langkah 3: 16 : 32 = 1 : 2.", "Jawaban: 1 : 2. Beda jumlah oksigen membuat sifatnya sangat berbeda."]
        return Q(o, a, join(I, body), "C sama 12 g: O di CO 16 g, di CO₂ 32 g → 1 : 2.", st, wh, "Bandingkan jumlah atom O per atom C.", 1, 'konsep', topic)
    stmts = [("Jika massa satu unsur dibuat sama, massa unsur lainnya berbanding bilangan bulat sederhana", None), ("Massa zat sebelum dan sesudah reaksi selalu sama", "itu Hukum Lavoisier."),
             ("Perbandingan massa unsur dalam satu senyawa selalu tetap", "itu Hukum Proust (satu senyawa, bukan dua)."), ("Gas bervolume sama berisi jumlah molekul sama", "itu Hipotesis Avogadro."), ("Dua unsur hanya bisa membentuk satu senyawa", "dua unsur bisa membentuk beberapa senyawa, contohnya CO dan CO₂.")]
    body = "inti Hukum Perbandingan Berganda (Dalton) adalah…"
    O = Opts(rng, stmts[0][0]); [O.add(s, w) for s, w in rng.sample(stmts[1:], 4)]
    o, a, wh = O.build(lambda k: '')
    st = ["Langkah 1: Dalton mengamati dua unsur yang bisa membentuk lebih dari satu senyawa.", "Langkah 2: Setelah massa satu unsur disamakan, massa unsur lain berbanding bilangan bulat sederhana.", "Jawaban: pernyataan pertama."]
    return Q(o, a, join(I, body), "Dalton: massa unsur kedua berbanding bilangan bulat sederhana (setelah unsur pertama disamakan).", st, wh, "Kata kunci: 'berganda', lebih dari satu senyawa.", 1, 'konsep', topic)

# ================= GAY-LUSSAC & AVOGADRO =================
RX = [  # (daftar (koef, rumus, nama)) pereaksi, produk  — semua gas
 ([(1, 'N2', 'nitrogen'), (3, 'H2', 'hidrogen')], [(2, 'NH3', 'amonia')]), ([(2, 'H2', 'hidrogen'), (1, 'O2', 'oksigen')], [(2, 'H2O', 'uap air')]),
 ([(1, 'H2', 'hidrogen'), (1, 'Cl2', 'klorin')], [(2, 'HCl', 'hidrogen klorida')]), ([(2, 'CO', 'karbon monoksida'), (1, 'O2', 'oksigen')], [(2, 'CO2', 'karbon dioksida')]),
 ([(1, 'CH4', 'metana'), (2, 'O2', 'oksigen')], [(1, 'CO2', 'karbon dioksida'), (2, 'H2O', 'uap air')]), ([(1, 'C3H8', 'propana (gas LPG)'), (5, 'O2', 'oksigen')], [(3, 'CO2', 'karbon dioksida'), (4, 'H2O', 'uap air')]),
 ([(1, 'N2', 'nitrogen'), (1, 'O2', 'oksigen')], [(2, 'NO', 'nitrogen monoksida')]), ([(2, 'SO2', 'belerang dioksida'), (1, 'O2', 'oksigen')], [(2, 'SO3', 'belerang trioksida')]),
 ([(1, 'C2H4', 'etena'), (3, 'O2', 'oksigen')], [(2, 'CO2', 'karbon dioksida'), (2, 'H2O', 'uap air')]), ([(2, 'NO', 'nitrogen monoksida'), (1, 'O2', 'oksigen')], [(2, 'NO2', 'nitrogen dioksida')]),
 ([(2, 'C2H6', 'etana'), (7, 'O2', 'oksigen')], [(4, 'CO2', 'karbon dioksida'), (6, 'H2O', 'uap air')])]
MR = {'H2O': 18, 'CO2': 44, 'NH3': 17, 'CH4': 16, 'O2': 32, 'N2': 28, 'NaCl': 58.5, 'H2': 2, 'C6H12O6': 180, 'HCl': 36.5, 'CaCO3': 100, 'C2H5OH': 46, 'SO2': 64, 'C3H8': 44, 'H2SO4': 98, 'HNO3': 63, 'NaOH': 40, 'C2H6': 30, 'C2H4': 28, 'C12H22O11': 342, 'C2H4O2': 60, 'CaO': 56, 'Na2CO3': 106, 'NaHCO3': 84, 'CO': 28, 'SO3': 80, 'H2O2': 34, 'CaCl2': 111, 'N2O': 44, 'NO2': 46}
AR = {'H': 1, 'C': 12, 'N': 14, 'O': 16, 'Na': 23, 'Cl': 35.5, 'Ca': 40, 'S': 32}
ATOMS = {'H2O': [('H', 2), ('O', 1)], 'CO2': [('C', 1), ('O', 2)], 'NH3': [('N', 1), ('H', 3)], 'CH4': [('C', 1), ('H', 4)], 'NaCl': [('Na', 1), ('Cl', 1)], 'C6H12O6': [('C', 6), ('H', 12), ('O', 6)],
         'CaCO3': [('Ca', 1), ('C', 1), ('O', 3)], 'C2H5OH': [('C', 2), ('H', 6), ('O', 1)], 'SO2': [('S', 1), ('O', 2)], 'HCl': [('H', 1), ('Cl', 1)], 'C3H8': [('C', 3), ('H', 8)],
 'H2SO4': [('H', 2), ('S', 1), ('O', 4)], 'HNO3': [('H', 1), ('N', 1), ('O', 3)], 'NaOH': [('Na', 1), ('O', 1), ('H', 1)], 'C2H6': [('C', 2), ('H', 6)], 'C2H4': [('C', 2), ('H', 4)],
 'C12H22O11': [('C', 12), ('H', 22), ('O', 11)], 'C2H4O2': [('C', 2), ('H', 4), ('O', 2)], 'CaO': [('Ca', 1), ('O', 1)], 'Na2CO3': [('Na', 2), ('C', 1), ('O', 3)], 'NaHCO3': [('Na', 1), ('H', 1), ('C', 1), ('O', 3)],
 'CO': [('C', 1), ('O', 1)], 'SO3': [('S', 1), ('O', 3)], 'H2O2': [('H', 2), ('O', 2)], 'CaCl2': [('Ca', 1), ('Cl', 2)], 'N2O': [('N', 2), ('O', 1)], 'NO2': [('N', 1), ('O', 2)]}
NICK = {'H2O': 'air', 'CO2': 'karbon dioksida', 'NH3': 'amonia', 'CH4': 'metana', 'NaCl': 'garam dapur', 'C6H12O6': 'glukosa (gula darah)', 'CaCO3': 'kalsium karbonat (kapur)', 'C2H5OH': 'etanol (alkohol)', 'SO2': 'belerang dioksida', 'HCl': 'asam klorida', 'C3H8': 'propana (gas LPG)', 'O2': 'oksigen', 'N2': 'nitrogen', 'H2': 'hidrogen', 'H2SO4': 'asam sulfat', 'HNO3': 'asam nitrat', 'NaOH': 'soda api', 'C2H6': 'etana', 'C2H4': 'etena', 'C12H22O11': 'sukrosa (gula pasir)', 'C2H4O2': 'asam asetat (asam cuka)', 'CaO': 'kapur tohor', 'Na2CO3': 'soda abu', 'NaHCO3': 'soda kue', 'CO': 'karbon monoksida', 'SO3': 'belerang trioksida', 'H2O2': 'hidrogen peroksida', 'CaCl2': 'kalsium klorida', 'N2O': 'dinitrogen oksida (gas tertawa)', 'NO2': 'nitrogen dioksida'}

def eqstr(r):
    side = lambda L: ' + '.join((f"{c} " if c > 1 else '') + f(x) + ('(g)' if x == 'H2O' else '') for c, x, _ in L)
    return f"{side(r[0])} → {side(r[1])}"

def gay_calc(rng, bank, topic):
    t = rng.randrange(8); I = intro(rng, bank, topic); u = ' L'
    if t <= 2:
        r = rng.choice(RX); allsp = r[0] + r[1]
        if t == 0:
            s1, s2 = rng.sample(allsp, 2); V = s1[0] * rng.choice([1, 2, 3, 5, 10, 0.5, 1.5, 4]); ans = V * s2[0] / s1[0]
            body = f"pada suhu dan tekanan yang sama berlangsung reaksi {eqstr(r)}. Jika volume {s1[2]} ({f(s1[1])}) {fmt(V)} L, berapa volume {s2[2]} ({f(s2[1])}) yang {'dihasilkan' if s2 in r[1] else 'diperlukan'}?"
            O = Opts(rng, f"{fmt(ans)}{u}").add(f"{fmt(V*s1[0]/s2[0])}{u}", "perbandingannya terbalik; volume dicari = volume diketahui × (koefisien dicari / koefisien diketahui).").add(f"{fmt(V)}{u}", "volume hanya sama jika koefisiennya sama.").add(f"{fmt(V*s2[0])}{u}", "volume yang diketahui juga harus dibagi koefisiennya sendiri.")
            o, a, wh = O.build(num_filler(rng, ans, u))
            st = [f"Langkah 1: Perbandingan volume = perbandingan koefisien → {f(s1[1])} : {f(s2[1])} = {s1[0]} : {s2[0]}.", f"Langkah 2: V {f(s2[1])} = {fmt(V)} L × {s2[0]}/{s1[0]} = {fmt(ans)} L.", f"Jawaban: {fmt(ans)} L."]
            return Q(o, a, join(I, body), f"V = {fmt(V)} × {s2[0]}/{s1[0]} = {fmt(ans)} L (perbandingan koefisien).", st, wh, "Perbandingan volume gas = perbandingan koefisien reaksi.", 2, 'volume gas', topic)
        if t == 1:
            (c1, F1, n1), (c2, F2, n2) = r[0][0], r[0][1]; k = rng.choice([1, 2, 3, 5, 10]); exc = rng.choice([1, 2, 3, 4, 5, 6]); first_ex = rng.random() < .5
            V1, V2 = (c1 * k + exc, c2 * k) if first_ex else (c1 * k, c2 * k + exc); left = n1 if first_ex else n2; leftF = F1 if first_ex else F2
            body = f"{fmt(V1)} L {n1} direaksikan dengan {fmt(V2)} L {n2} menurut {eqstr(r)} (suhu dan tekanan sama). Gas apa yang tersisa dan berapa volumenya?"
            corr = f"{fmt(exc)} L {left}"; oth = n2 if first_ex else n1
            O = Opts(rng, corr).add(f"{fmt(exc)} L {oth}", f"{oth} habis bereaksi; cek kebutuhan masing-masing.").add("Tidak ada yang tersisa", "volumenya tidak sesuai perbandingan koefisien, jadi ada gas yang berlebih.").add(f"{fmt(abs(V1-V2))} L {left}", "sisa bukan selisih volume awal; hitung dari perbandingan koefisien.")
            o, a, wh = O.build(lambda kk: f"{fmt(exc+kk+1)} L {left}")
            st = [f"Langkah 1: Perbandingan {f(F1)} : {f(F2)} = {c1} : {c2}.", f"Langkah 2: Yang bereaksi {fmt(c1*k)} L {f(F1)} dan {fmt(c2*k)} L {f(F2)} (pas sesuai perbandingan).", f"Langkah 3: Sisa {left} = {fmt(exc)} L.", f"Jawaban: {corr}."]
            return Q(o, a, join(I, body), f"Bereaksi {fmt(c1*k)} L {f(F1)} + {fmt(c2*k)} L {f(F2)}; sisa {corr}.", st, wh, "Tentukan gas pembatas dengan perbandingan koefisien.", 3, 'gas sisa', topic)
        s1 = r[0][0]; V = s1[0] * rng.choice([1, 2, 3, 5, 10, 4]); tot = sum(V * c / s1[0] for c, _, _ in r[1])
        body = f"{fmt(V)} L {s1[2]} bereaksi sempurna menurut {eqstr(r)} pada suhu dan tekanan yang sama. Berapa volume total gas hasil reaksi?"
        O = Opts(rng, f"{fmt(tot)}{u}").add(f"{fmt(V)}{u}", "volume produk mengikuti koefisien produk, belum tentu sama dengan volume pereaksi.").add(f"{fmt(tot + V)}{u}", "volume pereaksi tidak ikut dihitung sebagai produk.").add(f"{fmt(V*r[1][0][0]/s1[0])}{u}", "ini baru satu produk; jumlahkan semua gas hasil.")
        o, a, wh = O.build(num_filler(rng, tot, u))
        st = [f"Langkah 1: Perbandingan volume = koefisien: {eqstr(r)}."] + [f"V {f(F)} = {fmt(V)} × {c}/{s1[0]} = {fmt(V*c/s1[0])} L" for c, F, _ in r[1]] + [f"Langkah 2: Total = {fmt(tot)} L.", f"Jawaban: {fmt(tot)} L."]
        return Q(o, a, join(I, body), f"Jumlahkan volume tiap produk dari koefisiennya: total {fmt(tot)} L.", st, wh, "Hitung tiap produk, lalu jumlahkan.", 3, 'volume produk', topic)
    if t == 3:  # Avogadro molekul
        gA, gB = rng.sample(['oksigen', 'nitrogen', 'hidrogen', 'karbon dioksida', 'amonia', 'helium', 'metana', 'neon'], 2); V1 = rng.choice([1, 2, 4, 5, 10]); V2 = V1 * rng.choice([2, 3, 0.5, 4, 1.5, 5]); m = rng.choice([1.2, 3, 6, 2.5, 1.5, 4]); e = rng.choice([22, 23, 21])
        ans_m = m * V2 / V1; e2 = e
        while ans_m >= 10: ans_m /= 10; e2 += 1
        while ans_m < 1: ans_m *= 10; e2 -= 1
        body = f"pada suhu dan tekanan yang sama, {fmt(V1)} L gas {gA} berisi {sci(m,e)} molekul. Berapa jumlah molekul dalam {fmt(V2)} L gas {gB}?"
        corr = sci(ans_m, e2)
        O = Opts(rng, corr + " molekul").add(sci(m, e) + " molekul", "volumenya berbeda, jadi jumlah molekulnya juga berbeda.").add(sci(round(m*V1/V2*10 if m*V1/V2<1 else m*V1/V2,2), e-1 if m*V1/V2<1 else e) + " molekul", "perbandingannya terbalik; volume lebih besar berarti molekul lebih banyak.").add("Tidak bisa ditentukan karena gasnya berbeda", "menurut Avogadro, jenis gas tidak berpengaruh selama suhu dan tekanannya sama.")
        o, a, wh = O.build(lambda kk: sci(ans_m+1+kk, e2) + " molekul")
        st = ["Langkah 1: Avogadro: pada suhu dan tekanan sama, jumlah molekul sebanding dengan volume gas, apa pun jenis gasnya.", f"Langkah 2: N = {sci(m,e)} × {fmt(V2)}/{fmt(V1)} = {corr}.", f"Jawaban: {corr} molekul."]
        return Q(o, a, join(I, body), f"Jumlah molekul ∝ volume: {sci(m,e)} × {fmt(V2)}/{fmt(V1)} = {corr}.", st, wh, "Volume sama → molekul sama. Volume 2× → molekul 2×.", 2, 'hipotesis avogadro', topic)
    if t == 4:  # STP
        g = rng.choice(['O2', 'N2', 'H2', 'CO2', 'CH4', 'NH3']); n = rng.choice([0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 3, 0.75]); V = n * 22.4
        if rng.random() < .5:
            body = f"berapa volume {fmt(n)} mol gas {NICK[g]} ({f(g)}) pada keadaan STP (0 °C, 1 atm)?"
            O = Opts(rng, f"{fmt(V)}{u}").add(f"{fmt(n/22.4,3)}{u}", "volume = mol × 22,4, bukan dibagi.").add(f"{fmt(n*24)}{u}", "24 L/mol dipakai pada suhu kamar (RTP), sedangkan soal ini STP.").add(f"{fmt(22.4)}{u}", "22,4 L hanya untuk 1 mol.")
            o, a, wh = O.build(num_filler(rng, V, u))
            st = ["Langkah 1: Pada STP, 1 mol gas apa pun bervolume 22,4 L (ini konsekuensi Hipotesis Avogadro).", f"Langkah 2: V = {fmt(n)} mol × 22,4 L/mol = {fmt(V)} L.", f"Jawaban: {fmt(V)} L."]
            return Q(o, a, join(I, body), f"V = n × 22,4 = {fmt(n)} × 22,4 = {fmt(V)} L.", st, wh, "STP: 1 mol gas = 22,4 L.", 2, 'volume gas', topic)
        body = f"sebuah balon berisi {fmt(V)} L gas {NICK[g]} ({f(g)}) pada STP (0 °C, 1 atm). Berapa mol gas di dalamnya?"
        O = Opts(rng, f"{fmt(n)} mol").add(f"{fmt(V*22.4)} mol", "mol = volume ÷ 22,4, bukan dikali.").add(f"{fmt(V/24,3)} mol", "24 L/mol untuk suhu kamar, bukan STP.").add(f"{fmt(V)} mol", "liter tidak sama dengan mol.")
        o, a, wh = O.build(lambda kk: f"{fmt(n*(kk+2))} mol")
        st = ["Langkah 1: Pada STP, 22,4 L gas = 1 mol.", f"Langkah 2: n = {fmt(V)} L ÷ 22,4 L/mol = {fmt(n)} mol.", f"Jawaban: {fmt(n)} mol."]
        return Q(o, a, join(I, body), f"n = V/22,4 = {fmt(V)}/22,4 = {fmt(n)} mol.", st, wh, "Mol gas STP = volume ÷ 22,4.", 2, 'mol gas', topic)
    if t == 5:  # Mr
        F = rng.choice(list(ATOMS)); mr = sum(AR[e] * n for e, n in ATOMS[F]); parts = ' + '.join(f"({n} × {fmt(AR[e])})" for e, n in ATOMS[F])
        body = f"hitung massa molekul relatif (Mr) {NICK[F]} ({f(F)}) jika Ar H = 1, C = 12, N = 14, O = 16, Na = 23, S = 32, Cl = 35,5, Ca = 40."
        wrong1 = sum(AR[e] for e, n in ATOMS[F])
        O = Opts(rng, fmt(mr)).add(fmt(wrong1), "jumlah atom (angka indeks) belum dikalikan.").add(fmt(mr + AR[ATOMS[F][0][0]]), f"ada kelebihan satu atom {ATOMS[F][0][0]}; cek indeks rumusnya.").add(fmt(sum(n for _, n in ATOMS[F])), "ini jumlah atom, bukan Mr.")
        o, a, wh = O.build(lambda kk: fmt(mr + 2 + kk * 4))
        st = ["Langkah 1: Mr = jumlah (Ar × banyak atom) semua unsur dalam rumus.", f"Langkah 2: Mr {f(F)} = {parts} = {fmt(mr)}.", f"Jawaban: {fmt(mr)}."]
        return Q(o, a, join(I, body), f"Mr {f(F)} = {parts} = {fmt(mr)}.", st, wh, "Kalikan Ar dengan indeks, lalu jumlahkan.", 2, 'mr', topic)
    if t == 6:  # massa <-> mol
        F = rng.choice(['H2O', 'CO2', 'NH3', 'CH4', 'NaCl', 'C6H12O6', 'CaCO3', 'O2', 'NaOH', 'H2SO4', 'C2H5OH', 'NaHCO3', 'HCl', 'CaO', 'Na2CO3', 'SO2']); mr = MR[F]; n = rng.choice([0.1, 0.2, 0.25, 0.5, 2, 1.5, 3, 0.4, 0.75, 4, 5]); m = n * mr
        if rng.random() < .5:
            body = f"berapa massa {fmt(n)} mol {NICK[F]} ({f(F)})? (Mr = {fmt(mr)})"
            O = Opts(rng, f"{fmt(m)} g").add(f"{fmt(mr/n,2)} g", "massa = mol × Mr, bukan Mr ÷ mol.").add(f"{fmt(mr)} g", "ini massa 1 mol.").add(f"{fmt(n/mr,4)} g", "mol tidak dibagi Mr.")
            o, a, wh = O.build(lambda kk: f"{fmt(m*(kk+2))} g")
            st = ["Langkah 1: massa = mol × Mr.", f"Langkah 2: m = {fmt(n)} × {fmt(mr)} = {fmt(m)} g.", f"Jawaban: {fmt(m)} g."]
            return Q(o, a, join(I, body), f"m = n × Mr = {fmt(n)} × {fmt(mr)} = {fmt(m)} g.", st, wh, "massa = mol × Mr.", 2, 'massa dari mol', topic)
        body = f"{fmt(m)} g {NICK[F]} ({f(F)}) setara dengan berapa mol? (Mr = {fmt(mr)})"
        O = Opts(rng, f"{fmt(n)} mol").add(f"{fmt(m*mr)} mol", "mol = massa ÷ Mr, bukan dikali.").add(f"{fmt(mr/m,3)} mol", "pembagiannya terbalik.").add(f"{fmt(m)} mol", "gram tidak sama dengan mol.")
        o, a, wh = O.build(lambda kk: f"{fmt(n*(kk+2))} mol")
        st = ["Langkah 1: mol = massa ÷ Mr.", f"Langkah 2: n = {fmt(m)} ÷ {fmt(mr)} = {fmt(n)} mol.", f"Jawaban: {fmt(n)} mol."]
        return Q(o, a, join(I, body), f"n = m/Mr = {fmt(m)}/{fmt(mr)} = {fmt(n)} mol.", st, wh, "mol = massa ÷ Mr.", 2, 'mol dari massa', topic)
    # t==7 jumlah partikel
    F = rng.choice(['H2O', 'CO2', 'O2', 'NH3', 'CH4', 'N2', 'H2', 'SO2', 'CO', 'NO2']); n = rng.choice([0.1, 0.2, 0.5, 2, 3, 0.25, 1.5, 4, 5, 0.4, 0.75]); N = n * 6.02; e = 23
    while N >= 10: N /= 10; e += 1
    while N < 1: N *= 10; e -= 1
    body = f"berapa jumlah molekul dalam {fmt(n)} mol {NICK[F]} ({f(F)})? (bilangan Avogadro = 6,02 × 10²³)"
    corr = sci(round(N, 3), e)
    O = Opts(rng, corr).add(sci(6.02, 23), "ini jumlah molekul untuk 1 mol.").add(sci(round(6.02/n if 6.02/n<10 else 6.02/n/10, 3), 23 if 6.02/n<10 else 24), "jumlah partikel = mol × 6,02 × 10²³, bukan dibagi mol.").add(sci(round(N,3), e - 1), "pangkat sepuluhnya salah hitung.")
    o, a, wh = O.build(lambda kk: sci(round(N+1+kk, 3), e))
    st = ["Langkah 1: Jumlah partikel = mol × bilangan Avogadro.", f"Langkah 2: N = {fmt(n)} × 6,02 × 10²³ = {corr}.", f"Jawaban: {corr} molekul."]
    return Q(o, a, join(I, body), f"N = {fmt(n)} × 6,02 × 10²³ = {corr}.", st, wh, "N = n × 6,02 × 10²³.", 2, 'jumlah atom', topic)

def gay_concept(rng, bank, topic):
    t = rng.randrange(3); I = intro(rng, bank, topic)
    if t == 0:
        gA, gB = rng.sample(['oksigen', 'helium', 'karbon dioksida', 'nitrogen', 'hidrogen', 'gas LPG (propana)', 'amonia', 'neon'], 2); V = rng.choice([1, 2, 5, 10])
        body = f"balon A berisi {V} L gas {gA} dan balon B berisi {V} L gas {gB}, pada suhu dan tekanan yang sama. Pernyataan yang benar…"
        O = Opts(rng, "Jumlah molekul di kedua balon sama").add("Massa kedua gas pasti sama", "jumlah molekulnya sama, tetapi massa tiap molekul berbeda, jadi massa totalnya bisa berbeda.").add(f"Balon {gA} berisi lebih banyak molekul", "menurut Avogadro, volume sama berarti jumlah molekul sama.").add("Jumlah atomnya pasti sama", "jumlah molekulnya sama, tetapi jumlah atom per molekul bisa berbeda.")
        o, a, wh = O.build(lambda k: '')
        st = ["Langkah 1: Hipotesis Avogadro: gas-gas bervolume sama, pada suhu dan tekanan sama, mengandung jumlah molekul yang sama.", "Langkah 2: Jenis gas tidak berpengaruh pada jumlah molekul, tetapi berpengaruh pada massa.", "Jawaban: jumlah molekulnya sama."]
        return Q(o, a, join(I, body), "Avogadro: volume sama (T, P sama) → jumlah molekul sama, walau massanya beda.", st, wh, "Ingat Hipotesis Avogadro.", 1, 'konsep', topic)
    if t == 1:
        r = rng.choice(RX); allsp = r[0] + r[1]; ratio_s = ' : '.join(str(c) for c, _, _ in allsp)
        body = f"untuk reaksi gas {eqstr(r)} pada suhu dan tekanan sama, perbandingan volume {' : '.join(f(x) for _, x, _ in allsp)} adalah…"
        O = Opts(rng, ratio_s).add(' : '.join('1' for _ in allsp), "volume mengikuti koefisien, tidak selalu 1.").add(' : '.join(str(c + 1) for c, _, _ in allsp), "angka ini bukan koefisien reaksinya.").add(' : '.join(str(c) for c, _, _ in reversed(allsp)), "urutannya terbalik.")
        o, a, wh = O.build(lambda k: '')
        st = ["Langkah 1: Gay-Lussac: perbandingan volume gas = perbandingan koefisien reaksi (pada T dan P sama).", f"Langkah 2: Koefisien reaksi: {ratio_s}.", f"Jawaban: {ratio_s}."]
        return Q(o, a, join(I, body), f"Perbandingan volume = koefisien = {ratio_s}.", st, wh, "Baca koefisien di depan tiap rumus.", 1, 'konsep', topic)
    stmts = [("Volume gas yang bereaksi dan hasil reaksi berbanding bilangan bulat sederhana (T, P sama)", None), ("Massa sebelum dan sesudah reaksi sama", "itu Hukum Lavoisier."),
             ("Perbandingan massa unsur dalam senyawa selalu tetap", "itu Hukum Proust."), ("Volume gas selalu sama dengan massanya", "volume dan massa adalah besaran yang berbeda."), ("Gas yang lebih berat selalu bervolume lebih besar", "volume gas bergantung pada jumlah mol, suhu, dan tekanan, bukan massa molekulnya.")]
    body = "pernyataan yang sesuai Hukum Perbandingan Volume (Gay-Lussac) adalah…"
    O = Opts(rng, stmts[0][0]); [O.add(s, w) for s, w in rng.sample(stmts[1:], 4)]
    o, a, wh = O.build(lambda k: '')
    st = ["Langkah 1: Gay-Lussac mengukur volume gas yang bereaksi.", "Langkah 2: Perbandingannya selalu bilangan bulat sederhana, misalnya 1 : 3 : 2 untuk pembuatan amonia.", "Jawaban: pernyataan pertama."]
    return Q(o, a, join(I, body), "Gay-Lussac: perbandingan volume gas = bilangan bulat sederhana.", st, wh, "Kata kunci: 'volume' gas.", 1, 'konsep', topic)

GEN = {'lav': (lav_calc, lav_concept), 'pro': (pro_calc, pro_concept), 'dal': (dal_calc, dal_concept), 'gay': (gay_calc, gay_concept)}
PFX = {'materi': 'M', 'jump': 'J', 'adventure': 'A', 'arena': 'R'}

CORES=set()
def build(bank, seed, per=150, concept=25):
    rng = random.Random(seed); out = {}
    for topic, (calc, conc) in GEN.items():
        seen, lst, tries, cfail = set(), [], 0, 0
        while len(lst) < per:
            tries += 1
            if tries > 200000: raise RuntimeError(f'{bank}/{topic} stuck at {len(lst)}')
            useC = len(lst) < concept and cfail < 400
            q = (conc if useC else calc)(rng, bank, topic)
            core = (' '.join(LAST[0].lower().split()), tuple(sorted(q['o'])))
            if useC and (q['q'] in seen or core in CORES): cfail += 1
            if q['q'] in seen or core in CORES or len(set(q['o'])) != 4 or any(not str(x).strip() for x in q['o']): continue
            seen.add(q['q']); CORES.add(core); lst.append(q)
        rng.shuffle(lst)
        for i, q in enumerate(lst): q['id'] = f"{PFX[bank]}-{topic.upper()}-{i+1:03d}"
        out[topic] = [{'id': q['id'], **{k: v for k, v in q.items() if k != 'id'}} for q in lst]
    return out

if __name__ == '__main__':
    banks = {b: build(b, 1000 + i) for i, b in enumerate(['materi', 'jump', 'adventure', 'arena'])}
    # verifikasi
    allq = set()
    for b, d in banks.items():
        for t, L in d.items():
            assert len(L) == 150, (b, t, len(L))
            for q in L:
                assert len(q['o']) == 4 and 0 <= q['a'] < 4 and len(set(q['o'])) == 4, q
                allq.add(q['q'])
    print('total unik', len(allq))
    out = sys.argv[1] if len(sys.argv) > 1 else 'assets/bank-soal.js'
    if out.endswith('.js'):
        open(out, 'w').write('/* Bank soal ChemiGo: 4 bank x 600 soal (materi, jump, adventure, arena). Dibuat oleh tools/gen_bank.py. Semua isi soal berbeda. Tokoh nyata hanya dalam skenario fiktif. */\nwindow.CHEMIGO_BANKS=' + json.dumps(banks, ensure_ascii=False, separators=(',', ':')) + ';\n')
    else:
        json.dump(banks, open(out, 'w'), ensure_ascii=False)
