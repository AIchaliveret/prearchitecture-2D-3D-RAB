
import streamlit as st, streamlit.components.v1 as comp
st.set_page_config(page_title="Denah 2D - 3D + RAB - Pabrik Batik 20x100", layout="wide")
st.title("Denah 2D - 3D + RAB - Pabrik Batik 20x100 = 2000 m2")
st.caption("Fullscreen - Bisa diedit - 2D langsung jadi 3D - RAB tinggal isi, harga bisa dikoreksi - Desain grafis, mudah dipahami - Middle Skill")
st.markdown("**Gate 6M 6+8+6 | GSB 10M | Taman 10M | VOID 3x5 tetap di posisinya, tidak dirubah | Klik Kiri = Enter / Eksekusi | Klik Kanan = Menu Semua Fungsi laman itu | Artefak = master, GitHub + Streamlit = demo yang sama**")
try:
    with open("index.html","r",encoding="utf-8") as f: html=f.read()
    comp.html(html, height=1500, scrolling=True)
except FileNotFoundError:
    st.warning("Upload index.html yang sama dengan GitHub Pages ke repo ini, dengan nama persis index.html, maka Streamlit tampil SAMA persis.")
st.markdown("---")
st.caption("Meja Celup: 3 pasang = 6 meja, 1 meja 1,5 m, 1 pasang 3 m, ukuran 3 m x 1,5 m s/d 1,8 m, gang 1,2 m s/d 2 m, samping Jambangan. VOID 3x5 tetap di situ. Kalau denah hilang, klik Kembalikan Denah Awal (Artefak).")
