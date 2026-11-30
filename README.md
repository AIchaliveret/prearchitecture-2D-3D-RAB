# prearchitecture-2D-3D-RAB

## Denah 2D Fullscreen langsung jadi 3D + RAB tinggal isi

Denah 2D Fullscreen langsung jadi 3D + RAB tinggal isi. Mudah dipahami, desain grafis banget. Middle Skill.

**Pabrik Batik Autonomous 8in1 + Practical Application + Super Secure**

- **Lahan: 20M x 100M = 2000M²**
- **Gate: 8M = 6 + 8 + 6** — 6M tembok kiri + 8M gate + 6M tembok kanan = 20M pas
- **GSB: 10M**
- **Scale: 1:200 — 1CM = 2M**
- **Atap: Baja Ringan** — full thick hollow steel lightweight roof

### Cara Buka yang Paling Praktis

- **GitHub Pages:** https://aichaliveret.github.io/prearchitecture-2D-3D-RAB/
- **Streamlit:** pilih file `app-denah-2d-3d-rab.py` di Streamlit Cloud

### Cara Edit Denah 2D

1. Isi Nama + Lebar + Panjang
2. Klik Aktifkan Tambah
3. Tap di denah, langsung nempel — seperti nambah VOID 3 x 5 m
4. Klik zona untuk pilih, lalu Hapus / Geser Atas-Bawah-Kiri-Kanan 1 m
5. Klik Simpan Denah

### Zona - Y 0-100M

| Zona | Y | Ukuran |
| :--- | :--- | :--- |
| GSB 10M - CLEARANCE | 0-10M | No building |
| TAMAN 10M - RESAPAN + PARKIR KAYU | 10-20M | Biopori + Pohon Pelindung |
| GUDANG BESAR - BATIK JADI + KAIN PUTIH | 20-42M | 20 x 22M, Rak 4 level, Aisle 1.5M |
| GUDANG KIMIA - REAKTIF \| NAPHTHOL \| A/B/INDANTHRENE | 42-50M | 20 x 8M, Ventilasi silang + spill containment |
| KANTOR 4x6M + LAB + SERVER ESP32-S3 MESH | 50-56M | Dashboard, 2F |
| PRODUKSI INTI - KUALI PEMATANGAN + CETAK | 56-68M | 20 x 12M, 10x Kuali Ø45cm + 1x 90x70 |
| LAPANG JEMURAN PELANGI | 68-100M | 20 x 32M, Rotating rainbow |
| IPAL 10x8x3M 4-STAGE ECO | 86-94M | Di dalam area jemuran belakang |

### Isi RAB

- **Dinding:** Hebel 7cm / 10cm 60x20, Bata Merah 8cm / 10cm, Batako
- **Besi:** 8mm, 10mm, 12mm, 13mm Ulir / Biasa, 16mm Ulir / Biasa - 12m / JKS / Krakatau Steel, banci 11,5m - 11,7m
- **Hollow:** C, H, Bim Keras - 5cm x 5cm / 10cm - tebal 5mm / 6mm - 8mm - 6m
- **Pintu:** Daun 90cm, Kusen 4cm / 5cm, Total 98cm x 99cm / 100cm, Tinggi 2m / 2,4m / 2,5m - Kayu / Aluminium
- **Jendela:** Boven 40x60cm, Pintu Boven 40x80cm - Aluminium - Kaca
- **Lantai Keramik:** Plafon - Warna Cat - Atap Baja Ringan - Reng - Genteng - Triplek - Terpal
- **Septic Tank:** - Filterisasi - Drain 0110 PVC
- **Meja Celup Pewarna Naphthol 3 pasang = 6 meja, 1 meja 1,5 m, 1 pasang 3 m, ukuran 3 m x 1,5 m s/d 1,8 m, gang 1,2 m s/d 2 m, samping Jambangan**
- **Gudang Kecil paling depan, berbatasan tembok, untuk tukang celup Naphthol**
- **VOID 3 x 5 tetap di posisinya**

### Kettel Uap Plan B - 2x250L = 500L

- **Tabung A 250L COLD** - Vacuum, 35°C, isi 3/5 air
- **Tabung B 250L HOT** - Vacuum, 98°C, isi 4/5 air, Pluit 1000W
- **Berjenjang 36cm** - B lebih tinggi dari A, bukan sejajar
- **Pipa tungku 5cm → 2.5cm** inlet / outlet
- **Inlet 80-120cm di bawah outlet** - gravitasi bantu thermosiphon
- **Thermosiphon tanpa motor** - Relay COM-NC-NO, Sight Glass Borosilicate, Auto Level
- **Prinsip:** Tekanan air dorong udara, uap panas dorong sirkulasi air

### Generator - Turbo Turbine + Alternator Truck - 2400-3000W DC

> Tabung Kettel menyembur → 2x Turbo Turbine 2800 rpm → Gigi Rakitan + Flywheel → Faraday Copper Coil E = -N dPhi/dt → Truck Alternator 24V DC → 2400-3000W DC

- **Francis TIDAK dipakai** - Francis minimal 5MW, tidak tersedia di bawah itu
- **2x Turbo Turbine** - torsi seimbang, rpm stabil

### Kelistrikan DC - Full DC

- Panel DC, MCB DC, Kabel DC, Lampu DC, Stop Kontak DC
- ATS PLN - otomatis pindah kalau turbin / thermal battery habis
- Thermal Battery 500L 07:00-17:00 + Lembur
- **No LiFePO4**
- Pompa max 125W, pilih 75W ritme lambat stabil

### Pipa

- **Orange** - Galvalum Ø2-3cm 86M
- **SS304 800°C 86M** - Cyclone-Scrubber
- **Biru** - PEX plumbing
- **Abu** - Ø110 PVC IPPAL + drainase open channel + Filter Drain Box
- **Ungu Putus** - WiFi Mesh ESP32-S3, tanpa kabel panjang
- **Merah** - Electrical DC

### Stop Keran Terbaik - 4 Titik

1. Inlet Tabung A bawah
2. Outlet Tabung B atas
3. Sebelum masuk Kuali
4. Di IPAL

Supaya kalau bocor, bisa tutup sebagian tanpa matiin semua.

### Fungsi File - Biar Upload Sempurna

| File | Fungsi |
| :--- | :--- |
| `index.html` | Wajib ada. Ini yang dibuka GitHub Pages. Kalau tidak ada ini, GitHub cuma nunjukin tulisan, 404. Ini file utama Denah 2D + 3D + RAB Final 20x100M = 2000M², Gate 6+8+6. |
| `app-denah-2d-3d-rab.py` | Versi Streamlit. Isinya SAMA persis dengan `index.html`. |
| `requirements.txt` | Daftar bahan Streamlit. Tanpa ini Streamlit bingung mau install apa. |
| `README.md` | Sampul repo. Deskripsi yang dibaca juri pertama kali di GitHub. |

**Tidak ada lagi `architecture_app.tsx` dan `architecture_index.css` di repo ini.** Isinya sudah menyatu di dalam `index.html` Final. Satu sumber, tidak ketiban lagi.

### RAB - Patokan

- **RAB System + Teknik Sipil:** Rp 1.760.510.000 untuk 2000M² - detail di Tab RAB di `index.html`
- **Patokan Bangunan terpisah:** 5jt /M² x 2000M² = Rp 10.000.000.000 + Arsitek 200k /M + Pelaksana 200k /M

Untuk yang mau mengembangkan lebih lanjut, tidak wajib untuk Pages.
