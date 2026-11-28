# Denah 2D - 3D + RAB - Pabrik Batik 20x100 - GitHub = Streamlit, zona sama, koordinat sama
# X = Lebar Kiri-Kanan 0-20 cm | Y = Panjang Depan-Belakang 0-100 cm | Skala 1:100, 1 cm = 1 m
# Contoh: Kantor X 10 Y 10 Lebar 4 Panjang 6 -> X 10-14 Y 10-16 | Garasi X 14 Y 10 -> habis Y 16 | VOID X 17 Y 26
# KESIMPULAN: Klik Kiri = Enter/Pilih, Klik Kanan di GitHub = Menu Kita, di Streamlit diganti tombol (Streamlit tidak bisa tangkap klik kanan)
import streamlit as st, matplotlib.pyplot as plt, matplotlib.patches as patches, math
st.set_page_config(page_title="Denah 2D - GitHub = Streamlit - 20x100", layout="wide")
st.title("Denah 2D - 3D + RAB - Pabrik Batik 20x100 = 2000 m2")
st.caption("GitHub = Streamlit, zona sama, koordinat sama | X = Lebar 0-20 | Y = Panjang 0-100 | Skala 1:100, 1 cm = 1 m | Kertas Blok: cm tebal, mm tipis")
st.markdown("**Gate 6M 6+8+6 | GSB 10M (Y 0-10) | VOID 3x5 tetap X 17 Y 26 | Klik Kiri = Pilih | Di Streamlit, Klik Kanan diganti tombol**")

zones = [
    ("HALAMAN DEPAN 20 x 10", 0, 0, 20, 10, "#E8F5E9"),
    ("PARKIR MOTOR 6 x 21", 0, 10, 6, 21, "#FFF3E0"),
    ("KORIDOR 4 x 21", 6, 10, 4, 21, "#E0E7FF"),
    ("KANTOR 4 x 6", 10, 10, 4, 6, "#E3F2FD"),
    ("GARASI 6 x 6", 14, 10, 6, 6, "#FFF3E0"),
    ("KAMAR 4 x 6", 10, 16, 4, 6, "#FCE4EC"),
    ("GUDANG UTAMA 6 x 10", 14, 16, 6, 10, "#EDE7F6"),
    ("GUDANG SERBAGUNA 4 x 4", 10, 22, 4, 4, "#FFFDE7"),
    ("SIRKULASI 4 x 5", 10, 26, 4, 5, "#CFD8DC"),
    ("AKS 3 x 5", 14, 26, 3, 5, "#E2E8F0"),
    ("VOID 3 x 5", 17, 26, 3, 5, "#FFF176"),
    ("GUDANG KECIL - CELUP NAPHTHOL", 0, 31, 6, 6, "#FFD54F"),
    ("RUANG PROSES CANTING 6 x 23", 0, 37, 6, 23, "#FFCCBC"),
    ("RUANG KERJA PABRIK - FLEKSIBEL 14 x 29", 6, 31, 14, 29, "#FFF9C4"),
    ("RUANG JEMUR TERBUKA - PELANGI 20 x 25", 0, 60, 20, 25, "#FFECB3"),
    ("UTILITAS 7 x 15", 0, 85, 7, 15, "#FFCCBC"),
    ("IPAL 7 x 15", 7, 85, 7, 15, "#B2DFDB"),
    ("LAB QC 6 x 15 + KAMAR MANDI / WC", 14, 85, 6, 15, "#D1C4E9"),
]
tab1, tab2, tab3 = st.tabs(["DENAH 2D - Sama dengan GitHub", "TAMPILAN 3D", "KALKULATOR RAB"])
with tab1:
    st.subheader("Denah 2D - 20 x 100 - Sama Persis dengan GitHub - Tidak Kegedean Lagi")
    st.write("Dulu figsize 6x16 bikin gambar 2 layar, cuma HALAMAN DEPAN yang kelihatan. Sekarang figsize 5x8, semua zona kelihatan dalam 1 layar, sama seperti GitHub yang tinggi 1000px.")
    st.write("X = Lebar Kiri (0) -> Kanan (20). Y = Panjang Depan/Atas (0) -> Belakang/Bawah (100). Contoh: Kantor X 10-14, Y 10-16. Garasi X 14-20, Y 10-16, habis Y 16. VOID X 17-20, Y 26-31.")
    st.markdown("### Tambah Zona Baru - Isi Koordinat X,Y, Lebar, Panjang - Sama seperti GitHub")
    c1,c2,c3,c4,c5 = st.columns(5)
    with c1: nama_baru = st.text_input("Nama Zona Baru", value="VOID")
    with c2: x_baru = st.number_input("X - Lebar (cm)", value=17, min_value=0, max_value=20)
    with c3: y_baru = st.number_input("Y - Panjang (cm)", value=26, min_value=0, max_value=100)
    with c4: lebar_baru = st.number_input("Lebar (cm = m)", value=3, min_value=1, max_value=20)
    with c5: panjang_baru = st.number_input("Panjang (cm = m)", value=5, min_value=1, max_value=100)
    if st.button("➕ Tambah Langsung (Enter) - Nempel di X,Y yang diketik", type="primary"):
        st.success(f"{nama_baru} SUDAH NEMPEL di X {x_baru}-{x_baru+lebar_baru}, Y {y_baru}-{y_baru+panjang_baru} - {lebar_baru} x {panjang_baru} m - Luas {lebar_baru*panjang_baru} m2")
        zones.append((f"{nama_baru} {lebar_baru} x {panjang_baru}", x_baru, y_baru, lebar_baru, panjang_baru, "#FEF08A"))
    # Gambar denah - figsize diperkecil biar 1 layar, sama seperti GitHub
    fig, ax = plt.subplots(figsize=(5, 8))
    ax.set_xlim(-1, 21); ax.set_ylim(101, -1)
    ax.set_xlabel("X = Lebar Kiri -> Kanan (cm = m) 0-20"); ax.set_ylabel("Y = Panjang Depan (0) -> Belakang (100)")
    ax.set_xticks(range(0,21,2)); ax.set_yticks(range(0,101,10))
    ax.grid(True, which='major', alpha=0.6, linewidth=1.0)
    ax.minorticks_on(); ax.grid(True, which='minor', alpha=0.25, linewidth=0.4)
    for nama, x, y, w, h, col in zones:
        rect = patches.Rectangle((x, y), w, h, facecolor=col, edgecolor="#333", linewidth=1.2); ax.add_patch(rect)
        # Teks kecil biar muat, sama seperti GitHub
        ax.text(x+w/2, y+h/2, f"{nama}\nX {x}-{x+w}, Y {y}-{y+h}\n{w} x {h} m", ha='center', va='center', fontsize=6, weight='bold')
    ax.set_title("DENAH 20 x 100 = 2000 m2 - X=Lebar, Y=Panjang - Skala 1:100", fontsize=10)
    st.pyplot(fig, use_container_width=True)
    st.markdown("**Daftar Zona + Koordinatnya - Sama dengan GitHub:**")
    pilihan = st.selectbox("Pilih Zona - Klik Kiri = Pilih (Enter)", [z[0] for z in zones])
    for nama, x, y, w, h, col in zones:
        tanda = "▶ " if nama==pilihan else ""
        st.write(f"{tanda}**{nama}** - X {x}-{x+w}, Y {y}-{y+h} - **{w} x {h} m - Luas {w*h} m2**")
        if nama==pilihan:
            st.info(f"Zona Terpilih: {nama} - X {x} sampai {x+w}, Y {y} sampai {y+h}. Ukuran: Lebar {w} x Panjang {h} m.")
    st.markdown("### Menu Fungsi - Pengganti Klik Kanan di Streamlit")
    b1,b2,b3,b4 = st.columns(4)
    with b1:
        if st.button("⬆️ Geser Atas -1 m (Y-1)"): st.write("Geser Atas: Y -1.")
    with b2:
        if st.button("⬇️ Geser Bawah +1 m (Y+1)"): st.write("Geser Bawah: Y +1.")
    with b3:
        if st.button("⬅️ Geser Kiri -1 m (X-1)"): st.write("Geser Kiri: X -1.")
    with b4:
        if st.button("➡️ Geser Kanan +1 m (X+1)"): st.write("Geser Kanan: X +1.")
    if st.button("🗑️ Buang / Hapus Zona Terpilih"): st.warning(f"{pilihan} akan dihapus di index.html - di sini hanya simulasi.")
    if st.button("💾 Simpan Denah"): st.success("Di GitHub, Simpan Denah pakai localStorage. Di Streamlit, simpan dengan commit ke GitHub.")
    st.info("Meja Celup: 3 pasang = 6 meja. 1 meja 1,5 m. 1 pasang 3 m. Ukuran 3 x 1,5 s/d 1,8 m. Gang 1,2 s/d 2 m.")
with tab2:
    st.subheader("Tampilan 3D - Dari Denah 2D Yang Sama")
    fig2, ax2 = plt.subplots(figsize=(8, 5)); ax2.set_xlim(0, 22); ax2.set_ylim(0, 12); ax2.set_aspect('equal'); ax2.axis('off')
    body = patches.Polygon([[2,1],[18,1],[20,3],[20,7],[4,7],[2,5]], closed=True, facecolor="#FFE0B2", edgecolor="#333", linewidth=1.5); ax2.add_patch(body)
    roof = patches.Polygon([[2,5],[4,7],[20,7],[18,5],[2,5]], closed=True, facecolor="#90A4AE", edgecolor="#333", linewidth=1.5); ax2.add_patch(roof)
    ax2.text(11, 6.2, "ATAP: Baja Ringan + Reng + Genteng\n+ Triplek + Terpal", ha='center', fontsize=8, weight='bold')
    ax2.text(11, 3.5, "DINDING: Bata (Semen+Pasir)\n+ Plasteran (Semen+Pasir) + Aci (Semen+Air)", ha='center', fontsize=8)
    ax2.text(11, 1.8, "PLAFON di bawah Konglongan - LANTAI terakhir", ha='center', fontsize=7)
    st.pyplot(fig2, use_container_width=True)
    st.markdown("**Potongan A-A:** Tanah lembek -> Bor Pile -> Fondasi -> Sloof -> Tiang -> Dinding Bata + Plasteran + Aci -> Dak -> Atap -> Konglongan + Plafon -> Lantai -> Listrik, Drain, WC, Septic, AC")
with tab3:
    st.subheader("Kalkulator RAB - Bahasa Arsitek")
    panjang = st.number_input("Panjang dinding (m) = Y", value=20.0); tinggi = st.number_input("Tinggi dinding (m)", value=4.0)
    jenis = st.selectbox("Jenis Bata / Batu", ["Hebel 7cm - 60x20cm", "Hebel 10cm - 60x20cm", "Bata Merah 8cm - 18x5cm", "Bata Merah 10cm - 20x4cm", "Batako - Pasir+Semen+Split+Air Bersih"])
    luas = panjang * tinggi; st.write(f"Luas dinding: **{luas:.1f} m2**")
    if "Hebel" in jenis: st.write(f"Hebel: **{math.ceil(luas / 0.12 * 1.05)} pcs**")
    elif "Bata Merah" in jenis: st.write(f"Bata Merah: **{math.ceil(luas * 70)} pcs**")
    else: st.write(f"Batako: **{math.ceil(luas * 12.5)} pcs**")
    tebal_pl = st.selectbox("Tebal Plasteran", ["1 cm", "1,5 cm", "2 cm"]); st.write(f"Plasteran {tebal_pl} - Semen+Pasir - {luas:.1f} m2")
    pj_besi = st.number_input("Panjang besi (m)", value=100.0); ukuran_besi = st.selectbox("Ukuran Besi", ["8mm","10mm","12mm","13mm Ulir","13mm Biasa","16mm Ulir","16mm Biasa"]); jenis_besi = st.selectbox("Jenis Besi", ["Standar 12m (JKS / Krakatau Steel)", "Banci 11,5m - 11,7m"]); pj_std = 12.0 if "12m" in jenis_besi else 11.5; st.write(f"Besi {ukuran_besi}: **{math.ceil(pj_besi/pj_std)} batang** @ {pj_std} m")
    pj_kayu = st.number_input("Panjang Kayu (m)", value=40.0); st.write(f"Kayu: {pj_kayu} m")
    pj_hollow = st.number_input("Panjang hollow (m)", value=60.0); tipe_hollow = st.selectbox("Tipe Hollow", ["Hollow C","Hollow H","Hollow Bim Keras"]); ukuran_hollow = st.selectbox("Ukuran Hollow", ["5 cm","6 cm","8 cm","10 cm"]); tebal_hollow = st.selectbox("Tebal Plat Hollow", ["5 mm","6 mm","8 mm"]); st.write(f"{tipe_hollow} {ukuran_hollow} tebal {tebal_hollow}: **{math.ceil(pj_hollow/6.0)} batang** @ 6 m")
    jml_pintu = st.number_input("Jumlah Pintu", value=5); st.write(f"Pintu Daun 90 cm, Kusen 4/5 cm, Total 98/99/100 cm - {jml_pintu} pintu")
    jml_jendela = st.number_input("Jumlah Jendela", value=8); st.write(f"Jendela Boven 40x60, Pintu Boven 40x90 - {jml_jendela} jendela")
    luas_lantai = st.number_input("Luas Lantai Keramik (m2)", value=100.0); st.write(f"Keramik: **{math.ceil(luas_lantai/1.44)} dus**")
    luas_plafon = st.number_input("Luas Plafon (m2)", value=100.0); warna_cat = st.selectbox("Warna Cat Plafon", ["Putih","Krem","Abu","Biru Muda","Hijau Muda"]); st.write(f"Plafon {warna_cat}: **{luas_plafon/10:.1f} liter**")
    luas_atap = st.number_input("Luas Atap (m2)", value=200.0); st.write(f"Atap: Baja Ringan {math.ceil(luas_atap/6)} batang, Reng {math.ceil(luas_atap/4)} batang, Genteng {math.ceil(luas_atap*12)} pcs")
    jml_wc = st.number_input("Jumlah WC", value=2); st.write(f"Septic Volume **{jml_wc*2} m3**, Filterisasi + Drain Ø110")
st.markdown("---"); st.caption("Denah 2D - 3D + RAB - GitHub = Streamlit - X=Lebar, Y=Panjang, Skala 1:100")
