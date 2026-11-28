
import streamlit as st
import streamlit.components.v1 as comp
st.set_page_config(page_title="Denah 2D - 3D + RAB - Pabrik Batik 20x100", layout="wide")
st.title("Denah 2D - 3D + RAB - Pabrik Batik 20x100 = 2000 m2")
st.caption("Fullscreen - Bisa diedit - 2D langsung jadi 3D - RAB tinggal isi - Desain grafis, mudah dipahami - Middle Skill")
st.markdown("**Gate 6M 6+8+6 | GSB 10M | Taman 10M | VOID 3x5 tetap di posisinya, tidak dirubah**")
# Baca index.html yang sama dengan GitHub Pages, jadi tampilannya SAMA, tidak beda lagi
try:
    with open("index.html", "r", encoding="utf-8") as f:
        html = f.read()
    # Ambil bagian denah saja, biar tidak dobel header
    comp.html(html, height=1100, scrolling=True)
except FileNotFoundError:
    st.warning("File index.html belum ada di repo ini. Upload index.html yang sama dengan GitHub Pages, maka Streamlit akan tampil SAMA persis dengan GitHub Pages dan artefak.")
    st.write("Cara: Upload file index.html dari GitHub ke repo ini, dengan nama persis index.html")
st.markdown("---")
st.subheader("Kalkulator RAB - Tinggal Isi (di Streamlit, sama dengan di GitHub)")
import math
c1,c2 = st.columns(2)
with c1:
    pj = st.number_input("Panjang dinding (m)", value=20.0)
    tg = st.number_input("Tinggi dinding (m)", value=4.0)
    jb = st.selectbox("Jenis Bata", ["Hebel 7cm - 60x20cm","Hebel 10cm - 60x20cm","Bata Merah 8cm - 18x5cm","Bata Merah 10cm - 20x4cm","Batako"])
with c2:
    pb = st.number_input("Panjang besi (m)", value=100.0)
    ub = st.selectbox("Ukuran Besi", ["8mm","10mm","12mm","13mm Ulir","13mm Biasa","16mm Ulir","16mm Biasa"])
    jbesi = st.selectbox("Jenis Besi", ["Standar 12m (JKS / Krakatau Steel)","Banci 11,5m - 11,7m"])
luas = pj*tg
if "Hebel" in jb: bata = math.ceil(luas/0.12*1.05)
elif "Bata Merah" in jb: bata = math.ceil(luas*70)
else: bata = math.ceil(luas*12.5)
std = 12.0 if "12m" in jbesi else 11.5
st.success(f"Luas: {luas:.1f} m2 - {jb}: {bata} pcs - Besi {ub}: {math.ceil(pb/std)} batang @ {std} m - Hollow 6m, Pintu 90cm + kusen 4/5cm = 98/99/100cm, Jendela Boven 40x60cm")
