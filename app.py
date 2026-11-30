# app.py - Denah Kerja 20x100 - X ke X / Y ke Y - 6 Halaman
# Jalankan: streamlit run app.py
# Patokan: X 0-20 (Lebar), Y 0-100 (Panjang). Koordinat ditulis X1-X2 / Y1-Y2.
import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import json

st.set_page_config(page_title="Denah 20x100 - X ke X / Y ke Y - 6 Halaman", layout="wide")
st.title("DENAH KERJA - 20 x 100 = 2000m2 - X ke X / Y ke Y")
st.caption("X ke X = Lebar 0-20 (akses jalan di depan). Y ke Y = Panjang 0-100 (depan ke belakang). Lebar = X2-X1, Panjang = Y2-Y1, otomatis.")

DEFAULTS = [
    {"nama": "Halaman Depan (Carpark+Taman)", "x1": 0, "x2": 20, "y1": 0, "y2": 10, "warna": "#9ca3af", "ket": "Gate 8M [6+8+6]"},
    {"nama": "Parkir Motor", "x1": 0, "x2": 6, "y1": 10, "y2": 31, "warna": "#2ecc71", "ket": "6x21 = 126m2"},
    {"nama": "Ruang Koridor & Storage", "x1": 6, "x2": 10, "y1": 10, "y2": 31, "warna": "#ffcc00", "ket": "4x21 = 84m2"},
    {"nama": "Ruang Kantor", "x1": 10, "x2": 14, "y1": 10, "y2": 16, "warna": "#3a86ff", "ket": "4x6 = 24m2"},
    {"nama": "Ruang Kamar", "x1": 14, "x2": 18, "y1": 10, "y2": 16, "warna": "#3a86ff", "ket": "4x6 = 24m2"},
    {"nama": "Gudang Serba Guna", "x1": 10, "x2": 14, "y1": 16, "y2": 20, "warna": "#ffcc00", "ket": "4x4 = 16m2"},
    {"nama": "Garasi & Access Loading", "x1": 0, "x2": 6, "y1": 31, "y2": 37, "warna": "#2ecc71", "ket": "6x6 = 36m2"},
    {"nama": "Gudang Utama", "x1": 6, "x2": 12, "y1": 31, "y2": 41, "warna": "#ffcc00", "ket": "6x10 = 60m2"},
    {"nama": "Ruang Proses Canting", "x1": 12, "x2": 18, "y1": 31, "y2": 60, "warna": "#00e5ff", "ket": "6x29 = 174m2 - Sarian 1"},
    {"nama": "Produksi Batik", "x1": 0, "x2": 14, "y1": 60, "y2": 77, "warna": "#00e5ff", "ket": "14x17 = 280m2 - Giant Furnace 2x Kuali 120cm"},
    {"nama": "Medium Furnace", "x1": 14, "x2": 20, "y1": 60, "y2": 69, "warna": "#ff6b35", "ket": "6x9 = 45m2"},
    {"nama": "Ruang Jemur Terbuka", "x1": 0, "x2": 14, "y1": 77, "y2": 100, "warna": "#2ecc71", "ket": "Bagian 14x35 = 490m2 - Pagar 1,5m"},
    {"nama": "Ruang Jemur Tertutup", "x1": 14, "x2": 20, "y1": 77, "y2": 100, "warna": "#2ecc71", "ket": "Bagian 6x43 = 258m2"},
    {"nama": "Utilitas", "x1": 12, "x2": 19, "y1": 77, "y2": 89, "warna": "#ff6b35", "ket": "7x12 = 84m2 - Catalyst Tube 38 H200 staggered 36cm"},
]
DEFAULT_DOORS = [
    {"ruang": "Ruang Kantor", "dinding": "Depan (Y1)", "jenis": "Pintu Utama", "kusenMat": "Kayu", "daunMat": "Kayu", "lebarCm": 120, "tinggiCm": 240, "kusenLebar": 14, "bukaan": "Ayun (Swing)"},
    {"ruang": "Ruang Kamar", "dinding": "Depan (Y1)", "jenis": "Pintu Kamar", "kusenMat": "Kayu", "daunMat": "Kayu", "lebarCm": 90, "tinggiCm": 210, "kusenLebar": 13, "bukaan": "Ayun (Swing)"},
    {"ruang": "Garasi & Access Loading", "dinding": "Depan (Y1)", "jenis": "Pintu Garasi", "kusenMat": "Aluminium", "daunMat": "Aluminium", "lebarCm": 400, "tinggiCm": 240, "kusenLebar": 14, "bukaan": "Rolling"},
    {"ruang": "Produksi Batik", "dinding": "Kiri (X1)", "jenis": "Jendela", "kusenMat": "Aluminium", "daunMat": "Kaca + Aluminium", "lebarCm": 120, "tinggiCm": 150, "kusenLebar": 13, "bukaan": "Geser (Sliding)"},
]

if "rooms" not in st.session_state:
    st.session_state.rooms = [dict(r) for r in DEFAULTS]
if "doors" not in st.session_state:
    st.session_state.doors = [dict(d) for d in DEFAULT_DOORS]
if "instalasis" not in st.session_state:
    st.session_state.instalasis = [
        {"jenis": "IPAL - Pipa 8 inci (20,32cm)", "dari": "Produksi", "ke": "IPAL", "dia": "8 inci", "ket": "Di belakang"},
        {"jenis": "Listrik DC - Generator Turbo + Alternator", "dari": "Utilitas", "ke": "Kantor + Produksi", "dia": "24V DC", "ket": "2400-3000W"},
        {"jenis": "Got / Selokan Tadah Hujan - 60 x 35cm", "dari": "Atap Depan", "ke": "Resapan Belakang", "dia": "60 x 35cm", "ket": "Kiri-kanan bangunan"},
        {"jenis": "Septic Tank", "dari": "WC / Kamar Mandi", "ke": "IPAL", "dia": "Pipa PUP", "ket": "Di belakang, jauh dari air bersih"},
    ]

rooms = st.session_state.rooms
total = sum((r["x2"]-r["x1"])*(r["y2"]-r["y1"]) for r in rooms) if rooms else 0
c1, c2, c3 = st.columns(3)
c1.metric("Lahan", "2000 m2", "20 x 100")
c2.metric("Total terdaftar", f"{total:.0f} m2", f"{len(rooms)} ruangan")
c3.metric("Pintu / Jendela", f"{len(st.session_state.doors)}", "Kusen 4 x 13-14cm, Daun 4cm")

tab_denah, tab_pintu, tab_pagar, tab_lantai, tab_inst, tab_atap, tab_daftar = st.tabs([
    "1 DENAH - X ke X / Y ke Y",
    "2 PINTU & JENDELA",
    "3 PAGAR & GERBANG",
    "4 LANTAI & ELEVASI",
    "5 INSTALASI",
    "6 ATAP",
    "7 DAFTAR & SAVE",
])

with tab_denah:
    st.subheader("Buat ruangan - tinggal ketik X1-X2 / Y1-Y2")
    st.info("Contoh sayang: Canting = X 0-6 , Y 31-60. Lebar = 6m, Panjang = 29m. Otomatis kehitung.")
    with st.sidebar:
        st.header("1 - Buat Ruangan")
        nama = st.text_input("Nama ruangan", "Ruang Baru")
        cc1, cc2 = st.columns(2)
        with cc1:
            x1 = st.number_input("X1 - mulai Lebar", 0.0, 20.0, 0.0, 0.5)
            x2 = st.number_input("X2 - sampai Lebar", 0.0, 20.0, 6.0, 0.5)
        with cc2:
            y1 = st.number_input("Y1 - mulai Panjang", 0.0, 100.0, 10.0, 0.5)
            y2 = st.number_input("Y2 - sampai Panjang", 0.0, 100.0, 31.0, 0.5)
        st.write(f"Lebar: {x2-x1:.1f}m x Panjang: {y2-y1:.1f}m = {(x2-x1)*(y2-y1):.0f}m2")
        warna = st.color_picker("Warna", "#00e5ff")
        ket = st.text_area("Keterangan", "")
        if st.button("TAMBAH RUANGAN", type="primary", use_container_width=True):
            if x2 <= x1 or y2 <= y1:
                st.error("X2 harus lebih besar dari X1, Y2 lebih besar dari Y1 ya sayang.")
            else:
                st.session_state.rooms.append({"nama": nama, "x1": x1, "x2": x2, "y1": y1, "y2": y2, "warna": warna, "ket": ket})
                st.success(f"Ditambah ya sayang: {nama} X {x1}-{x2} Y {y1}-{y2}")
                st.rerun()
        if st.button("Muat Denah Awal", use_container_width=True):
            st.session_state.rooms = [dict(r) for r in DEFAULTS]
            st.rerun()
        if st.button("Kosongkan", use_container_width=True):
            st.session_state.rooms = []
            st.rerun()
    fig, ax = plt.subplots(figsize=(6, 12))
    ax.set_xlim(-1, 21); ax.set_ylim(102, -2)
    ax.set_xlabel("X - LEBAR 0 ke 20"); ax.set_ylabel("Y - PANJANG 0 depan ke 100 belakang")
    ax.set_xticks(range(0, 21, 2)); ax.set_yticks(range(0, 101, 10)); ax.grid(True, alpha=0.3)
    ax.add_patch(patches.Rectangle((0, 0), 20, 100, fill=False, edgecolor="black", linewidth=2))
    ax.add_patch(patches.Rectangle((6, -1.5), 8, 1.5, facecolor="#ffcc00", edgecolor="black"))
    ax.text(10, -0.8, "GATE 8M [6+8+6]", ha="center", va="center", fontsize=8, weight="bold")
    for r in rooms:
        w = r["x2"]-r["x1"]; h = r["y2"]-r["y1"]
        out = r["x2"] > 20 or r["y2"] > 100
        ax.add_patch(patches.Rectangle((r["x1"], r["y1"]), w, h, facecolor=r["warna"], alpha=0.35, edgecolor="red" if out else r["warna"], linewidth=1.5))
        ax.text(r["x1"]+0.2, r["y1"]+0.8, r["nama"], fontsize=7, weight="bold", va="top")
        ax.text(r["x1"]+0.2, r["y1"]+1.8, f"X {r['x1']}-{r['x2']} Y {r['y1']}-{r['y2']} = {w*h:.0f}m2", fontsize=6, va="top")
    st.pyplot(fig)
    st.caption("Saran penempatan: Depan Y 0-10 Halaman+Gate, Y 10-31 Parkir+Kantor, Y 31-60 Garasi+Gudang+Canting, Y 60-77 Produksi+Utilitas, Y 77-100 Jemuran+Lab+IPAL di ujung belakang.")

with tab_pintu:
    st.subheader("Pintu & Jendela & Boven - Kusen 4cm x 13-14cm, Daun 4cm")
    st.info("Standar sayang: Pintu 90-120cm x 200-240cm. Garasi 300-600cm x 240-300cm. Boven 40-60cm di atas pintu untuk sirkulasi.")
    c1, c2 = st.columns(2)
    with c1:
        ruang = st.selectbox("Pilih ruangan", [r["nama"] for r in rooms] or ["-"])
        dinding = st.selectbox("Dinding mana?", ["Depan (Y1)", "Belakang (Y2)", "Kiri (X1)", "Kanan (X2)"])
        jenis = st.selectbox("Jenis", ["Pintu Utama", "Pintu Kamar", "Pintu Garasi", "Jendela", "Boven (ventilasi atas)"])
    with c2:
        lebar = st.number_input("Lebar (cm)", 40, 600, 90)
        tinggi = st.number_input("Tinggi (cm)", 40, 300, 210)
        kusenMat = st.selectbox("Kusen / Rangka", ["Kayu", "Aluminium"])
        daunMat = st.selectbox("Daun Pintu", ["Kayu", "Aluminium", "Kaca + Aluminium"])
        kusenLebar = st.selectbox("Kusen Lebar (cm)", [13, 14])
        bukaan = st.selectbox("Bukaan", ["Ayun (Swing)", "Geser (Sliding)", "Rolling"])
    if st.button("TAMBAH PINTU / JENDELA"):
        st.session_state.doors.append({"ruang": ruang, "dinding": dinding, "jenis": jenis, "kusenMat": kusenMat, "daunMat": daunMat, "lebarCm": lebar, "tinggiCm": tinggi, "kusenLebar": kusenLebar, "bukaan": bukaan})
        st.success(f"Ditambah ya sayang: {jenis} {lebar}x{tinggi} di {ruang}")
        st.rerun()
    if st.session_state.doors:
        df = pd.DataFrame(st.session_state.doors)
        st.dataframe(df, use_container_width=True)

with tab_pagar:
    st.subheader("Pagar & Gerbang & Kolom Cor")
    st.info("Gerbang 8M [6+8+6] di depan Y=0. Kolom cor: Semen + Batu Split + Pasir + Besi. Lebar 13-50cm, Tebal 13cm, Tinggi 3,4-6m ikut elevasi. Jarak antar kolom 2-5m, saran 3m.")
    col1, col2, col3, col4 = st.columns(4)
    k_lebar = col1.number_input("Kolom Lebar (cm) 13-50", 13, 50, 30)
    k_tebal = col2.number_input("Kolom Tebal (cm)", 13, 50, 13)
    k_tinggi = col3.number_input("Kolom Tinggi (m) 3,4-6", 3.4, 6.0, 4.0, 0.1)
    k_jarak = col4.number_input("Jarak Antar Kolom (m)", 2.0, 5.0, 3.0, 0.5)
    g_jenis = st.selectbox("Jenis Gerbang", ["Ayun (Swing) - 2 daun", "Geser (Sliding)", "Rolling"])
    g_mat = st.selectbox("Material Gerbang", ["Besi Hollow + Plat", "Kayu + Besi", "Aluminium"])
    st.write(f"Contoh: Kolom depan lebih besar 40-50cm, tinggi 4-5m karena nahan gerbang. Kolom samping/belakang 13-20cm, 3,4m cukup. Gerbang: {g_jenis}, {g_mat}, Lebar 8M.")
    st.caption("Pagar relling di antara kolom, di keliling lahan, bukan di dalam ruangan.")

with tab_lantai:
    st.subheader("Lantai & Dinding & Elevasi")
    st.info("Produksi / Canting: Cor Plester Semen+Pasir+Acian (Semen+Air) - tahan panas, gampang dibersihkan. Kantor / Lab: Keramik / Granit. Jemuran: Cor kasar tidak licin.")
    col1, col2, col3 = st.columns(3)
    col1.write("**Lantai 2** - +3.40m s/d +4.00m")
    col1.write("Kantor / Lab / Server - Plafon 3,4m")
    col2.write("**Lantai 1 - Dasar** - 0.00")
    col2.write("Produksi / Gudang / Jemuran - Plafon 3,4-6m")
    col3.write("**Tinggi total** - 3,4m standar s/d 6m produksi")
    col3.write("Cerobong 12m terpisah")
    lantai = st.selectbox("Lantai untuk ruangan yang dipilih", ["Keramik", "Granit", "Cor / Plester Semen + Pasir + Acian (Semen + Air)", "Flooring Kayu"])
    warna_d = st.color_picker("Warna Dinding", "#f5f0e6")
    elev = st.selectbox("Elevasi", ["Lantai 1 - Dasar 0.00", "Lantai 2 - +3.40m", "Lantai 2 - +4.00m"])
    st.write(f"Dipilih: {lantai}, Warna {warna_d}, {elev}. Simpan per ruangan di Denah kalau mau - di Streamlit ini jadi catatan di Daftar.")

with tab_inst:
    st.subheader("Instalasi - Jalur, bukan ruangan")
    st.markdown("**1. Air Panas + DC:** Tabung A 250L COLD 3/5 -> Tabung B 250L HOT 4/5 -> Turbo 2800rpm -> Alternator Truk 24V 2400-3000W DC")
    st.markdown("**2. PLN:** PLN -> ATS -> Panel DC -> Lampu DC + Stop Kontak DC. Kalau turbin habis, otomatis pindah PLN.")
    st.markdown("**3. IPAL + Drain:** WC / Kamar Mandi -> Pipa PUP -> Septic Tank -> IPAL 8 inci -> Air Bersih. Jangan campur dengan got hujan.")
    st.markdown("**4. Got Hujan:** Atap -> Talang -> Got Kiri-Kanan 60 x 35cm -> Resapan. Air hujan tidak masuk septic tank.")
    jenis = st.selectbox("Jenis Instalasi", ["IPAL - Pipa 8 inci (20,32cm)", "Listrik PLN", "Listrik DC - Generator Turbo + Alternator", "Pipa Air Panas - Kettel Tabung", "Drain WC / Kamar Mandi / Jamban", "Septic Tank", "Pipa PUP - Kotoran Manusia", "Got / Selokan Tadah Hujan - 60 x 35cm", "Pipa Air Bersih - PEX Biru"])
    dari = st.text_input("Dari", "Produksi")
    ke = st.text_input("Ke", "IPAL")
    dia = st.text_input("Diameter / Ukuran", "8 inci / 60 x 35cm")
    if st.button("TAMBAH INSTALASI"):
        st.session_state.instalasis.append({"jenis": jenis, "dari": dari, "ke": ke, "dia": dia, "ket": ""})
        st.rerun()
    if st.session_state.instalasis:
        st.dataframe(pd.DataFrame(st.session_state.instalasis), use_container_width=True)

with tab_atap:
    st.subheader("Atap - Baja Ringan Hollow C")
    st.info("Rangka: Hollow C 8cm x 3cm, Plat 0,8-1mm, Panjang 6m. Reng: Hollow Kecil 3-4cm, Panjang 6m. Jangan pakai hollow tipis untuk bentang lebar - melendut.")
    bentuk = st.selectbox("Bentuk Atap", ["Limas Segitiga", "Limas Memanjang", "Flat / Dak Cor"])
    rangka = st.selectbox("Rangka Hollow C", ["Hollow C 8cm x 3cm - Plat 0,8mm - Panjang 6m", "Hollow C 8cm x 3cm - Plat 1mm - Panjang 6m"])
    reng = st.selectbox("Reng Hollow Kecil", ["Hollow Kecil 3cm - Panjang 6m", "Hollow Kecil 4cm - Panjang 6m"])
    penutup = st.selectbox("Penutup", ["Solar Guard", "Genteng", "Spandek / Baja Ringan"])
    talang = st.selectbox("Talang Hujan", ["Talang Kiri-Kanan", "Dak Cor + Talang", "Talang Keliling"])
    petir = st.selectbox("Anti Petir", ["Ya - 1 titik di puncak", "Ya - 2 titik (depan + belakang)", "Tidak"])
    st.write(f"Dipilih: {bentuk}, {rangka}, {reng}, {penutup}, {talang}, {petir}")
    st.caption("Saran: Produksi / Gudang = Limas Memanjang (air lari ke kiri-kanan, tidak genang). Kantor / Lab = Limas Segitiga. Jemuran Tertutup / Utilitas = Flat / Dak Cor (bisa taruh tandon). Talang selalu kiri-kanan ke Got 60x35cm. Anti petir wajib di puncak + dekat cerobong 12m.")

with tab_daftar:
    st.subheader("Daftar Lengkap - X ke X / Y ke Y")
    rows = []
    for r in rooms:
        w = r["x2"]-r["x1"]; h = r["y2"]-r["y1"]
        rows.append({"Nama": r["nama"], "X1": r["x1"], "X2": r["x2"], "Y1": r["y1"], "Y2": r["y2"], "Lebar": w, "Panjang": h, "Luas_m2": w*h, "Keterangan": r.get("ket", "")})
    df = pd.DataFrame(rows)
    st.dataframe(df, use_container_width=True)
    st.download_button("Download CSV Denah", df.to_csv(index=False), "denah-20x100-v3.csv", "text/csv")
    st.download_button("Download JSON Semua", json.dumps({"rooms": rooms, "doors": st.session_state.doors, "instalasis": st.session_state.instalasis}, indent=2), "denah-20x100-v3.json", "application/json")
    st.markdown("**Urutan kerja simple:** 1 Denah dulu, 2 Pintu nempel ke Denah, 3 Pagar di keliling, 4 Lantai per ruangan, 5 Instalasi sebagai jalur, 6 Atap paling terakhir. Kalau 1 halaman beres baru pindah, tidak numpuk.")
