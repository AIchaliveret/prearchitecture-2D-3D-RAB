# app.py V12 STRUKTUR + MEP - 25 RUANGAN + MEP - Koordinat Baru Kamu + Pintu Klik Dinding + Lantai Tampil + Dag/Sloof
# Jalankan: streamlit run app.py
import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import json

st.set_page_config(page_title="Denah 20x100 V12 STRUKTUR + MEP - 25 RUANGAN + MEP - Koordinat Baru", layout="wide")
st.title("DENAH KERJA V12 STRUKTUR + MEP - 25 RUANGAN + MEP - 20 x 100 = 2000m2 - Koordinat Baru Kamu")
st.caption("V12 STRUKTUR + MEP - 25 RUANGAN + MEP - Fullscreen Klik Kanan + Pintu Geser + Gerbang Besi + Koridor Tanpa Dinding Sendiri + Bak Kolam 60cm - UPDATE HARI INI V12 STRUKTUR + MEP - 25 RUANGAN + MEP - X ke X = Lebar 0-20 As Tengah / Pinggir Luar. Y ke Y = Panjang 0-100. Koridor & Produksi = ZONA INDUK. Ruang Bebas = Dasar +2m Tower. Tinggi: 3.9m depan, 3m belakang.")


# MEP_BY_ROOM - isi untuk kolom ???? di tabel: Kolom, Sloof/Balok, DC, PLN, Kettel, Mikro/CCTV, IPAL
# Aturan: Luar/Pagar = Bata Merah 13cm, Dalam = Hebel 10cm, Kolom 30x30 tiap 4m, Sloof 20x30 K225
MEP_BY_ROOM = {
    "Halaman Depan (Carpark+Taman)": {"kolom": "30x30 - Kolom Pagar", "sloof_balok": "-", "dc": "Lampu DC + CCTV", "pln": "-", "kettel": "-", "mikro_cctv": "CCTV 1 - Gerbang", "ipal": "Got Hujan 60x35cm"},
    "Parkir Motor": {"kolom": "30x30 tiap 4m", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "-", "kettel": "-", "mikro_cctv": "CCTV 1", "ipal": "Got Hujan 60x35cm"},
    "Koridor, Storage & Pelangian": {"kolom": "30x30 tiap 4m - As Tengah", "sloof_balok": "Sloof 20x30 - K225", "dc": "Jalur DC 24V - Koridor X=6 - Lampu DC", "pln": "Tray PLN - Stopkontak", "kettel": "Pipa Uap lewat - ke Produksi", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "-"},
    "Ruang Kantor": {"kolom": "30x30", "sloof_balok": "Sloof 20x30 - Balok 20x30", "dc": "Lampu DC + Stopkontak DC", "pln": "Stopkontak PLN + AC", "kettel": "-", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "-"},
    "Ruang Kamar": {"kolom": "30x30", "sloof_balok": "Sloof 20x30 - Balok 20x30", "dc": "Lampu DC", "pln": "Stopkontak PLN + AC/Kipas", "kettel": "-", "mikro_cctv": "ESP32-S3", "ipal": "-"},
    "Gudang Serba Guna": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Stopkontak PLN", "kettel": "-", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "-"},
    "Garasi & Access Loading": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Rolling Door PLN + Stopkontak", "kettel": "-", "mikro_cctv": "CCTV 1", "ipal": "Got Hujan 60x35cm"},
    "Gudang Utama": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Stopkontak PLN", "kettel": "-", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "-"},
    "Ruang Bebas - Generator tinggi lantai 2 meter dari 0 (dasar)": {"kolom": "30x30 - K225 - Tower", "sloof_balok": "Sloof 20x30 - K225 + Dag 15cm K225", "dc": "Panel DC + ATS - 24V 2400-3000W - MOSFET IRFZ44N + Driver + Heatsink", "pln": "ATS PLN - Panel", "kettel": "Tabung 2x250L - Turbo 2800rpm - Alternator Truk - MOSFET IRFZ44N", "mikro_cctv": "ESP32-S3 + Sensor Suhu/Tekanan + CCTV", "ipal": "-"},
    "Ruang Proses Canting": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Kipas + Kompor", "kettel": "Pipa Uap ke Wajan Canting", "mikro_cctv": "ESP32-S3", "ipal": "Wax Trap - jangan ke IPAL"},
    "Produksi Batik": {"kolom": "30x30 tiap 4m", "sloof_balok": "Sloof 20x30 - Balok 20x30", "dc": "Lampu DC", "pln": "Pompa + Stopkontak", "kettel": "Kuali Raksasa 120cm - Pipa Uap", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "Pipa 8 inci - ke IPAL"},
    "Medium Utilitas": {"kolom": "13x13 - Kolom Kecil", "sloof_balok": "-", "dc": "-", "pln": "-", "kettel": "Manifold Uap - Valve", "mikro_cctv": "Sensor Valve ESP32-S3", "ipal": "-"},
    "Produksi Pewarnaan & Cuci": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Pompa Air", "kettel": "Pipa Uap ke Bak Pewarna", "mikro_cctv": "ESP32-S3", "ipal": "Pipa 8 inci - ke IPAL"},
    "Medium Furnace": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "-", "pln": "-", "kettel": "Tungku + Kuali Sedang - Cerobong", "mikro_cctv": "Sensor Suhu ESP32-S3", "ipal": "-"},
    "Ruang Umum": {"kolom": "30x30 - Tepian", "sloof_balok": "-", "dc": "Lampu DC", "pln": "Dispenser + Stopkontak", "kettel": "-", "mikro_cctv": "CCTV 1", "ipal": "-"},
    "Ruang Jemur Terbuka": {"kolom": "30x30 - Tepian", "sloof_balok": "-", "dc": "-", "pln": "-", "kettel": "-", "mikro_cctv": "CCTV 1", "ipal": "Got Hujan 60x35cm"},
    "Ruang Jemur Tertutup": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC + Blower DC", "pln": "Blower PLN", "kettel": "-", "mikro_cctv": "ESP32-S3", "ipal": "-"},
    "Lab QC": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Stopkontak + Mikroskop", "kettel": "-", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "-"},
    "Ruang Sarian Bersih": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Pompa Air", "kettel": "-", "mikro_cctv": "Sensor Level Air ESP32-S3", "ipal": "-"},
    "Lab pewarnaan": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Stopkontak + Mikroskop", "kettel": "-", "mikro_cctv": "ESP32-S3 + CCTV", "ipal": "Bak Ekualisasi Kimia - jangan campur IPAL"},
    "dag 2m tower kettel & generator": {"kolom": "30x30 - K225 - Tower", "sloof_balok": "Sloof 20x30 - K225 + Dag 15cm K225", "dc": "Panel DC", "pln": "ATS PLN", "kettel": "Tabung Atas - Pipa Uap", "mikro_cctv": "ESP32-S3 + Sensor", "ipal": "-"},
    "Produksi Pewarnaan waterglose": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Pompa Air", "kettel": "Pipa Uap ke Bak", "mikro_cctv": "ESP32-S3", "ipal": "Pipa 8 inci - Waterglass -> Netralisasi dulu"},
    "wc Umum 1 & 2": {"kolom": "13x13 - Kolom Kecil", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Exhaust Fan", "kettel": "-", "mikro_cctv": "-", "ipal": "Pipa PUP -> Septic - Terpisah dari IPAL Kimia"},
    "ruang empu canting": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Kipas", "kettel": "Pipa Uap ke Canting", "mikro_cctv": "ESP32-S3", "ipal": "Wax Trap"},
    "Produksi Pewarnaan kimia": {"kolom": "30x30", "sloof_balok": "Sloof 20x30", "dc": "Lampu DC", "pln": "Exhaust Tahan Asam", "kettel": "Pipa Uap ke Bak Kimia", "mikro_cctv": "Sensor pH ESP32-S3", "ipal": "Bak Ekualisasi Kimia + Parit Tahan Asam"},
}


# TITLE BLOCK + PERHITUNGAN BAKU - PROTOTYPE PABRIK 20x100 V14
TITLE_BLOCK = {
    'proyek': 'PROTOTYPE PABRIK BATIK - BAKU V14',
    'lokasi': 'Lahan 20 x 100 = 2000 m2',
    'skala': '1:100 - 1cm = 1m - MM Blok 40x30cm',
    'gambar': 'DENAH 20x100 - 25 RUANGAN - STRUKTUR + MEP',
    'digambar': 'Digambar: Tuan Cin / AI Kaliferet',
    'diperiksa': 'Diperiksa: ....................',
    'disetujui': 'Disetujui / Pemilik: ....................',
    'catatan': 'Title block ini bukan stempel arsitek / signature. Untuk tender, lampirkan perhitungan struktur + gambar kerja terpisah.',
}
def hitung_kolom(L_cm, P_kg):
    A = 900.0
    I = 30*30**3/12
    i = (I/A)**0.5
    Lk = 0.7*L_cm
    lam = Lk/i
    sigma = P_kg/A
    status = 'AMAN - Kolom pendek' if lam < 50 else 'CEK TEKUK - Sengkang rapat'
    return {'A': A, 'I': I, 'i': round(i,2), 'Lk': round(Lk,1), 'lambda': round(lam,1), 'sigma_kg_cm2': round(sigma,1), 'sigma_MPa': round(sigma*0.0980665,2), 'izin_kg_cm2': 75, 'status': status}
KOLOM_HITUNG = {
    'Kolom 30x30 - 390cm depan': hitung_kolom(390, 14800),
    'Kolom 30x30 - 300cm belakang': hitung_kolom(300, 14800),
    'Kolom 30x30 - Tower 680cm': hitung_kolom(680, 22000),
}

DEFAULTS = [
    {"nama": 'Halaman Depan (Carpark+Taman)', "level": 'dasar', "x1": 0, "x2": 20, "y1": 0, "y2": 10, "warna": '#ffffff', "fungsi": 'Halaman / Taman / Carpark', "dinding": 'Dinding Tepian - Pagar Keliling Bata Merah 3m - Hanya Tepian, Bisa Insert Pintu', "tinggi": 0, "lantai": 'Tanah + Coneblock / Paving Block', "jmlLt": "1", "items": 'Mangga - berbuah; Rambutan - berbuah; Jambu Air - berbuah; Belimbing - berbuah; Jeruk - berbuah; Bougenville - berbunga; Melati - berbunga; Kamboja - berbunga; Pucuk Merah - penghijauan', "dag": '-', "sloof": '-', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Parkir Motor', "level": 'dasar', "x1": 0, "x2": 6, "y1": 10, "y2": 22, "warna": '#2ecc71', "fungsi": 'Parkir Motor', "dinding": 'Dinding Tepian - Pagar Keliling Bata Merah 3m - Hanya Tepian, Bisa Insert Pintu', "tinggi": 2.5, "lantai": 'Tanah + Coneblock / Paving Block', "jmlLt": "1", "items": 'Coneblock / Paving Block; Marka parkir motor; Kanopi ringan; Lampu DC', "dag": '-', "sloof": '-', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Koridor, Storage & Pelangian', "level": 'dasar', "x1": 6, "x2": 20, "y1": 10, "y2": 52, "warna": '#ffcc00', "fungsi": 'Zona Induk - Koridor + Storage + Pelangian', "dinding": 'Tanpa dinding sendiri - dapat dinding dari ruangan berbatasan (As Tengah bersama)', "tinggi": 3.9, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Rak storage; Tali rapiah; Plastik pelapis meja; Troli; Area pelangian - jemur setengah kering', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": True},
    {"nama": 'Ruang Kantor', "level": 'dasar', "x1": 10, "x2": 14, "y1": 10, "y2": 16, "warna": '#3a86ff', "fungsi": 'Kantor / Admin', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3.9, "lantai": 'Keramik', "jmlLt": "1", "items": 'Meja kantor; Kursi kantor; Lemari besi - seperti brankas; Lemari etalase; White board; Komputer / Laptop; Printer; Lemari arsip; AC / Kipas; Lampu DC', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Ruang Kamar', "level": 'dasar', "x1": 10, "x2": 14, "y1": 16, "y2": 22, "warna": '#3a86ff', "fungsi": 'Kamar Tidur', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3.9, "lantai": 'Keramik', "jmlLt": "1", "items": 'Tempat tidur + Kasur; Bantal + Guling; Selimut / Bed cover; Lemari pakaian; Meja rias + Cermin; Lampu tidur; Kipas / AC; Gantungan baju; Meja kecil; Keset', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Gudang Serba Guna', "level": 'dasar', "x1": 10, "x2": 14, "y1": 22, "y2": 26, "warna": '#ffcc00', "fungsi": 'Gudang Serba Guna + Admin Gudang', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3.9, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Plastik tipis pelapis meja canting; Tali rapiah; Sepatu bot; Sarung tangan karet; Masker; Meja operator / kepala gudang; Kursi admin; Rak alat; Buku catatan stok; Lampu DC', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Garasi & Access Loading', "level": 'dasar', "x1": 14, "x2": 20, "y1": 10, "y2": 16, "warna": '#2ecc71', "fungsi": 'Garasi / Loading', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3.9, "lantai": 'Cor Kasar - tidak licin', "jmlLt": "1", "items": 'Pintu garasi rolling 400cm; Rambu loading; Cone; Lampu DC', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Gudang Utama', "level": 'dasar', "x1": 14, "x2": 20, "y1": 16, "y2": 26, "warna": '#ffcc00', "fungsi": 'Gudang Utama - Kain / Batik Jadi', "dinding": 'Hebel 10cm + Plester = 14cm', "tinggi": 3.9, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Rak kain mori; Rak batik jadi; Rak pewarna; Timbangan; Troli', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Ruang Bebas - Generator tinggi lantai 2 meter dari 0 (dasar)', "level": 'dasar + 2 meter dr dasar', "x1": 0, "x2": 6, "y1": 22, "y2": 26, "warna": '#ff6b35', "fungsi": 'Ruang Bebas - Generator / Kettel Uap', "dinding": 'Bata Merah 8-10cm + Plester = 13cm', "tinggi": 3.9, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Tabung Kettel Uap 2x250L - 500L total; Turbin Turbo - 2800rpm; Alternator Truk 24V - 2400-3000W; MOSFET IRFZ44N + Driver + Heatsink - Kontrol DC Generator; Pipa instalasi uap - tersambung ke kettel tabung air panas; Pipa air panas; Pompa air; Panel DC + ATS PLN; Tangki air dingin; Cerobong 12m', "dag": 'Dag 2m Tower - 15cm K225', "sloof": '20x30 - K225', "elevasi": 'Dasar +2.00m - Platform Tower', "isParent": False},
    {"nama": 'Ruang Proses Canting', "level": 'dasar', "x1": 0, "x2": 6, "y1": 26, "y2": 52, "warna": '#00e5ff', "fungsi": 'Canting', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3.9, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Meja canting - 6x meja 1,5m; Kompor canting; Wajan / Kuali kecil; Canting - cap + tulis; Plastik pelapis meja; Kursi canting; Lampu DC; Kipas', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Produksi Batik', "level": 'dasar', "x1": 6, "x2": 20, "y1": 52, "y2": 67, "warna": '#00e5ff', "fungsi": 'Zona Induk - Produksi Batik', "dinding": 'Hebel 10cm + Plester = 14cm', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Tungku Raksasa; Kuali Raksasa diameter 120cm; Area pewarnaan; Area cuci; Area pengeringan awal', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": True},
    {"nama": 'Medium Utilitas', "level": 'dasar', "x1": 8, "x2": 11, "y1": 52, "y2": 53, "warna": '#ff6b35', "fungsi": 'Medium Utilitas - Jalur Pipa', "dinding": 'Bata Merah 8-10cm + Plester = 13cm', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Pipa uap; Pipa air panas; Valve / Stop kran', "dag": '-', "sloof": '-', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Produksi Pewarnaan & Cuci', "level": 'dasar', "x1": 6, "x2": 20, "y1": 52, "y2": 64, "warna": '#00e5ff', "fungsi": 'Pewarnaan & Cuci', "dinding": 'Hebel 10cm + Plester = 14cm', "tinggi": 3, "lantai": 'Cor Kasar - tidak licin', "jmlLt": "1", "items": 'Bak pewarna naphthol - 6x meja 1,5m (3 pasang); Bak cuci; Ember pewarna; Sarung tangan karet; Sepatu bot; Selang air', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Medium Furnace', "level": 'dasar', "x1": 6, "x2": 10, "y1": 57, "y2": 61, "warna": '#ff6b35', "fungsi": 'Medium Furnace - Tungku', "dinding": 'Bata Merah 8-10cm + Plester = 13cm', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Tungku sedang; Kuali sedang; Kayu bakar; Cerobong', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Ruang Umum', "level": 'dasar', "x1": 0, "x2": 20, "y1": 64, "y2": 68, "warna": '#2ecc71', "fungsi": 'Ruang Umum - Istirahat', "dinding": 'Dinding Tepian - Pagar Keliling Bata Merah 3m - Hanya Tepian, Bisa Insert Pintu', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Bangku panjang; Meja istirahat; Dispenser; Kipas; Tempat sampah; Papan pengumuman', "dag": '-', "sloof": '-', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Ruang Jemur Terbuka', "level": 'dasar', "x1": 0, "x2": 14, "y1": 68, "y2": 100, "warna": '#2ecc71', "fungsi": 'Jemur Terbuka', "dinding": 'Dinding Tepian - Pagar Keliling Bata Merah 3m - Hanya Tepian, Bisa Insert Pintu', "tinggi": 3, "lantai": 'Tanah + Coneblock / Paving Block', "jmlLt": "1", "items": 'Gawangan jemur; Tali jemur; Pagar 1,5m; Kanopi parsial', "dag": '-', "sloof": '-', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Ruang Jemur Tertutup', "level": 'dasar', "x1": 14, "x2": 20, "y1": 68, "y2": 100, "warna": '#2ecc71', "fungsi": 'Jemur Tertutup', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Gawangan dalam; Kipas / Blower; Lampu pemanas; Rak jemur', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Lab QC', "level": 'dasar', "x1": 14, "x2": 20, "y1": 34, "y2": 40, "warna": '#9d4edd', "fungsi": 'Lab QC', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3, "lantai": 'Keramik', "jmlLt": "1", "items": 'Meja lab; Mikroskop / Loupe; Timbangan kecil; Rak contoh batik; Lemari contoh', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Ruang Sarian Bersih', "level": 'dasar', "x1": 0, "x2": 12, "y1": 48, "y2": 52, "warna": '#9d4edd', "fungsi": 'Sarian Bersih', "dinding": 'Dinding Bak Kolam 60cm - Bata + Beton + Plester + Waterproofing - Jambangan Bak Air Bersih', "tinggi": 3, "lantai": 'Keramik', "jmlLt": "1", "items": 'Bak sarian; Selang air bersih; Rak sarian; Ember', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Lab pewarnaan', "level": 'dasar', "x1": 16, "x2": 20, "y1": 46, "y2": 52, "warna": '#9d4edd', "fungsi": 'Lab QC', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3, "lantai": 'Keramik', "jmlLt": "1", "items": 'Meja lab; Mikroskop / Loupe; Timbangan kecil; Rak contoh batik; Lemari contoh', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'dag 2m tower kettel & generator', "level": 'dasar', "x1": 4, "x2": 8, "y1": 52, "y2": 57, "warna": '#ff6b35', "fungsi": 'Medium Furnace - Tungku', "dinding": 'Bata Merah 8-10cm + Plester = 13cm', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Tungku sedang; Kuali sedang; Kayu bakar; Cerobong; Dag 2m Tower - Platform Kettel', "dag": 'Dag 2m - 15cm K225', "sloof": '20x30 - K225', "elevasi": 'Dasar +2.00m - Tower', "isParent": False},
    {"nama": 'Produksi Pewarnaan waterglose', "level": 'dasar', "x1": 0, "x2": 6, "y1": 52, "y2": 64, "warna": '#00e5ff', "fungsi": 'Pewarnaan & Cuci', "dinding": 'Hebel 10cm + Plester = 14cm', "tinggi": 3, "lantai": 'Cor Kasar - tidak licin', "jmlLt": "1", "items": 'Bak pewarna naphthol - 6x meja 1,5m (3 pasang); Bak cuci; Ember pewarna; Sarung tangan karet; Sepatu bot; Selang air', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'wc Umum 1 & 2', "level": 'dasar', "x1": 17, "x2": 20, "y1": 64, "y2": 68, "warna": '#ffcc00', "fungsi": 'Ruang Umum - Istirahat', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3, "lantai": 'Keramik', "jmlLt": "1", "items": 'WC 1 - Jongkok / Duduk; WC 2 - Jongkok / Duduk; Wastafel; Cermin; Ember + Gayung', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'ruang empu canting', "level": 'dasar', "x1": 0, "x2": 6, "y1": 64, "y2": 74, "warna": '#00e5ff', "fungsi": 'Ruang Umum - Istirahat', "dinding": 'Hebel 7cm + Plester 1,5+1,5 = 10cm', "tinggi": 3, "lantai": 'Cor / Plester Semen+Pasir+Acian', "jmlLt": "1", "items": 'Meja empu canting; Kursi empu; Canting tulis halus; Wajan kecil; Lampu fokus', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
    {"nama": 'Produksi Pewarnaan kimia', "level": 'dasar', "x1": 16, "x2": 20, "y1": 52, "y2": 64, "warna": '#00e5ff', "fungsi": 'Pewarnaan & Cuci', "dinding": 'Hebel 10cm + Plester = 14cm', "tinggi": 3, "lantai": 'Cor Kasar - tidak licin', "jmlLt": "1", "items": 'Bak pewarna naphthol - 6x meja 1,5m (3 pasang); Bak cuci; Ember pewarna; Sarung tangan karet; Sepatu bot; Selang air', "dag": '-', "sloof": '20x30', "elevasi": 'Lantai 1 - Dasar 0.00', "isParent": False},
]
# RAK KATALOG - OPTIONAL, tidak wajib. Letak utama tetap klik dinding di Denah 2D (HTML) / pilih dinding di Streamlit.
# PAGAR MENYATU DENGAN DINDING: Luar / Pagar keliling / Lantai 1 dasar + Lantai 2 luar = Bata Merah 8-10cm + Plester = 13cm, adukan semen, kuat tahan lama.
# Dalam / Partisi Kamar, Kantor, Lab = Hebel 7cm + Plester 1,5+1,5 = 10cm.
# Gudang / Produksi luar = Hebel 10cm + Plester = 14cm atau Bata Merah 13cm bila dinding luar.
DOOR_CATALOG = [
    {"jenis": "Pintu Utama Kayu 120x240", "lebarCm": 120, "tinggiCm": 240, "kusenMat": "Kayu", "daunMat": "Kayu", "kusenLebar": 14, "bukaan": "Ayun (Swing)"},
    {"jenis": "Pintu Kamar Kayu 90x210", "lebarCm": 90, "tinggiCm": 210, "kusenMat": "Kayu", "daunMat": "Kayu", "kusenLebar": 13, "bukaan": "Ayun (Swing)"},
    {"jenis": "Pintu Besi 90x210", "lebarCm": 90, "tinggiCm": 210, "kusenMat": "Besi - Gerbang / Luar", "daunMat": "Besi - Gerbang / Luar", "kusenLebar": 14, "bukaan": "Ayun (Swing)"},
    {"jenis": "Pintu Geser Aluminium Kaca 120x210", "lebarCm": 120, "tinggiCm": 210, "kusenMat": "Aluminium", "daunMat": "Kaca + Aluminium", "kusenLebar": 13, "bukaan": "Geser (Sliding)"},
    {"jenis": "Pintu Garasi Rolling Besi 400x240", "lebarCm": 400, "tinggiCm": 240, "kusenMat": "Aluminium", "daunMat": "Besi - Gerbang / Luar", "kusenLebar": 14, "bukaan": "Rolling"},
    {"jenis": "Jendela Aluminium Kaca 120x120", "lebarCm": 120, "tinggiCm": 120, "kusenMat": "Aluminium", "daunMat": "Kaca + Aluminium", "kusenLebar": 13, "bukaan": "Geser (Sliding)"},
    {"jenis": "Boven Ventilasi 60x60", "lebarCm": 60, "tinggiCm": 60, "kusenMat": "Aluminium", "daunMat": "Kaca + Aluminium", "kusenLebar": 13, "bukaan": "Ayun (Swing)"},
]
GATE_CATALOG = [
    {"jenis": "Gerbang Besi Holo 600x300 Ayun Sepasang", "lebarCm": 600, "tinggiCm": 300, "kusenMat": "Besi - Gerbang / Luar", "daunMat": "Besi - Gerbang / Luar", "kusenLebar": 14, "bukaan": "Ayun (Swing)"},
    {"jenis": "Gerbang Besi Holo 800x300 Ayun Sepasang", "lebarCm": 800, "tinggiCm": 300, "kusenMat": "Besi - Gerbang / Luar", "daunMat": "Besi - Gerbang / Luar", "kusenLebar": 14, "bukaan": "Ayun (Swing)"},
    {"jenis": "Gerbang Besi Geser 600x300", "lebarCm": 600, "tinggiCm": 300, "kusenMat": "Besi - Gerbang / Luar", "daunMat": "Besi - Gerbang / Luar", "kusenLebar": 14, "bukaan": "Geser (Sliding)"},
    {"jenis": "Pintu Pagar Kecil Besi 90x210", "lebarCm": 90, "tinggiCm": 210, "kusenMat": "Besi - Gerbang / Luar", "daunMat": "Besi - Gerbang / Luar", "kusenLebar": 14, "bukaan": "Ayun (Swing)"},
]
WALL_RULES = {
    "luar": "Bata Merah 8-10cm + Plester = 13cm - Dinding Luar / Pagar Keliling - Adukan Semen",
    "dalam": "Hebel 7cm + Plester 1,5+1,5 = 10cm - Partisi Dalam - Kamar / Kantor / Lab",
    "gudang": "Hebel 10cm + Plester = 14cm - Gudang / Produksi",
}

DEFAULT_DOORS = [
    {"ruang": "Halaman Depan (Carpark+Taman)", "dinding": "Depan (Y1)", "jenis": "Pintu Utama", "kusenMat": "Kayu", "daunMat": "Kayu", "lebarCm": 120, "tinggiCm": 240, "kusenLebar": 14, "bukaan": "Ayun (Swing)", "pos": 50},
    {"ruang": "Ruang Kantor", "dinding": "Depan (Y1)", "jenis": "Pintu Kamar", "kusenMat": "Kayu", "daunMat": "Kayu", "lebarCm": 90, "tinggiCm": 210, "kusenLebar": 13, "bukaan": "Ayun (Swing)", "pos": 50},
    {"ruang": "Garasi & Access Loading", "dinding": "Depan (Y1)", "jenis": "Pintu Garasi", "kusenMat": "Aluminium", "daunMat": "Aluminium", "lebarCm": 400, "tinggiCm": 240, "kusenLebar": 14, "bukaan": "Rolling", "pos": 50},
]

if "rooms" not in st.session_state:
    st.session_state.rooms = [dict(r) for r in DEFAULTS]
if "doors" not in st.session_state:
    st.session_state.doors = [dict(d) for d in DEFAULT_DOORS]
if "instalasis" not in st.session_state:
    st.session_state.instalasis = [
        {"jenis": "IPAL - Pipa 8 inci", "dari": "Produksi Pewarnaan & Cuci", "ke": "IPAL", "dia": "8 inci", "ket": "Di belakang"},
        {"jenis": "Listrik DC - Generator Turbo", "dari": "Ruang Bebas - Generator 2 Lantai", "ke": "Produksi + Kantor", "dia": "24V DC", "ket": "2400-3000W - Tabung Kettel → Turbo → Alternator"},
        {"jenis": "Got Hujan 60x35cm", "dari": "Atap Depan", "ke": "Resapan Belakang", "dia": "60 x 35cm", "ket": "Kiri-kanan bangunan"},
    ]

rooms = st.session_state.rooms
total_anak = sum((r["x2"]-r["x1"])*(r["y2"]-r["y1"]) for r in rooms if not r.get("isParent"))
c1, c2, c3 = st.columns(3)
c1.metric("Lahan", "2000 m2", "20 x 100")
c2.metric("Total anak + biasa (induk tidak dihitung)", f"{total_anak:.0f} m2", f"{len(rooms)} ruangan")
c3.metric("Pintu / Jendela", f"{len(st.session_state.doors)}", "Kusen 4 x 13-14cm, Daun 4cm")

tab_denah, tab_pintu, tab_pagar, tab_lantai, tab_inst, tab_atap, tab_daftar = st.tabs(["1 DENAH", "2 RAK PINTU - Katalog Optional", "3 RAK GERBANG + PAGAR - Katalog Optional", "4 LANTAI & ELEVASI", "5 INSTALASI", "6 ATAP", "7 DAFTAR & SAVE"])

with tab_denah:
    st.subheader("Denah - Koordinat Baru Kamu - Klik dinding = pintu (di versi HTML)")
    st.info("Koridor 6-20 / 10-52 (588m2) & Produksi 6-20 / 52-67 (210m2) = ZONA INDUK - garis putus-putus, di belakang. Anak di dalamnya tidak dihitung overlap. Ruang Bebas 0-6 / 22-26 = 2 LANTAI, Dag 15cm K225, Sloof 20x30 K225.")
    fig, ax = plt.subplots(figsize=(6, 12))
    ax.set_xlim(-1, 21); ax.set_ylim(102, -2)
    ax.set_xlabel("X - LEBAR 0 ke 20"); ax.set_ylabel("Y - PANJANG 0 depan ke 100 belakang")
    ax.set_xticks(range(0, 21, 2)); ax.set_yticks(range(0, 101, 10)); ax.grid(True, alpha=0.3)
    ax.add_patch(patches.Rectangle((0, 0), 20, 100, fill=False, edgecolor="black", linewidth=2))
    ax.add_patch(patches.Rectangle((6, -1.5), 8, 1.5, facecolor="#ffcc00", edgecolor="black"))
    ax.text(10, -0.8, "GATE 8M [6+8+6]", ha="center", va="center", fontsize=8, weight="bold")
    for r in rooms:
        w = r["x2"]-r["x1"]; h = r["y2"]-r["y1"]
        lw = 0.10 if "10cm" in r.get("dinding","") else 0.13 if "13cm" in r.get("dinding","") else 0.14 if "14cm" in r.get("dinding","") else 1.0
        ls = "--" if r.get("isParent") else "-"
        ax.add_patch(patches.Rectangle((r["x1"], r["y1"]), w, h, facecolor=r["warna"], alpha=0.30 if r.get("isParent") else 0.35, edgecolor=r["warna"], linewidth=1.2, linestyle=ls))
        ax.text(r["x1"]+0.2, r["y1"]+0.8, r["nama"] + (" - 2 LT" if r.get("jmlLt")=="2" else "") + (" - INDUK" if r.get("isParent") else ""), fontsize=7, weight="bold", va="top")
        ax.text(r["x1"]+0.2, r["y1"]+1.8, f"X {r['x1']}-{r['x2']} Y {r['y1']}-{r['y2']} = {w*h:.0f}m2", fontsize=6, va="top")
        ax.text(r["x1"]+0.2, r["y1"]+2.6, f"Lantai: {r.get('lantai','-')} • Tinggi {r.get('tinggi',3.4)}m • {r.get('dinding','-')}", fontsize=5.5, va="top")
        ax.text(r["x1"]+0.2, r["y1"]+3.4, f"Level: {r.get('level','dasar')} • Fungsi: {r.get('fungsi','-')}", fontsize=5.5, va="top")
    st.pyplot(fig)
    st.markdown("**Cara tempatkan pintu di versi HTML (index.html):** Aktifkan MODE PINTU ON di halaman 1, lalu klik garis tepi dinding di denah. Pintu langsung nempel di posisi klik itu (10-90%). Di Streamlit ini, pintu ditambah lewat Tab 2 dengan slider Posisi di dinding.")

with tab_pintu:
    st.subheader("RAK PINTU - Katalog Optional - Letak utama tetap klik dinding tepian di Denah 2D")
    st.info("Cara fleksibel: 1) Pilih varian di rak ini, 2) Di HTML aktifkan MODE PINTU lalu klik garis tepian dinding ruangan di Denah 2D, pintu langsung nempel di posisi klik itu. Di Streamlit, pilih ruangan + dinding + posisi slider di bawah. Halaman ini hanya rak varian, bukan tempat wajib letak pintu. Pagar sudah menyatu dengan dinding - lihat aturan di bawah.")
    st.write("**Aturan dinding:** Luar / Pagar keliling / Lantai 1 dasar + Lantai 2 luar = Bata Merah 13cm, adukan semen. Dalam / Partisi Kamar, Kantor, Lab = Hebel 10cm. Gudang / Produksi luar = Hebel 14cm atau Bata Merah 13cm bila dinding luar.")
    st.dataframe(pd.DataFrame(DOOR_CATALOG), use_container_width=True)
    c1, c2 = st.columns(2)
    with c1:
        ruang = st.selectbox("Pilih ruangan", [r["nama"] for r in rooms] or ["-"])
        dinding = st.selectbox("Dinding mana? - sisi garis tepian", ["Depan (Y1)", "Belakang (Y2)", "Kiri (X1)", "Kanan (X2)"])
        jenis = st.selectbox("Jenis", ["Pintu Gerbang Besi", "Pintu Utama", "Pintu Kamar", "Pintu Garasi - Besi", "Pintu Besi", "Jendela", "Boven (ventilasi atas)"])
        pos = st.slider("Posisi di dinding (%) - dari ujung dinding", 10, 90, 50)
    with c2:
        lebar = st.number_input("Lebar (cm)", 40, 600, 90)
        tinggi = st.number_input("Tinggi (cm)", 40, 300, 210)
        kusenMat = st.selectbox("Kusen / Rangka", ["Besi - Gerbang / Luar", "Kayu", "Aluminium"])
        daunMat = st.selectbox("Daun Pintu", ["Besi - Gerbang / Luar", "Kayu", "Aluminium", "Kaca + Aluminium"])
        kusenLebar = st.selectbox("Kusen Lebar (cm)", [13, 14])
        bukaan = st.selectbox("Bukaan", ["Ayun (Swing)", "Geser (Sliding)", "Rolling"])
    if st.button("TAMBAH PINTU / JENDELA - ke sisi dinding itu"):
        st.session_state.doors.append({"ruang": ruang, "dinding": dinding, "jenis": jenis, "kusenMat": kusenMat, "daunMat": daunMat, "lebarCm": lebar, "tinggiCm": tinggi, "kusenLebar": kusenLebar, "bukaan": bukaan, "pos": pos})
        st.success(f"Ditambah ya, honey: {jenis} {lebar}x{tinggi} di {ruang} - {dinding} - posisi {pos}%")
        st.rerun()
    if st.button("BERSIHKAN SEMUA PINTU - Bisa di-UNDO di HTML"):
        st.session_state.doors = []
        st.success("Dibersihkan ya, honey - 0 pintu.")
        st.rerun()
    if st.session_state.doors:
        st.dataframe(pd.DataFrame(st.session_state.doors), use_container_width=True)

with tab_pagar:
    st.subheader("RAK GERBANG + PAGAR - Katalog Optional - Pagar menyatu dengan dinding di Denah")
    st.info("Pagar bukan halaman terpisah lagi. Pagar = dinding tepian keliling di Denah, dengan kolom sesuai ukuran kolom yang sudah dibuat. Gerbang = pintu di dinding depan Y=0. Pilih varian gerbang di rak ini, lalu di HTML aktifkan MODE GERBANG dan klik dinding depan Y=0.")
    st.dataframe(pd.DataFrame(GATE_CATALOG), use_container_width=True)
    st.info("V12 STRUKTUR + MEP - 25 ruangan sesuai tabel kamu persis - Halaman 0-20/0-10, Parkir 0-6/10-22, Koridor 6-20/10-52, Kantor 10-14/10-16, Kamar 10-14/16-22, Gudang Serba Guna 10-14/22-26, Garasi 14-20/10-16, Gudang Utama 14-20/16-26, Generator 0-6/22-26 (dasar +2m), Canting 0-6/26-52, Produksi Batik 6-20/52-67, Utilitas 8-11/52-53, Pewarnaan 6-20/52-64, Furnace 6-10/57-61, Umum 0-20/64-68, Jemur Terbuka 0-14/68-100, Jemur Tertutup 14-20/68-100, Lab QC 14-20/34-40, Sarian 0-12/48-52, Lab Pewarnaan 16-20/46-52, Dag Tower 4-8/52-57, Waterglose 0-6/52-64, WC 17-20/64-68, Empu Canting 0-6/64-74, Kimia 16-20/52-64. Tombol 3D sudah diperbaiki - go3D/go2D aktive. V12 STRUKTUR + MEP - 25 RUANGAN + MEP - Koordinat saja X1/X2, Y1/Y2 - Kolom X6 = X [5,85 dan 6,15], X14 = X [13,85 dan 14,15], X0 = X [-0,15 dan 0,15] - Dinding 13cm, Kolom 30cm, Nongol 17cm - Kusen bebas geser, Daun ikut Kusen. V12 STRUKTUR + MEP - 25 RUANGAN + MEP - Denah Tetap Tampil + Mousepad + Koordinat As Tengah (30cm = 15+15, As 6m = X1 5.85 ke X2 6.15) + MM Blok 1cm=1m Skala 1:100 + Dinding Klik Langsung. V12 STRUKTUR + MEP - 25 RUANGAN + MEP 3D ARSITEKTUR ISOMETRIK: Dinding berdiri sesuai tinggi, koridor hanya tepian, ruang terbuka dinding tepian saja, pintu bolong, full lahan. V12 STRUKTUR + MEP - 25 RUANGAN + MEP FIX: Undo/Redo + Bersihkan Pintu beneran bersih + Gate Sync Denah<->Pagar + 3D Full Lahan + Dinding Tepian. V12 STRUKTUR + MEP - 25 RUANGAN + MEP PAGAR: Depan Y=0: Kolom X 0,1 (30x30 engsel las) - Gerbang 6m kotor Swing sepasang Besi Holo/Behel - Kolom X 6,2 (30x30) - Pagar 8m dinding 1,2m + railing 1,8m = 3m - Kolom kecil X 10 (13x13) - Kolom X 14,3 (30x30) - Dinding Bata Merah 3m - Kolom X 20,4 (30x30). Keliling 240m Bata Merah, tinggi rata 3m. Jarak kolom besar 4m. Kolom 30/25/20/13 custom, tinggi 1-6m ketik, jarak custom, undo/redo.")
    st.write("Gerbang selalu Besi Holo / Behel, engsel dilas ke behel dalam cor kolom. Titik Lampu + CCTV hanya tentukan titik + kabel. Klik pintu di 2D = auto ke Halaman Pintu, klik gerbang = auto ke Halaman Pagar + Gerbang.")

with tab_lantai:
    st.subheader("Lantai & Elevasi - FIX: Lantai sekarang tampil di Denah")
    st.info("Dulu lantai ke-save tapi di Denah tidak muncul. Sekarang di Streamlit ini, lantai + dinding + tinggi + dag + sloof langsung tampil di bawah nama ruangan di denah. Di HTML, setelah klik SIMPAN di halaman 4, balik ke halaman 1, langsung muncul tulisan Lantai di bawah nama ruangan.")
    col1, col2, col3 = st.columns(3)
    col1.write("**Lantai 2** - +3.40m")
    col1.write("Kantor / Lab / Ruang Bebas Atas - Plafon 3,4m")
    col1.write("Dag Cor 12-15cm - K225 - Besi D10 jarak 15cm")
    col2.write("**Lantai 1 - Dasar** - 0.00")
    col2.write("Produksi / Gudang - Plafon 3,4-6m")
    col2.write("Sloof 20x30cm - K225 - Besi 4x D12")
    col3.write("**Tinggi total** - 3,4m standar s/d 6m produksi")
    col3.write("Ruang Bebas 2 lantai = 6,8m total")
    col3.write("Cerobong 12m terpisah")
    st.write("**Jangan pakai plafon 2m untuk ruangan orang, honey.** 2m itu cuma buat gudang pendek / kolong. Ruangan orang minimal 3,4m, biar adem.")
    lantai = st.selectbox("Lantai", ["Keramik", "Granit", "Cor / Plester Semen+Pasir+Acian", "Tanah + Coneblock / Paving Block", "Cor Kasar - tidak licin"])
    elev = st.selectbox("Elevasi", ["Lantai 1 - Dasar 0.00", "Lantai 2 - +3.40m", "Lantai 2 - +2.00m (rendah, gudang saja)"])
    dag = st.number_input("Tebal Dag Cor Beton (cm) - Lantai 2", 10, 20, 12)
    sloof = st.text_input("Sloof - Lebar x Tinggi (cm)", "20x30")
    st.write(f"Dipilih: {lantai}, {elev}, Dag {dag}cm, Sloof {sloof}. Simpan per ruangan di HTML agar tampil di denah.")

with tab_inst:
    st.subheader("Instalasi - Jalur")
    st.markdown("**Ruang Bebas 2 Lantai → Generator:** Tabung Kettel 2x250L → Pipa Uap → Turbo 2800rpm → Alternator Truk 24V 2400-3000W → Panel DC → Produksi + Kantor.")
    st.markdown("**MEP 4 LAYER:** DC Kuning (Generator 24V Koridor X=6), PLN Merah (Meteran X=0/Y=10 -> ATS X0-6/Y22-26 -> X=10 & X=14), UAP Magenta (Ketel X0-6/Y22-26 + Dag X4-8/Y52-57 -> Utilitas X8-11/Y52-53 manifold -> Kuali Ø120cm), IPAL Hijau (PVC AW 8 inci X=12/13 Y52 -> Y92-100 Bak IPAL ekualisasi/aerasi/filtrasi). WC -> Septic terpisah, jangan campur IPAL kimia.")
    st.markdown("**KRITIS:** Waterglass -> Bak netralisasi pH/silikat dulu. Kimia -> Parit tahan asam + bak ekualisasi kimia dulu. Canting -> Wax trap dulu. Jarak tray PLN min. 30cm dari pipa uap.")
    st.markdown("**IPAL:** WC → Pipa PUP → Septic Tank → IPAL 8 inci → Air Bersih. Jangan campur got hujan 60x35cm.")
    if st.session_state.instalasis:
        st.dataframe(pd.DataFrame(st.session_state.instalasis), use_container_width=True)

with tab_atap:
    st.subheader("Atap - Baja Ringan Hollow C")
    st.info("Rangka: Hollow C 8cm x 3cm, Plat 0,8-1mm, Panjang 6m. Reng: Hollow Kecil 3-4cm, Panjang 6m.")
    st.write("Produksi / Gudang: Limas Memanjang. Kantor / Lab: Limas Segitiga. Jemuran Tertutup / Ruang Bebas: Flat / Dak Cor - bisa taruh tandon. Talang kiri-kanan ke Got 60x35cm. Anti petir di puncak + dekat cerobong 12m.")

with tab_daftar:
    st.subheader("Daftar Lengkap - Fungsi + Dinding + Tinggi + Lantai + Dag/Sloof + Isi + Pintu")
    rows = []
    for r in rooms:
        w = r["x2"]-r["x1"]; h = r["y2"]-r["y1"]
        pc = len([d for d in st.session_state.doors if d["ruang"]==r["nama"]])
        t = 0.60 if "60cm" in r.get("dinding","") else 0 if "Tanpa dinding sendiri" in r.get("dinding","") else 0.10 if "10cm" in r.get("dinding","") else 0.13 if "13cm" in r.get("dinding","") else 0.14 if "14cm" in r.get("dinding","") else 0
        bw = max(0, w - ((t if r["x1"]==0 else t/2) + (t if r["x2"]==20 else t/2)))
        bh = max(0, h - ((t if r["y1"]==0 else t/2) + (t if r["y2"]==100 else t/2)))
        m = MEP_BY_ROOM.get(r["nama"], {})
        rows.append({"Nama": r["nama"], "Level": r.get("level","dasar"), "X1": r["x1"], "X2": r["x2"], "Y1": r["y1"], "Y2": r["y2"], "Lebar As": w, "Panjang As": h, "Luas As_m2": w*h, "Lebar Bersih": round(bw,2), "Panjang Bersih": round(bh,2), "Luas Bersih_m2": round(bw*bh,2), "Fungsi": r.get("fungsi",""), "Dinding": r.get("dinding",""), "Tinggi_m": r.get("tinggi",3.4), "Kolom": m.get("kolom","30x30"), "Sloof_Balok": m.get("sloof_balok", r.get("sloof","-")), "DC_Generator": m.get("dc","-"), "PLN": m.get("pln","-"), "Pipa_Kettel_Uap": m.get("kettel","-"), "Mikro_CCTV": m.get("mikro_cctv","-"), "Pipa_8inci_IPAL": m.get("ipal","-"), "Lantai": r.get("lantai",""), "Elevasi": r.get("elevasi",""), "Dag": r.get("dag",""), "Sloof": r.get("sloof",""), "Isi": r.get("items",""), "Pintu": pc})
    df = pd.DataFrame(rows)
    st.dataframe(df, use_container_width=True)
    st.download_button("Download CSV Denah V12 STRUKTUR + MEP - 25 RUANGAN + MEP", df.to_csv(index=False), "denah-20x100-v10-fix.csv", "text/csv")
    st.download_button("Download JSON V12 STRUKTUR + MEP - 25 RUANGAN + MEP", json.dumps({"rooms": rooms, "doors": st.session_state.doors, "instalasis": st.session_state.instalasis}, indent=2), "denah-20x100-v10-fix.json", "application/json")
    st.subheader('TITLE BLOCK - BAKU V14 - Prototype Pabrik')
    st.write(f"**{TITLE_BLOCK['proyek']}** - {TITLE_BLOCK['lokasi']} - {TITLE_BLOCK['skala']}")
    st.write(f"{TITLE_BLOCK['digambar']} | {TITLE_BLOCK['diperiksa']} | {TITLE_BLOCK['disetujui']}")
    st.info(TITLE_BLOCK['catatan'])
    st.subheader('PERHITUNGAN STRUKTUR - SIGMA & LAMBDA - Kolom K225')
    st.write('Rumus: sigma = P / A, lambda = Lk / i, i = sqrt(I/A), I = b*h^3/12, Lk = 0.7 x L. Contoh beban: tributary 4x4m, q=800 kg/m2.')
    st.dataframe(pd.DataFrame(KOLOM_HITUNG).T, use_container_width=True)
    st.write('Artinya: sigma 16.4 kg/cm2 jauh di bawah izin 75 kg/cm2, kolom 30x30 aman. Lambda 31.5 < 50 = kolom pendek, tidak tekuk. Tower 680cm lambda 55 = sengkang rapat.')
    st.markdown("**Catatan:** Halaman Depan tanaman: 5 berbuah (Mangga, Rambutan, Jambu Air, Belimbing, Jeruk) + 3 berbunga (Bougenville, Melati, Kamboja) + Pucuk Merah. Total 9 jenis, honey. Parkir Motor: Tanah + Coneblock / Paving Block.")
