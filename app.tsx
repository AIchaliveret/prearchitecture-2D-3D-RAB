import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Download, Copy, Check, Layers, Box, ListChecks, AlertTriangle, Save, Eraser, FileSpreadsheet, ChevronDown } from 'lucide-react';

type Room = { id:string; name:string; ukuran:string; luas:number; jenis:'Zona'|'Sub-ruangan'; isi:string; x:number;y:number;w:number;h:number; color:string; h3d:number; };
const ROOMS: Room[] = [
  {id:'halaman',name:'Halaman depan',ukuran:'20 x 10',luas:200,jenis:'Zona',isi:'carpark + taman',x:0,y:0,w:20,h:10,color:'#1d2f45',h3d:6},
  {id:'parkir-motor',name:'Parkir motor',ukuran:'6 x 21',luas:126,jenis:'Zona',isi:'Parkir motor',x:0,y:10,w:6,h:21,color:'#263a2a',h3d:5},
  {id:'koridor',name:'Ruang koridor dan storage',ukuran:'4 x 21',luas:84,jenis:'Zona',isi:'Koridor + storage',x:6,y:10,w:4,h:21,color:'#3a2f1d',h3d:14},
  {id:'kantor',name:'Ruang kantor',ukuran:'4 x 6',luas:24,jenis:'Sub-ruangan',isi:'Kantor — di blok timur Y10–31',x:10.3,y:10.4,w:9.4,h:6,color:'#22344e',h3d:16},
  {id:'kamar',name:'Ruang kamar',ukuran:'4 x 6',luas:24,jenis:'Sub-ruangan',isi:'Kamar — di blok timur Y10–31',x:10.3,y:16.7,w:9.4,h:6,color:'#22344e',h3d:16},
  {id:'gudang-serba',name:'Gudang serba guna',ukuran:'4 x 4',luas:16,jenis:'Sub-ruangan',isi:'Gudang serba guna — di blok timur',x:10.3,y:23,w:9.4,h:6,color:'#22344e',h3d:16},
  {id:'garasi',name:'Garasi dan access loading',ukuran:'6 x 6',luas:36,jenis:'Zona',isi:'Garasi + access loading',x:0,y:31,w:6,h:6,color:'#3b2a3a',h3d:18},
  {id:'gudang-utama',name:'Gudang utama',ukuran:'6 x 10',luas:60,jenis:'Zona',isi:'Gudang utama — strip Y31–41',x:6,y:31,w:6,h:10,color:'#41331f',h3d:20},
  {id:'canting',name:'Ruang proses canting',ukuran:'6 x 29',luas:174,jenis:'Zona',isi:'Include ruang sarian 1',x:0,y:37,w:6,h:29,color:'#2a3a52',h3d:16},
  {id:'sarian1',name:'Ruang sarian 1',ukuran:'—',luas:0,jenis:'Sub-ruangan',isi:'Di dalam zona Canting',x:0.3,y:38,w:5.4,h:5,color:'#344a68',h3d:10},
  {id:'pelangian',name:'Ruang pelangian',ukuran:'—',luas:0,jenis:'Sub-ruangan',isi:'Di dalam zona Canting',x:0.3,y:45,w:5.4,h:7,color:'#344a68',h3d:10},
  {id:'sarian2',name:'Ruang sarian 2',ukuran:'—',luas:0,jenis:'Sub-ruangan',isi:'Di dalam zona Canting',x:0.3,y:54,w:5.4,h:6,color:'#344a68',h3d:10},
  {id:'gudang-kecil',name:'Gudang kecil',ukuran:'14 x 29',luas:406,jenis:'Zona',isi:'Kontainer timur Y37–66',x:6,y:37,w:14,h:29,color:'#243c35',h3d:22},
  {id:'produksi',name:'Produksi Batik',ukuran:'14 x 17',luas:280,jenis:'Zona',isi:'Giant Furnace + Medium Furnace',x:6,y:66,w:14,h:17,color:'#4a2b1d',h3d:18},
  {id:'giant',name:'Giant Furnace',ukuran:'2x Kuali Ø120 cm',luas:0,jenis:'Sub-ruangan',isi:'2x Kuali Ø120 cm — di dalam Produksi',x:7,y:67,w:6,h:5,color:'#6b3a1f',h3d:12},
  {id:'medium',name:'Medium Furnace',ukuran:'6 x 9',luas:45,jenis:'Sub-ruangan',isi:'Medium Furnace 6 x 9 m (usable) — di dalam Produksi',x:14,y:67,w:5,h:9,color:'#6b3a1f',h3d:12},
  {id:'jemur-terbuka',name:'Ruang Jemur Terbuka',ukuran:'14 x 35',luas:490,jenis:'Zona',isi:'Pagar 1,5 m',x:6,y:83,w:14,h:17,color:'#2f3f1e',h3d:4},
  {id:'jemur-tertutup',name:'Ruang Jemur Tertutup',ukuran:'6 x 43',luas:258,jenis:'Zona',isi:'Jemur tertutup — lajur barat',x:0,y:66,w:6,h:34,color:'#2f3f1e',h3d:12},
  {id:'lab',name:'Lab QC',ukuran:'6 x 7',luas:42,jenis:'Zona',isi:'Lab QC — ujung selatan',x:0.3,y:93,w:2.7,h:7,color:'#3a2a4a',h3d:14},
  {id:'sarian-bersih',name:'Ruang Sarian Bersih',ukuran:'6 x 7',luas:42,jenis:'Zona',isi:'Sarian Bersih — ujung selatan',x:3.3,y:93,w:2.7,h:7,color:'#3a2a4a',h3d:14},
  {id:'utilitas',name:'Utilitas',ukuran:'7 x 12',luas:84,jenis:'Zona',isi:'Sistem Uap + Turbin + Alternator Truk 24V',x:13,y:83,w:7,h:12,color:'#0e3a4a',h3d:24},
  {id:'parkir-loading',name:'Parkir / Loading',ukuran:'5 x 12',luas:60,jenis:'Zona',isi:'Parkir Motor 12 slot + Access Loading + Garasi Mobil 1 unit + Halaman Depan Taman',x:0,y:0,w:20,h:10,color:'#1d2f45',h3d:6},
];
const naiveSum = ROOMS.reduce((a,r)=>a+r.luas,0);
type Saved = { roomId:string; keep:boolean; note:string; };
type Rec = { id:string; value:any; updated_at:string };

async function api(action:string, args:any){
  const res = await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,args})});
  const j = await res.json().catch(()=>({}));
  if(!res.ok || j.error) throw new Error(j.error || `Gagal (${res.status})`);
  return j.data;
}

export default function App(){
  const [tab,setTab]=useState<'2d'|'3d'|'daftar'>('2d');
  const [selected,setSelected]=useState('produksi');
  const [layers,setLayers]=useState({utilitas:true,jemuran:true,furnace:true,gate:true});
  const [rotate,setRotate]=useState(-25);
  const [tilt,setTilt]=useState(58);
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState<'Semua'|'Keep saja'|'Zona saja'|'Sub saja'>('Semua');
  const [kept,setKept]=useState<Record<string,boolean>>({});
  const [notes,setNotes]=useState<Record<string,string>>({});
  const [recordIds,setRecordIds]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState<string|null>(null);
  const [lastSaved,setLastSaved]=useState<string|null>(null);
  const [loadErr,setLoadErr]=useState<string|null>(null);
  const [showTsv,setShowTsv]=useState(false);
  const [showScript,setShowScript]=useState(false);
  const tsvRef=useRef<HTMLTextAreaElement>(null);

  const reloadRecords = async()=>{
    const data = await api("records.list",{collection:"denah_ruangan"});
    const k:Record<string,boolean>={}, n:Record<string,string>={}, ids:Record<string,string>={}; let latest='';
    for(const r of (data.records||[])){
      const v=r.value as Saved; if(!v||!v.roomId) continue;
      k[v.roomId]=!!v.keep; n[v.roomId]=v.note||''; ids[v.roomId]=r.id;
      if(r.updated_at && r.updated_at>latest) latest=r.updated_at;
    }
    setKept(k); setNotes(n); setRecordIds(ids);
    if(latest) setLastSaved(new Date(latest).toLocaleString('id-ID'));
  };
  useEffect(()=>{ reloadRecords().catch(e=>setLoadErr('Penyimpanan belum tersedia di pratinjau. Perubahan Keep & Catatan di sesi ini belum tersimpan permanen.')); },[]);

  const sel = ROOMS.find(r=>r.id===selected) || ROOMS[0];
  const filtered = useMemo(()=>ROOMS.filter(r=>{
    if(filter==='Keep saja' && !kept[r.id]) return false;
    if(filter==='Zona saja' && r.jenis!=='Zona') return false;
    if(filter==='Sub saja' && r.jenis!=='Sub-ruangan') return false;
    if(search && !(r.name+' '+r.isi+' '+r.ukuran).toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }),[search,filter,kept]);

  const keptRooms = ROOMS.filter(r=>kept[r.id]);
  const keptArea = keptRooms.reduce((a,r)=>a+r.luas,0);

  async function saveOne(roomId:string, keepVal:boolean, noteVal:string){
    const existing = recordIds[roomId];
    const value={roomId,keep:keepVal,note:noteVal};
    if(existing){ await api("records.replace",{collection:"denah_ruangan",id:existing,value}); }
    else { const created = await api("records.create",{collection:"denah_ruangan",value,idempotency_key:`denah-${roomId}`}); setRecordIds(p=>({...p,[roomId]:created.id})); }
    setLastSaved(new Date().toLocaleString('id-ID'));
  }
  async function toggleKeep(roomId:string){
    const next=!kept[roomId];
    setKept(p=>({...p,[roomId]:next})); setMsg(null);
    try{ await saveOne(roomId,next,notes[roomId]||''); setMsg(next?`Keep tersimpan: ${ROOMS.find(r=>r.id===roomId)?.name}`:`Keep dilepas: ${ROOMS.find(r=>r.id===roomId)?.name}`); }
    catch(e:any){ setKept(p=>({...p,[roomId]:!next})); setMsg(`Gagal menyimpan: ${e.message||e}`); }
  }
  async function saveNote(roomId:string){
    setBusy(true); try{ await saveOne(roomId,!!kept[roomId],notes[roomId]||''); setMsg('Catatan tersimpan.'); }catch(e:any){ setMsg(`Gagal menyimpan catatan: ${e.message||e}`);} setBusy(false);
  }
  async function keepAll(){
    const rows = ROOMS.filter(r=>!kept[r.id]);
    setBusy(true); let saved=0; let error:string|null=null;
    try{ for(const row of rows){ await saveOne(row.id,true,notes[row.id]||''); setKept(p=>({...p,[row.id]:true})); saved+=1; } }catch(e){ error=e instanceof Error?e.message:String(e); }
    let reloadError:string|null=null; try{ await reloadRecords(); }catch(e){ reloadError=e instanceof Error?e.message:String(e); }
    setMsg(`Keep Semua: tersimpan ${saved} dari ${rows.length}. Sisa ${rows.length-saved}.${error?` Error: ${error}`:''}${reloadError?` Reload: ${reloadError}`:''}`);
    setBusy(false);
  }
  async function clearKeep(){
    setBusy(true); let saved=0; let error:string|null=null;
    const rows=ROOMS.filter(r=>kept[r.id]);
    try{ for(const row of rows){ await saveOne(row.id,false,notes[row.id]||''); setKept(p=>({...p,[row.id]:false})); saved+=1; } }catch(e){ error=e instanceof Error?e.message:String(e); }
    try{ await reloadRecords(); }catch{}
    setMsg(`Hapus Keep: ${saved} ruangan dilepas.${error?` Error: ${error}`:''}`); setBusy(false);
  }

  const csv = useMemo(()=>{
    const head='Keep,Ruangan,Ukuran (PxL),Luas m2,Jenis,Isi / Keterangan,Catatan';
    const rows=ROOMS.map(r=>[kept[r.id]?'YA':'',`"${r.name}"`,`"${r.ukuran}"`,r.luas,r.jenis,`"${r.isi}"`,`"${(notes[r.id]||'').replace(/"/g,"'")}"`].join(','));
    return [head,...rows].join('\n');
  },[kept,notes]);
  const tsv = useMemo(()=> ROOMS.map(r=>[kept[r.id]?'KEEP':'',r.name,r.ukuran,r.luas,r.jenis,r.isi,notes[r.id]||''].join('\t')).join('\n'),[kept,notes]);

  function exportCsv(){
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='denah-batik-20x100-daftar-ruangan.csv'; a.click(); URL.revokeObjectURL(url); setMsg('CSV diunduh.');
  }
  function copyText(text:string, label:string){
    const ta=tsvRef.current; if(ta){ ta.value=text; ta.select(); document.execCommand('copy'); setMsg(`${label} disalin — tempel (Paste) di Google Sheets.`); }
  }
  const scriptSample = `function doPost(e){
  var data = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  sheet.appendRow([new Date(), data.roomId||"", data.keep?"KEEP":"", data.note||""]);
  return ContentService.createTextOutput(JSON.stringify({ok:true}));
}`;

  return (
  <div data-safe-area-inset-root style={{boxSizing:'border-box',paddingTop:'var(--safe-area-inset-top)',minHeight:'100vh',background:'var(--bg)'}} className="overflow-x-clip">
    {/* HEADER */}
    <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-5 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mono text-[11px] tracking-[0.22em] text-[#ffcc00]">DENAH PABRIK BATIK • TOP VIEW</div>
            <h1 className="font-display leading-[0.95] mt-1" style={{fontSize:'clamp(28px,5vw,52px)'}}>Denah Pabrik Batik<br/><span className="text-[#ffcc00]">20 × 100 M = 2000 M²</span></h1>
            <p className="text-[var(--muted)] text-sm mt-2 max-w-[640px]">Denah 2D + 3D + Daftar Ruangan — Keep &amp; Save. Semua angka di bawah memakai angka pengguna, tanpa diubah.</p>
          </div>
          <div className="flex flex-wrap gap-1.5 max-w-[420px]">
            {['20×100 = 2000 m²','Skala 1:200','Top View','Gate 6+8+6','GSB 10 M'].map(b=><span key={b} className="mono text-[11px] px-2 py-1 rounded-full border border-[var(--line)] bg-[var(--surface)]">{b}</span>)}
          </div>
        </div>
        <nav className="flex gap-1 mt-4 overflow-x-auto" aria-label="Tab utama">
          {([['2d','DENAH 2D'],['3d','3D'],['daftar','DAFTAR RUANGAN & SAVE']] as const).map(([k,label])=>(
            <button key={k} onClick={()=>setTab(k)} className={`px-4 py-2.5 rounded-t-lg text-sm font-bold whitespace-nowrap border ${tab===k?'bg-[#ffcc00] text-black border-[#ffcc00]':'bg-[var(--surface)] border-[var(--line)]'}`}>{label}</button>
          ))}
        </nav>
      </div>
    </header>

    <main className="max-w-[1280px] mx-auto px-3 sm:px-5 pb-10">
      {/* EXPLANATION */}
      <section className="mt-4 rounded-2xl border-2 border-[#ffcc00] bg-[#fff3c4] text-black p-4 sm:p-5">
        <div className="flex gap-2"><AlertTriangle size={22}/><h2 className="font-bold text-lg leading-tight">Kenapa jumlah baris ≠ luas lahan? Baca ini dulu.</h2></div>
        <p className="mt-2 text-[15px] leading-relaxed">Kalau semua baris dijumlah mentah-mentah, hasilnya <b>&gt; 2000 m²</b> — karena sebagian baris adalah <b>SUB-RUANGAN di dalam zona kontainer yang lebih besar</b>. Contoh: Canting / Pelangian / Sarian hidup di dalam Gudang Kecil 14×29 = 406; Giant + Medium Furnace hidup di dalam Produksi 14×17 = 280. Karena itu denah 2D menata <b>zona kontainer</b> hingga menutupi 20×100, dan sub-ruangan digambar sebagai kotak di dalam / ditulis sebagai anak di tabel.</p>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <div className="bg-white rounded-xl p-3 border"><div className="mono text-xs">LUAS LAHAN (DENAH)</div><div className="font-display text-3xl">2000 m²</div><div className="text-sm">20 m × 100 m — ini luas yang dipakai denah.</div></div>
          <div className="bg-white rounded-xl p-3 border"><div className="mono text-xs">JUMLAH BARIS TERDAFTAR</div><div className="font-display text-3xl">{naiveSum} m² <span className="text-base font-sans font-bold">(naif)</span></div><div className="text-sm">Termasuk sub-ruangan — <b>jangan dijumlah ke lahan</b>. {ROOMS.length} baris terdaftar.</div></div>
        </div>
      </section>

      {msg && <div className="mt-3 rounded-xl bg-[var(--surface)] border border-[#ffcc00] px-3 py-2 text-sm" role="status">{msg}</div>}
      {loadErr && <div className="mt-3 rounded-xl bg-[#3a1a1a] px-3 py-2 text-sm">{loadErr}</div>}

      {tab==='2d' && (
      <section className="grid lg:grid-cols-[1fr_340px] gap-4 mt-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <h2 className="font-bold">Denah 2D — Top View • Skala 1:200</h2>
            <span className="mono text-xs text-[var(--muted)]">Lebar 20 m (X) • Panjang 100 m (Y) • Kotak = 2 m</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {(Object.keys(layers) as (keyof typeof layers)[]).map(k=>(
              <label key={k} className="flex items-center gap-1.5 text-xs bg-[var(--surface2)] px-2 py-1.5 rounded-full cursor-pointer"><input type="checkbox" checked={layers[k]} onChange={e=>setLayers({...layers,[k]:e.target.checked})}/> {k==='gate'?'Gate':k.charAt(0).toUpperCase()+k.slice(1)}</label>
            ))}
            <span className="text-xs text-[var(--muted)] self-center">Klik zona untuk detail →</span>
          </div>

          {/* SVG PLAN */}
          <div className="mt-3 rounded-xl overflow-hidden border border-white/20 bg-[#0a0e14]">
          <svg viewBox="-3.5 -3 25 108" className="w-full h-auto block" role="img" aria-label="Denah 2D pabrik batik 20 kali 100 meter">
            <defs><pattern id="grid" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M2 0H0V2" fill="none" stroke="#22344e" strokeWidth="0.08"/></pattern></defs>
            <rect x="0" y="0" width="20" height="100" fill="url(#grid)" stroke="#fff" strokeWidth="0.25"/>
            {Array.from({length:11},(_,i)=><text key={i} x="-0.4" y={i*10+0.6} fontSize="0.85" fill="#9fb0c3" textAnchor="end">{i*10}m</text>)}
            {/* Gate */}
            {layers.gate && <g><rect x="0" y="-1.4" width="6" height="1.4" fill="#ffcc00"/><rect x="6" y="-1.4" width="8" height="1.4" fill="#111" stroke="#ffcc00"/><text x="10" y="-0.3" fontSize="0.9" fill="#ffcc00" textAnchor="middle">GATE 8m</text><rect x="14" y="-1.4" width="6" height="1.4" fill="#ffcc00"/><text x="3" y="-0.3" fontSize="0.8" fill="#000" textAnchor="middle">TEMBOK 6m</text><text x="17" y="-0.3" fontSize="0.8" fill="#000" textAnchor="middle">TEMBOK 6m</text></g>}
            {/* Zones */}
            {ROOMS.filter(r=>!['sarian1','pelangian','sarian2','lab','sarian-bersih','parkir-loading'].includes(r.id)).map(r=>{
              const isSel=r.id===selected; const hidden=(r.id==='utilitas'&&!layers.utilitas)||((r.id==='jemur-terbuka'||r.id==='jemur-tertutup')&&!layers.jemuran)||((r.id==='giant'||r.id==='medium')&&!layers.furnace);
              if(hidden) return null;
              const dashed = r.id==='jemur-terbuka';
              const narrow = r.w < 7;
              const words = r.name.split(' ');
              const cy = r.y + r.h/2;
              return <g key={r.id} onClick={()=>setSelected(r.id)} style={{cursor:'pointer'}}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={isSel?'#ffcc00':r.color} fillOpacity={isSel?0.9:0.85} stroke={isSel?'#fff':'#fff'} strokeWidth={isSel?0.35:0.18} strokeDasharray={dashed?'1 0.6':undefined}/>
                {narrow ? words.map((w,i)=><text key={i} x={r.x+r.w/2} y={cy-1.6+i*0.85} fontSize="0.62" fontWeight="700" fill={isSel?'#000':'#fff'} textAnchor="middle">{w}</text>)
                : <text x={r.x+r.w/2} y={cy-0.4} fontSize="0.95" fontWeight="700" fill={isSel?'#000':'#fff'} textAnchor="middle">{r.name}</text>}
                <text x={r.x+r.w/2} y={narrow?cy+1.6:cy+0.9} fontSize={narrow?0.55:0.72} fill={isSel?'#000':'#cfe0ff'} textAnchor="middle">{narrow?r.luas?`${r.luas} m²`:r.ukuran:`${r.ukuran}${r.luas?` • ${r.luas} m²`:''}`}</text>
                {r.id==='jemur-terbuka' && <text x={r.x+r.w/2} y={r.y+r.h-0.7} fontSize="0.65" fill="#fff" textAnchor="middle">Pagar 1,5 m</text>}
              </g>;
            })}
            {/* Inner subrooms in Canting — stacked short labels inside narrow strip */}
            {['sarian1','pelangian','sarian2'].map(id=>{const r=ROOMS.find(x=>x.id===id)!; const words=r.name.replace('Ruang ','').split(' '); return <g key={id} onClick={()=>setSelected(id)} style={{cursor:'pointer'}}><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={selected===id?'#ffcc00':'#0e1a2a'} stroke="#fff" strokeWidth="0.15"/>{words.map((w,i)=><text key={i} x={r.x+r.w/2} y={r.y+r.h/2-0.4+i*0.8} fontSize="0.6" fill="#fff" textAnchor="middle">{w}</text>)}</g>})}
            {/* Lab at far end */}
            {['lab','sarian-bersih'].map(id=>{const r=ROOMS.find(x=>x.id===id)!;return <g key={id} onClick={()=>setSelected(id)} style={{cursor:'pointer'}}><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={selected===id?'#ffcc00':'#2a1e3d'} stroke="#fff" strokeWidth="0.15"/><text x={r.x+r.w/2} y={r.y+r.h/2-0.3} fontSize="0.5" fill="#fff" textAnchor="middle">{id==='lab'?'Lab':'Sarian'}</text><text x={r.x+r.w/2} y={r.y+r.h/2+0.5} fontSize="0.5" fill="#fff" textAnchor="middle">{id==='lab'?'QC':'Bersih'}</text></g>})}
            {/* Furnace circles */}
            {layers.furnace && <g><circle cx="10" cy="71" r="0.9" fill="#ff9a3d" stroke="#fff" strokeWidth="0.2"/><circle cx="12.2" cy="71" r="0.9" fill="#ff9a3d" stroke="#fff" strokeWidth="0.2"/><text x="11.1" y="73.4" fontSize="0.7" fill="#fff" textAnchor="middle">2× Kuali Ø120 cm</text><text x="16.5" y="76" fontSize="0.7" fill="#fff" textAnchor="middle">Medium 6×9</text></g>}
            {/* Utilitas tubes */}
            {layers.utilitas && <g><circle cx="15" cy="93.4" r="0.65" fill="#38e1ff" stroke="#fff" strokeWidth="0.2"/><circle cx="17.2" cy="94.1" r="0.65" fill="#38e1ff" stroke="#fff" strokeWidth="0.2"/></g>}
            {/* Parkir 12 slot marks */}
            <g>{Array.from({length:12},(_,i)=><rect key={i} x={0.3+(i%3)*1.9} y={11+(Math.floor(i/3))*4.5} width="1.5" height="3.2" fill="none" stroke="#5fe39a" strokeWidth="0.12"/>)}<text x="3" y="30" fontSize="0.65" fill="#5fe39a">12 slot motor (skema)</text></g>
            <text x="10" y="102.5" fontSize="1" fill="#9fb0c3" textAnchor="middle">SELATAN • Y = 100 m — Lab QC &amp; Sarian Bersih di ujung</text>
            <text x="10" y="104.5" fontSize="0.85" fill="#9fb0c3" textAnchor="middle">GSB 10 M dari batas depan • Gate di Y = 0</text>
          </svg>
          </div>
          <p className="text-xs text-[var(--muted)] mt-2">Catatan denah: sub-ruangan (Kantor / Kamar / Gudang Serba Guna, Sarian / Pelangian, Furnace, Lab) digambar sebagai kotak di dalam zona kontainernya. Beberapa label disederhanakan agar terbaca di HP; ukuran &amp; luas di kartu detail tetap memakai angka pengguna.</p>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border-2 border-[#ffcc00] bg-[var(--surface)] p-4">
            <div className="mono text-[11px] text-[#ffcc00]">ZONA TERPILIH</div>
            <h3 className="font-display text-2xl leading-tight mt-1" style={{overflowWrap:'anywhere'}}>{sel.name}</h3>
            <p className="mono text-sm mt-1">{sel.ukuran}{sel.luas?` • ${sel.luas} m²`:''} • {sel.jenis}</p>
            <p className="text-sm mt-2 leading-relaxed" style={{overflowWrap:'anywhere'}}>{sel.isi}</p>
            <label className="mt-3 flex items-center gap-2 bg-[var(--surface2)] rounded-xl px-3 py-2.5 cursor-pointer"><input type="checkbox" checked={!!kept[sel.id]} onChange={()=>toggleKeep(sel.id)}/> <span className="font-bold text-sm">Keep ruangan ini</span> <span className="ml-auto text-xs">{kept[sel.id]?'✓ Keep':'Belum'}</span></label>
            <button onClick={()=>{setTab('daftar'); setMsg('Membuka Daftar Ruangan & Save — cari, Keep, dan simpan catatan di sana.'); document.getElementById('daftar')?.scrollIntoView();}} className="mt-2 w-full bg-[#ffcc00] text-black font-bold py-2.5 rounded-xl">Lihat di Daftar &amp; Save →</button>
          </div>

          <div className="rounded-2xl border border-[#38e1ff] bg-[#071a24] p-4">
            <div className="flex items-center gap-2"><Box size={18} color="#38e1ff"/><h3 className="font-bold">Utilitas — Sistem Uap</h3></div>
            <ul className="text-sm mt-2 space-y-1.5 leading-relaxed list-disc pl-5">
              <li>2x Steam Catalyst Tube <b>Ø38 cm × H200 cm</b>, staggered <b>36 cm</b></li>
              <li>High Pressure Steam Turbine</li>
              <li>Support Catalyst Tube</li>
              <li>Jambangan Bak Kolam</li>
              <li>Duct Pipa Uap</li>
              <li>Alternator Truk <b>24V</b></li>
              <li>Ruang Turbin</li>
            </ul>
            <div className="mt-3 bg-black/30 rounded-xl p-3">
              <div className="mono text-[11px] text-[#38e1ff]">ALUR ENERGI</div>
              <div className="flex flex-wrap items-center gap-1 text-xs font-bold mt-1"><span className="bg-[#38e1ff] text-black px-2 py-1 rounded">Tabung</span>→<span className="bg-white text-black px-2 py-1 rounded">HP Turbine</span>→<span className="bg-[#ffcc00] text-black px-2 py-1 rounded">Alternator Truk 24V</span>→<span className="bg-[#5fe39a] text-black px-2 py-1 rounded">DC</span></div>
              <p className="text-xs mt-2 text-white/80">Tabung → HP Turbine → Alternator Truk 24V → DC.</p>
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm">
            <b>Keep / Total:</b> {keptRooms.length} ruangan Keep • Luas Keep (jumlah baris, termasuk sub) {keptArea} m²<br/><span className="text-[var(--muted)]">Status simpan: {lastSaved?`terakhir ${lastSaved}`:'belum ada simpan tersinkron'}</span>
          </div>
        </aside>
      </section>
      )}

      {tab==='3d' && (
      <section className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-5">
        <div className="flex flex-wrap gap-3 items-end justify-between">
          <div><h2 className="font-bold text-xl">Tampilan 3D — Pseudo-Isometrik</h2><p className="text-sm text-[var(--muted)]">Blok yang sama dengan denah 2D. Klik blok = pilih ruangan yang sama.</p></div>
          <div className="flex flex-wrap gap-4">
            <label className="text-sm">Rotate <input type="range" min={-60} max={20} value={rotate} onChange={e=>setRotate(+e.target.value)} className="block w-[140px]"/> <span className="mono text-xs">{rotate}°</span></label>
            <label className="text-sm">Tilt <input type="range" min={40} max={70} value={tilt} onChange={e=>setTilt(+e.target.value)} className="block w-[140px]"/> <span className="mono text-xs">{tilt}°</span></label>
          </div>
        </div>
        <div className="mt-4 rounded-xl border bg-[#0a0e14] overflow-hidden" style={{height:520, perspective:'1000px'}}>
          <div style={{width:'100%',height:'100%',transform:`rotateX(${tilt}deg) rotateZ(${rotate}deg)`,transformStyle:'preserve-3d',position:'relative',transformOrigin:'50% 50%'}}>
            {ROOMS.filter(r=>!['sarian1','pelangian','sarian2','kantor','kamar','gudang-serba','giant','medium','lab','sarian-bersih','parkir-loading'].includes(r.id)).map(r=>(
              <button key={r.id} onClick={()=>setSelected(r.id)} title={r.name}
                style={{position:'absolute',left:`${r.x*5}%`,top:`${r.y}%`,width:`${r.w*5}%`,height:`${r.h}%`,background:r.id===selected?'#ffcc00':r.color,border:'1px solid #fff',boxShadow:`0 ${r.h3d}px 0 rgba(0,0,0,.45)`,transform:`translateZ(${r.h3d}px)`,color:r.id===selected?'#000':'#fff',padding:2,overflow:'hidden',textAlign:'left',cursor:'pointer'}}>
                <span style={{fontSize:11,fontWeight:800,lineHeight:1.1,display:'block',overflowWrap:'anywhere'}}>{r.name}</span>
                <span style={{fontSize:9}}>{r.luas?`${r.luas} m²`:r.ukuran}</span>
              </button>
            ))}
            {/* Utilitas towers */}
            <div style={{position:'absolute',left:'72%',top:'84%',width:18,height:36,background:'#38e1ff',border:'1px solid #fff',transform:'translateZ(48px)',fontSize:9,padding:2}}>2× Tube Ø38 H200</div>
            <div style={{position:'absolute',left:'82%',top:'88%',width:14,height:22,background:'#ff9a3d',border:'1px solid #fff',transform:'translateZ(32px)',fontSize:9,padding:2}}>Cerobong</div>
            <div style={{position:'absolute',left:'38%',top:'68%',width:22,height:22,background:'#ff9a3d',borderRadius:'50%',border:'1px solid #fff',transform:'translateZ(18px)',fontSize:9,padding:2,textAlign:'center'}}>Kuali Ø120</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 items-center"><span className="text-sm">Terpilih: <b>{sel.name}</b> — {sel.ukuran}{sel.luas?` • ${sel.luas} m²`:''}</span><label className="flex items-center gap-2 ml-auto bg-[var(--surface2)] px-3 py-2 rounded-xl text-sm cursor-pointer"><input type="checkbox" checked={!!kept[sel.id]} onChange={()=>toggleKeep(sel.id)}/> Keep ruangan ini</label></div>
        <p className="text-xs text-[var(--muted)] mt-2">3D ini adalah visualisasi skematis (CSS 3D), bukan model CAD. Tinggi blok bersifat ilustratif agar zona mudah dibedakan.</p>
      </section>
      )}

      {tab==='daftar' && (
      <section id="daftar" className="mt-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-5">
          <div className="flex flex-wrap gap-2 items-center">
            <h2 className="font-bold text-xl mr-auto">Daftar Ruangan &amp; Save</h2>
            <span className="mono text-xs bg-[#ffcc00] text-black px-2 py-1 rounded-full font-bold">Keep: {keptRooms.length} / {ROOMS.length} • Luas Keep (baris): {keptArea} m²</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <label className="flex items-center gap-2 bg-[var(--surface2)] rounded-xl px-3 py-2 flex-1 min-w-[200px]"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari ruangan / isi…" className="bg-transparent outline-none w-full"/></label>
            <select value={filter} onChange={e=>setFilter(e.target.value as any)} className="bg-[var(--surface2)] rounded-xl px-3 py-2"><option>Semua</option><option>Keep saja</option><option>Zona saja</option><option>Sub saja</option></select>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <button disabled={busy} onClick={keepAll} className="bg-[#ffcc00] text-black font-bold px-3 py-2 rounded-xl text-sm disabled:opacity-50">Keep Semua</button>
            <button disabled={busy} onClick={clearKeep} className="bg-[var(--surface2)] px-3 py-2 rounded-xl text-sm disabled:opacity-50 flex gap-1 items-center"><Eraser size={15}/> Hapus Keep</button>
            <button onClick={exportCsv} className="bg-[var(--surface2)] px-3 py-2 rounded-xl text-sm flex gap-1 items-center"><Download size={15}/> Export CSV</button>
            <button onClick={()=>{setShowTsv(true);}} className="bg-[var(--surface2)] px-3 py-2 rounded-xl text-sm flex gap-1 items-center"><Copy size={15}/> Copy untuk Google Sheets (TSV)</button>
          </div>
          <p className="text-sm mt-3">Status simpan: <b>{lastSaved?`Terakhir tersimpan ${lastSaved}`:'Belum ada simpan tersinkron'}</b> • Keep &amp; Catatan disimpan lewat penyimpanan aplikasi (records API). Di pratinjau, jika API belum tersedia, perubahan belum tersimpan permanen.</p>

          <div className="overflow-x-auto mt-3 -mx-1 px-1">
            <table className="w-full min-w-[760px] text-sm border-collapse">
              <thead><tr className="bg-[var(--surface2)] text-left"><th className="p-2">Keep</th><th className="p-2">Ruangan</th><th className="p-2">Ukuran (PxL)</th><th className="p-2">Luas m²</th><th className="p-2">Jenis</th><th className="p-2">Isi / Keterangan</th><th className="p-2 min-w-[170px]">Catatan</th><th className="p-2">Status</th></tr></thead>
              <tbody>
                {filtered.map(r=>(
                  <tr key={r.id} className="border-t border-[var(--line)] align-top">
                    <td className="p-2"><input type="checkbox" checked={!!kept[r.id]} onChange={()=>toggleKeep(r.id)} aria-label={`Keep ${r.name}`}/></td>
                    <td className="p-2 font-bold" style={{overflowWrap:'anywhere'}}>{r.name}</td>
                    <td className="p-2 mono text-xs">{r.ukuran}</td>
                    <td className="p-2">{r.luas||'—'}</td>
                    <td className="p-2"><span className={`text-xs px-2 py-0.5 rounded-full ${r.jenis==='Zona'?'bg-[#ffcc00] text-black':'bg-[var(--surface2)]'}`}>{r.jenis}</span></td>
                    <td className="p-2" style={{overflowWrap:'anywhere'}}>{r.isi}</td>
                    <td className="p-2"><div className="flex gap-1"><input value={notes[r.id]||''} onChange={e=>setNotes({...notes,[r.id]:e.target.value})} placeholder="Catatan…" className="bg-[var(--surface2)] rounded-lg px-2 py-1.5 w-full outline-none"/><button onClick={()=>saveNote(r.id)} disabled={busy} className="shrink-0 bg-[#38e1ff] text-black text-xs font-bold px-2 rounded-lg flex items-center gap-1"><Save size={13}/> Simpan</button></div></td>
                    <td className="p-2">{kept[r.id]?'Keep':recordIds[r.id]?'Sudah Save':'Belum'}</td>
                  </tr>
                ))}
                {filtered.length===0 && <tr><td colSpan={8} className="p-4 text-center text-[var(--muted)]">Tidak ada ruangan yang cocok.</td></tr>}
              </tbody>
            </table>
          </div>

          {showTsv && (
            <div className="mt-4 rounded-xl border border-[#38e1ff] p-3">
              <div className="flex justify-between items-center"><b>Copy untuk Google Sheets (TSV)</b><button onClick={()=>setShowTsv(false)} className="text-sm underline">Tutup</button></div>
              <p className="text-sm mt-1">Pilih semua teks di bawah, salin, lalu Paste di Google Sheets. Kolom akan terpisah otomatis karena TSV memakai Tab.</p>
              <textarea ref={tsvRef} readOnly value={tsv} rows={6} className="w-full mt-2 bg-[var(--surface2)] rounded-xl p-2 mono text-xs" onFocus={e=>e.target.select()}/>
              <button onClick={()=>copyText(tsv,'TSV')} className="mt-2 bg-[#38e1ff] text-black font-bold px-3 py-2 rounded-xl text-sm">Salin TSV</button>
            </div>
          )}
          {/* Hidden textarea for copy helper */}
          <textarea ref={tsvRef} aria-hidden="true" className="sr-only" readOnly defaultValue=""/>
        </div>

        <div className="mt-4 rounded-2xl border-2 border-[#5fe39a] bg-[var(--surface)] p-4 sm:p-5">
          <div className="flex gap-2 items-center"><FileSpreadsheet color="#5fe39a"/><h3 className="font-bold text-lg">Bisa save ke Google Sheet / Drive?</h3></div>
          <p className="font-bold text-[#5fe39a] mt-1">YA — ada 3 cara jujur. Pilih yang paling mudah untuk Anda.</p>
          <div className="grid md:grid-cols-3 gap-3 mt-3 text-sm">
            <div className="bg-[var(--surface2)] rounded-xl p-3"><b>(A) Paling gampang — Copy → Paste</b><p className="mt-1">Klik “Copy untuk Google Sheets (TSV)” di atas, buka Google Sheets baru, lalu Paste. Selesai — tanpa instalasi, tanpa URL.</p></div>
            <div className="bg-[var(--surface2)] rounded-xl p-3"><b>(B) Google Drive — Export CSV → Upload</b><p className="mt-1">Klik “Export CSV”, lalu di Google Drive pilih New → File upload → pilih file CSV tadi. File tersimpan di Drive Anda.</p></div>
            <div className="bg-[var(--surface2)] rounded-xl p-3"><b>(C) Otomatis penuh — Apps Script (opsional)</b><p className="mt-1">Cara ini <b>hanya jalan setelah Anda sendiri</b> membuat Web App di Google Apps Script dan menempel URL-nya di aplikasi Anda. Aplikasi ini tidak mengklaim sudah tersambung sebelum Anda menempel URL.</p>
              <button onClick={()=>setShowScript(!showScript)} className="mt-2 underline text-sm flex items-center gap-1">Lihat contoh kode Apps Script <ChevronDown size={14}/></button>
              {showScript && <pre className="mt-2 bg-black text-green-300 text-[11px] p-2 rounded-lg overflow-x-auto whitespace-pre-wrap" style={{overflowWrap:'anywhere'}}>{scriptSample}</pre>}
            </div>
          </div>
          <p className="text-xs text-[var(--muted)] mt-3">Catatan: Aplikasi ini tidak mengirim data ke Google secara otomatis dan tidak meminta login Google. Cara (A) dan (B) adalah cara yang paling aman dan langsung bisa dipakai hari ini.</p>
        </div>
      </section>
      )}
    </main>
    <footer className="max-w-[1280px] mx-auto px-5 pb-8 text-xs text-[var(--muted)]">Angka dari pengguna • Lahan 20×100 = 2000 m² • Skala 1:200 • Gate 6+8+6 • GSB 10 M • Jumlah baris terdaftar termasuk sub-ruangan — jangan dijumlah ke lahan.</footer>
  </div>
  );
}
