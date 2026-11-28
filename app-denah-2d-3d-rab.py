# BASE = backup-app-denah-2d-3d-rab.py (tetap dipakai, jangan ditimpa)
# PENYESUAIAN = app-denah-2d-3d-rab.py yang sekarang (baca index.html yang sudah digabung dengan backup)
# Cara kerja: Streamlit baca index.html dulu (yang sudah BASE+PENYESUAIAN). Kalau index.html tidak ada, baru baca backup-index.html. Jadi denah tidak pernah hilang.
import streamlit as st, streamlit.components.v1 as comp, os
st.set_page_config(page_title="Denah 2D 20x100 - BASE Backup + Penyesuaian", layout="wide")
st.title("Denah 2D 20 x 100 = 2000 m2 - BASE Backup + Penyesuaian")
st.caption("BASE = backup (tetap dipakai) + PENYESUAIAN = 3 Tahap + Kursor Mousepad + Tambah Langsung | Klik Kiri = Enter | Klik Kanan = Menu Semua Fungsi")
st.markdown("**BASE: backup-index.html + backup-app-denah-2d-3d-rab.py (jangan ditimpa) | PENYESUAIAN: index.html + app-denah-2d-3d-rab.py (yang diedit) | Tahap 1: 0-33 m Depan | Tahap 2: 33-66 m Tengah | Tahap 3: 66-100 m Belakang | Semua = 1 lahan 20x100 yang sama**")
html = None
for nama in ["index.html", "backup-index.html"]:
    if os.path.exists(nama):
        with open(nama,"r",encoding="utf-8") as f: html=f.read()
        st.caption(f"Membaca file: {nama} - BASE + PENYESUAIAN sudah digabung")
        break
if html:
    comp.html(html, height=1600, scrolling=True)
else:
    st.warning("Upload index.html + backup-index.html yang sama dengan GitHub Pages ke repo ini. Nama harus persis.")
st.caption("Meja Celup: 3 pasang = 6 meja. Nama Zona Baru sudah pas - tinggal Klik Kiri Tambah Langsung untuk nempel di lahan 20x100. Kalau denah hilang, klik Kembalikan Denah Awal (Artefak) - itu BASE backup-nya.")
