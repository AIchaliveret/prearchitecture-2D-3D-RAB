
import streamlit as st, streamlit.components.v1 as comp
st.set_page_config(page_title="Denah 2D 20x100 - 3 Tahap - Kursor Langsung Berfungsi", layout="wide")
st.title("Denah 2D 20 x 100 = 2000 m2 - Tetap 100 m, Dibagi 3 Tahap")
st.caption("Klik Kiri = Enter / Eksekusi | Klik Kanan = Menu Semua Fungsi | Kalau klik kanan di-block, klik tombol Menu Klik Kanan")
st.markdown("**Tahap 1: 0-33 m Depan | Tahap 2: 33-66 m Tengah | Tahap 3: 66-100 m Belakang | Semua = 1 lahan 20x100 yang sama, bukan 3 lahan**")
try:
    with open("index.html","r",encoding="utf-8") as f: html=f.read()
    comp.html(html, height=1600, scrolling=True)
except FileNotFoundError:
    st.warning("Upload index.html yang sama dengan GitHub Pages ke repo ini, dengan nama persis index.html.")
st.caption("Meja Celup: 3 pasang = 6 meja. Nama Zona Baru sudah pas - tinggal Klik Kiri Tambah Langsung untuk nempel di lahan 20x100.")
