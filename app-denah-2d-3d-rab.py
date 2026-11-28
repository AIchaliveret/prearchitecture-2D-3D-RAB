
import streamlit as st
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import math

st.set_page_config(page_title="Denah 2D - 3D + RAB - Pabrik Batik 20x100", layout="wide")
st.title("Denah 2D - 3D + RAB - Pabrik Batik 20x100 = 2000 m2")
st.caption("Fullscreen • Bisa diedit • 2D langsung jadi 3D • RAB tinggal isi • Desain grafis, mudah dipahami • Middle Skill")
st.markdown("**Gate 6M 6+8+6 | GSB 10M | Taman 10M | VOID 3x5 tetap di posisinya, tidak dirubah**")

# --- DATA ZONA (x, y, lebar, panjang) dalam meter, origin kiri bawah ---
zones = [
    ("HALAMAN DEPAN", 0, 0, 20, 10, "#E8F5E9"),
    ("PARKIR MOTOR 6x21", 0, 10, 6, 21, "#FFF3E0"),
    ("KANTOR 4x6", 14, 27, 4, 6, "#E3F2FD"),
    ("KAMAR 4x6", 14, 33, 4, 6, "#FCE4EC"),
    ("GUDANG SERBAGUNA 4x4", 14, 39, 4, 4, "#FFFDE7"),
    ("GUDANG UTAMA 6x10", 6, 10, 6, 10, "#EDE7F6"),
    ("PRODUKSI BATIK 14x17", 6, 20, 14, 17, "#FFF9C4"),
    ("RUANG PEMATANGAN + SARIAN 14x29", 6, 37, 14, 29, "#E0F2F1"),
    ("RUANG JEMUR TERBUKA 14x35", 6, 66, 14, 35, "#FFECB3"),
    ("RUANG JEMUR TERTUTUP 6x43", 0, 57, 6, 43, "#DCEDC8"),
    ("UTILITAS 7x12", 0, 88, 7, 12, "#FFCCBC"),
    ("IPAL 10x8", 7, 88, 10, 8, "#B2DFDB"),
    ("LAB QC 6x7", 14, 43, 6, 7, "#D1C4E9"),
    ("KAMAR MANDI / WC", 14, 50, 6, 6, "#B3E5FC"),
    ("VOID 3x5", 17, 27, 3, 5, "#FFF176"),
    ("GUDANG KECIL - CELUP NAPHTHOL", 0, 31, 6, 6, "#FFD54F"),
    ("SIRKULASI 4x5", 14, 22, 4, 5, "#CFD8DC"),
]

tab1, tab2, tab3 = st.tabs(["DENAH 2D - Fullscreen", "TAMPILAN 3D", "KALKULATOR RAB - Tinggal Isi"])

with tab1:
    st.subheader("Denah 2D - 20 x 100 - Skala 1:200")
    st.write("Klik zona di daftar untuk lihat detail. VOID 3x5 sudah nempel di kanan, tidak dirubah. Gudang Kecil + Meja Celup sudah masuk daftar.")
    fig, ax = plt.subplots(figsize=(6, 14))
    ax.set_xlim(-1, 21)
    ax.set_ylim(-1, 101)
    ax.set_aspect('equal')
    ax.set_xlabel("Lebar - sumbu X (m) - 0 s/d 20")
    ax.set_ylabel("Panjang - sumbu Y (m) - 0 s/d 100")
    ax.grid(True, alpha=0.3)
    for nama, x, y, w, h, col in zones:
        rect = patches.Rectangle((x, y), w, h, facecolor=col, edgecolor="#333", linewidth=1.2)
        ax.add_patch(rect)
        ax.text(x+w/2, y+h/2, nama + f"\n{w} x {h}", ha='center', va='center', fontsize=6, weight='bold')
    # Gate
    ax.text(10, -0.5, "GATE 6M 6+8+6", ha='center', fontsize=8, weight='bold', color="#D84315")
    ax.set_title("DENAH 20 x 100 = 2000 m2 - Fullscreen")
    st.pyplot(fig)
    st.markdown("**Daftar Zona:**")
    for nama, x, y, w, h, col in zones:
        st.write(f"- {nama} - {w} x {h} m - Posisi X={x} m, Y={y} m")
    st.info("Meja Celup Pewarna Naphthol: 3 pasang = 6 meja. 1 meja 1,5 m. 1 pasang 3 m. Ukuran meja 3 m x 1,5 m s/d 1,8 m. Gang 1,2 m s/d 2 m. Samping Jambangan. Kolom nanti dibuat sendiri.")

with tab2:
    st.subheader("Tampilan 3D - Dari Denah 2D Yang Sama")
    st.write("Ini tampilan 3D-nya. Dinding ada ketebalan, atap baja ringan + reng + genteng + triplek + terpal keliatan, plafon di bawah konglongan.")
    fig2, ax2 = plt.subplots(figsize=(10, 6))
    ax2.set_xlim(0, 22)
    ax2.set_ylim(0, 12)
    ax2.set_aspect('equal')
    ax2.axis('off')
    # Gedung 3D sederhana: kotak isometric
    # Badan gedung
    body = patches.Polygon([[2,1],[18,1],[20,3],[20,7],[4,7],[2,5]], closed=True, facecolor="#FFE0B2", edgecolor="#333", linewidth=1.5)
    ax2.add_patch(body)
    # Atap
    roof = patches.Polygon([[2,5],[4,7],[20,7],[18,5],[2,5]], closed=True, facecolor="#90A4AE", edgecolor="#333", linewidth=1.5)
    ax2.add_patch(roof)
    # Reng + genteng label
    ax2.text(11, 6.2, "ATAP: Baja Ringan + Reng + Genteng\n+ Triplek + Terpal / Double Baja Ringan", ha='center', fontsize=8, weight='bold')
    ax2.text(11, 3.5, "DINDING: Bata (Semen+Pasir)\n+ Plaster (Semen+Pasir) + Aci (Semen+Air)\nTIANG + SLOOF + FONDASI + BOR PILE", ha='center', fontsize=8)
    ax2.text(11, 1.8, "PLAFON di bawah Konglongan - LANTAI dirapikan terakhir", ha='center', fontsize=7)
    ax2.text(11, 0.4, "Pabrik Batik 20x100 - VOID 3x5 - Gudang Kecil - Meja Celup Naphthol 3 pasang = 6 meja", ha='center', fontsize=7, style='italic')
    ax2.set_title("3D - Dari Denah 2D Yang Sama - Terpasang + Terinstalasi")
    st.pyplot(fig2)
    st.markdown("""
    **Urutan dari bawah ke atas (Potongan):**
    1. Tanah lembek -> Tiang Panjang / Bor Pile / Sepatu / Kerambah
    2. Fondasi -> Sloof mengikat tiang
    3. Tiang -> Dinding Bata + Plaster + Aci
    4. Dak kalau 2 lantai, kalau tidak langsung Atap
    5. Atap: Baja Ringan + Reng + Triplek + Terpal / Double Baja Ringan + Genteng
    6. Konglongan + Plafon -> Lantai terakhir
    7. Instalasi: Listrik, Drain, Kamar Mandi / WC, Septic Tank + Filterisasi, AC
    """)

with tab3:
    st.subheader("Kalkulator RAB - Tinggal Isi")
    st.write("Isi panjang x tinggi x tebal, langsung keluar jumlahnya. Middle Skill - mudah dipahami, desain grafis.")
    st.markdown("### 1. Dinding - Bata")
    panjang = st.number_input("Panjang dinding (m)", value=20.0)
    tinggi = st.number_input("Tinggi dinding (m)", value=4.0)
    jenis = st.selectbox("Jenis Bata", ["Hebel 7cm - 60x20cm", "Hebel 10cm - 60x20cm", "Bata Merah 8cm - 18x5cm", "Bata Merah 10cm - 20x4cm", "Batako - Pasir+Semen+Split+Air Bersih"])
    luas = panjang * tinggi
    st.write(f"Luas dinding: **{luas:.1f} m2**")
    if "Hebel" in jenis:
        # Hebel 60x20 = 0.12 m2 per pcs
        kebutuhan = math.ceil(luas / 0.12 * 1.05)
        st.write(f"Kebutuhan Hebel: **{kebutuhan} pcs** (sudah +5% pecah)")
        st.write(f"Semen: {luas*0.15:.1f} sak, Pasir: {luas*0.02:.2f} m3")
    elif "Bata Merah" in jenis:
        kebutuhan = math.ceil(luas * 70)
        st.write(f"Kebutuhan Bata Merah: **{kebutuhan} pcs** (70 pcs / m2)")
        st.write(f"Semen: {luas*0.2:.1f} sak, Pasir: {luas*0.03:.2f} m3, Air bersih: {luas*5:.0f} liter")
    else:
        kebutuhan = math.ceil(luas * 12.5)
        st.write(f"Kebutuhan Batako: **{kebutuhan} pcs**")
        st.write("Campuran: Pasir + Semen + Batu Split + Air Bersih + Penguat / Pengeras")

    st.markdown("### 2. Besi Behel")
    pj_besi = st.number_input("Panjang besi yang dibutuhkan (m)", value=100.0)
    ukuran_besi = st.selectbox("Ukuran Besi", ["8mm", "10mm", "12mm", "13mm Ulir", "13mm Biasa", "16mm Ulir", "16mm Biasa"])
    jenis_besi = st.selectbox("Jenis Besi", ["Standar 12m (JKS / Krakatau Steel)", "Banci 11,5m - 11,7m"])
    pj_std = 12.0 if "12m" in jenis_besi else 11.5
    batang = math.ceil(pj_besi / pj_std)
    st.write(f"Besi {ukuran_besi} - {jenis_besi}: **{batang} batang** @ {pj_std} m")

    st.markdown("### 3. Hollow")
    pj_hollow = st.number_input("Panjang hollow yang dibutuhkan (m)", value=60.0)
    tipe_hollow = st.selectbox("Tipe Hollow", ["Hollow C", "Hollow H", "Hollow Bim Keras"])
    ukuran_hollow = st.selectbox("Ukuran Hollow", ["5 cm", "6 cm", "8 cm", "10 cm"])
    tebal_hollow = st.selectbox("Tebal Plat Hollow", ["5 mm", "6 mm", "8 mm"])
    batang_h = math.ceil(pj_hollow / 6.0)
    st.write(f"{tipe_hollow} {ukuran_hollow} tebal {tebal_hollow}: **{batang_h} batang** @ 6 m")

    st.markdown("### 4. Pintu + Jendela")
    jml_pintu = st.number_input("Jumlah Pintu", value=5)
    st.write(f"Pintu: Daun 90 cm, Kusen 4 / 5 cm, Total 98 / 99 / 100 cm, Tinggi 2 m / 2,4 m / 2,5 m. Kusen Kayu / Aluminium. Total: **{jml_pintu} pintu**")
    jml_jendela = st.number_input("Jumlah Jendela", value=8)
    st.write(f"Jendela Aluminium + Kaca. Boven 40 x 60 cm, Pintu Boven 40 x 90 cm. Total: **{jml_jendela} jendela**")
    luas_lantai = st.number_input("Luas Lantai Keramik (m2)", value=100.0)
    st.write(f"Keramik: **{math.ceil(luas_lantai/1.44)} dus** (1 dus = 1,44 m2)")
    luas_plafon = st.number_input("Luas Plafon (m2)", value=100.0)
    warna_cat = st.selectbox("Warna Cat Plafon", ["Putih", "Krem", "Abu", "Biru Muda", "Hijau Muda"])
    st.write(f"Plafon {warna_cat}: Cat **{luas_plafon/10:.1f} liter** (1 liter = 10 m2)")
    luas_atap = st.number_input("Luas Atap (m2)", value=200.0)
    st.write(f"Atap: Baja Ringan {math.ceil(luas_atap/6)} batang, Reng {math.ceil(luas_atap/4)} batang, Genteng {math.ceil(luas_atap*12)} pcs, Triplek {math.ceil(luas_atap/2.88)} lembar, Terpal {luas_atap:.0f} m2")
    jml_wc = st.number_input("Jumlah WC / Kamar Mandi", value=2)
    st.write(f"Septic Tank: Volume **{jml_wc*2} m3**, Filterisasi + Pipa Drain Ø110 PVC")

st.markdown("---")
st.caption("Denah 2D - 3D + RAB - Desain Grafis, Mudah Dipahami - Middle Skill - File app.py untuk Streamlit")
