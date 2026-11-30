import streamlit as st
# app-denah-2d-3d-rab.py - Streamlit version - 20x100M = 2000M2 - Gate 6+8+6
# Pasangan dari index.html Final
st.set_page_config(page_title="Denah 2D-3D-RAB Final 2000M2", layout="wide")
st.title("DENAH 2D + 3D + RAB FINAL - 20x100M = 2000M2 - Gate 6+8+6")
st.markdown("**Pabrik Batik Autonomous 8in1 + Practical Application + Super Secure** | GSB 10M | Scale 1:200")
tab1, tab2, tab3, tab4 = st.tabs(["DENAH 2D", "3D", "RAB 2000M2", "KETTEL UAP + TURBIN + LISTRIK DC"])
with tab1:
    st.info("Lebar 20M | Panjang 100M | Luas 2000M2 | Gate 8M = 6+8+6 (6 tembok + 8 gate + 6 tembok)")
    st.markdown("**Zona Y 0-100M:** GSB 0-10 | Taman 10-20 | Gudang Besar 20-42 | Gudang Kimia 42-50 | Kantor 50-56 | Produksi 56-68 | Jemuran 68-100 + IPAL 86-94")
    st.markdown("Buka **index.html** untuk denah SVG interaktif lengkap. File ini adalah versi Streamlit-nya.")
with tab2:
    st.markdown("Isometric Cutaway 20x100M - lihat di index.html Tab 3D. Struktur sama: Gudang Besar, Gudang Kimia, Kantor, Produksi, Jemuran, IPAL, Cerobong 12M.")
with tab3:
    st.metric("TOTAL RAB SYSTEM", "Rp 1,760,510,000")
    st.metric("LUAS", "2000 M2")
    st.metric("PER M2 SYSTEM", "Rp 880,255")
    st.warning("Patokan bangunan terpisah: 5jt/M2 x 2000 = Rp 10.000.000.000 + Arsitek 200k/M + Pelaksana 200k/M")
    import pandas as pd
    rows=[]
    for cat, items in [('A. SITE PREPARATION 2000M2', [('Pembersihan & Cut Fill 20x100M, GSB 10M marking', '2000 M2', 'Rp 35.000 /M2', 70000000), ('Pagar Keliling Hebel + Gate 8M [6+8+6] Utama Kayu Bakar Access', '240 M', 'Lumpsum', 80000000), ('Taman Resapan 10M Biopori 10 titik + Parkir Kayu Bakar', '200 M2', 'Rp 250.000', 50000000)]), ('B. TUNGKU 2 BESAR + 2 SEDANG + 2 KAYU BAKAR', [('Tungku Besar Bata Tahan Api Ø1.2M (Kuali 500-1000L)', '2 unit', 'Rp 18.500.000', 37000000), ('Tungku Sedang Ø0.8M', '2 unit', 'Rp 12.000.000', 24000000), ('Tungku Kayu Bakar Hemat Energi + Blower', '2 unit', 'Rp 15.000.000', 30000000)]), ('C. KUALI & CETAKAN', [('Kuali Pematangan 90x70cm 346L -> 173L SS304 3mm', '1 unit', 'Rp 42.000.000', 42000000), ('Kuali Cetak Ø45cm Tembaga C110 3mm 65-115W Induction 20kHz', '10 unit', 'Rp 8.500.000', 85000000), ('Kuali Besar 500-1000L Ø1.2M SS304', '2 unit', 'Rp 28.000.000', 56000000)]), ('D. PIPING GALVALUM + STAINLESS 2-3CM 86M', [('Pipa Galvalum Ø2-3cm Insulated 86M Orange', '86 M', 'Rp 185.000 /M', 15910000), ('Pipa SS304 800C Cyclone-Scrubber 86M', '86 M', 'Rp 450.000 /M', 38700000), ('Valve, Elbow, Clamp, Expansion Joint', '1 lot', 'Lumpsum', 25000000)]), ('E. KETTEL UAP PLAN B - THERMOSIPHON + THERMAL BATTERY', [('Tabung Kettel Uap 250L Vacuum Insulated Stainless A (Cold) - 3/5 air', '1 unit', 'Rp 22.000.000', 22000000), ('Tabung Kettel Uap 250L Vacuum Insulated B (Hot) Pluit 1000W - 4/5 air', '1 unit', 'Rp 24.500.000', 24500000), ('Total 2x250L = 500L, Berjenjang 36cm, Pipa tungku 5cm -> 2.5cm inlet/outlet', '1 set', 'Termasuk', 0), ('Thermal Battery 500L 07:00-17:00 + Lembur ATS PLN No LiFePO4', '1 unit', 'Rp 65.000.000', 65000000), ('Relay COM-NC-NO Thermosiphon Logic No Motor Water + Sight Glass Borosilicate + Auto Level', '1 set', 'Rp 8.500.000', 8500000)]), ('F. GENERATOR TURBO TURBINE + ALTERNATOR TRUCK - 2400-3000W DC', [('2x Turbo Turbine + Gigi Rakitan + Faraday Copper Coil E=-N dPhi/dt 2800rpm', '1 unit', 'Rp 125.000.000', 125000000), ('Truck Alternator 24V DC + Regulator + Gears + Flywheel', '1 unit', 'Rp 28.000.000', 28000000), ('Boiler Mini 90kg/jam Kayu Bakar - Pengganti Francis (Francis min 5MW, tidak tersedia)', '1 unit', 'Rp 55.000.000', 55000000), ('Kelistrikan DC Full: Panel DC, Kabel DC, MCB DC, Lampu DC, Stop Kontak DC, ATS PLN', '1 lot', 'Lumpsum', 45000000)]), ('G. IPAL 10x8x3M 4-STAGE ECO', [('Grease Trap 1.5x1.5x1.5M + Neutralization 2x2x1.5M', '1 unit', 'Rp 45.000.000', 45000000), ('Multi-layer Filtration 10x8x3M Abu Ø110 PVC + Filter Drain Box', '1 unit', 'Rp 95.000.000', 95000000), ('IPAL Pompa 75W-125W Max + Aerator Eco - Pompa lambat ritme stabil', '1 set', 'Rp 25.000.000', 25000000)]), ('H. CEROBONG 12M SS304 INSIDE GALVALUM OUTSIDE', [('Cerobong 12M SS304 Inside Galvalum Outside Cyclone+Scrubber+Spark', '1 unit', 'Rp 78.000.000', 78000000), ('Black->White Thin Smoke Filter', '1 set', 'Rp 18.000.000', 18000000)]), ('I. FLOOR + DRAINASE + ELECTRICAL DC + IoT', [('Floor Beton 15cm Wiremesh M300 2000M2', '2000 M2', 'Rp 185.000', 370000000), ('Electrical MERAH DC Small Stove Only + Panel 3 Phase DC/AC Converter', '1 lot', 'Lumpsum', 85000000), ('Plumbing BIRU PEX + IPPAL ABU Ø110 PVC + Drainase Open Channel', '1 lot', 'Lumpsum', 65000000), ('IoT UNGU PUTUS WiFi Mesh ESP32-S3 6 nodes + Tuya B2B Platform', '6 nodes', 'Rp 2.500.000', 15000000), ('CCTV 14 titik + NVR + Cabling', '14 unit', 'Rp 1.850.000', 25900000), ('Lilin Reform Wax Recovery + Storage', '1 set', 'Rp 12.000.000', 12000000)])]:
        for n,q,p,t in items:
            rows.append({"Kategori":cat,"Item":n,"Qty":q,"Harga":p,"Total":t})
    df=pd.DataFrame(rows)
    st.dataframe(df, use_container_width=True)
with tab4:
    st.subheader("Kettel Uap Plan B - 2x250L = 500L")
    st.markdown("- **Tabung A 250L COLD** 3/5 air, 35°C | **Tabung B 250L HOT** 4/5 air, 98°C, Pluit 1000W")
    st.markdown("- **Berjenjang 36cm**, Pipa tungku **5cm -> 2.5cm**, Inlet 80-120cm di bawah outlet")
    st.markdown("- **Thermosiphon tanpa motor**, Relay COM-NC-NO, Sight Glass Borosilicate, Auto Level")
    st.subheader("Generator Turbo + Alternator Truck - 2400-3000W DC, 2800rpm")
    st.markdown("Tabung -> 2x Turbo Turbine -> Gigi Rakitan + Flywheel -> Faraday Copper Coil E=-N dPhi/dt -> Truck Alternator 24V DC")
    st.markdown("Francis TIDAK dipakai - min 5MW, tidak tersedia di bawah itu.")
    st.subheader("Kelistrikan DC Full")
    st.markdown("- Panel DC, MCB DC, Kabel DC, Lampu DC, Stop Kontak DC, ATS PLN, Thermal Battery 500L 07-17, No LiFePO4, Pompa 75W-125W")
    st.subheader("Pipa")
    st.markdown("- Orange Galvalum Ø2-3cm 86M | SS304 800C 86M | Biru PEX | Abu Ø110 PVC | Ungu Putus WiFi Mesh | Merah Electrical DC")
