# app.py - Denah Kerja 20x100 - Streamlit
# Jalankan: streamlit run app.py
# Sama isinya dengan index.html: X = Lebar 0-20, Y = Panjang 0-100
# Lebar lahan selalu 20, Panjang selalu 100.
import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import json

st.set_page_config(page_title="Denah Kerja 20x100 - Bebas Bentuk Ruangan", layout="wide")
st.title("DENAH KERJA - 20 x 100 = 2000m2")
st.caption("X = LEBAR 0-20m (akses jalan di depan) - Y = PANJANG 0-100m (depan ke belakang) - Tinggal ketik koordinat, ruangan langsung jadi. Bisa digeser dengan ubah X / Y.")

DEFAULTS = [
    {"nama": "Halaman Depan (Carpark+Taman)", "x": 0, "y": 0, "w": 20, "h": 10, "warna": "#9ca3af", "ket": "Gate 8M [6+8+6] - GSB 10M"},
    {"nama": "Parkir Motor", "x": 0, "y": 10, "w": 6, "h": 21, "warna": "#2ecc71", "ket": "6x21 = 126m2"},
    {"nama": "Ruang Koridor & Storage", "x": 6, "y": 10, "w": 4, "h": 21, "warna": "#ffcc00", "ket": "4x21 = 84m2"},
    {"nama": "Ruang Kantor", "x": 10, "y": 10, "w": 4, "h": 6, "warna": "#3a86ff", "ket": "4x6 = 24m2 - Server ESP32-S3"},
    {"nama": "Ruang Kamar", "x": 14, "y": 10, "w": 4, "h": 6, "warna": "#3a86ff", "ket": "4x6 = 24m2"},
    {"nama": "Gudang Serba Guna", "x": 10, "y": 16, "w": 4, "h": 4, "warna": "#ffcc00", "ket": "4x4 = 16m2"},
    {"nama": "Garasi & Access Loading", "x": 0, "y": 31, "w": 6, "h": 6, "warna": "#2ecc71", "ket": "6x6 = 36m2"},
    {"nama": "Gudang Utama", "x": 6, "y": 31, "w": 6, "h": 10, "warna": "#ffcc00", "ket": "6x10 = 60m2"},
    {"nama": "Ruang Proses Canting", "x": 12, "y": 31, "w": 6, "h": 29, "warna": "#00e5ff", "ket": "6x29 = 174m2 - Include Sarian 1"},
    {"nama": "Gudang Kecil (Canting+Pelangian+Sarian2)", "x": 6, "y": 41, "w": 6, "h": 19, "warna": "#ffcc00", "ket": "Bagian dari 14x29 = 406m2"},
    {"nama": "Produksi Batik", "x": 0, "y": 60, "w": 14, "h": 17, "warna": "#00e5ff", "ket": "14x17 = 280m2 - Giant Furnace 2x Kuali diameter 120cm"},
    {"nama": "Medium Furnace", "x": 14, "y": 60, "w": 6, "h": 9, "warna": "#ff6b35", "ket": "6x9 = 45m2 usable"},
    {"nama": "Ruang Jemur Terbuka", "x": 0, "y": 77, "w": 14, "h": 23, "warna": "#2ecc71", "ket": "Bagian dari 14x35 = 490m2 - Pagar 1,5m"},
    {"nama": "Ruang Jemur Tertutup", "x": 14, "y": 77, "w": 6, "h": 23, "warna": "#2ecc71", "ket": "Bagian dari 6x43 = 258m2"},
    {"nama": "Lab QC", "x": 0, "y": 93, "w": 6, "h": 7, "warna": "#9d4edd", "ket": "6x7 = 42m2"},
    {"nama": "Ruang Sarian Bersih", "x": 6, "y": 93, "w": 6, "h": 7, "warna": "#9d4edd", "ket": "6x7 = 42m2"},
    {"nama": "Utilitas", "x": 12, "y": 77, "w": 7, "h": 12, "warna": "#ff6b35", "ket": "7x12 = 84m2 - 2x Catalyst Tube diameter 38 H200 staggered 36cm - HP Turbine - Alternator Truk 24V - Jambangan"},
    {"nama": "Parkir / Loading", "x": 12, "y": 89, "w": 5, "h": 11, "warna": "#9ca3af", "ket": "5x12 = 60m2 - 12 slot motor - Garasi Mobil 1"},
]

if "rooms" not in st.session_state:
    st.session_state.rooms = [dict(r) for r in DEFAULTS]

with st.sidebar:
    st.header("1 - Buat Ruangan - Tinggal Ketik")
    st.info("Ingat sis: Lebar lahan selalu 20. Jadi X + Lebar tidak boleh lewat 20. Y + Panjang tidak boleh lewat 100.")
    nama = st.text_input("Nama ruangan", "Ruang Baru")
    c1, c2 = st.columns(2)
    with c1:
        x = st.number_input("X - mulai Lebar (m)", 0.0, 20.0, 0.0, 0.5)
        w = st.number_input("Lebar / L (m) - ke kanan", 0.5, 20.0, 6.0, 0.5)
    with c2:
        y = st.number_input("Y - mulai Panjang (m)", 0.0, 100.0, 10.0, 0.5)
        h = st.number_input("Panjang / P (m) - ke belakang", 0.5, 100.0, 10.0, 0.5)
    warna = st.color_picker("Warna", "#00e5ff")
    ket = st.text_area("Keterangan / isi ruangan", "")
    if st.button("TAMBAH RUANGAN", type="primary", use_container_width=True):
        st.session_state.rooms.append({"nama": nama, "x": x, "y": y, "w": w, "h": h, "warna": warna, "ket": ket})
        st.success(f"Ditambah ya sis: {nama} - X {x}, Y {y}, {w}x{h} = {w*h:.0f}m2")
        st.rerun()
    st.divider()
    st.header("2 - Save")
    df_export = pd.DataFrame(st.session_state.rooms)
    if len(df_export):
        df_export["luas_m2"] = df_export["w"] * df_export["h"]
        st.download_button("Download CSV", df_export.to_csv(index=False), "denah-20x100.csv", "text/csv", use_container_width=True)
        st.download_button("Download JSON", json.dumps(st.session_state.rooms, indent=2), "denah-20x100.json", "application/json", use_container_width=True)
    if st.button("Kosongkan semua", use_container_width=True):
        st.session_state.rooms = []
        st.rerun()
    if st.button("Muat Denah Awal 20x100", use_container_width=True):
        st.session_state.rooms = [dict(r) for r in DEFAULTS]
        st.rerun()

rooms = st.session_state.rooms
total = sum(r["w"] * r["h"] for r in rooms) if rooms else 0
col1, col2, col3 = st.columns(3)
col1.metric("Lahan", "2000 m2", "20 x 100")
col2.metric("Total terdaftar", f"{total:.0f} m2", f"{len(rooms)} ruangan")
col3.metric("Gate", "8M [6+8+6]", "Jalan di depan")

tab2d, tab3d, tablist = st.tabs(["DENAH 2D - TOP VIEW", "3D - ISOMETRIK SEDERHANA", "DAFTAR RUANGAN - EDIT / HAPUS"])

with tab2d:
    st.caption("Geser ruangan = ubah X / Y di tabel. Tarik ukuran = ubah Lebar / Panjang di tabel.")
    fig, ax = plt.subplots(figsize=(6, 12))
    ax.set_xlim(-1, 21)
    ax.set_ylim(102, -2)
    ax.set_xlabel("X - LEBAR (m)  0 ke 20")
    ax.set_ylabel("Y - PANJANG (m)  0 depan ke 100 belakang")
    ax.set_xticks(range(0, 21, 2))
    ax.set_yticks(range(0, 101, 10))
    ax.grid(True, alpha=0.3)
    ax.add_patch(patches.Rectangle((0, 0), 20, 100, fill=False, edgecolor="black", linewidth=2))
    ax.add_patch(patches.Rectangle((6, -1.5), 8, 1.5, facecolor="#ffcc00", edgecolor="black"))
    ax.text(10, -0.8, "GATE 8M [6+8+6]", ha="center", va="center", fontsize=8, weight="bold")
    for r in rooms:
        out = (r["x"] + r["w"] > 20) or (r["y"] + r["h"] > 100) or r["x"] < 0 or r["y"] < 0
        ax.add_patch(patches.Rectangle((r["x"], r["y"]), r["w"], r["h"], facecolor=r["warna"], alpha=0.35, edgecolor="red" if out else r["warna"], linewidth=1.5))
        ax.text(r["x"] + 0.2, r["y"] + 0.8, r["nama"], fontsize=7, weight="bold", va="top")
        ax.text(r["x"] + 0.2, r["y"] + 1.8, f"{r['w']}x{r['h']} = {r['w']*r['h']:.0f}m2 - X {r['x']}, Y {r['y']}", fontsize=6, va="top")
    st.pyplot(fig)

with tab3d:
    st.caption("3D sederhana: tinggi blok = 3m untuk semua ruangan, Utilitas lebih tinggi (6m) biar kelihatan Catalyst Tube-nya.")
    fig = plt.figure(figsize=(10, 7))
    ax = fig.add_subplot(111, projection="3d")
    for r in rooms:
        z = 6 if r["nama"] == "Utilitas" else 3
        ax.bar3d(r["x"], r["y"], 0, r["w"], r["h"], z, color=r["warna"], alpha=0.6, edgecolor="black", linewidth=0.5)
        ax.text(r["x"] + r["w"] / 2, r["y"] + r["h"] / 2, z + 0.3, r["nama"], fontsize=6, ha="center")
    ax.set_xlabel("X Lebar 0-20")
    ax.set_ylabel("Y Panjang 0-100")
    ax.set_zlabel("Tinggi")
    ax.set_xlim(0, 20)
    ax.set_ylim(0, 100)
    ax.view_init(elev=28, azim=-55)
    st.pyplot(fig)

with tablist:
    st.caption("Ubah angka di sini lalu klik Simpan Perubahan. Ini yang bikin ruangan pindah / berubah bentuk, sis.")
    if not rooms:
        st.info("Belum ada ruangan. Tambah dari sidebar kiri ya sis.")
    else:
        edited = []
        for i, r in enumerate(rooms):
            with st.expander(f"{i+1}. {r['nama']} - {r['w']}x{r['h']} = {r['w']*r['h']:.0f}m2 - X {r['x']}, Y {r['y']}", expanded=False):
                c1, c2, c3, c4 = st.columns(4)
                nx = c1.number_input(f"X {i}", 0.0, 20.0, float(r["x"]), 0.5, key=f"x{i}")
                ny = c2.number_input(f"Y {i}", 0.0, 100.0, float(r["y"]), 0.5, key=f"y{i}")
                nw = c3.number_input(f"Lebar {i}", 0.5, 20.0, float(r["w"]), 0.5, key=f"w{i}")
                nh = c4.number_input(f"Panjang {i}", 0.5, 100.0, float(r["h"]), 0.5, key=f"h{i}")
                nket = st.text_input(f"Keterangan {i}", r.get("ket", ""), key=f"k{i}")
                nwarna = st.color_picker(f"Warna {i}", r.get("warna", "#00e5ff"), key=f"c{i}")
                edited.append({"nama": r["nama"], "x": nx, "y": ny, "w": nw, "h": nh, "warna": nwarna, "ket": nket})
                if st.button(f"Hapus - {r['nama']}", key=f"del{i}"):
                    st.session_state.rooms.pop(i)
                    st.rerun()
        if st.button("SIMPAN PERUBAHAN", type="primary"):
            st.session_state.rooms = edited
            st.success("Udah ke-save ya sis! Denah langsung berubah.")
            st.rerun()
        df = pd.DataFrame(edited if 'edited' in locals() else rooms)
        if len(df):
            df["luas_m2"] = df["w"] * df["h"]
            st.dataframe(df[["nama", "x", "y", "w", "h", "luas_m2", "ket"]], use_container_width=True)
            st.caption("Copy tabel di atas - Paste di Google Sheets. Atau Download CSV di sidebar.")

st.divider()
st.markdown("**Ingat sis - patokan tetap:** Lebar lahan **selalu 20** (X 0-20, akses jalan di depan), Panjang **100** (Y 0-100, depan ke belakang). Kalau X + Lebar lebih dari 20 atau Y + Panjang lebih dari 100, kotak jadi merah - geser / kecilkan lagi ya sis. **Utilitas 7x12 = 84m2:** 2x Steam Catalyst Tube diameter 38cm x H200cm staggered 36cm + HP Steam Turbine + Support Catalyst Tube + Jambangan Bak Kolam + Duct Pipa Uap + Alternator Truk 24V + Ruang Turbin.")
