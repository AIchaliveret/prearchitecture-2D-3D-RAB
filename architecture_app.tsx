import React, { useEffect, useMemo, useRef, useState } from "react";
import { Ruler, Layers, Zap, Droplets, Bath, Snowflake, ArrowRight, Building2, Hammer, FileText, TriangleAlert, CheckCircle2, Flame, Factory, Sun, Wind, Maximize2, Minimize2, Download, Plus, Trash2, Move, Save, RotateCcw, Copy, MousePointerClick, Box, Home, Scissors } from "lucide-react";

const BLUE = "#1e4a8a";
type Zone = { x:number; y:number; w:number; h:number; fill:string; lines:string[]; size:string; detail?:string };
const S = 9; const OX = 42; const OY = 34;
const X = (m:number)=> OX + m*S;
const Y = (m:number)=> OY + m*S;

const DEFAULT_ZONES: Zone[] = [
  { x:0, y:0, w:20, h:10, fill:"#eaf2ff", lines:["HALAMAN DEPAN"], size:"20 × 10", detail:"GATE 6M • GSB 10M • TAMAN 10M" },
  { x:0, y:10, w:6, h:21, fill:"#fff3d6", lines:["PARKIR","MOTOR"], size:"6 × 21", detail:"Motor • sirkulasi" },
  { x:6, y:10, w:4, h:21, fill:"#e8eff7", lines:["KORIDOR"], size:"4 × 21", detail:"Sirkulasi utama" },
  { x:10, y:10, w:4, h:6, fill:"#e6f7ec", lines:["KANTOR"], size:"4 × 6" },
  { x:10, y:16, w:4, h:6, fill:"#fdeef2", lines:["KAMAR"], size:"4 × 6" },
  { x:10, y:22, w:4, h:4, fill:"#f0e8ff", lines:["GUDANG","SERBAGUNA"], size:"4 × 4" },
  { x:10, y:26, w:4, h:5, fill:"#f7f9fb", lines:["SIRKULASI"], size:"4 × 5" },
  { x:14, y:10, w:6, h:6, fill:"#fff0e0", lines:["GARASI"], size:"6 × 6" },
  { x:14, y:16, w:6, h:10, fill:"#e0f7f7", lines:["GUDANG","UTAMA"], size:"6 × 10" },
  { x:14, y:26, w:6, h:5, fill:"#f7f9fb", lines:["AKSES"], size:"6 × 5" },
  { x:0, y:31, w:6, h:29, fill:"#ffe9d6", lines:["RUANG","PROSES","CANTING"], size:"6 × 29", detail:"Meja canting" },
  { x:6, y:31, w:14, h:29, fill:"#e6f0ff", lines:["RUANG PEMATANGAN"," + SARIAN"], size:"14 × 29", detail:"Pematangan • sarian" },
  { x:0, y:60, w:14, h:17, fill:"#fff7cc", lines:["PRODUKSI BATIK"], size:"14 × 17", detail:"2× Kuali Giant Ø120cm + 10× Kuali Cetak Ø45cm" },
  { x:14, y:60, w:6, h:30, fill:"#eaf7e6", lines:["RUANG","JEMUR","TERTUTUP"], size:"6 × 43", detail:"Jemur terlindung" },
  { x:0, y:77, w:14, h:13, fill:"#fef3c7", lines:["RUANG JEMUR TERBUKA"], size:"14 × 35", detail:"Jemur matahari" },
  { x:0, y:90, w:7, h:10, fill:"#ffe4e4", lines:["UTILITAS"], size:"7 × 12", detail:"Tungku • Kettel • Turbin" },
  { x:7, y:90, w:6, h:10, fill:"#dbeeff", lines:["IPAL"], size:"10 × 8 × 3M", detail:"Filter • buangan" },
  { x:13, y:90, w:7, h:5, fill:"#e9e6ff", lines:["LAB QC"], size:"6 × 7" },
  { x:13, y:95, w:7, h:5, fill:"#d9f2ff", lines:["KAMAR MANDI","/ WC"], size:"WC + Septic" },
];
const PALETTE = ["#eaf2ff","#fff3d6","#e6f7ec","#fdeef2","#fff0e0","#e0f7f7","#ffe9d6","#fef3c7","#ffe4e4","#dbeeff","#e9e6ff","#d9f2ff"];

async function api(action:string, args:any){
  const res = await fetch("actions", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(()=>({}));
  if(!res.ok || json?.error) throw new Error(json?.error || `Gagal ${action}`);
  return json.data;
}
function num(v:any, fallback=0){ const n = Number(v); return Number.isFinite(n) ? n : fallback; }
function ceil(n:number){ return Math.ceil(n); }

const potongan = [
  { n:1, title:"TANAH", desc:"Tanah asli. Kalau lembek, beri penguat: Tiang Panjang / Bor Pile / Sepatu / Kerambah. Jangan langsung dibebani.", color:"#a8c6e8" },
  { n:2, title:"FONDASI", desc:"Fondasi batu kali / footplat. Menahan beban bangunan dan menyebarkannya ke tanah.", color:"#8fb8dd" },
  { n:3, title:"SLOOF", desc:"Sloof beton bertulang. Mengikat semua tiang supaya tidak gerak sendiri-sendiri.", color:"#7aa8d6" },
  { n:4, title:"TIANG / KOLOM", desc:"Tiang beton bertulang. Jarak antar tiang 4 m. Tiang dan partisi harus diikat supaya kuat melekat.", color:"#5f96cc" },
  { n:5, title:"DINDING TEMBOK — 3 LAPIS", desc:"Lapis 1: Bata disusun dengan Semen + Pasir. Lapis 2: Plaster Semen + Pasir. Lapis 3: Aci hanya Semen + Air, halus.", color:"#e8b4b4" },
  { n:6, title:"DAK / LANTAI 2", desc:"Kalau 2 lantai, dak beton di atas — campurannya sama. Kalau 1 lantai, langsung atap.", color:"#c9b8e8" },
  { n:7, title:"KONGLONGAN + PLAFON", desc:"Di bawah konglongan ada plafon. Plafon dulu, baru lantai dirapikan terakhir.", color:"#fde68a" },
  { n:8, title:"ATAP", desc:"Dari bawah ke atas: Kerangka Baja Ringan + Reng → Triplek dilapis Terpal (bukan plastik saja) / atau Double Baja Ringan biar lebih awet & kuat → Genteng paling atas.", color:"#fbbf24" },
  { n:9, title:"LANTAI — DIKERJAKAN TERAKHIR", desc:"Lantai dirapikan terakhir. Keramik / semen aci. Garis penunjuk mengarah ke lantai dasar.", color:"#a7e8c0" },
];
function PotonganSVG(){
  return (
    <svg viewBox="0 0 360 430" className="w-full h-auto block" role="img" aria-label="Potongan A-A dari tanah sampai atap, dengan septic tank dan filterisasi di bawah">
      <defs>
        <pattern id="tanahHatch" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#f3e8d3"/><line x1="0" y1="0" x2="0" y2="10" stroke="#c9a86a" strokeWidth="1"/></pattern>
        <pattern id="bataHatch" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#fde8e8"/><line x1="0" y1="0" x2="10" y2="0" stroke="#d99a9a" strokeWidth="0.6"/><line x1="0" y1="0" x2="0" y2="6" stroke="#d99a9a" strokeWidth="0.6"/></pattern>
      </defs>
      <g><polygon points="18,118 118,58 218,118 218,126 118,66 18,126" fill="#b45309" opacity="0.95"/><text x={118} y={52} textAnchor="middle" fontSize="6.5" fontWeight="800" fill={BLUE}>ATAP ⑧ — GENTENG (PALING ATAS)</text><polygon points="18,126 118,66 218,126 218,136 118,76 18,136" fill="#fde68a"/><polygon points="18,136 118,76 218,136 218,146 118,86 18,146" fill="#93c5fd"/><text x={118} y={138} textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#0d1b2a">TRIPLEK + TERPAL  •  / DOUBLE BAJA RINGAN</text><polygon points="18,146 118,86 218,146 218,154 118,94 18,154" fill="#e2e8f0"/><text x={118} y={152} textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#0d1b2a">BAJA RINGAN + RENG</text><line x1="118" y1="58" x2="118" y2="154" stroke={BLUE} strokeWidth="0.7" strokeDasharray="3 2"/></g>
      <g><rect x="18" y="154" width="200" height="18" fill="#fffbeb" stroke={BLUE} strokeWidth="0.8"/><path d="M30 172 L45 158 L60 172 L75 158 L90 172 L105 158 L120 172 L135 158 L150 172 L165 158 L180 172 L195 158 L206 172" fill="none" stroke={BLUE} strokeWidth="0.7"/><text x="118" y="166" textAnchor="middle" fontSize="6" fontWeight="800" fill={BLUE}>⑦ KONGLONGAN</text><rect x="18" y="172" width="200" height="8" fill="#fde68a" stroke={BLUE} strokeWidth="0.8"/><text x="118" y="178" textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#0d1b2a">PLAFON — DI BAWAH KONGLONGAN</text></g>
      <g><rect x="18" y="180" width="200" height="10" fill="#c9b8e8" stroke={BLUE} strokeWidth="1"/><text x="118" y="187" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0d1b2a">⑥ DAK BETON — KALAU 2 LANTAI • KALAU 1 LANTAI LANGSUNG ATAP</text></g>
      <g><rect x="18" y="190" width="200" height="92" fill="#fff" stroke={BLUE} strokeWidth="1"/>{[30,108,186].map(x=>(<g key={x}><rect x={x} y="190" width="12" height="92" fill="#dbeafe" stroke={BLUE} strokeWidth="1"/><text x={x+6} y="240" textAnchor="middle" fontSize="5.5" fontWeight="800" fill={BLUE}>④</text><text x={x+6} y="248" textAnchor="middle" fontSize="4.5" fill={BLUE}>TIANG</text></g>))}<g><rect x="42" y="196" width="66" height="80" fill="url(#bataHatch)" stroke="#b45309" strokeWidth="0.8"/><line x1="96" y1="196" x2="96" y2="276" stroke={BLUE} strokeWidth="0.7"/><line x1="102" y1="196" x2="102" y2="276" stroke={BLUE} strokeWidth="0.7"/><text x="75" y="210" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#0d1b2a">⑤ DINDING</text><text x="75" y="220" textAnchor="middle" fontSize="5" fill="#0d1b2a">BATA • Semen+Pasir</text><text x="75" y="229" textAnchor="middle" fontSize="5" fill="#0d1b2a">PLASTER • Semen+Pasir</text><text x="75" y="238" textAnchor="middle" fontSize="5" fill="#0d1b2a">ACI • Semen+Air</text><text x="75" y="252" textAnchor="middle" fontSize="5" fontWeight="700" fill="#b45309">3 GARIS BERLAPIS</text><text x="75" y="262" textAnchor="middle" fontSize="4.5" fill="#0d1b2a">Tiang + partisi diikat</text><text x="75" y="270" textAnchor="middle" fontSize="4.5" fill="#0d1b2a">supaya kuat melekat</text><rect x="120" y="196" width="66" height="80" fill="url(#bataHatch)" stroke="#b45309" strokeWidth="0.8"/><line x1="174" y1="196" x2="174" y2="276" stroke={BLUE} strokeWidth="0.7"/><line x1="180" y1="196" x2="180" y2="276" stroke={BLUE} strokeWidth="0.7"/><text x="153" y="210" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#0d1b2a">DINDING ⑤</text><text x="153" y="220" textAnchor="middle" fontSize="5" fill="#0d1b2a">1 BATA</text><text x="153" y="229" textAnchor="middle" fontSize="5" fill="#0d1b2a">2 PLASTER</text><text x="153" y="238" textAnchor="middle" fontSize="5" fill="#0d1b2a">3 ACI HALUS</text><text x="153" y="260" textAnchor="middle" fontSize="5" fill={BLUE}>Jarak tiang 4 m →</text></g><g><line x1="36" y1="286" x2="114" y2="286" stroke={BLUE} strokeWidth="0.8"/><line x1="36" y1="282" x2="36" y2="290" stroke={BLUE} strokeWidth="0.8"/><line x1="114" y1="282" x2="114" y2="290" stroke={BLUE} strokeWidth="0.8"/><text x="75" y="296" textAnchor="middle" fontSize="5.5" fill={BLUE}>←  4 M  →</text></g></g>
      <g><rect x="18" y="282" width="200" height="8" fill="#a7e8c0" stroke={BLUE} strokeWidth="1"/><text x="118" y="288" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#0d1b2a">⑨ LANTAI — KERAMIK / SEMEN ACI • DIRAPIKAN TERAKHIR</text></g>
      <g><rect x="18" y="290" width="200" height="12" fill="#7aa8d6" stroke={BLUE} strokeWidth="1"/><text x="168" y="298" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#fff">③ SLOOF BETON BERTULANG</text></g>
      <g><rect x="18" y="302" width="200" height="58" fill="url(#tanahHatch)" stroke={BLUE} strokeWidth="1"/><text x="118" y="316" textAnchor="middle" fontSize="6" fontWeight="800" fill="#0d1b2a">① TANAH ASLI</text><text x="118" y="325" textAnchor="middle" fontSize="5.5" fill="#0d1b2a">Kalau lembek → Tiang Panjang / Bor Pile / Sepatu / Kerambah</text>{[36,114,192].map(x=>(<g key={x}><polygon points={`${x-16},302 ${x+16},302 ${x+10},326 ${x-10},326`} fill="#cbd5e1" stroke={BLUE} strokeWidth="1"/><text x={x} y={318} textAnchor="middle" fontSize="5" fontWeight="800" fill={BLUE}>②</text><line x1={x} y1="326" x2={x} y2="356" stroke={BLUE} strokeWidth="1.2"/><text x={x} y={352} textAnchor="middle" fontSize="4.5" fill={BLUE}>BOR PILE</text></g>))}<text x="118" y="340" textAnchor="middle" fontSize="5.5" fontWeight="700" fill={BLUE}>② FONDASI BATU KALI / FOOTPLAT — MENAHAN BEBAN</text></g>
      <g><text x="288" y="208" textAnchor="middle" fontSize="6.5" fontWeight="800" fill={BLUE}>DI BAWAH POTONGAN</text><rect x="238" y="214" width="104" height="18" fill="#e0f2fe" stroke={BLUE} strokeWidth="0.9"/><text x="290" y="226" textAnchor="middle" fontSize="6" fontWeight="700" fill="#0d1b2a">KAMAR MANDI / WC</text><line x1="290" y1="232" x2="290" y2="258" stroke={BLUE} strokeWidth="1.4"/><path d="M218 260 L238 260 L290 260" fill="none" stroke={BLUE} strokeWidth="1.6" strokeDasharray="4 2"/><text x="250" y="256" textAnchor="middle" fontSize="5" fill={BLUE}>PIPA DRAIN</text><rect x="238" y="260" width="104" height="42" fill="#fff" stroke={BLUE} strokeWidth="1"/><line x1="290" y1="260" x2="290" y2="302" stroke={BLUE} strokeWidth="0.8"/><text x="264" y="276" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#0d1b2a">SEPTIC</text><text x="264" y="285" textAnchor="middle" fontSize="5" fill="#0d1b2a">TANK</text><text x="316" y="276" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#0d1b2a">FILTER-</text><text x="316" y="285" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#0d1b2a">ISASI</text><text x="290" y="314" textAnchor="middle" fontSize="5" fill="#526271">WC → Drain → Septic → Filter</text><text x="290" y="324" textAnchor="middle" fontSize="5" fill="#526271">→ IPAL / resapan</text><rect x="238" y="326" width="104" height="18" fill="url(#tanahHatch)" stroke={BLUE} strokeWidth="0.7"/><text x="290" y="337" textAnchor="middle" fontSize="5" fill="#0d1b2a">TANAH • SEPTIC DI BAWAH</text></g>
      <line x1="10" y1="302" x2="350" y2="302" stroke="#0d1b2a" strokeWidth="1.2"/><text x="10" y="376" fontSize="6" fill={BLUE}>0.00 — MUKA TANAH</text><text x="290" y="376" textAnchor="middle" fontSize="6" fill={BLUE}>POTONGAN A–A • TIDAK SKALA</text><text x="118" y="390" textAnchor="middle" fontSize="5.5" fill="#526271">Angka ①–⑨ merujuk ke daftar lapis di samping / bawah.</text><text x="118" y="402" textAnchor="middle" fontSize="5.5" fill="#526271">Baca dari bawah ke atas: Tanah → … → Atap → Lantai (terakhir).</text>
    </svg>
  );
}
const instalasi = [
  { icon: Zap, title:"Instalasi Listrik", color:"#f59e0b", items:["MCB + panel utama","Kabel instalasi sesuai beban","Stop kontak di tiap ruang kerja","Lampu produksi, jemur & utilitas","Jalur terpisah untuk tungku / kettel"], note:"Panel mudah dijangkau, beri label tiap grup." },
  { icon: Droplets, title:"Instalasi Pipa Drain", color:"#1d4f9a", items:["Pipa drain Ø110 PVC","Dari dapur / cuci ke IPAL","Kemiringan drain dijaga, tidak melawan arus","Bak kontrol di tiap belokan","Drain AC masuk ke drain utama"], note:"Drain kotor & drain hujan dipisah bila memungkinkan." },
  { icon: Bath, title:"Kamar Mandi / WC / Jamban", color:"#0e7490", items:["Air bersih dari Tabung A 500L","Kran + shower + jamban","Buangan WC → Septic Tank","Septic → Filterisasi → IPAL","Ventilasi WC + cerobong bau"], note:"Septic di belakang, dekat Utilitas, mudah disedot." },
  { icon: Snowflake, title:"Instalasi AC", color:"#0284c7", items:["Jalur AC indoor → outdoor","Outdoor di area berventilasi","Drain AC ke drain utama","Stop kontak khusus AC","Tidak menetes ke area jemur / produksi"], note:"Outdoor jangan menghalangi koridor & jemur." },
];
const rabStruktur = [
  ["Fondasi + Bor Pile","Batu kali / footplat + bor pile / sepatu / kerambah bila tanah lembek","Sesuai kondisi tanah"],
  ["Sloof","Sloof beton bertulang, mengikat semua tiang","Keliling bangunan"],
  ["Tiang","Tiang / kolom beton bertulang, jarak 4 m","Ikatan ke partisi"],
  ["Dinding Bata + Plaster + Aci","Bata Semen+Pasir → Plaster Semen+Pasir → Aci Semen+Air","3 lapis, lihat potongan"],
  ["Dak","Dak beton lantai 2, campuran sama","Hanya bila 2 lantai"],
  ["Atap Baja Ringan + Reng + Genteng + Triplek + Terpal","Baja ringan + reng, triplek lapis terpal / double baja ringan, genteng atas","Bukan plastik saja"],
  ["Plafon","Plafon di bawah konglongan","Sebelum lantai dirapikan"],
  ["Lantai","Keramik / semen aci, dirapikan terakhir","Lantai dasar + dak"],
  ["Instalasi Listrik","MCB, kabel, stop kontak, lampu, panel","Per grup ruang"],
  ["Drain","Pipa drain Ø110 PVC, dapur / cuci → IPAL","+ drain AC"],
  ["WC + Septic Tank","WC / jamban, septic tank + filterisasi","Dekat Utilitas"],
  ["AC","Jalur AC, outdoor, drain AC ke drain utama","Per ruang ber-AC"],
];

function heightFor(z:Zone){
  const n = z.lines.join(" ").toUpperCase();
  if(n.includes("HALAMAN")) return 0.4;
  if(n.includes("PARKIR")) return 0.6;
  if(n.includes("JEMUR TERBUKA")) return 1.2;
  if(n.includes("PRODUKSI BATIK")) return 5;
  if(n.includes("GUDANG")) return 4.2;
  if(n.includes("UTILITAS")) return 5.5;
  if(n.includes("IPAL")) return 3;
  return 3.6;
}

export default function App(){
  const [view, setView] = useState<"2d"|"3d"|"potongan">("2d");
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [zones, setZones] = useState<Zone[]>(DEFAULT_ZONES);
  const [selected, setSelected] = useState<number|null>(0);
  const [placing, setPlacing] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLebar, setNewLebar] = useState("6");
  const [newPanjang, setNewPanjang] = useState("10");
  const [denahMsg, setDenahMsg] = useState("");
  const [denahBusy, setDenahBusy] = useState(false);
  const [showZoneList, setShowZoneList] = useState(false);
  const planRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{idx:number; sx:number; sy:number; ox:number; oy:number}|null>(null);
  const copyRef = useRef<HTMLTextAreaElement>(null);

  // RAB inputs
  const [rab, setRab] = useState({
    dindingPanjang:"40", dindingTinggi:"3.5", bataJenis:"hebel", hebelTebal:"10", merahTebal:"10", merahTinggi:"5", merahLebar:"18", batakoCampur:"Pasir + Semen + Batu Split + Air Bersih",
    besiUkuran:"12mm", besiPanjang:"240", besiBanci:false,
    hollowJenis:"Hollow C", hollowUkuran:"8", hollowTebal:"6", hollowPanjang:"120",
    pintuJumlah:"4", pintuKusenTebal:"5", pintuTotalLebar:"99", pintuTinggi:"2.4", pintuKusen:"Kusen Aluminium",
    jendelaJumlah:"8", jendelaJenis:"Boven 40 × 60 cm", jendelaKusen:"Jendela Aluminium + Kaca",
    keramikLuas:"800", keramikUkuran:"40 × 40 cm",
    plafonLuas:"800", plafonWarna:"Putih",
    atapLuas:"900", atapMode:"Triplek + Terpal",
    wcJumlah:"3",
  });
  const [rabMsg, setRabMsg] = useState("");
  const [rabBusy, setRabBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const setRabField = (k:string, v:any)=> setRab(p=>({...p,[k]:v}));

  useEffect(()=>{
    (async()=>{
      try{
        const d = await api("records.list",{collection:"denah_zones"});
        const first = d?.records?.[0];
        if(first?.value?.zones && Array.isArray(first.value.zones) && first.value.zones.length) setZones(first.value.zones);
        const r = await api("records.list",{collection:"rab_inputs"});
        const rf = r?.records?.[0];
        if(rf?.value?.inputs) setRab((p:any)=>({...p, ...rf.value.inputs}));
      }catch{ /* API belum tersedia di pratinjau — pakai denah bawaan */ }
    })();
  },[]);

  const selectedZone = selected!==null ? zones[selected] : null;

  const updateZone = (idx:number, patch:Partial<Zone>)=> setZones(z=> z.map((it,i)=> i===idx ? {...it, ...patch} : it));
  const moveSelected = (dx:number, dy:number)=>{
    if(selected===null) return;
    const z = zones[selected];
    updateZone(selected,{ x: Math.max(0, Math.min(20 - z.w, z.x+dx)), y: Math.max(0, Math.min(100 - z.h, z.y+dy)) });
  };
  const deleteSelected = ()=>{
    if(selected===null) return;
    setZones(z=> z.filter((_,i)=> i!==selected)); setSelected(null); setDenahMsg("Zona dihapus. Klik Simpan Denah untuk menyimpan.");
  };
  const resetDenah = async()=>{
    setZones(DEFAULT_ZONES); setSelected(0); setDenahMsg("Denah dikembalikan ke bawaan. Klik Simpan Denah untuk menyimpan.");
  };

  async function saveDenah(){
    setDenahBusy(true); setDenahMsg("");
    try{
      const list = await api("records.list",{collection:"denah_zones"});
      const first = list?.records?.[0];
      const value = { zones, saved_at: new Date().toISOString() };
      if(first) await api("records.replace",{collection:"denah_zones", id:first.id, value});
      else await api("records.create",{collection:"denah_zones", value, idempotency_key:`denah-${Date.now()}`});
      setDenahMsg("Denah tersimpan.");
    }catch(e:any){ setDenahMsg(`Belum tersimpan: ${e?.message||"API belum tersedia"}. Edit tetap tampil di layar ini.`); }
    setDenahBusy(false);
  }
  async function saveRab(){
    setRabBusy(true); setRabMsg("");
    try{
      const list = await api("records.list",{collection:"rab_inputs"});
      const first = list?.records?.[0];
      const value = { inputs: rab, saved_at: new Date().toISOString() };
      if(first) await api("records.replace",{collection:"rab_inputs", id:first.id, value});
      else await api("records.create",{collection:"rab_inputs", value, idempotency_key:`rab-${Date.now()}`});
      setRabMsg("Input RAB tersimpan.");
    }catch(e:any){ setRabMsg(`Belum tersimpan: ${e?.message||"API belum tersedia"}.`); }
    setRabBusy(false);
  }

  // RAB calculations
  const calc = useMemo(()=>{
    const luasDinding = num(rab.dindingPanjang)*num(rab.dindingTinggi);
    let luasPerBata = 0.12, bataNama="Hebel 60 × 20 cm";
    if(rab.bataJenis==="hebel"){ luasPerBata = 0.6*0.2; bataNama=`Hebel tebal ${rab.hebelTebal} cm — 60 × 20 cm`; }
    else if(rab.bataJenis==="merah"){ luasPerBata = (num(rab.merahLebar)/100)*(num(rab.merahTinggi)/100); bataNama=`Bata Merah tebal ${rab.merahTebal} cm — ${rab.merahLebar} × ${rab.merahTinggi} cm`; }
    else { luasPerBata = 0.4*0.2; bataNama="Batako 40 × 20 cm — Pasir + Semen + Batu Split + Air Bersih"; }
    const jmlBata = luasDinding>0 ? ceil(luasDinding/luasPerBata*1.05) : 0;
    const semenSak = rab.bataJenis==="hebel" ? ceil(luasDinding*0.12) : ceil(luasDinding*0.18);
    const pasir = +(luasDinding*0.035).toFixed(2);
    const air = ceil(luasDinding*9);
    const penguat = +(luasDinding*0.25).toFixed(1);
    const besiBatang = ceil(num(rab.besiPanjang)/(rab.besiBanci?11.5:12));
    const hollowBatang = ceil(num(rab.hollowPanjang)/6);
    const pintuTotalLebarM = (num(rab.pintuTotalLebar)/100)*num(rab.pintuJumlah);
    const jendelaArea = rab.jendelaJenis.includes("90") ? 0.4*0.9 : 0.4*0.6;
    const jendelaTotal = +(jendelaArea*num(rab.jendelaJumlah)).toFixed(2);
    const keramikDus = ceil(num(rab.keramikLuas)*1.05);
    const catLiter = ceil(num(rab.plafonLuas)*0.2);
    const atapLuas = num(rab.atapLuas);
    const baja = ceil(atapLuas*0.35); const reng = ceil(atapLuas*0.5); const genteng = ceil(atapLuas*12); const triplek = rab.atapMode==="Double Baja Ringan" ? 0 : ceil(atapLuas/2.88); const terpal = rab.atapMode==="Double Baja Ringan" ? 0 : ceil(atapLuas*1.1); const doubleBaja = rab.atapMode==="Double Baja Ringan" ? ceil(atapLuas*0.7) : 0;
    const septicVol = +(num(rab.wcJumlah)*1.8).toFixed(1);
    return { luasDinding, jmlBata, bataNama, semenSak, pasir, air, penguat, besiBatang, hollowBatang, pintuTotalLebarM, jendelaTotal, keramikDus, catLiter, baja, reng, genteng, triplek, terpal, doubleBaja, septicVol, luasPerBata };
  },[rab]);

  const rabText = [
    "RAB — PABRIK BATIK 20 × 100",
    `Dinding: Luas ${calc.luasDinding.toFixed(1)} m² | ${calc.bataNama} | Butuh ${calc.jmlBata} pcs | Semen ${calc.semenSak} sak | Pasir ${calc.pasir} m³ | Air ${calc.air} liter | Penguat/Pengeras ${calc.penguat} liter`,
    `Besi Behel ${rab.besiUkuran}${rab.besiBanci?" (Banci 11,5 m)":" (Standar 12 m)"}: Panjang ${rab.besiPanjang} m | ${calc.besiBatang} batang`,
    `Hollow ${rab.hollowJenis} ${rab.hollowUkuran} cm, plat ${rab.hollowTebal} mm (standar 6 m): Panjang ${rab.hollowPanjang} m | ${calc.hollowBatang} batang`,
    `Pintu: ${rab.pintuJumlah} buah | Daun 90 cm | Kusen ${rab.pintuKusenTebal} cm | Total lebar ${rab.pintuTotalLebar} cm | Tinggi ${rab.pintuTinggi} m | ${rab.pintuKusen} | Total lebar semua ${calc.pintuTotalLebarM.toFixed(2)} m`,
    `Jendela: ${rab.jendelaJumlah} buah | ${rab.jendelaJenis} | ${rab.jendelaKusen} | Total kaca ${calc.jendelaTotal} m²`,
    `Lantai Keramik ${rab.keramikUkuran}: Luas ${rab.keramikLuas} m² | ${calc.keramikDus} dus`,
    `Plafon: Luas ${rab.plafonLuas} m² | Cat ${rab.plafonWarna} | ${calc.catLiter} liter (2 lapis)`,
    `Atap (${rab.atapMode}): Luas ${rab.atapLuas} m² | Baja Ringan ${calc.baja} batang | Reng ${calc.reng} batang | Genteng ${calc.genteng} pcs | Triplek ${calc.triplek} lembar | Terpal ${calc.terpal} m² | Double Baja Ringan ${calc.doubleBaja} batang`,
    `Septic Tank + Filterisasi: ${rab.wcJumlah} WC | Volume septic ± ${calc.septicVol} m³ | Drain Ø110 PVC ke IPAL`,
    "Catatan: Angka ini perkiraan dari input di atas. Cek ulang di lapangan sebelum beli.",
  ].join("\n");
  const copyRab = ()=>{
    const ta = copyRef.current; if(!ta) return;
    ta.value = rabText; ta.focus(); ta.select();
    try{ const ok = document.execCommand("copy"); setCopied(ok); setRabMsg(ok ? "RAB tersalin — tempel ke Excel / Word." : "Pilih teks di kotak lalu salin manual."); }catch{ setRabMsg("Pilih teks di kotak lalu salin manual."); }
  };

  async function exportImage(format:"png"|"jpeg"){
    const svg = planRef.current?.querySelector("svg");
    if(!svg){ setDenahMsg("Gambar belum tampil — pilih 2D / 3D / Potongan dulu."); return; }
    try{
      const clone = svg.cloneNode(true) as SVGSVGElement;
      const vb = svg.viewBox.baseVal; const w = vb?.width||800; const h = vb?.height||800;
      clone.setAttribute("width", String(w)); clone.setAttribute("height", String(h)); clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
      const xml = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([xml],{type:"image/svg+xml;charset=utf-8"});
      const url = URL.createObjectURL(blob);
      const img = new Image();
      await new Promise<void>((res,rej)=>{ img.onload=()=>res(); img.onerror=()=>rej(new Error("Gagal memuat gambar")); img.src=url; });
      const scale = 2.5; const canvas = document.createElement("canvas"); canvas.width = Math.round(w*scale); canvas.height = Math.round(h*scale);
      const ctx = canvas.getContext("2d"); if(!ctx) throw new Error("Canvas tidak tersedia");
      ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0,canvas.width,canvas.height);
      URL.revokeObjectURL(url);
      const mime = format==="png" ? "image/png" : "image/jpeg";
      const data = canvas.toDataURL(mime, 0.92);
      const a = document.createElement("a"); a.href=data; a.download=`denah-pabrik-batik-${view}.${format==="png"?"png":"jpg"}`; a.click();
      setDenahMsg(`File ${format.toUpperCase()} terunduh — bisa di-upload ke GitHub / dikirim ke tukang.`);
    }catch(e:any){ setDenahMsg(`Export gagal: ${e?.message||"coba lagi"}`); }
  }

  const toMeters = (e:React.PointerEvent|React.MouseEvent)=>{
    const svg = planRef.current?.querySelector("svg"); if(!svg) return {x:0,y:0};
    const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal;
    const sx = (e.clientX - r.left)/r.width*vb.width; const sy = (e.clientY - r.top)/r.height*vb.height;
    return { x:(sx-OX)/S, y:(sy-OY)/S };
  };
  const deleteZone = (idx:number)=>{
    setZones(z=> z.filter((_,i)=> i!==idx));
    setSelected(cur=> cur===idx ? null : cur!==null && cur>idx ? cur-1 : cur);
    setDenahMsg("Zona dihapus / dibuang. Klik Simpan Denah untuk menyimpan.");
  };
  const onZonePointerDown = (e:React.PointerEvent, idx:number)=>{
    if(view!=="2d") return;
    if(placing) return; // biarkan event bubble ke SVG — mode tambah membuat zona baru di titik tap
    e.preventDefault();
    setSelected(idx);
    const z=zones[idx]; if(!z) return;
    dragRef.current={idx, sx:e.clientX, sy:e.clientY, ox:z.x, oy:z.y};
    const svg = planRef.current?.querySelector("svg");
    try{ (svg as any)?.setPointerCapture?.(e.pointerId); }catch{ /* abaikan */ }
  };
  const onPlanPointerDownSvg = (e:React.PointerEvent)=>{
    if(view!=="2d") return;
    if(placing){
      e.preventDefault();
      const p = toMeters(e);
      if(!(p.x>=0 && p.x<=20 && p.y>=0 && p.y<=100)){
        setDenahMsg("Tap di dalam kotak denah ya — tap di dalam area lahan 20 × 100 m.");
        return;
      }
      const w = Math.max(1, Math.min(20, num(newLebar,6)));
      const h = Math.max(1, Math.min(100, num(newPanjang,10)));
      const name = newName.trim() || "ZONA BARU";
      const zone:Zone = { x: Math.max(0, Math.min(20-w, p.x)), y: Math.max(0, Math.min(100-h, p.y)), w, h, fill: PALETTE[zones.length % PALETTE.length], lines:[name.toUpperCase()], size:`${w} × ${h}` };
      setZones(prev=>[...prev, zone]);
      setSelected(zones.length);
      setPlacing(false);
      setDenahMsg(`“${name}” ditambahkan di ${zone.x.toFixed(1)} m, ${zone.y.toFixed(1)} m. Mode tambah mati — zona baru terpilih. Klik Simpan Denah untuk menyimpan.`);
      return;
    }
    if(!dragRef.current) setSelected(null);
  };
  const onPlanPointerMove = (e:React.PointerEvent)=>{
    const d = dragRef.current; if(!d) return;
    e.preventDefault();
    const svg = planRef.current?.querySelector("svg"); if(!svg) return;
    const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal;
    const dxM = ((e.clientX-d.sx)/r.width*vb.width)/S; const dyM = ((e.clientY-d.sy)/r.height*vb.height)/S;
    const z = zones[d.idx]; if(!z) return;
    updateZone(d.idx,{ x: Math.max(0, Math.min(20-z.w, d.ox+dxM)), y: Math.max(0, Math.min(100-z.h, d.oy+dyM)) });
  };
  const onPlanPointerUp = (e?:React.PointerEvent)=>{
    if(e){ try{ (planRef.current?.querySelector("svg") as any)?.releasePointerCapture?.(e.pointerId); }catch{ /* abaikan */ } }
    dragRef.current=null;
  };
  const onPlanContainerPointerDown = (e:React.PointerEvent)=>{
    if(!placing) return;
    const t = e.target as Element | null;
    if(t && typeof (t as any).closest==="function" && (t as any).closest("svg")) return;
    setDenahMsg("Tap di dalam kotak denah ya — tap di dalam area lahan 20 × 100 m.");
  };

  const planContent = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
        <p className="font-extrabold text-[13px]">{view==="2d"?"PABRIK BATIK — DENAH LANTAI DASAR (BISA DIEDIT)": view==="3d"?"PABRIK BATIK — TAMPILAN 3D ISOMETRIC":"POTONGAN A–A — TANAH SAMPAI ATAP"}</p>
        <p className="mono text-[11px] text-[var(--muted)]">{view==="2d"?"20 × 100 = 2000 m² • Klik zona untuk pilih": view==="3d"?"Semua zona 2D muncul sebagai volume • Atap & dinding berketebalan":"Baca ① → ⑨ dari bawah ke atas"}</p>
      </div>

      {view==="2d" && (
        <div className="mt-2 flex flex-wrap items-center gap-2 px-1">
          <span className="text-[12px] font-bold">Zoom:</span>
          <button type="button" onClick={()=>setZoom(z=>Math.max(0.6,z-0.2))} className="px-2.5 py-1.5 rounded-lg border border-[var(--line-soft)] font-bold text-[13px] bg-white">−</button>
          <span className="mono text-[12px] w-12 text-center">{Math.round(zoom*100)}%</span>
          <button type="button" onClick={()=>setZoom(z=>Math.min(2.5,z+0.2))} className="px-2.5 py-1.5 rounded-lg border border-[var(--line-soft)] font-bold text-[13px] bg-white">+</button>
          <button type="button" onClick={()=>setZoom(1)} className="px-2.5 py-1.5 rounded-lg border border-[var(--line-soft)] text-[12px] font-bold bg-white">Reset Zoom</button>
          <span className="text-[11px] text-[var(--muted)]">Seret zona untuk geser. Atau pakai tombol panah di bawah.</span>
        </div>
      )}

      <div ref={planRef} className="p-1 sm:p-2" style={{minHeight:600}} onPointerDown={onPlanContainerPointerDown}>
        {view==="2d" && (
          <div className="overflow-auto border border-[var(--line-soft)] rounded-xl bg-white" style={{maxHeight: fullscreen? "calc(100dvh - 190px)":"none"}}>
            <div style={{width:`${zoom*100}%`, minWidth:"100%"}}>
              <svg viewBox="0 0 340 990" className="w-full h-auto block touch-none select-none" style={{touchAction:"none", minHeight:600}} role="img" aria-label="Denah pabrik batik 20 meter kali 100 meter, bisa diedit. Tap zona untuk memilih, seret untuk geser, atau aktifkan mode tambah lalu tap untuk menambah zona." onPointerDown={onPlanPointerDownSvg} onPointerMove={onPlanPointerMove} onPointerUp={onPlanPointerUp} onPointerCancel={onPlanPointerUp}>
                <defs><pattern id="hatchDenah" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#c7d8ee" strokeWidth="1"/></pattern></defs>
                <text x={132} y={14} textAnchor="middle" fontSize="7" fontWeight="700" fill={BLUE} className="mono">LEBAR LAHAN — 20 M</text>
                {[0,5,10,15,20].map(v=>(<g key={v}><line x1={X(v)} y1={20} x2={X(v)} y2={34} stroke={BLUE} strokeWidth="1"/><text x={X(v)} y={19} textAnchor="middle" fontSize="6.5" fill={BLUE} className="mono">{v}</text><line x1={X(v)} y1={934} x2={X(v)} y2={948} stroke={BLUE} strokeWidth="1"/><text x={X(v)} y={962} textAnchor="middle" fontSize="6.5" fill={BLUE} className="mono">{v} m</text></g>))}
                <line x1={X(0)} y1={26} x2={X(20)} y2={26} stroke={BLUE} strokeWidth="1.2"/><line x1={X(0)} y1={940} x2={X(20)} y2={940} stroke={BLUE} strokeWidth="1.2"/>
                {[0,10,20,30,40,50,60,70,80,90,100].map(v=>(<g key={v}><line x1={30} y1={Y(v)} x2={X(0)} y2={Y(v)} stroke={BLUE} strokeWidth="0.8"/><text x={24} y={Y(v)+2} textAnchor="end" fontSize="6.5" fill={BLUE} className="mono">{v}</text><line x1={X(20)} y1={Y(v)} x2={X(20)} y2={Y(v)} stroke={BLUE} strokeWidth="0.8"/><text x={242} y={Y(v)+2} fontSize="6.5" fill={BLUE} className="mono">{v} m</text></g>))}
                <text x={14} y={480} textAnchor="middle" fontSize="7" fontWeight="700" fill={BLUE} transform="rotate(-90 14 480)">PANJANG LAHAN — 100 M</text>
                <text x={292} y={480} textAnchor="middle" fontSize="7" fontWeight="700" fill={BLUE} transform="rotate(90 292 480)">PANJANG — 100 M</text>
                <g><circle cx={292} cy={52} r={14} fill="#fff" stroke={BLUE} strokeWidth="1.2"/><path d="M292 62 L292 42 M292 42 L288 48 M292 42 L296 48" stroke={BLUE} strokeWidth="1.4" fill="none"/><text x={292} y={76} textAnchor="middle" fontSize="7" fontWeight="800" fill={BLUE}>UTARA</text><text x={292} y={86} textAnchor="middle" fontSize="5.5" fill="#526271">DEPAN ↑</text></g>
                <g><rect x={258} y={102} width={72} height={52} fill="#fff" stroke={BLUE} strokeWidth="1"/><text x={294} y={113} textAnchor="middle" fontSize="6.5" fontWeight="800" fill={BLUE}>KETERANGAN</text><text x={264} y={124} fontSize="6" fill="#0d1b2a">— — —  Potongan A–A</text><text x={264} y={134} fontSize="6" fill="#0d1b2a">▭  Dinding tembok</text><text x={264} y={144} fontSize="6" fill="#0d1b2a">●  Tiang, jarak 4 m</text></g>
                {zones.map((z,i)=>{
                  const cx = X(z.x+z.w/2); const cy = Y(z.y+z.h/2); const isSel = selected===i; const narrow = z.w<=4;
                  return (
                    <g key={i} onPointerDown={(e)=>onZonePointerDown(e,i)} style={{cursor: placing?"crosshair":"grab"}}>
                      <rect x={X(z.x)-6} y={Y(z.y)-6} width={z.w*S+12} height={z.h*S+12} fill="#ffffff" opacity={0} aria-label={`Pilih zona ${z.lines.join(" ")}`} />
                      <rect x={X(z.x)} y={Y(z.y)} width={z.w*S} height={z.h*S} fill={z.fill} stroke={isSel?"#d97706":"#1e4a8a"} strokeWidth={isSel?2.2:1.1} strokeDasharray={isSel?"4 2":undefined}/>
                      {isSel && <rect x={X(z.x)-2} y={Y(z.y)-2} width={z.w*S+4} height={z.h*S+4} fill="none" stroke="#d97706" strokeWidth="0.8"/>}
                      <text x={cx} y={cy-(z.lines.length>1?4:0)} textAnchor="middle" fontSize={narrow?6:7} fontWeight="800" fill="#0d1b2a" className="zone-label" style={{overflowWrap:"anywhere"}}>{z.lines.map((l,idx)=>(<tspan key={idx} x={cx} dy={idx===0?0:8}>{l}</tspan>))}</text>
                      <text x={cx} y={cy+(z.lines.length>1?14:10)} textAnchor="middle" fontSize="6" fontWeight="600" fill={BLUE} className="mono">{z.size}</text>
                      {z.detail && z.h>=10 && <text x={cx} y={cy+(z.lines.length>1?23:19)} textAnchor="middle" fontSize="5" fill="#526271">{z.detail.length>28?z.detail.slice(0,28):z.detail}</text>}
                    </g>
                  );
                })}
                {selected!==null && zones[selected] && (()=>{
                  const z = zones[selected]; const cx = X(z.x+z.w); const cy = Y(z.y);
                  return (<g onPointerDown={(e)=>{ e.stopPropagation(); e.preventDefault(); deleteZone(selected); }} style={{cursor:"pointer"}} role="button" aria-label={`Hapus zona terpilih ${z.lines.join(" ")}`}><title>Hapus zona terpilih — Buang</title><circle cx={cx} cy={cy} r={20} fill="#ffffff" opacity={0}/><circle cx={cx} cy={cy} r={12} fill="#dc2626" stroke="#ffffff" strokeWidth={2}/><text x={cx} y={cy+4} textAnchor="middle" fontSize={11} fontWeight={900} fill="#ffffff" pointerEvents="none">X</text></g>);
                })()}
                <line x1={X(10)} y1={Y(0)} x2={X(10)} y2={Y(100)} stroke="#d97706" strokeWidth="1.4" strokeDasharray="7 4"/>
                <circle cx={X(10)} cy={Y(0)} r={8} fill="#d97706"/><text x={X(10)} y={Y(0)+3} textAnchor="middle" fontSize="7" fontWeight="900" fill="#fff">A</text>
                <circle cx={X(10)} cy={Y(100)} r={8} fill="#d97706"/><text x={X(10)} y={Y(100)+3} textAnchor="middle" fontSize="7" fontWeight="900" fill="#fff">A</text>
                <text x={X(10)+10} y={Y(50)} fontSize="6" fontWeight="800" fill="#d97706">POTONGAN A–A →</text>
                <g transform="translate(258 920)"><text x={0} y={-6} fontSize="6" fontWeight="700" fill={BLUE}>SKALA 1:200</text><line x1="0" y1="0" x2="45" y2="0" stroke={BLUE} strokeWidth="2"/><line x1="0" y1="-4" x2="0" y2="4" stroke={BLUE} strokeWidth="1"/><line x1="45" y1="-4" x2="45" y2="4" stroke={BLUE} strokeWidth="1"/><text x={22} y={12} textAnchor="middle" fontSize="5.5" fill={BLUE}>0 — 5 M</text></g>
                <text x={132} y={980} textAnchor="middle" fontSize="6" fill="#526271">Denah bisa diedit — klik zona, hapus, tambah, geser. Ukuran label = ukuran arahan pemilik.</text>
              </svg>
            </div>
          </div>
        )}
        {view==="3d" && (
          <div className="overflow-auto border border-[var(--line-soft)] rounded-xl bg-white" style={{maxHeight: fullscreen? "calc(100dvh - 190px)":"none"}}>
            <svg viewBox="0 0 860 760" className="w-full h-auto block min-w-[520px]" role="img" aria-label="Tampilan 3D isometric pabrik batik, semua zona 2D menjadi volume bangunan">
              <defs><pattern id="genteng3d" width="12" height="8" patternUnits="userSpaceOnUse"><rect width="12" height="8" fill="#b45309"/><line x1="0" y1="0" x2="12" y2="0" stroke="#7c2d12" strokeWidth="1"/></pattern></defs>
              <text x={430} y={26} textAnchor="middle" fontSize="16" fontWeight="900" fill={BLUE}>3D ISOMETRIC — PABRIK BATIK 20 × 100 M</text>
              <text x={430} y={46} textAnchor="middle" fontSize="11" fill="#526271">Atap: Genteng paling atas • Triplek + Terpal / Double Baja Ringan • Baja Ringan + Reng • Dinding 3 lapis • Plafon di bawah konglongan</text>
              {(()=>{
                const Sc=7.2; const OX3=430; const OY3=150;
                const P=(px:number,py:number,pz:number):[number,number]=> [OX3+(px-py)*0.866*Sc, OY3+(px+py)*0.5*Sc - pz*Sc*1.1];
                const ground:[number,number][]=[P(0,0,0),P(20,0,0),P(20,100,0),P(0,100,0)];
                return (<g>
                  <polygon points={ground.map(p=>p.join(",")).join(" ")} fill="#eaf2ff" stroke={BLUE} strokeWidth="1.5"/>
                  <text x={P(10,50,0)[0]} y={P(10,50,0)[1]+18} textAnchor="middle" fontSize="10" fontWeight="800" fill={BLUE}>LAHAN 20 × 100</text>
                  {zones.map((z,i)=>{
                    const hgt = heightFor(z);
                    const top=[P(z.x,z.y,hgt),P(z.x+z.w,z.y,hgt),P(z.x+z.w,z.y+z.h,hgt),P(z.x,z.y+z.h,hgt)];
                    const left=[P(z.x,z.y,hgt),P(z.x,z.y+z.h,hgt),P(z.x,z.y+z.h,0),P(z.x,z.y,0)];
                    const right=[P(z.x+z.w,z.y,hgt),P(z.x+z.w,z.y+z.h,hgt),P(z.x+z.w,z.y+z.h,0),P(z.x+z.w,z.y,0)];
                    const roof=[P(z.x,z.y,hgt+0.35),P(z.x+z.w,z.y,hgt+0.35),P(z.x+z.w,z.y+z.h,hgt+0.35),P(z.x,z.y+z.h,hgt+0.35)];
                    const c = P(z.x+z.w/2, z.y+z.h/2, hgt+0.35);
                    const isSel = selected===i;
                    return (<g key={i} onClick={()=>setSelected(i)} style={{cursor:"pointer"}}>
                      <polygon points={left.map(p=>p.join(",")).join(" ")} fill="#cbd5e1" stroke={BLUE} strokeWidth="0.7"/>
                      <polygon points={right.map(p=>p.join(",")).join(" ")} fill="#94a3b8" stroke={BLUE} strokeWidth="0.7"/>
                      <polygon points={top.map(p=>p.join(",")).join(" ")} fill={z.fill} stroke={BLUE} strokeWidth={isSel?2:0.8}/>
                      <polygon points={roof.map(p=>p.join(",")).join(" ")} fill="url(#genteng3d)" stroke="#7c2d12" strokeWidth="0.6" opacity="0.95"/>
                      <line x1={P(z.x,z.y,hgt)[0]} y1={P(z.x,z.y,hgt)[1]} x2={P(z.x,z.y,hgt+0.35)[0]} y2={P(z.x,z.y,hgt+0.35)[1]} stroke="#7c2d12" strokeWidth="0.6"/>
                      <text x={c[0]} y={c[1]-4} textAnchor="middle" fontSize={z.w<=4?8:10} fontWeight="900" fill="#0d1b2a" style={{overflowWrap:"anywhere"}}>{z.lines.join(" ")}</text>
                      <text x={c[0]} y={c[1]+9} textAnchor="middle" fontSize="8" fontWeight="700" fill={BLUE}>{z.size} • T ±{hgt} m</text>
                      <text x={c[0]} y={c[1]+20} textAnchor="middle" fontSize="7" fill="#334155">Dinding tebal • Plafon • Atap</text>
                    </g>);
                  })}
                  <g><text x={P(0,0,0)[0]-10} y={P(0,0,0)[1]+40} fontSize="10" fontWeight="800" fill={BLUE}>DEPAN / GATE 6M ↑</text><text x={P(0,100,0)[0]} y={P(0,100,0)[1]+30} textAnchor="middle" fontSize="10" fontWeight="800" fill="#b45309">BELAKANG • CEROBONG 12M • UTILITAS • IPAL</text></g>
                </g>);
              })()}
              <g transform="translate(20 700)"><text x={0} y={0} fontSize="11" fontWeight="800" fill={BLUE}>KETERANGAN 3D</text><text x={0} y={18} fontSize="11" fill="#0d1b2a">■ Atap genteng + triplek + terpal / double baja ringan</text><text x={0} y={34} fontSize="11" fill="#0d1b2a">■ Dinding 3 lapis (bata • plaster • aci) — ada ketebalan</text><text x={0} y={50} fontSize="11" fill="#0d1b2a">■ Plafon di bawah konglongan • Lantai dirapikan terakhir</text></g>
            </svg>
          </div>
        )}
        {view==="potongan" && (
          <div className="overflow-auto border border-[var(--line-soft)] rounded-xl bg-white" style={{maxHeight: fullscreen? "calc(100dvh - 190px)":"none"}}>
            <div className="min-w-[560px]"><PotonganSVG/></div>
          </div>
        )}
      </div>
      <p className="px-1 pb-1 text-[12.5px] leading-relaxed text-[var(--muted)]">Klik zona untuk pilih - Hapus untuk hapus - Tambah untuk gambar lagi - Geser untuk pindah ke letak yang benar, yang lebih efisien dan efektif.</p>
      {placing && <p className="mx-1 mb-2 rounded-lg bg-amber-100 border border-amber-300 px-3 py-2 text-[13px] font-bold text-amber-900">Mode Tambah aktif - Tap di denah untuk menaruh {newName || "ZONA BARU"} {newLebar} x {newPanjang} m. Satu tap langsung muncul, lalu mode tambah otomatis mati.</p>}
      {denahMsg && <p className="mx-1 mb-2 rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 text-[13px]">{denahMsg}</p>}
    </div>
  );

  const editorPanel = (
    <div className="mt-3 grid gap-3 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] p-4">
        <p className="font-extrabold text-[14px] flex items-center gap-2"><Plus size={16}/> Tambah Zona Baru — Gambar Lagi</p>
        <p className="text-[12px] text-[var(--muted)] mt-1 leading-relaxed">Isi nama & ukuran, tekan “Aktifkan Tambah & Klik Denah”, lalu klik posisi di denah. Tanpa install Paint / program drawing.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="col-span-2 text-[12px] font-bold">Nama Zona <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Contoh: Gudang Kain" className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 text-[14px] bg-white text-black"/></label>
          <label className="text-[12px] font-bold">Lebar (m) — sumbu X <input type="number" min="1" max="20" inputMode="decimal" value={newLebar} onChange={e=>setNewLebar(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 text-[14px] bg-white text-black"/></label>
          <label className="text-[12px] font-bold">Panjang (m) — sumbu Y <input type="number" min="1" max="100" inputMode="decimal" value={newPanjang} onChange={e=>setNewPanjang(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 text-[14px] bg-white text-black"/></label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={()=>{ if(view!=="2d") setView("2d"); setPlacing(true); }} className="inline-flex items-center gap-1.5 bg-amber-400 text-[#0b1a2e] font-extrabold text-[13px] px-3.5 py-2.5 rounded-lg"><MousePointerClick size={15}/> {placing?"Klik di denah…":"Aktifkan Tambah & Klik Denah"}</button>
          {placing && <button type="button" onClick={()=>setPlacing(false)} className="px-3.5 py-2.5 rounded-lg border border-[var(--line-soft)] font-bold text-[13px]">Batalkan</button>}
        </div>
      </div>
      <div className="rounded-2xl border border-[var(--line-soft)] bg-[var(--surface)] p-4">
        <p className="font-extrabold text-[14px]">Zona Terpilih</p>
        {selectedZone ? (
          <div className="mt-2">
            <label className="text-[12px] font-bold">Nama <input value={selectedZone.lines.join(" ")} onChange={e=>updateZone(selected!,{lines:[e.target.value.toUpperCase()], size:`${selectedZone.w} × ${selectedZone.h}`})} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 text-[14px] bg-white text-black"/></label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="text-[12px] font-bold">Posisi X (m) <input type="number" min={0} max={20-selectedZone.w} step={1} value={selectedZone.x} onChange={e=>updateZone(selected!,{x: Math.max(0, Math.min(20-selectedZone.w, num(e.target.value)))})} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 bg-white text-black"/></label>
              <label className="text-[12px] font-bold">Posisi Y (m) <input type="number" min={0} max={100-selectedZone.h} step={1} value={selectedZone.y} onChange={e=>updateZone(selected!,{y: Math.max(0, Math.min(100-selectedZone.h, num(e.target.value)))})} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 bg-white text-black"/></label>
              <label className="text-[12px] font-bold">Lebar (m) <input type="number" value={selectedZone.w} onChange={e=>{const w=Math.max(1,num(e.target.value)); updateZone(selected!,{w, size:`${w} × ${selectedZone.h}`});}} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 bg-white text-black"/></label>
              <label className="text-[12px] font-bold">Panjang (m) <input type="number" value={selectedZone.h} onChange={e=>{const h=Math.max(1,num(e.target.value)); updateZone(selected!,{h, size:`${selectedZone.w} × ${h}`});}} className="mt-1 w-full rounded-lg border border-[var(--line-soft)] px-3 py-2.5 bg-white text-black"/></label>
            </div>
            <div className="mt-3">
              <p className="text-[12px] font-bold flex items-center gap-1"><Move size={14}/> Geser Zona (tombol panah)</p>
              <div className="mt-1.5 inline-grid grid-cols-3 gap-1">
                <span/><button type="button" onClick={()=>moveSelected(0,-1)} className="px-3 py-2 rounded-lg bg-[#0b1a2e] text-white font-black">↑</button><span/>
                <button type="button" onClick={()=>moveSelected(-1,0)} className="px-3 py-2 rounded-lg bg-[#0b1a2e] text-white font-black">←</button>
                <button type="button" onClick={()=>moveSelected(0,1)} className="px-3 py-2 rounded-lg bg-[#0b1a2e] text-white font-black">↓</button>
                <button type="button" onClick={()=>moveSelected(1,0)} className="px-3 py-2 rounded-lg bg-[#0b1a2e] text-white font-black">→</button>
              </div>
              <p className="text-[11px] text-[var(--muted)] mt-1">Tiap klik = 1 m. Bisa juga diseret langsung di denah 2D.</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={deleteSelected} className="inline-flex items-center gap-1.5 bg-red-600 text-white font-bold text-[13px] px-3.5 py-2.5 rounded-lg min-h-[44px]"><Trash2 size={15}/> Hapus Zona Terpilih — Buang</button>
              <button type="button" onClick={deleteSelected} aria-label="Buang zona terpilih" className="px-3.5 py-2.5 rounded-lg bg-red-600 text-white font-black text-[14px] min-h-[44px] min-w-[44px]">✕</button>
              <button type="button" onClick={()=>setSelected(null)} className="px-3.5 py-2.5 rounded-lg border border-[var(--line-soft)] font-bold text-[13px]">Batal Pilih</button>
            </div>
          </div>
        ) : <p className="mt-2 text-[13px] text-[var(--muted)]">Belum ada zona dipilih. Klik salah satu zona di denah 2D / 3D.</p>}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--line-soft)] pt-3">
          <button type="button" onClick={saveDenah} disabled={denahBusy} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white font-bold text-[13px] px-3.5 py-2.5 rounded-lg disabled:opacity-50"><Save size={15}/> {denahBusy?"Menyimpan…":"Simpan Denah"}</button>
          <button type="button" onClick={resetDenah} className="inline-flex items-center gap-1.5 border border-[var(--line-soft)] font-bold text-[13px] px-3.5 py-2.5 rounded-lg bg-white"><RotateCcw size={15}/> Reset Denah</button>
          <button type="button" onClick={()=>setShowZoneList(s=>!s)} className="px-3.5 py-2.5 rounded-lg border border-[var(--line-soft)] font-bold text-[13px] bg-white">{showZoneList?"Sembunyikan Daftar":"Daftar Semua Zona"}</button>
        </div>
        {showZoneList && <ul className="mt-3 space-y-1 text-[13px]">{zones.map((z,i)=>(<li key={i} className="flex justify-between items-center gap-2 border-b border-dashed border-[var(--line-soft)] py-1"><button type="button" onClick={()=>setSelected(i)} className="font-bold text-left min-h-[44px]">{z.lines.join(" ")}</button><span className="flex items-center gap-2"><span className="mono text-[var(--blue)]">{z.size}</span><button type="button" onClick={()=>deleteZone(i)} aria-label={`Hapus ${z.lines.join(" ")}`} className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white font-black text-[12px] min-h-[44px] min-w-[44px]">✕</button></span></li>))}</ul>}
      </div>
    </div>
  );

  const rabPanel = (
    <section id="rab-kalkulator" className="mt-10">
      <p className="mono text-[11px] font-bold tracking-[0.18em] text-[var(--blue)]">05 — KALKULATOR RAB • TINGGAL ISI</p>
      <h2 className="text-[clamp(22px,4.5vw,34px)] font-black leading-tight">Kalkulator RAB — Tinggal Isi</h2>
      <p className="text-[13px] text-[var(--muted)] mt-1 max-w-[760px] leading-relaxed">Ketik angka di kolom. Hasil langsung berubah. Ukuran bata, besi, hollow, pintu, jendela, keramik, plafon, atap, dan septic memakai ukuran yang pemilik sebutkan.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {/* Dinding */}
        <div className="rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] p-4">
          <h3 className="font-extrabold flex gap-2 items-center"><Layers size={17}/> Dinding</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-[12px] font-bold">Panjang dinding (m) <input type="number" inputMode="decimal" value={rab.dindingPanjang} onChange={e=>setRabField("dindingPanjang",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="text-[12px] font-bold">Tinggi dinding (m) <input type="number" inputMode="decimal" value={rab.dindingTinggi} onChange={e=>setRabField("dindingTinggi",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="col-span-2 text-[12px] font-bold">Jenis Bata <select value={rab.bataJenis} onChange={e=>setRabField("bataJenis",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="hebel">Hebel — 60 × 20 cm</option><option value="merah">Bata Merah</option><option value="batako">Batako — 40 × 20 cm</option></select></label>
            {rab.bataJenis==="hebel" && <label className="text-[12px] font-bold">Tebal Hebel <select value={rab.hebelTebal} onChange={e=>setRabField("hebelTebal",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="7">7 cm</option><option value="10">10 cm</option></select></label>}
            {rab.bataJenis==="merah" && <>
              <label className="text-[12px] font-bold">Tebal Bata Merah <select value={rab.merahTebal} onChange={e=>setRabField("merahTebal",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="8">8 cm</option><option value="10">10 cm</option></select></label>
              <label className="text-[12px] font-bold">Tinggi Bata <select value={rab.merahTinggi} onChange={e=>setRabField("merahTinggi",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="5">5 cm</option><option value="3.5">3,5 cm</option><option value="4">4 cm</option></select></label>
              <label className="text-[12px] font-bold">Lebar Bata <select value={rab.merahLebar} onChange={e=>setRabField("merahLebar",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="18">18 cm</option><option value="15">15 cm</option><option value="20">20 cm</option></select></label>
            </>}
            {rab.bataJenis==="batako" && <p className="col-span-2 text-[12px] leading-relaxed bg-amber-50 border border-amber-200 rounded-lg p-2">Campuran batako: <b>Pasir + Semen + Batu Split + Air Bersih</b>. Air harus bersih.</p>}
          </div>
          <div className="mt-3 rounded-xl bg-[var(--surface)] p-3 text-[13px] leading-relaxed"><b>Hasil dinding:</b><br/>Luas <b>{calc.luasDinding.toFixed(1)} m²</b> • {calc.bataNama}<br/>Bata <b>{calc.jmlBata} pcs</b> (sudah +5% potong / pecah) • Semen <b>{calc.semenSak} sak</b> • Pasir <b>{calc.pasir} m³</b><br/>Air <b>{calc.air} liter</b> • Penguat / Pengeras <b>{calc.penguat} liter</b></div>
        </div>
        {/* Besi + Hollow */}
        <div className="rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] p-4">
          <h3 className="font-extrabold flex gap-2 items-center"><Hammer size={17}/> Besi Behel & Hollow</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-[12px] font-bold">Besi Behel <select value={rab.besiUkuran} onChange={e=>setRabField("besiUkuran",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black">{["8mm","10mm","12mm","13mm Ulir","13mm Biasa","16mm Ulir","16mm Biasa"].map(o=><option key={o}>{o}</option>)}</select></label>
            <label className="text-[12px] font-bold">Panjang dibutuhkan (m) <input type="number" inputMode="decimal" value={rab.besiPanjang} onChange={e=>setRabField("besiPanjang",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="col-span-2 flex items-center gap-2 text-[12px] font-bold"><input type="checkbox" checked={rab.besiBanci} onChange={e=>setRabField("besiBanci",e.target.checked)} className="w-4 h-4"/> Besi banci (bukan JKS / Krakatau Steel) — panjang 11,5–11,7 m</label>
            <p className="col-span-2 text-[12px] text-[var(--muted)]">Standar besi 12 m / batang. Banci dihitung 11,5 m / batang.</p>
            <p className="col-span-2 rounded-xl bg-[var(--surface)] p-3 text-[13px]"><b>Hasil besi:</b> {calc.besiBatang} batang {rab.besiUkuran} {rab.besiBanci?"(banci)":"(standar)"}</p>
            <label className="text-[12px] font-bold">Jenis Hollow <select value={rab.hollowJenis} onChange={e=>setRabField("hollowJenis",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option>Hollow C</option><option>Hollow H</option><option>Hollow Bim Keras</option></select></label>
            <label className="text-[12px] font-bold">Ukuran Hollow <select value={rab.hollowUkuran} onChange={e=>setRabField("hollowUkuran",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black">{["5","6","7","8","9","10"].map(o=><option key={o} value={o}>{o} cm</option>)}</select></label>
            <label className="text-[12px] font-bold">Tebal Plat <select value={rab.hollowTebal} onChange={e=>setRabField("hollowTebal",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="5">5 mm</option><option value="6">6 mm</option><option value="8">8 mm</option></select></label>
            <label className="text-[12px] font-bold">Panjang dibutuhkan (m) <input type="number" inputMode="decimal" value={rab.hollowPanjang} onChange={e=>setRabField("hollowPanjang",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <p className="col-span-2 rounded-xl bg-[var(--surface)] p-3 text-[13px]"><b>Hasil hollow:</b> {calc.hollowBatang} batang — {rab.hollowJenis} {rab.hollowUkuran} cm, plat {rab.hollowTebal} mm (standar 6 m / batang)</p>
          </div>
        </div>
        {/* Pintu + Jendela */}
        <div className="rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] p-4">
          <h3 className="font-extrabold flex gap-2 items-center"><Home size={17}/> Pintu & Jendela</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-[12px] font-bold">Jumlah Pintu <input type="number" value={rab.pintuJumlah} onChange={e=>setRabField("pintuJumlah",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="text-[12px] font-bold">Kusen <select value={rab.pintuKusen} onChange={e=>setRabField("pintuKusen",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option>Kusen Kayu</option><option>Kusen Aluminium</option></select></label>
            <label className="text-[12px] font-bold">Tebal Kusen <select value={rab.pintuKusenTebal} onChange={e=>setRabField("pintuKusenTebal",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="4">4 cm</option><option value="5">5 cm</option></select></label>
            <label className="text-[12px] font-bold">Total Lebar + Kusen <select value={rab.pintuTotalLebar} onChange={e=>setRabField("pintuTotalLebar",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="98">98 cm</option><option value="99">99 cm</option><option value="100">1 m</option></select></label>
            <label className="text-[12px] font-bold">Tinggi Pintu + Kusen <select value={rab.pintuTinggi} onChange={e=>setRabField("pintuTinggi",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option value="2">2 m</option><option value="2.4">2,4 m</option><option value="2.5">2,5 m</option></select></label>
            <p className="text-[12px] self-end bg-[var(--surface)] rounded-lg p-2.5">Daun pintu <b>90 cm</b> + kusen = total di atas.</p>
            <p className="col-span-2 rounded-xl bg-[var(--surface)] p-3 text-[13px]"><b>Hasil pintu:</b> {rab.pintuJumlah} buah • Total lebar semua <b>{calc.pintuTotalLebarM.toFixed(2)} m</b> • {rab.pintuKusen}, kusen {rab.pintuKusenTebal} cm</p>
            <label className="text-[12px] font-bold">Jumlah Jendela <input type="number" value={rab.jendelaJumlah} onChange={e=>setRabField("jendelaJumlah",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="text-[12px] font-bold">Jenis Boven <select value={rab.jendelaJenis} onChange={e=>setRabField("jendelaJenis",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option>Boven 40 × 60 cm</option><option>Pintu Boven 40 × 90 cm</option></select></label>
            <label className="col-span-2 text-[12px] font-bold">Kusen Jendela <select value={rab.jendelaKusen} onChange={e=>setRabField("jendelaKusen",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option>Jendela Aluminium + Kaca</option><option>Kusen Kayu + Kaca</option></select></label>
            <p className="col-span-2 rounded-xl bg-[var(--surface)] p-3 text-[13px]"><b>Hasil jendela:</b> {rab.jendelaJumlah} buah {rab.jendelaJenis} • Total kaca <b>{calc.jendelaTotal} m²</b> • {rab.jendelaKusen}</p>
          </div>
        </div>
        {/* Lantai, plafon, atap, septic */}
        <div className="rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] p-4">
          <h3 className="font-extrabold flex gap-2 items-center"><Sun size={17}/> Lantai • Plafon • Atap • Septic</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-[12px] font-bold">Luas Lantai (m²) <input type="number" inputMode="decimal" value={rab.keramikLuas} onChange={e=>setRabField("keramikLuas",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="text-[12px] font-bold">Ukuran Keramik <select value={rab.keramikUkuran} onChange={e=>setRabField("keramikUkuran",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option>40 × 40 cm</option><option>60 × 60 cm</option></select></label>
            <p className="col-span-2 text-[13px] bg-[var(--surface)] rounded-lg p-2.5"><b>Keramik:</b> {calc.keramikDus} dus (cadangan 5%)</p>
            <label className="text-[12px] font-bold">Luas Plafon (m²) <input type="number" inputMode="decimal" value={rab.plafonLuas} onChange={e=>setRabField("plafonLuas",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="text-[12px] font-bold">Warna Cat Plafon <select value={rab.plafonWarna} onChange={e=>setRabField("plafonWarna",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black">{["Putih","Krem","Abu","Biru Muda","Hijau Muda"].map(o=><option key={o}>{o}</option>)}</select></label>
            <p className="col-span-2 text-[13px] bg-[var(--surface)] rounded-lg p-2.5"><b>Cat plafon {rab.plafonWarna}:</b> {calc.catLiter} liter (2 lapis, ±10 m² / liter / lapis)</p>
            <label className="text-[12px] font-bold">Luas Atap (m²) <input type="number" inputMode="decimal" value={rab.atapLuas} onChange={e=>setRabField("atapLuas",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <label className="text-[12px] font-bold">Mode Atap <select value={rab.atapMode} onChange={e=>setRabField("atapMode",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"><option>Triplek + Terpal</option><option>Double Baja Ringan</option></select></label>
            <p className="col-span-2 text-[13px] bg-[var(--surface)] rounded-lg p-2.5 leading-relaxed"><b>Atap:</b> Baja Ringan {calc.baja} batang • Reng {calc.reng} batang • Genteng {calc.genteng} pcs • Triplek {calc.triplek} lembar • Terpal {calc.terpal} m² • Double Baja Ringan {calc.doubleBaja} batang</p>
            <label className="text-[12px] font-bold">Jumlah WC / Kamar Mandi <input type="number" value={rab.wcJumlah} onChange={e=>setRabField("wcJumlah",e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 bg-white text-black"/></label>
            <p className="text-[12px] self-end bg-[var(--surface)] rounded-lg p-2.5"><b>Septic ±{calc.septicVol} m³</b> • Filterisasi → IPAL</p>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] overflow-hidden">
        <div className="px-4 pt-4 flex flex-wrap justify-between gap-2"><p className="font-extrabold">Hasil RAB — Tabel Ringkasan</p><p className="text-[12px] text-[var(--muted)]">Salin untuk Excel / Word</p></div>
        <div className="overflow-x-auto mt-3"><table className="w-full min-w-[640px] text-[13px] leading-relaxed"><thead><tr className="bg-[#0b1a2e] text-white text-left"><th className="px-3 py-3">Item</th><th className="px-3 py-3">Spesifikasi</th><th className="px-3 py-3">Hasil</th></tr></thead><tbody>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Dinding</td><td className="px-3 py-2.5">{calc.bataNama}</td><td className="px-3 py-2.5">{calc.luasDinding.toFixed(1)} m² • {calc.jmlBata} pcs • Semen {calc.semenSak} sak • Pasir {calc.pasir} m³ • Air {calc.air} L • Penguat {calc.penguat} L</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Besi Behel</td><td className="px-3 py-2.5">{rab.besiUkuran} {rab.besiBanci?"Banci 11,5 m":"Standar 12 m"}</td><td className="px-3 py-2.5">{rab.besiPanjang} m → {calc.besiBatang} batang</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Hollow</td><td className="px-3 py-2.5">{rab.hollowJenis} {rab.hollowUkuran} cm, plat {rab.hollowTebal} mm</td><td className="px-3 py-2.5">{rab.hollowPanjang} m → {calc.hollowBatang} batang (6 m)</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Pintu</td><td className="px-3 py-2.5">Daun 90 cm, kusen {rab.pintuKusenTebal} cm, total {rab.pintuTotalLebar} cm × {rab.pintuTinggi} m, {rab.pintuKusen}</td><td className="px-3 py-2.5">{rab.pintuJumlah} buah • total lebar {calc.pintuTotalLebarM.toFixed(2)} m</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Jendela</td><td className="px-3 py-2.5">{rab.jendelaJenis}, {rab.jendelaKusen}</td><td className="px-3 py-2.5">{rab.jendelaJumlah} buah • kaca {calc.jendelaTotal} m²</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Lantai Keramik</td><td className="px-3 py-2.5">{rab.keramikUkuran}</td><td className="px-3 py-2.5">{rab.keramikLuas} m² → {calc.keramikDus} dus</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Plafon + Cat</td><td className="px-3 py-2.5">Cat {rab.plafonWarna}, 2 lapis</td><td className="px-3 py-2.5">{rab.plafonLuas} m² → {calc.catLiter} liter</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Atap</td><td className="px-3 py-2.5">{rab.atapMode}</td><td className="px-3 py-2.5">{rab.atapLuas} m² → Baja {calc.baja} • Reng {calc.reng} • Genteng {calc.genteng} pcs • Triplek {calc.triplek} • Terpal {calc.terpal} m² • Double {calc.doubleBaja}</td></tr>
          <tr className="border-t"><td className="px-3 py-2.5 font-bold">Septic + Filter + Drain</td><td className="px-3 py-2.5">WC → Drain Ø110 → Septic → Filterisasi → IPAL</td><td className="px-3 py-2.5">{rab.wcJumlah} WC → septic ±{calc.septicVol} m³</td></tr>
        </tbody></table></div>
        <div className="p-4 flex flex-wrap gap-2 items-center">
          <button type="button" onClick={copyRab} className="inline-flex items-center gap-1.5 bg-[#0b1a2e] text-white font-bold text-[13px] px-4 py-2.5 rounded-lg"><Copy size={15}/> Salin RAB</button>
          <button type="button" onClick={saveRab} disabled={rabBusy} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white font-bold text-[13px] px-4 py-2.5 rounded-lg disabled:opacity-50"><Save size={15}/> {rabBusy?"Menyimpan…":"Simpan Input RAB"}</button>
          {rabMsg && <span className="text-[13px]">{rabMsg}</span>}{copied && <span className="text-[13px] text-emerald-700 font-bold">Tersalin.</span>}
        </div>
        <textarea ref={copyRef} aria-label="Teks RAB untuk disalin" className="mx-4 mb-4 w-[calc(100%-2rem)] h-28 rounded-lg border border-[var(--line-soft)] p-3 text-[12px] mono bg-white text-black" defaultValue={rabText} onChange={()=>{}} />
        <p className="px-4 pb-4 text-[12px] text-[var(--muted)] leading-relaxed">Hasil di atas adalah perkiraan dari input. Cek ulang volume di lapangan dan harga material setempat sebelum membeli.</p>
      </div>
    </section>
  );

  return (
    <div data-safe-area-inset-root style={{boxSizing:"border-box", paddingTop:"var(--safe-area-inset-top)"}} className="min-h-screen w-full bg-[var(--paper)] text-[var(--ink)] overflow-x-clip">
      <header className="relative z-30 bg-[#0b1a2e] text-white shadow-lg" style={fullscreen?{display:"none"}:undefined} aria-hidden={fullscreen || undefined}>
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 pt-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="mono text-[10px] sm:text-[11px] tracking-[0.18em] text-sky-300">PABRIK BATIK • DENAH & POTONGAN • SKALA 1:200</p>
            <span className="mono text-[10px] sm:text-[11px] bg-white/10 border border-white/20 rounded-full px-2.5 py-1">UNTUK JURI & TUKANG</span>
          </div>
          <h1 className="mt-2 text-[clamp(22px,5.2vw,42px)] leading-[1.05] font-black tracking-tight [overflow-wrap:anywhere]">DENAH + POTONGAN — Pabrik Batik 20×100 = 2000m²</h1>
          <p className="mt-2 text-[13px] sm:text-[15px] leading-relaxed text-slate-200 [overflow-wrap:anywhere]">Fondasi – Sloof – Tiang – Dinding – Dak – Atap Baja Ringan – Plafon – Lantai – Instalasi</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={()=>setFullscreen(true)} className="inline-flex items-center gap-1.5 bg-amber-400 text-[#0b1a2e] font-extrabold text-[12px] px-3.5 py-2 rounded-full"><Maximize2 size={14}/> Fullscreen</button>
            <div className="inline-flex overflow-hidden rounded-full border border-white/30" role="group" aria-label="Mode tampilan">
              <button type="button" onClick={()=>setView("2d")} className={`px-3.5 py-2 text-[12px] font-extrabold ${view==="2d"?"bg-white text-[#0b1a2e]":"bg-white/10 text-white"}`}>2D</button>
              <button type="button" onClick={()=>setView("3d")} className={`px-3.5 py-2 text-[12px] font-extrabold border-x border-white/30 ${view==="3d"?"bg-white text-[#0b1a2e]":"bg-white/10 text-white"}`}>3D</button>
              <button type="button" onClick={()=>setView("potongan")} className={`px-3.5 py-2 text-[12px] font-extrabold ${view==="potongan"?"bg-white text-[#0b1a2e]":"bg-white/10 text-white"}`}>Potongan</button>
            </div>
            <button type="button" onClick={()=>exportImage("png")} className="inline-flex items-center gap-1.5 bg-white text-[#0b1a2e] font-bold text-[12px] px-3.5 py-2 rounded-full"><Download size={14}/> Download PNG</button>
            <button type="button" onClick={()=>exportImage("jpeg")} className="inline-flex items-center gap-1.5 border border-white/30 text-white font-bold text-[12px] px-3.5 py-2 rounded-full"><Download size={14}/> Download JPG</button>
          </div>
          <p className="mt-2 text-[11px] text-slate-300 leading-relaxed">File bisa disimpan sebagai PNG / JPG untuk di-upload ke GitHub / dikirim ke tukang. Yang tampil di layar (2D / 3D / Potongan) itulah yang ter-download.</p>
          <nav className="mt-3 flex flex-wrap gap-2 text-[12px] font-bold" aria-label="Navigasi halaman">
            <a href="#denah" className="bg-sky-600 hover:bg-sky-500 px-3 py-2 rounded-lg">1 • DENAH</a>
            <a href="#potongan" className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg">2 • POTONGAN A–A</a>
            <a href="#instalasi" className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg">3 • INSTALASI</a>
            <a href="#rab" className="bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg">4 • RAB STRUKTUR</a>
            <a href="#rab-kalkulator" className="bg-amber-400 text-[#0b1a2e] px-3 py-2 rounded-lg">5 • KALKULATOR RAB</a>
          </nav>
        </div>
      </header>

      {fullscreen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-black pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex flex-col">
            <div className="max-w-[1200px] w-full mx-auto px-3 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-2 py-2">
                <p className="font-black text-[16px]">FULLSCREEN — {view==="2d"?"DENAH 2D":view==="3d"?"DENAH 3D":"POTONGAN A–A"} • 20 × 100 M</p>
                <div className="flex flex-wrap gap-2">
                  <div className="inline-flex overflow-hidden rounded-full border border-slate-300" role="group" aria-label="Mode tampilan fullscreen">
                    <button type="button" onClick={()=>setView("2d")} className={`px-3 py-2 text-[12px] font-extrabold ${view==="2d"?"bg-[#0b1a2e] text-white":"bg-white"}`}>2D</button>
                    <button type="button" onClick={()=>setView("3d")} className={`px-3 py-2 text-[12px] font-extrabold border-x ${view==="3d"?"bg-[#0b1a2e] text-white":"bg-white"}`}>3D</button>
                    <button type="button" onClick={()=>setView("potongan")} className={`px-3 py-2 text-[12px] font-extrabold ${view==="potongan"?"bg-[#0b1a2e] text-white":"bg-white"}`}>Potongan</button>
                  </div>
                  <button type="button" onClick={()=>exportImage("png")} className="px-3 py-2 rounded-full bg-amber-400 font-bold text-[12px]">Download PNG</button>
                  <button type="button" onClick={()=>exportImage("jpeg")} className="px-3 py-2 rounded-full border font-bold text-[12px]">Download JPG</button>
                  <button type="button" onClick={()=>setFullscreen(false)} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#0b1a2e] text-white font-bold text-[12px]"><Minimize2 size={14}/> Keluar Fullscreen</button>
                </div>
              </div>
              <div className="rounded-2xl border-2 border-[#1e4a8a] blueprint-grid">{planContent}</div>
              {view==="2d" && editorPanel}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-[1120px] mx-auto px-4 sm:px-6 pb-10" style={fullscreen?{display:"none"}:undefined} aria-hidden={fullscreen || undefined}>
        <section className="mt-4 grid gap-3 sm:grid-cols-[1.1fr_1.6fr]">
          <div className="rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] p-4">
            <p className="mono text-[11px] font-bold tracking-widest text-[var(--blue)]">CARA BACA • 30 DETIK</p>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed">
              <li><b>Atas = depan.</b> Masuk lewat Gate 6M, halaman depan, lalu produksi.</li>
              <li><b>Garis oranye A–A</b> di denah = lokasi Potongan A–A.</li>
              <li><b>Angka ①–⑨</b> di potongan = urutan lapis dari tanah ke atap.</li>
              <li><b>Fullscreen</b> membuat denah / potongan mengisi seluruh layar.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-[var(--line-soft)] bg-white dark:bg-[var(--surface)] p-4">
            <p className="mono text-[11px] font-bold tracking-widest text-[var(--blue)]">ALUR PRODUKSI</p>
            <p className="mt-2 text-[13px] leading-relaxed flex flex-wrap items-center gap-1 [overflow-wrap:anywhere]"><span className="font-bold">Halaman</span><ArrowRight size={14} className="text-[var(--blue)]"/><span>Parkir / Kantor</span><ArrowRight size={14} className="text-[var(--blue)]"/><span>Canting</span><ArrowRight size={14} className="text-[var(--blue)]"/><span>Pematangan + Sarian</span><ArrowRight size={14} className="text-[var(--blue)]"/><span>Produksi Batik</span><ArrowRight size={14} className="text-[var(--blue)]"/><span>Jemur</span><ArrowRight size={14} className="text-[var(--blue)]"/><span>QC</span><ArrowRight size={14} className="text-[var(--blue)]"/><span className="font-bold">Utilitas / IPAL</span></p>
            <p className="mt-2 text-[12px] text-[var(--muted)] leading-relaxed">Kotor & panas di belakang (tungku, kettel, IPAL). Bersih & tamu di depan (kantor, halaman).</p>
          </div>
        </section>

        <section id="denah" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="mono text-[11px] font-bold tracking-[0.18em] text-[var(--blue)]">01 — DENAH • TOP VIEW • BISA DIEDIT</p><h2 className="text-[clamp(22px,4.5vw,34px)] font-black leading-tight">Denah 20 × 100 M</h2><p className="text-[13px] sm:text-sm text-[var(--muted)] mt-1">Skala 1:200 • Depan di atas • Belakang di bawah • Garis A–A memanjang tengah.</p></div>
            <div className="flex gap-2"><span className="inline-flex items-center gap-1 text-[11px] font-bold border border-[var(--line)] rounded-full px-2.5 py-1.5"><Ruler size={13}/> 20 M (lebar)</span><span className="inline-flex items-center gap-1 text-[11px] font-bold border border-[var(--line)] rounded-full px-2.5 py-1.5"><Ruler size={13}/> 100 M (panjang)</span></div>
          </div>
          <div className="mt-4 rounded-2xl border-2 border-[var(--line)] bg-white overflow-hidden blueprint-grid">{planContent}</div>
          {editorPanel}
          <div className="mt-3 rounded-xl border border-[var(--line-soft)] bg-[var(--surface)] p-3"><p className="font-bold text-[13px]">Daftar zona tampil di panel editor di atas — pilih zona dari denah atau dari daftar di panel.</p></div>
        </section>

        <section id="potongan" className="mt-10">
          <p className="mono text-[11px] font-bold tracking-[0.18em] text-[var(--blue)]">02 — POTONGAN A–A • PALING PENTING</p>
          <h2 className="text-[clamp(22px,4.5vw,34px)] font-black leading-tight">Potongan A–A: Tanah sampai Atap</h2>
          <p className="text-[13px] sm:text-sm text-[var(--muted)] mt-1 max-w-[760px] leading-relaxed">Gambar ini yang dibaca tukang. Urutan di kanan dibaca <b>dari bawah ke atas</b>. Angka ①–⑨ di gambar sama dengan nomor di daftar. Untuk potongan fullscreen, tekan <b>Potongan</b> lalu <b>Fullscreen</b>.</p>
          <div className="mt-4 grid lg:grid-cols-[1.15fr_1fr] gap-4 items-start">
            <div className="rounded-2xl border-2 border-[var(--line)] bg-white p-2 sm:p-3 blueprint-grid">
              <div className="flex justify-between px-1 pt-1"><p className="font-extrabold text-[13px]">POTONGAN A–A — MEMANJANG</p><p className="mono text-[11px] text-[var(--muted)]">TANAH → ATAP</p></div>
              <PotonganSVG/>
              <div className="mx-1 mb-2 rounded-xl bg-amber-50 border border-amber-300 p-3 text-[12.5px] leading-relaxed text-amber-900"><p className="font-extrabold flex gap-1.5 items-start"><TriangleAlert size={16} className="shrink-0 mt-0.5"/> Pesan pemilik — wajib diingat tukang:</p><p className="mt-1 font-bold">“Tiang dan partisi harus diikat supaya kuat melekat.”</p><p className="mt-1">Jangan biarkan tiang dan dinding bergerak sendiri-sendiri. Sloof mengikat tiang di bawah, dinding 3 lapis menempel ke tiang.</p></div>
            </div>
            <div className="space-y-2"><p className="mono text-[11px] font-bold tracking-widest text-[var(--blue)]">LABEL DI KANAN • URUTAN DARI BAWAH KE ATAS • BACA ① → ⑨</p>{potongan.map(item=>(<article key={item.n} className="flex gap-3 rounded-xl border border-[var(--line-soft)] bg-white dark:bg-[var(--surface)] p-3"><span className="shrink-0 w-8 h-8 rounded-full grid place-items-center font-black text-[13px] text-white" style={{background:BLUE}}>{item.n}</span><div className="min-w-0"><h3 className="font-extrabold text-[13px] leading-tight [overflow-wrap:anywhere]">{item.title}</h3><p className="text-[12.5px] leading-relaxed text-[var(--muted)] mt-0.5 [overflow-wrap:anywhere]">{item.desc}</p>{item.n===5 && <p className="mt-1.5 inline-flex flex-wrap gap-1"><span className="text-[11px] font-bold bg-[#fde8e8] border border-[#e8a0a0] px-2 py-0.5 rounded-full">1 BATA</span><span className="text-[11px] font-bold bg-[#e8eff7] border border-[var(--line-soft)] px-2 py-0.5 rounded-full">2 PLASTER</span><span className="text-[11px] font-bold bg-white border border-[var(--line-soft)] px-2 py-0.5 rounded-full">3 ACI</span></p>}{item.n===8 && <p className="mt-1.5 text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-1 rounded-lg inline-block">Bukan plastik saja — Triplek + Terpal, atau Double Baja Ringan.</p>}</div></article>))}
              <div className="rounded-xl bg-[#0b1a2e] text-white p-3.5 text-[12.5px] leading-relaxed"><p className="font-extrabold">Untuk tukang — cek 3 hal ini dulu:</p><p className="mt-1 flex gap-1.5"><CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-300"/> Tanah lembek? Pasang penguat dulu, baru fondasi.</p><p className="mt-1 flex gap-1.5"><CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-300"/> Sloof harus menerus & mengikat semua tiang.</p><p className="mt-1 flex gap-1.5"><CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-300"/> Lantai paling akhir — jangan diaci sebelum atap & plafon beres.</p></div>
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-[var(--line-soft)] bg-[var(--surface)] p-4 grid sm:grid-cols-3 gap-3 text-[13px] leading-relaxed"><div><p className="font-extrabold flex gap-1.5 items-center"><Bath size={16}/> SEPTIC TANK</p><p className="mt-1 text-[var(--muted)]">Di belakang, dekat Utilitas & WC. Mudah diakses untuk perawatan & penyedotan.</p></div><div><p className="font-extrabold flex gap-1.5 items-center"><Layers size={16}/> FILTERISASI</p><p className="mt-1 text-[var(--muted)]">Setelah septic, air melalui filterisasi sebelum ke IPAL / resapan.</p></div><div><p className="font-extrabold flex gap-1.5 items-center"><Droplets size={16}/> PIPA DRAIN</p><p className="mt-1 text-[var(--muted)]">Kamar Mandi / WC → Pipa Drain → Septic Tank → Filterisasi. Jaga kemiringan & bak kontrol.</p></div></div>
        </section>

        <section id="instalasi" className="mt-10">
          <p className="mono text-[11px] font-bold tracking-[0.18em] text-[var(--blue)]">03 — INSTALASI</p>
          <h2 className="text-[clamp(22px,4.5vw,34px)] font-black leading-tight">Instalasi — 4 Jalur, Jangan Tercampur</h2>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">{instalasi.map(card=>{ const Icon=card.icon; return (<article key={card.title} className="rounded-2xl border-2 border-[var(--line)] bg-white dark:bg-[var(--surface)] p-4"><div className="flex items-center gap-2.5"><span className="w-10 h-10 rounded-xl grid place-items-center text-white shrink-0" style={{background:card.color}}><Icon size={20}/></span><h3 className="font-extrabold text-[15px] leading-tight [overflow-wrap:anywhere]">{card.title}</h3></div><ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed">{card.items.map(it=>(<li key={it} className="flex gap-2"><span className="text-[var(--blue)] font-black">•</span><span className="[overflow-wrap:anywhere]">{it}</span></li>))}</ul><p className="mt-3 rounded-lg bg-[var(--surface)] border border-[var(--line-soft)] px-3 py-2 text-[12px] leading-relaxed"><b>Catatan:</b> {card.note}</p></article>); })}</div>
          <div className="mt-3 grid sm:grid-cols-3 gap-3 text-[12.5px] leading-relaxed"><p className="rounded-xl border border-[var(--line-soft)] bg-[var(--surface)] p-3 flex gap-2"><Flame size={16} className="shrink-0 text-orange-600"/><span><b>Utilitas panas:</b> Tungku Api + Kettel Uap 500L (2×250L berjenjang 36 cm) + 2 Turbin Turbo + Alternator Truk + Jambangan Bak Kolam.</span></p><p className="rounded-xl border border-[var(--line-soft)] bg-[var(--surface)] p-3 flex gap-2"><Factory size={16} className="shrink-0 text-[var(--blue)]"/><span><b>Cerobong 12M</b> di belakang, jauh dari jemur & jalur tamu. Perhatikan arah angin & tinggi atap.</span></p><p className="rounded-xl border border-[var(--line-soft)] bg-[var(--surface)] p-3 flex gap-2"><Sun size={16} className="shrink-0 text-amber-600"/><span><b>Jemur:</b> Terbuka untuk matahari langsung, tertutup untuk hujan / malam. Keduanya dekat produksi.</span></p></div>
        </section>

        <section id="rab" className="mt-10">
          <p className="mono text-[11px] font-bold tracking-[0.18em] text-[var(--blue)]">04 — RAB STRUKTUR</p>
          <h2 className="text-[clamp(22px,4.5vw,34px)] font-black leading-tight">RAB Struktur — Sederhana</h2>
          <p className="text-[13px] text-[var(--muted)] mt-1">Tanpa harga pasti per item. Patokan biaya ada di catatan kaki. Untuk hitung jumlah bahan, pakai Kalkulator RAB di bawah.</p>
          <div className="mt-4 rounded-2xl border-2 border-[var(--line)] overflow-hidden bg-white dark:bg-[var(--surface)]"><div className="overflow-x-auto"><table className="w-full min-w-[520px] text-[13px] leading-relaxed"><thead><tr className="bg-[#0b1a2e] text-white text-left"><th className="px-3 py-3 font-extrabold w-[44px]">No</th><th className="px-3 py-3 font-extrabold">Pekerjaan Struktur</th><th className="px-3 py-3 font-extrabold">Lingkup / Spesifikasi</th><th className="px-3 py-3 font-extrabold">Catatan</th></tr></thead><tbody>{rabStruktur.map((row,i)=>(<tr key={i} className="border-t border-[var(--line-soft)] align-top"><td className="px-3 py-2.5 mono font-bold text-[var(--blue)]">{String(i+1).padStart(2,"0")}</td><td className="px-3 py-2.5 font-bold [overflow-wrap:anywhere]">{row[0]}</td><td className="px-3 py-2.5 [overflow-wrap:anywhere]">{row[1]}</td><td className="px-3 py-2.5 text-[var(--muted)] [overflow-wrap:anywhere]">{row[2]}</td></tr>))}</tbody></table></div><div className="bg-amber-50 border-t-2 border-amber-400 px-4 py-3.5"><p className="font-extrabold text-[13px] flex gap-2 items-start"><FileText size={16} className="shrink-0 mt-0.5"/> Catatan kaki — patokan biaya:</p><p className="mt-1 text-[13px] leading-relaxed font-bold">Sesuai RAB 5jt/m + 200k arsitek + 200k pelaksana per meter.</p><p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">Artinya: hitung volume / meter lari per pekerjaan dari denah & potongan ini, lalu kalikan dengan patokan di atas. Harga final mengikuti survei tanah, harga material, dan kesepakatan dengan pelaksana — bukan harga pasti di tabel ini.</p></div></div>
          <div className="mt-3 rounded-xl border border-[var(--line-soft)] bg-[var(--surface)] p-4 text-[12.5px] leading-relaxed flex gap-2"><Hammer size={16} className="shrink-0 mt-0.5 text-[var(--blue)]"/><p><b>Untuk juri:</b> Satu lembar ini dibaca bersama denah & potongan — lahan, struktur berlapis, dan instalasi sudah satu cerita. <b>Untuk tukang:</b> Ikuti urutan potongan ①–⑨, jaga ikatan tiang–dinding, dan selesaikan lantai paling akhir.</p></div>
        </section>

        {rabPanel}

        <footer className="mt-10 pt-4 border-t border-[var(--line-soft)] flex flex-wrap justify-between gap-2 text-[12px] text-[var(--muted)]"><p>Denah + Potongan — Pabrik Batik 20 × 100 = 2000 m² • SVG vektor presisi • Bahasa Indonesia</p><p className="mono">Gate 6M 6+8+6 | GSB 10M | Taman 10M</p></footer>
      </main>
    </div>
  );
}
