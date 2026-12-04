import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, MousePointer2, Plus, Copy, Download, Save, Trash2, Edit3, RotateCcw, RotateCw, ZoomIn, ZoomOut, Layers, Box, Home, Menu, X, DoorOpen, Palette, Lock, Unlock, Map as MapIcon, Ruler, Building2 } from 'lucide-react';

type Room = { id:string; nama:string; x1:number; x2:number; y1:number; y2:number; fungsi:string; dinding:string; tinggi:number; lantai:string; warna:string; kunci?:boolean };
type Door = { id:string; x:number; y:number; label:string };
type Column = { id:string; x:number; y:number };

const FUNGSI = ['Taman','Carpark','Kantor','Kamar','Gudang','Canting','Produksi','Jemur','WC','Lab','Koridor','Ruang Umum','Utilitas','Furnace','Loading','Generator','Sarian','Tower','Waterglose','Empu Canting','Pewarnaan'];
const PALETTE = ['#fde68a','#bfdbfe','#bbf7d0','#fbcfe8','#ddd6fe','#fed7aa','#a7f3d0','#fef08a','#e2e8f0','#fda4af','#67e8f9','#facc15'];
const COLLECTION = 'denah_rooms_v1';

function uid(){ return Math.random().toString(36).slice(2,9); }
function room(nama:string,x1:number,x2:number,y1:number,y2:number,fungsi:string,dinding:string,tinggi:number,lantai:string,warna:string):Room{
  return {id:uid(),nama,x1,x2,y1,y2,fungsi,dinding,tinggi,lantai,warna};
}
const DEFAULT_ROOMS: Room[] = [
  room('Halaman Depan (Carpark+Taman)',0,20,0,10,'Carpark+Taman','Tanpa dinding',0,'Paving','#d9f99d'),
  room('Parkir Motor',0,6,10,22,'Carpark','Hebel 10cm',3.9,'Paving','#e7e5e4'),
  room('Koridor Storage Pelangian',6,20,10,52,'Koridor','Tanpa dinding sendiri',3.9,'Beton','#fef3c7'),
  room('Ruang Kantor',10,14,10,16,'Kantor','Hebel 10cm',3.9,'Keramik','#bfdbfe'),
  room('Ruang Kamar',10,14,16,22,'Kamar','Hebel 10cm',3.9,'Keramik','#ddd6fe'),
  room('Gudang Serba Guna',10,14,22,26,'Gudang','Hebel 10cm',3.9,'Beton','#fed7aa'),
  room('Garasi Loading',14,20,10,16,'Loading','Hebel 10cm',3.9,'Beton','#fbcfe8'),
  room('Gudang Utama',14,20,16,26,'Gudang','Hebel 10cm',3.9,'Beton','#fdba74'),
  room('Ruang Bebas Generator Kettel Uap',0,6,22,26,'Generator','Bata 13cm',3.9,'Beton','#fca5a5'),
  room('Ruang Proses Canting',0,6,26,52,'Canting','Hebel 10cm',3,'Keramik','#a7f3d0'),
  room('Produksi Batik',6,20,52,67,'Produksi','Hebel 10cm',3,'Keramik','#93c5fd'),
  room('Medium Utilitas',8,11,52,53,'Utilitas','Hebel 10cm',3,'Beton','#e2e8f0'),
  room('Produksi Pewarnaan & Cuci',6,20,52,64,'Pewarnaan','Hebel 10cm',3,'Keramik','#7dd3fc'),
  room('Medium Furnace',6,10,57,61,'Furnace','Bata 13cm',3,'Beton','#f97316'),
  room('Ruang Umum',0,20,64,68,'Ruang Umum','Hebel 10cm',3,'Keramik','#fef08a'),
  room('Ruang Jemur Terbuka',0,14,68,100,'Jemur','Tanpa dinding',0,'Rumput / Paving','#bef264'),
  room('Ruang Jemur Tertutup',14,20,68,100,'Jemur','Hebel 10cm',3,'Paving','#fde047'),
  room('Lab QC',14,20,34,40,'Lab','Hebel 10cm',3.9,'Keramik','#c4b5fd'),
  room('Ruang Sarian Bersih',0,12,48,52,'Sarian','Hebel 10cm',3,'Keramik','#99f6e4'),
  room('Lab Pewarnaan',16,20,46,52,'Lab','Hebel 10cm',3,'Keramik','#f0abfc'),
  room('Dag 2m Tower',4,8,52,57,'Tower','Bata 13cm',5,'Beton','#94a3b8'),
  room('Waterglose',0,6,52,64,'Waterglose','Hebel 10cm',3,'Keramik','#67e8f9'),
  room('WC Umum',17,20,64,68,'WC','Bata 13cm',3,'Keramik','#fda4af'),
  room('Ruang Empu Canting',0,6,64,74,'Empu Canting','Hebel 10cm',3,'Kayu','#fde68a'),
  room('Pewarnaan Kimia',16,20,52,64,'Pewarnaan','Bata 13cm',3,'Keramik','#fb7185'),
];
const DEFAULT_DOORS: Door[] = [
  {id:uid(),x:10,y:0,label:'Gerbang 8m'}, {id:uid(),x:12,y:10,label:'Pintu Kantor'},
  {id:uid(),x:12,y:22,label:'Pintu Gudang'}, {id:uid(),x:3,y:26,label:'Pintu Canting'},
  {id:uid(),x:18,y:64,label:'Pintu WC'}, {id:uid(),x:10,y:52,label:'Pintu Produksi'},
];
const DEFAULT_COLS: Column[] = [0,5,10,15,20].flatMap(x=>[0,25,52,68,100].map(y=>({id:uid(),x,y}))).filter((_,i)=>i%2===0);

async function callApi(action:string, args:any){
  const res = await fetch("actions", {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({action, args})});
  const j = await res.json().catch(()=>({}));
  if(!res.ok || j.error) throw new Error(j.error || ('Gagal memanggil '+action));
  return j.data;
}

export default function App(){
  const [landW,setLandW]=useState(20); const [landL,setLandL]=useState(100);
  const [landDrawn,setLandDrawn]=useState(true);
  const [rooms,setRooms]=useState<Room[]>(DEFAULT_ROOMS);
  const [doors,setDoors]=useState<Door[]>(DEFAULT_DOORS);
  const [cols]=useState<Column[]>(DEFAULT_COLS);
  const [selectedId,setSelectedId]=useState<string|null>(DEFAULT_ROOMS[0].id);
  const [form,setForm]=useState<Room>(DEFAULT_ROOMS[0]);
  const [step,setStep]=useState(1);
  const [page,setPage]=useState<'denah'|'daftar'|'mep'>('denah');
  const [view,setView]=useState<'2D'|'3D'>('2D');
  const [mode,setMode]=useState<'Normal'|'Futuristik'|'Modelish'|'Stylish'>('Normal');
  const [rotation,setRotation]=useState(0); const [zoom,setZoom]=useState(1);
  const [isFullscreen,setIsFullscreen]=useState(false);
  const [menu,setMenu]=useState<{x:number;y:number;mx:number;my:number;roomId:string|null}|null>(null);
  const [controlOpen,setControlOpen]=useState(false);
  const [drawFungsi,setDrawFungsi]=useState('Taman');
  const [drawMode,setDrawMode]=useState(false);
  const [drag,setDrag]=useState<{x1:number;y1:number;x2:number;y2:number}|null>(null);
  const [notice,setNotice]=useState('Denah 25 ruangan sudah tampil. Klik ruangan untuk memilih.');
  const [saveStatus,setSaveStatus]=useState('Belum ada perubahan yang disimpan.');
  const [busy,setBusy]=useState(false); const [result,setResult]=useState<{saved:number;remaining:number;error:string|null;reloadError:string|null}|null>(null);
  const [importText,setImportText]=useState(''); const [search,setSearch]=useState('');
  const canvasRef=useRef<HTMLCanvasElement>(null); const wrapRef=useRef<HTMLDivElement>(null);
  const longPressRef=useRef<any>(null); const dragStartRef=useRef<{mx:number;my:number}|null>(null); const isDraggingRef=useRef(false);

  const selected = rooms.find(r=>r.id===selectedId) || null;
  const totalLuas = useMemo(()=> rooms.reduce((s,r)=> s + Math.max(0,(r.x2-r.x1))*Math.max(0,(r.y2-r.y1)), 0),[rooms]);
  const landArea = landW*landL;

  // load
  useEffect(()=>{
    (async()=>{
      try{
        const data:any = await callApi('records.list',{collection:COLLECTION});
        const recs = data?.records || [];
        if(recs.length){
          const loaded = recs.map((r:any)=>r.value).filter((v:any)=>v && typeof v.nama==='string').map((v:any)=>({...v, x1:Number(v.x1)||0, x2:Number(v.x2)||0, y1:Number(v.y1)||0, y2:Number(v.y2)||0, tinggi:Number(v.tinggi)||0}));
          if(loaded.length){ setRooms(loaded); setSelectedId(loaded[0].id); setForm(loaded[0]); setSaveStatus(`Memuat ${loaded.length} ruangan tersimpan.`); }
        }
      }catch(e){ setSaveStatus('Penyimpanan belum terhubung di pratinjau. Denah default tetap tampil.'); }
    })();
  },[]);

  useEffect(()=>{ if(selected){ setForm({...selected}); } },[selectedId]);

  // F2 opens control menu
  useEffect(()=>{
    const h=(e:KeyboardEvent)=>{ if(e.key==='F2'){ e.preventDefault(); setControlOpen(v=>!v); } if(e.key==='Escape'){ setMenu(null); setControlOpen(false); } };
    window.addEventListener('keydown',h); return ()=>window.removeEventListener('keydown',h);
  },[]);

  const colorFor = useCallback((r:Room)=>{
    if(mode==='Futuristik') return '#0f172a';
    if(mode==='Modelish'){
      const map:any={Taman:'#dcfce7',Carpark:'#e2e8f0','Carpark+Taman':'#dcfce7',Kantor:'#dbeafe',Kamar:'#ede9fe',Gudang:'#ffedd5',Canting:'#ccfbf1',Produksi:'#dbeafe',Jemur:'#fef9c3',WC:'#fce7f3',Lab:'#ede9fe',Koridor:'#fef3c7'};
      return map[r.fungsi]||'#f1f5f9';
    }
    if(mode==='Stylish'){
      const map:any={Taman:'#a7d8a0',Carpark:'#d6c9a8','Carpark+Taman':'#b9d9a5',Kantor:'#e8c99a',Kamar:'#e6b8a2',Gudang:'#c9a876',Canting:'#d9c2a3',Produksi:'#d2b48c',Jemur:'#f2e2a0',WC:'#d9a8a8',Lab:'#c2b8d9',Koridor:'#e8d9b8'};
      return map[r.fungsi]||'#e8d9b8';
    }
    return r.warna;
  },[mode]);

  const draw = useCallback(()=>{
    const cv=canvasRef.current; if(!cv) return; const ctx=cv.getContext('2d'); if(!ctx) return;
    const scale=8*zoom; const margin=42; const W=landW*scale+margin*2+30; const H=landL*scale+margin*2+20;
    cv.width=W; cv.height= view==='3D' ? H+220 : H;
    ctx.clearRect(0,0,cv.width,cv.height);
    ctx.fillStyle = mode==='Futuristik' ? '#020617' : mode==='Modelish' ? '#ffffff' : mode==='Stylish' ? '#fdf6ec' : '#ffffff';
    ctx.fillRect(0,0,cv.width,cv.height);
    const X=(mx:number)=> margin + mx*scale;
    const Y=(my:number)=> margin + my*scale;
    if(view==='2D'){
      // grid 1m
      ctx.strokeStyle = mode==='Futuristik' ? 'rgba(34,211,238,.22)' : '#eef1f3'; ctx.lineWidth=1; ctx.beginPath();
      for(let i=0;i<=landW;i++){ ctx.moveTo(X(i),Y(0)); ctx.lineTo(X(i),Y(landL)); }
      for(let j=0;j<=landL;j++){ ctx.moveTo(X(0),Y(j)); ctx.lineTo(X(landW),Y(j)); }
      ctx.stroke();
      // labels
      ctx.fillStyle='#64748b'; ctx.font='10px sans-serif'; ctx.textAlign='center';
      for(let i=0;i<=landW;i+=2) ctx.fillText(String(i), X(i), Y(0)-8);
      ctx.textAlign='right'; for(let j=0;j<=landL;j+=10) ctx.fillText(String(j), X(0)-8, Y(j)+3);
      // rooms
      [...rooms].sort((a,b)=>(a.y1-b.y1)).forEach(r=>{
        const w=(r.x2-r.x1)*scale, h=(r.y2-r.y1)*scale;
        ctx.fillStyle=colorFor(r); ctx.fillRect(X(r.x1),Y(r.y1),w,h);
        ctx.strokeStyle = selectedId===r.id ? '#eab308' : (mode==='Futuristik' ? '#22d3ee' : '#111827');
        ctx.lineWidth = selectedId===r.id ? 4 : 1.2; ctx.strokeRect(X(r.x1),Y(r.y1),w,h);
        if(w>28 && h>18){
          ctx.fillStyle= mode==='Futuristik' ? '#a5f3fc' : '#111827'; ctx.textAlign='center';
          ctx.font=`bold ${Math.min(12, Math.max(9, w/12))}px sans-serif`;
          const words=r.nama.split(' '); const max=Math.max(2, Math.floor(w/42));
          let line=''; let lines:string[]=[];
          words.forEach(word=>{ if((line+' '+word).trim().length>max){ lines.push(line); line=word; } else line=(line+' '+word).trim(); }); if(line) lines.push(line);
          lines.slice(0,3).forEach((ln,i)=> ctx.fillText(ln, X(r.x1)+w/2, Y(r.y1)+18+i*12));
          ctx.font='10px sans-serif'; ctx.fillStyle='#475569';
          const lw=(r.x2-r.x1), lh=(r.y2-r.y1);
          ctx.fillText(`${lw}×${lh} = ${(lw*lh).toFixed(0)} m²`, X(r.x1)+w/2, Y(r.y1)+18+lines.slice(0,3).length*12);
        }
      });
      // drag preview
      if(drag){ ctx.fillStyle='rgba(6,182,212,.25)'; ctx.strokeStyle='#0891b2'; ctx.lineWidth=2; const x=Math.min(drag.x1,drag.x2), y=Math.min(drag.y1,drag.y2); ctx.fillRect(X(x),Y(y),Math.abs(drag.x2-drag.x1)*scale,Math.abs(drag.y2-drag.y1)*scale); ctx.strokeRect(X(x),Y(y),Math.abs(drag.x2-drag.x1)*scale,Math.abs(drag.y2-drag.y1)*scale); }
      // doors yellow
      doors.forEach(d=>{ ctx.fillStyle='#facc15'; ctx.strokeStyle='#111'; ctx.fillRect(X(d.x)-7,Y(d.y)-3,14,6); ctx.strokeRect(X(d.x)-7,Y(d.y)-3,14,6); });
      // columns 30x30cm = 0.3m
      cols.forEach(c=>{ ctx.fillStyle='#94a3b8'; ctx.fillRect(X(c.x)-2,Y(c.y)-2,4,4); });
      // land border 3px + gate 6+8+6
      ctx.strokeStyle='#000'; ctx.lineWidth=3; ctx.strokeRect(X(0),Y(0),landW*scale,landL*scale);
      ctx.lineWidth=5; ctx.strokeStyle='#334155'; ctx.beginPath(); ctx.moveTo(X(0),Y(0)); ctx.lineTo(X(6),Y(0)); ctx.moveTo(X(14),Y(0)); ctx.lineTo(X(20),Y(0)); ctx.stroke();
      ctx.fillStyle='#0f766e'; ctx.fillRect(X(6),Y(0)-3,8*scale,6); ctx.fillStyle='#fff'; ctx.font='bold 10px sans-serif'; ctx.textAlign='center'; ctx.fillText('GERBANG 8m', X(10), Y(0)+1);
      ctx.fillStyle='#64748b'; ctx.textAlign='left'; ctx.fillText(`Skala 1:100  •  Grid 1 m  •  Lahan ${landW} × ${landL} m`, X(0), Y(landL)+18);
    } else {
      // 3D isometric
      const iso=(mx:number,my:number,h:number)=>{ const a=(rotation*Math.PI/180); const rx=mx*Math.cos(a)-my*Math.sin(a); const ry=mx*Math.sin(a)+my*Math.cos(a); return {x: margin+90 + (rx-ry)*scale*0.62, y: margin+120 + (rx+ry)*scale*0.32 - h*scale*0.55}; };
      ctx.fillStyle='#94a3b8'; ctx.font='11px sans-serif'; ctx.fillText('Tampilan isometrik — tinggi sesuai data ruangan', margin+10, 18);
      // ground
      const g0=iso(0,0,0), g1=iso(landW,0,0), g2=iso(landW,landL,0), g3=iso(0,landL,0);
      ctx.beginPath(); ctx.moveTo(g0.x,g0.y); ctx.lineTo(g1.x,g1.y); ctx.lineTo(g2.x,g2.y); ctx.lineTo(g3.x,g3.y); ctx.closePath(); ctx.fillStyle= mode==='Futuristik'?'#0f172a': mode==='Modelish'?'#f8fafc':'#e7e5e4'; ctx.fill(); ctx.strokeStyle='#111'; ctx.lineWidth=2; ctx.stroke();
      const sorted=[...rooms].sort((a,b)=>(b.x1+b.y1)-(a.x1+a.y1));
      sorted.forEach(r=>{
        const h=r.tinggi; if(h<=0) { const a=iso(r.x1,r.y1,0), b=iso(r.x2,r.y1,0), c=iso(r.x2,r.y2,0), d=iso(r.x1,r.y2,0); ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.lineTo(c.x,c.y); ctx.lineTo(d.x,d.y); ctx.closePath(); ctx.fillStyle=colorFor(r); ctx.globalAlpha=.85; ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle= mode==='Futuristik'?'#22d3ee':'#111'; ctx.lineWidth= selectedId===r.id?3:1; ctx.stroke(); return; }
        const base=[iso(r.x1,r.y1,0),iso(r.x2,r.y1,0),iso(r.x2,r.y2,0),iso(r.x1,r.y2,0)];
        const top=[iso(r.x1,r.y1,h),iso(r.x2,r.y1,h),iso(r.x2,r.y2,h),iso(r.x1,r.y2,h)];
        // sides
        [ [0,1],[1,2],[2,3],[3,0] ].forEach(([i,j])=>{ ctx.beginPath(); ctx.moveTo(base[i].x,base[i].y); ctx.lineTo(base[j].x,base[j].y); ctx.lineTo(top[j].x,top[j].y); ctx.lineTo(top[i].x,top[i].y); ctx.closePath(); ctx.fillStyle= mode==='Futuristik'?'#1e293b': mode==='Modelish'?'#f1f5f9':'#e2e8f0'; ctx.fill(); ctx.strokeStyle= mode==='Futuristik'?'#22d3ee':'#334155'; ctx.lineWidth=1; ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(top[0].x,top[0].y); ctx.lineTo(top[1].x,top[1].y); ctx.lineTo(top[2].x,top[2].y); ctx.lineTo(top[3].x,top[3].y); ctx.closePath(); ctx.fillStyle=colorFor(r); ctx.fill(); ctx.strokeStyle= selectedId===r.id?'#eab308':(mode==='Futuristik'?'#22d3ee':'#111'); ctx.lineWidth= selectedId===r.id?3:1.2; ctx.stroke();
        if(mode==='Stylish'){ const cx=(top[0].x+top[2].x)/2, cy=(top[0].y+top[2].y)/2; ctx.beginPath(); ctx.moveTo(top[0].x,top[0].y); ctx.lineTo(cx,cy-10); ctx.lineTo(top[2].x,top[2].y); ctx.moveTo(top[1].x,top[1].y); ctx.lineTo(cx,cy-10); ctx.lineTo(top[3].x,top[3].y); ctx.stroke(); }
        if(mode==='Futuristik'){ ctx.fillStyle='#22d3ee'; ctx.beginPath(); ctx.arc(top[0].x,top[0].y,2,0,Math.PI*2); ctx.fill(); }
        ctx.fillStyle= mode==='Futuristik'?'#cffafe':'#111'; ctx.font='bold 10px sans-serif'; ctx.textAlign='center'; ctx.fillText(r.nama.split('(')[0].trim().slice(0,22), (top[0].x+top[2].x)/2, (top[0].y+top[2].y)/2);
      });
    }
  },[rooms,selectedId,landW,landL,view,mode,rotation,zoom,drag,doors,cols,colorFor]);
  useEffect(()=>{ draw(); },[draw]);

  const meterFromEvent=(e:React.MouseEvent)=>{
    const cv=canvasRef.current!; const rect=cv.getBoundingClientRect(); const scale=8*zoom; const margin=42;
    return { mx:(e.clientX-rect.left-margin)/scale, my:(e.clientY-rect.top-margin)/scale };
  };
  const roomAt=(mx:number,my:number)=> rooms.find(r=> mx>=r.x1 && mx<=r.x2 && my>=r.y1 && my<=r.y2) || null;

  const openMenu=(e:React.MouseEvent, r:Room|null)=>{
    e.preventDefault(); const p=meterFromEvent(e);
    setMenu({x:e.clientX,y:e.clientY,mx:p.mx,my:p.my,roomId:r?.id||selectedId});
    if(r) setSelectedId(r.id);
  };
  const handleMouseDown=(e:React.MouseEvent)=>{
    if(e.button===2){ const p=meterFromEvent(e); openMenu(e, roomAt(p.mx,p.my)); return; }
    if(e.button!==0) return;
    const p=meterFromEvent(e); dragStartRef.current=p; isDraggingRef.current=false;
    longPressRef.current=setTimeout(()=>{ openMenu(e, roomAt(p.mx,p.my)); },600);
  };
  const handleMouseMove=(e:React.MouseEvent)=>{
    if(!dragStartRef.current) return; const p=meterFromEvent(e);
    if(Math.abs(p.mx-dragStartRef.current.mx)>0.4 || Math.abs(p.my-dragStartRef.current.my)>0.4){ isDraggingRef.current=true; clearTimeout(longPressRef.current); if(drawMode) setDrag({x1:dragStartRef.current.mx,y1:dragStartRef.current.my,x2:p.mx,y2:p.my}); }
  };
  const handleMouseUp=(e:React.MouseEvent)=>{
    clearTimeout(longPressRef.current);
    if(!dragStartRef.current) return;
    const p=meterFromEvent(e);
    if(isDraggingRef.current && drawMode && drag){
      const x1=Math.max(0,Math.min(drag.x1,drag.x2)), x2=Math.min(landW,Math.max(drag.x1,drag.x2));
      const y1=Math.max(0,Math.min(drag.y1,drag.y2)), y2=Math.min(landL,Math.max(drag.y1,drag.y2));
      if(x2-x1>=0.5 && y2-y1>=0.5){
        const nr:Room={id:uid(),nama:`${drawFungsi} Baru`,x1:Math.round(x1*10)/10,x2:Math.round(x2*10)/10,y1:Math.round(y1*10)/10,y2:Math.round(y2*10)/10,fungsi:drawFungsi,dinding: drawFungsi==='Taman'||drawFungsi==='Carpark'?'Tanpa dinding':'Hebel 10cm',tinggi: drawFungsi==='Taman'?0:3,lantai:'Keramik',warna:PALETTE[Math.floor(Math.random()*PALETTE.length)]};
        setRooms(prev=>[...prev,nr]); setSelectedId(nr.id); setForm(nr); setNotice(`Ruangan baru ${nr.nama} ditambahkan dari drag.`);
      }
    } else if(!isDraggingRef.current && e.button===0){
      const r=roomAt(p.mx,p.my); if(r) setSelectedId(r.id);
    }
    setDrag(null); dragStartRef.current=null; isDraggingRef.current=false;
  };
  const handleTouchStart=(e:React.TouchEvent)=>{
    const t=e.touches[0]; const fake:any={clientX:t.clientX,clientY:t.clientY,preventDefault:()=>{}}; const p=meterFromEvent(fake);
    longPressRef.current=setTimeout(()=>{ setMenu({x:t.clientX,y:t.clientY,mx:p.mx,my:p.my,roomId:roomAt(p.mx,p.my)?.id||selectedId}); },600);
  };

  const updateForm=(patch:Partial<Room>)=>{
    const next={...form,...patch}; setForm(next);
    if(selectedId) setRooms(prev=>prev.map(r=> r.id===selectedId ? {...r,...patch} : r));
  };
  const addRoom=()=>{
    const nr:Room={...form,id:uid()}; if(nr.x2<=nr.x1||nr.y2<=nr.y1){ setNotice('Periksa koordinat: X2 harus lebih besar dari X1 dan Y2 lebih besar dari Y1.'); return; }
    setRooms(prev=>[...prev,nr]); setSelectedId(nr.id); setNotice(`Ruangan ${nr.nama} ditambahkan.`);
  };
  const duplicateRoom=(id?:string)=>{
    const src=rooms.find(r=>r.id===(id||selectedId)); if(!src) return;
    const nr={...src,id:uid(),nama:src.nama+' (Salinan)',x1:Math.min(landW-1,src.x1+1),x2:Math.min(landW,src.x2+1),y1:src.y1,y2:src.y2};
    setRooms(prev=>[...prev,nr]); setSelectedId(nr.id); setNotice('Ruangan diduplikat.'); setMenu(null);
  };
  const deleteRoom=(id?:string)=>{
    const target=id||selectedId; if(!target) return;
    setRooms(prev=>prev.filter(r=>r.id!==target)); if(selectedId===target){ setSelectedId(null); } setNotice('Ruangan dihapus.'); setMenu(null);
  };
  const convertTo=(fungsi:string, warna:string)=>{
    if(!selectedId){ setDrawFungsi(fungsi); setDrawMode(true); setNotice(`Pilih mode gambar ${fungsi}, lalu drag di canvas.`); return; }
    setRooms(prev=>prev.map(r=> r.id===selectedId ? {...r,fungsi,nama: r.nama.includes('Baru')? `${fungsi} Baru`:r.nama,warna,tinggi: fungsi==='Taman'?0:r.tinggi, dinding: fungsi==='Taman'||fungsi==='Carpark'?'Tanpa dinding':r.dinding} : r));
    setNotice(`Ruangan diubah menjadi ${fungsi}.`); setMenu(null); setControlOpen(false);
  };
  const addDoorAt=(mx?:number,my?:number)=>{
    const p = mx!==undefined ? {mx,my:my||0} : selected ? {mx:(selected.x1+selected.x2)/2,my:selected.y1} : {mx:10,my:0};
    setDoors(prev=>[...prev,{id:uid(),x:Math.round(p.mx*10)/10,y:Math.round(p.my*10)/10,label:'Pintu baru'}]); setNotice('Pintu ditambahkan (kotak kuning).'); setMenu(null); setControlOpen(false);
  };
  const cycleColor=()=>{
    if(!selected) return; const idx=PALETTE.indexOf(selected.warna); const next=PALETTE[(idx+1)%PALETTE.length];
    setRooms(prev=>prev.map(r=> r.id===selectedId?{...r,warna:next}:r)); setNotice('Warna ruangan diubah.'); setMenu(null);
  };
  const toggleLock=()=>{
    if(!selected) return; setRooms(prev=>prev.map(r=> r.id===selectedId?{...r,kunci:!r.kunci}:r)); setMenu(null);
  };
  const clearForm=()=>{ const blank:Room={id:uid(),nama:'Ruangan Baru',x1:0,x2:5,y1:0,y2:5,fungsi:'Kantor',dinding:'Hebel 10cm',tinggi:3,lantai:'Keramik',warna:'#bfdbfe'}; setForm(blank); setSelectedId(null); setNotice('Form dibersihkan. Isi data lalu tekan Tambah Ruangan.'); };
  const drawLand=()=>{ setLandDrawn(true); setNotice(`Garis sisi lahan ${landW} × ${landL} m digambar.`); };
  const resetLand=()=>{ setLandW(20); setLandL(100); setLandDrawn(true); setNotice('Lahan dikembalikan ke 20 × 100 m.'); };
  const goStep=(n:number)=>{ setStep(n); if(n===4){ setView('3D'); setPage('denah'); } if(n<=3){ setView('2D'); setPage('denah'); } if(n===5){ setPage('denah'); } window.scrollTo({top:0,behavior:'smooth'}); };

  // Save - multi record pattern
  const reloadRecords=useCallback(async()=>{
    const data:any=await callApi('records.list',{collection:COLLECTION});
    const recs=data?.records||[]; if(recs.length){ const loaded=recs.map((r:any)=>r.value).map((v:any)=>({...v, x1:Number(v.x1)||0, x2:Number(v.x2)||0, y1:Number(v.y1)||0, y2:Number(v.y2)||0, tinggi:Number(v.tinggi)||0})); setRooms(loaded); }
  },[]);
  const createRow=useCallback(async(row:Room, runId:string)=>{ await callApi('records.create',{collection:COLLECTION, value:row, idempotency_key:`${runId}-${row.id}`}); },[]);
  const saveAll=async()=>{
    setBusy(true); const runId='denah-'+Date.now();
    let saved=0; let error:string|null=null;
    try{
      const old:any=await callApi('records.list',{collection:COLLECTION});
      for(const rec of (old?.records||[])){ await callApi('records.delete',{collection:COLLECTION,id:rec.id}); }
      const rows=rooms;
      for(const row of rows){ await createRow(row,runId); saved+=1; }
    }catch(e){ error=e instanceof Error?e.message:String(e); }
    let reloadError:string|null=null; try{ await reloadRecords(); }catch(e){ reloadError=e instanceof Error?e.message:String(e); }
    setResult({saved,remaining:rooms.length-saved,error,reloadError}); setBusy(false);
    if(!error) setSaveStatus(`Tersimpan ${saved} ruangan. Buka lagi nanti tetap tampil.`); else setSaveStatus('Penyimpanan belum berhasil: '+error);
  };
  const toCSV=()=>{ const head='Nama,X1,X2,Y1,Y2,Fungsi,Dinding,Tinggi,Lantai,Warna,Luas'; const lines=rooms.map(r=>[r.nama,r.x1,r.x2,r.y1,r.y2,r.fungsi,r.dinding,r.tinggi,r.lantai,r.warna,((r.x2-r.x1)*(r.y2-r.y1))].join(',')); return head+'\n'+lines.join('\n'); };
  const download=(name:string,content:string,type:string)=>{ const blob=new Blob([content],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800); };
  const copySheets=()=>{ const ta=document.createElement('textarea'); ta.value=toCSV(); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); setNotice('Tabel disalin untuk Sheets. Tempel di spreadsheet.'); };
  const importJSON=()=>{ try{ const parsed=JSON.parse(importText); const arr=Array.isArray(parsed)?parsed:parsed.rooms; if(!Array.isArray(arr)) throw new Error('Format bukan array'); const cleaned=arr.map((v:any)=>({...v,id:v.id||uid()})).filter((v:any)=>v.nama); setRooms(cleaned); setSelectedId(cleaned[0]?.id||null); setNotice(`Import berhasil: ${cleaned.length} ruangan.`); }catch(e){ setNotice('Import gagal: periksa format JSON.'); } };
  const filtered=rooms.filter(r=> r.nama.toLowerCase().includes(search.toLowerCase())||r.fungsi.toLowerCase().includes(search.toLowerCase()));

  const steps=[
    {n:1,t:'GAMBAR LAHAN',d:'Garis sisi sesuai ukuran'},
    {n:2,t:'BENTUK RUANGAN',d:'Ruangan di dalam lahan'},
    {n:3,t:'DINDING / PINTU / KOLOM',d:'Struktur & bukaan'},
    {n:4,t:'2D KE 3D',d:'Ekstrusi & putar'},
    {n:5,t:'FINISHING FUTURISTIK',d:'Mode & atap'},
  ];

  return (
  <div data-safe-area-inset-root style={{boxSizing:'border-box',paddingTop:'var(--safe-area-inset-top)',minHeight:'100vh',background:'var(--surface)'}} className="overflow-x-clip">
    {/* Header */}
    <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-5 py-3 flex flex-wrap gap-3 items-center justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.18em] text-teal-700">STUDIO ARSITEK • DENAH LAHAN</p>
          <h1 className="font-display text-[clamp(18px,3vw,28px)] leading-tight font-bold [overflow-wrap:anywhere]">DENAH 20×100 = 2000m² — Arsitek Lahan sampai 2D 3D Futuristik</h1>
          <p className="text-xs text-slate-500">Total luas lahan {landArea.toLocaleString('id-ID')} m² • Total ruangan {totalLuas.toFixed(0)} m² • {rooms.length} ruangan • Mode {mode}</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <select value={mode} onChange={e=>setMode(e.target.value as any)} className="!w-auto" aria-label="Mode finishing"><option>Normal</option><option>Futuristik</option><option>Modelish</option><option>Stylish</option></select>
          <button className="btn btn-ghost" onClick={()=>{ setIsFullscreen(!isFullscreen); if(!isFullscreen) document.documentElement.requestFullscreen?.().catch(()=>{}); else document.exitFullscreen?.().catch(()=>{}); }}>{isFullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {isFullscreen?'Keluar Fullscreen':'Fullscreen'}</button>
        </div>
      </div>
      {/* Stepper */}
      <nav className="max-w-[1500px] mx-auto px-3 sm:px-5 pb-3 flex gap-2 overflow-x-auto scroll-thin" aria-label="Alur arsitek">
        {steps.map(s=>(
          <button key={s.n} onClick={()=>goStep(s.n)} className={`shrink-0 text-left rounded-xl border px-3 py-2 min-w-[170px] ${step===s.n?'bg-teal-700 text-white border-teal-700':'bg-white border-slate-200'}`}>
            <span className="text-[11px] font-bold opacity-80">LANGKAH {s.n}</span>
            <span className="block font-display font-bold text-[13px] leading-tight">{s.t}</span>
            <span className="block text-[11px] opacity-75">{s.d}</span>
          </button>
        ))}
        <div className="flex gap-2 ml-auto shrink-0">
          <button className={`chip ${page==='denah'?'active':''}`} onClick={()=>setPage('denah')}>Denah</button>
          <button className={`chip ${page==='daftar'?'active':''}`} onClick={()=>setPage('daftar')}>Daftar & Save</button>
          <button className={`chip ${page==='mep'?'active':''}`} onClick={()=>setPage('mep')}>MEP</button>
        </div>
      </nav>
    </header>

    <main className="max-w-[1500px] mx-auto px-3 sm:px-5 py-4">
      <div className="mb-3 flex flex-wrap gap-2 items-center text-[13px]"><span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-full font-semibold">{notice}</span><span className="text-slate-500">{saveStatus}</span></div>

      {page==='denah' && (
      <div className="grid gap-4 lg:grid-cols-[310px_minmax(0,1fr)_290px]">
        {/* LEFT FORM */}
        <section className="card p-4 h-fit lg:sticky lg:top-[150px]">
          <h2 className="font-display font-bold text-lg flex items-center gap-2"><Building2 size={18}/> Form Ruangan</h2>
          <p className="text-xs text-slate-500 mb-3">Edit di sini langsung mengubah canvas dan tabel.</p>
          <div className="space-y-2">
            <div><label className="label">Nama Ruangan</label><input value={form.nama} onChange={e=>updateForm({nama:e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="label">X1 (m)</label><input type="number" value={form.x1} onChange={e=>updateForm({x1:Number(e.target.value)})}/></div>
              <div><label className="label">X2 (m)</label><input type="number" value={form.x2} onChange={e=>updateForm({x2:Number(e.target.value)})}/></div>
              <div><label className="label">Y1 (m)</label><input type="number" value={form.y1} onChange={e=>updateForm({y1:Number(e.target.value)})}/></div>
              <div><label className="label">Y2 (m)</label><input type="number" value={form.y2} onChange={e=>updateForm({y2:Number(e.target.value)})}/></div>
            </div>
            <div><label className="label">Fungsi</label><select value={form.fungsi} onChange={e=>updateForm({fungsi:e.target.value})}>{FUNGSI.map(f=><option key={f}>{f}</option>)}</select></div>
            <div><label className="label">Dinding</label><select value={form.dinding} onChange={e=>updateForm({dinding:e.target.value})}><option>Hebel 10cm</option><option>Bata 13cm</option><option>Tanpa dinding</option><option>Tanpa dinding sendiri</option><option>Kaca</option></select></div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="label">Tinggi (m)</label><input type="number" step="0.1" value={form.tinggi} onChange={e=>updateForm({tinggi:Number(e.target.value)})}/></div>
              <div><label className="label">Lantai</label><select value={form.lantai} onChange={e=>updateForm({lantai:e.target.value})}><option>Keramik</option><option>Beton</option><option>Paving</option><option>Kayu</option><option>Rumput / Paving</option><option>Keramik</option></select></div>
            </div>
            <div><label className="label">Warna</label><div className="flex gap-1 flex-wrap">{PALETTE.map(c=><button key={c} aria-label={'Warna '+c} onClick={()=>updateForm({warna:c})} className="w-7 h-7 rounded-full border-2" style={{background:c,borderColor:form.warna===c?'#111':'#e2e8f0'}}/>)}</div><input type="color" value={form.warna} onChange={e=>updateForm({warna:e.target.value})} className="mt-1 !p-1 h-9"/></div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button className="btn btn-teal" onClick={addRoom}><Plus size={16}/> Tambah Ruangan</button>
              <button className="btn" onClick={()=>{ if(selected) setNotice('Ruangan terpilih sudah diperbarui lewat form.'); }}>Ubah yang Dipilih</button>
              <button className="btn btn-ghost" onClick={()=>duplicateRoom()}>Duplikat</button>
              <button className="btn btn-danger" onClick={()=>deleteRoom()}><Trash2 size={15}/> Hapus yang Dipilih</button>
            </div>
            <button className="btn btn-ghost w-full" onClick={clearForm}>Bersihkan</button>
          </div>

          <div className="mt-4 border-t pt-3">
            <h3 className="font-bold text-sm">1 — Gambar Lahan</h3>
            <div className="grid grid-cols-2 gap-2 mt-2"><div><label className="label">Lebar (m)</label><input type="number" value={landW} onChange={e=>setLandW(Number(e.target.value)||20)}/></div><div><label className="label">Panjang (m)</label><input type="number" value={landL} onChange={e=>setLandL(Number(e.target.value)||100)}/></div></div>
            <div className="flex gap-2 mt-2 flex-wrap"><button className="btn btn-teal flex-1" onClick={drawLand}>Gambar Garis Sisi Lahan</button><button className="btn btn-ghost" onClick={resetLand}>Pakai Lahan 20×100</button><button className="btn btn-ghost" onClick={()=>{ setLandDrawn(false); setNotice('Lahan direset. Lahan default 20×100 tetap tampil sebagai panduan.'); }}>Reset Lahan</button></div>
            <p className="text-[11px] text-slate-500 mt-1">Lahan default 20×100 selalu tampil agar denah tidak pernah kosong.</p>
          </div>

          <div className="mt-4 border-t pt-3">
            <h3 className="font-bold text-sm">Cara tambah cepat — Drag di canvas</h3>
            <label className="label mt-2">Fungsi untuk ruangan baru</label>
            <select value={drawFungsi} onChange={e=>setDrawFungsi(e.target.value)}>{FUNGSI.map(f=><option key={f}>{f}</option>)}</select>
            <button className={`btn w-full mt-2 ${drawMode?'btn-yellow':'btn-teal'}`} onClick={()=>{ setDrawMode(!drawMode); setNotice(drawMode?'Mode gambar dimatikan. Klik ruangan untuk memilih.':'Mode gambar aktif: klik-drag di canvas untuk membuat ruangan baru.'); }}>{drawMode?'Mode Gambar: AKTIF — Drag di Canvas':'Aktifkan Mode Gambar (Drag)'}</button>
            <p className="text-[11px] text-slate-500 mt-1">Atau isi X1–X2–Y1–Y2 di atas lalu tekan Tambah Ruangan.</p>
          </div>
        </section>

        {/* CENTER CANVAS */}
        <section className="card overflow-hidden">
          {/* Mousepad bar - always visible */}
          <div className="p-2 border-b bg-slate-900 text-white flex flex-wrap gap-1.5 items-center">
            <button className="bg-yellow-400 text-black font-bold px-3 py-2 rounded-lg text-[13px] flex items-center gap-1" onClick={()=>setControlOpen(!controlOpen)}><Menu size={15}/> Menu Kontrol</button>
            <button className="bg-white text-slate-900 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={()=>{ if(selected) document.querySelector('input')?.focus(); setNotice('Edit di form kiri — perubahan langsung tampil di canvas.'); }}><Edit3 size={14}/> Edit</button>
            <button className="bg-white text-slate-900 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={()=>duplicateRoom()}>Duplikat</button>
            <button className="bg-red-500 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={()=>deleteRoom()}><Trash2 size={14}/> Hapus</button>
            <button className="bg-emerald-400 text-slate-900 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={()=>convertTo('Taman','#a7f3d0')}>Taman</button>
            <button className="bg-slate-200 text-slate-900 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={()=>convertTo('Carpark','#e7e5e4')}>Carpark</button>
            <button className="bg-amber-400 text-slate-900 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={()=>addDoorAt()}>Pintu</button>
            <button className="bg-cyan-400 text-slate-900 px-2.5 py-2 rounded-lg text-[13px] font-semibold" onClick={cycleColor}><Palette size={14}/> Warna</button>
            <span className="text-[11px] text-slate-300 ml-1">Klik kiri = pilih, Klik kanan / Tekan lama = menu, Tombol Menu Kontrol untuk mousepad. F2 = menu.</span>
          </div>
          {controlOpen && (
            <div className="p-3 bg-amber-50 border-b flex flex-wrap gap-2">
              <button className="chip" onClick={()=>{ setControlOpen(false); setNotice('Edit ruangan terpilih di form kiri.'); }}>Edit Ruangan</button>
              <button className="chip" onClick={()=>duplicateRoom()}>Duplikat</button>
              <button className="chip" onClick={()=>deleteRoom()}>Hapus</button>
              <button className="chip" onClick={()=>convertTo('Taman','#a7f3d0')}>Jadikan Taman</button>
              <button className="chip" onClick={()=>convertTo('Carpark','#e7e5e4')}>Jadikan Carpark</button>
              <button className="chip" onClick={()=>convertTo('Kantor','#bfdbfe')}>Jadikan Kantor</button>
              <button className="chip" onClick={()=>addDoorAt()}>Tambah Pintu di Sini</button>
              <button className="chip" onClick={cycleColor}>Ubah Warna</button>
              <button className="chip" onClick={toggleLock}>{selected?.kunci?<><Unlock size={13}/> Buka</>:<><Lock size={13}/> Kunci</>}</button>
              <button className="chip" onClick={()=>setControlOpen(false)}><X size={13}/> Tutup</button>
            </div>
          )}

          <div className="p-2 flex flex-wrap gap-2 items-center justify-between">
            <div className="flex gap-1 bg-slate-100 p-1 rounded-full">
              <button className={`px-4 py-1.5 rounded-full font-bold text-sm ${view==='2D'?'bg-slate-900 text-white':' '}`} onClick={()=>setView('2D')}>2D</button>
              <button className={`px-4 py-1.5 rounded-full font-bold text-sm ${view==='3D'?'bg-slate-900 text-white':' '}`} onClick={()=>setView('3D')}>3D</button>
            </div>
            <div className="flex gap-1 flex-wrap">
              <button className="chip" onClick={()=>setRotation(r=>r-15)}><RotateCcw size={14}/> Putar Kiri</button>
              <button className="chip" onClick={()=>setRotation(r=>r+15)}>Putar Kanan <RotateCw size={14}/></button>
              <button className="chip" onClick={()=>setZoom(z=>Math.min(1.8,z+0.15))}><ZoomIn size={14}/> Zoom</button>
              <button className="chip" onClick={()=>setZoom(z=>Math.max(0.6,z-0.15))}><ZoomOut size={14}/> Kecil</button>
            </div>
          </div>
          <div className="px-2 pb-2 flex gap-2 flex-wrap">
            <button className="btn btn-teal flex-1 min-w-[160px]" onClick={()=>{ setView('3D'); setStep(4); setNotice('Beralih ke 3D: ruangan diekstrusi sesuai tinggi.'); }}><Box size={17}/> Lihat 3D</button>
            <button className="btn btn-ghost flex-1 min-w-[160px]" onClick={()=>{ setView('2D'); setStep(2); }}>Kembali ke 2D</button>
          </div>

          <div ref={wrapRef} className="overflow-auto max-h-[760px] scroll-thin bg-slate-100 p-2" onContextMenu={e=>e.preventDefault()}>
            <canvas ref={canvasRef}
              onContextMenu={e=>{ const p=meterFromEvent(e); openMenu(e, roomAt(p.mx,p.my)); }}
              onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}
              onTouchStart={handleTouchStart} onTouchEnd={()=>clearTimeout(longPressRef.current)}
              style={{cursor: drawMode?'crosshair':'pointer', maxWidth:'none'}}
              aria-label="Canvas denah. Klik kiri pilih, klik kanan atau tekan lama untuk menu."
            />
          </div>
          <div className="p-3 flex flex-wrap gap-2 text-xs text-slate-600 border-t">
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-yellow-400 border"/> Pintu</span>
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-slate-400"/> Kolom 30×30 cm</span>
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 bg-teal-700"/> Gerbang 6 + 8 + 6 m</span>
            <span>Mode: <b>{mode}</b> — {mode==='Futuristik'?'Kaca, gelap, neon cyan, atap flat, LED.':mode==='Modelish'?'Pastel lembut, alas putih seperti maket.':mode==='Stylish'?'Hangat, kayu, atap limas.':'Warna arsitektur standar.'}</span>
          </div>

          {/* Quick list under canvas */}
          <div className="p-3 border-t">
            <div className="flex justify-between items-center mb-2"><h3 className="font-bold text-sm">Ruangan — klik baris untuk pilih</h3><input placeholder="Cari ruangan…" value={search} onChange={e=>setSearch(e.target.value)} className="!w-[180px] !py-1.5 text-sm"/></div>
            <div className="max-h-[220px] overflow-auto scroll-thin">
              <table><thead><tr><th>Nama</th><th>X</th><th>Y</th><th>Luas</th><th>Fungsi</th></tr></thead><tbody>
                {filtered.map(r=> <tr key={r.id} onClick={()=>setSelectedId(r.id)} className={`cursor-pointer ${selectedId===r.id?'bg-yellow-100':''}`}><td className="font-semibold [overflow-wrap:anywhere]">{r.nama} {r.kunci?'🔒':''}</td><td>{r.x1}–{r.x2}</td><td>{r.y1}–{r.y2}</td><td>{((r.x2-r.x1)*(r.y2-r.y1)).toFixed(0)} m²</td><td>{r.fungsi}</td></tr>)}
              </tbody></table>
            </div>
          </div>
        </section>

        {/* RIGHT DETAIL */}
        <aside className="space-y-4">
          <section className="card p-4">
            <h2 className="font-display font-bold text-lg">Detail Ruangan yang Dipilih</h2>
            {selected ? (
              <div className="mt-2 text-sm space-y-1.5 [overflow-wrap:anywhere]">
                <p className="font-bold text-[16px]">{selected.nama}</p>
                <p>X: {selected.x1} ke {selected.x2} m</p>
                <p>Y: {selected.y1} ke {selected.y2} m</p>
                <p>Lebar bersih: {(selected.x2-selected.x1).toFixed(1)} m</p>
                <p>Panjang bersih: {(selected.y2-selected.y1).toFixed(1)} m</p>
                <p className="font-bold">Luas bersih: {((selected.x2-selected.x1)*(selected.y2-selected.y1)).toFixed(1)} m²</p>
                <p>Dinding: {selected.dinding}</p>
                <p>Tinggi: {selected.tinggi} m</p>
                <p>Lantai: {selected.lantai}</p>
                <p>Fungsi: {selected.fungsi}</p>
                <p>Status: {selected.kunci?'Terkunci':'Terbuka'}</p>
                <div className="h-3 rounded-full border" style={{background:selected.warna}}/>
              </div>
            ) : <p className="text-sm text-slate-500 mt-2">Klik ruangan di canvas atau baris tabel.</p>}
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button className="btn btn-ghost" onClick={()=>duplicateRoom()}>Duplikat</button>
              <button className="btn btn-danger" onClick={()=>deleteRoom()}>Hapus</button>
              <button className="btn btn-teal col-span-2" onClick={saveAll} disabled={busy}><Save size={16}/> {busy?'Menyimpan…':'Keep Save'}</button>
            </div>
            {result && <p className="text-xs mt-2 bg-slate-50 border rounded-lg p-2">Tersimpan: {result.saved} • Sisa: {result.remaining} {result.error?`• Galat: ${result.error}`:''} {result.reloadError?`• Muat ulang: ${result.reloadError}`:''}</p>}
          </section>
          <section className="card p-4">
            <h3 className="font-bold flex gap-2 items-center"><Ruler size={16}/> Finishing Futuristik</h3>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {(['Normal','Futuristik','Modelish','Stylish'] as const).map(m=> <button key={m} className={`chip text-center ${mode===m?'active':''}`} onClick={()=>{ setMode(m); setStep(5); setNotice(`Mode ${m} aktif — warna 2D dan atap 3D berubah.`); }}>{m}</button>)}
            </div>
            <p className="text-xs text-slate-500 mt-2">Futuristik: atap flat + LED. Stylish: atap limas. Modelish: pastel maket. Normal: standar.</p>
            <div className="mt-3 text-xs bg-slate-50 rounded-xl p-3 space-y-1"><p><b>Gerbang depan:</b> 6 m pagar kiri + 8 m gerbang besi + 6 m pagar kanan.</p><p><b>Kolom:</b> kotak abu-abu 30×30 cm.</p><p><b>Pintu:</b> kotak kuning di dinding.</p></div>
          </section>
          <section className="card p-4 bg-slate-900 text-white">
            <h3 className="font-bold flex gap-2"><MapIcon size={16}/> Catatan Arsitek</h3>
            <p className="text-[13px] text-slate-300 mt-1 leading-relaxed">Mulai dari garis sisi lahan, bentuk ruangan, lalu dinding, pintu, dan kolom. Setelah denah 2D rapi, naikkan ke 3D untuk melihat tinggi dan atap, lalu pilih finishing.</p>
            <button className="btn btn-yellow w-full mt-3" onClick={()=>setPage('daftar')}>Buka Daftar & Save</button>
          </section>
        </aside>
      </div>
      )}

      {page==='daftar' && (
        <section className="card p-4">
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <div><h2 className="font-display font-bold text-xl">Daftar & Save — Semua Ruangan</h2><p className="text-sm text-slate-500">Edit langsung di tabel. Perubahan langsung tampil di denah.</p></div>
            <div className="flex gap-2 flex-wrap">
              <button className="btn btn-teal" onClick={saveAll} disabled={busy}><Save size={16}/> {busy?'Menyimpan…':'Keep Save'}</button>
              <button className="btn btn-ghost" onClick={()=>download('denah-20x100.csv',toCSV(),'text/csv')}><Download size={15}/> Download CSV</button>
              <button className="btn btn-ghost" onClick={()=>download('denah-20x100.json',JSON.stringify(rooms,null,2),'application/json')}><Download size={15}/> Download JSON</button>
              <button className="btn btn-ghost" onClick={copySheets}><Copy size={15}/> Copy untuk Sheets</button>
            </div>
          </div>
          {result && <p className="text-sm mt-3 bg-emerald-50 border border-emerald-200 rounded-lg p-2">Tersimpan: {result.saved} • Sisa: {result.remaining} {result.error?`• Galat: ${result.error}`:''} {result.reloadError?`• Muat ulang: ${result.reloadError}`:''}</p>}
          <p className="text-xs text-slate-500 mt-2">{saveStatus}</p>
          <div className="overflow-auto mt-3 scroll-thin max-h-[560px]">
            <table className="min-w-[900px]"><thead><tr><th>Nama</th><th>X1</th><th>X2</th><th>Y1</th><th>Y2</th><th>Fungsi</th><th>Dinding</th><th>Tinggi</th><th>Lantai</th><th>Warna</th><th>Luas</th><th></th></tr></thead>
            <tbody>{rooms.map(r=> <tr key={r.id} className={selectedId===r.id?'bg-yellow-50':''}>
              <td><input value={r.nama} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,nama:e.target.value}:x))}/></td>
              <td><input type="number" value={r.x1} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,x1:Number(e.target.value)}:x))}/></td>
              <td><input type="number" value={r.x2} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,x2:Number(e.target.value)}:x))}/></td>
              <td><input type="number" value={r.y1} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,y1:Number(e.target.value)}:x))}/></td>
              <td><input type="number" value={r.y2} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,y2:Number(e.target.value)}:x))}/></td>
              <td><select value={r.fungsi} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,fungsi:e.target.value}:x))}>{FUNGSI.map(f=><option key={f}>{f}</option>)}</select></td>
              <td><input value={r.dinding} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,dinding:e.target.value}:x))}/></td>
              <td><input type="number" step="0.1" value={r.tinggi} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,tinggi:Number(e.target.value)}:x))}/></td>
              <td><input value={r.lantai} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,lantai:e.target.value}:x))}/></td>
              <td><input type="color" value={r.warna} onChange={e=>setRooms(prev=>prev.map(x=>x.id===r.id?{...x,warna:e.target.value}:x))}/></td>
              <td className="whitespace-nowrap font-semibold">{((r.x2-r.x1)*(r.y2-r.y1)).toFixed(0)} m²</td>
              <td><button className="text-red-600 font-bold" onClick={()=>deleteRoom(r.id)}>Hapus</button></td>
            </tr>)}</tbody></table>
          </div>
          <div className="mt-4 grid md:grid-cols-2 gap-3">
            <div><label className="label">Import JSON — tempel data ruangan</label><textarea rows={5} value={importText} onChange={e=>setImportText(e.target.value)} placeholder='[{"nama":"Ruangan Baru","x1":0,"x2":5,"y1":0,"y2":5,"fungsi":"Kantor","dinding":"Hebel 10cm","tinggi":3,"lantai":"Keramik","warna":"#bfdbfe"}]'/><button className="btn btn-ghost mt-2" onClick={importJSON}>Import JSON</button></div>
            <div className="bg-slate-50 rounded-xl p-3 text-sm"><p className="font-bold">Setelah Keep Save</p><p className="text-slate-600 mt-1">Data tersimpan dan tampil lagi saat aplikasi dibuka. Gunakan Download JSON / CSV sebagai cadangan, dan Copy untuk Sheets untuk memindahkan ke spreadsheet.</p><button className="btn mt-3" onClick={()=>setPage('denah')}>Kembali ke Denah</button></div>
          </div>
        </section>
      )}

      {page==='mep' && (
        <section className="grid md:grid-cols-2 gap-4">
          <div className="card p-5"><h2 className="font-display font-bold text-xl">MEP Singkat</h2>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex gap-3 p-3 rounded-xl bg-yellow-50 border border-yellow-200"><span className="w-3 h-3 rounded-full bg-yellow-500 mt-1 shrink-0"/> <div><b>DC — Kuning</b><p className="text-slate-600">Jalur distribusi dan kontrol. Tandai jelas agar mudah perawatan.</p></div></div>
              <div className="flex gap-3 p-3 rounded-xl bg-red-50 border border-red-200"><span className="w-3 h-3 rounded-full bg-red-500 mt-1 shrink-0"/> <div><b>PLN — Merah</b><p className="text-slate-600">Jalur listrik utama. Jaga jarak aman dari jalur lain.</p></div></div>
              <div className="flex gap-3 p-3 rounded-xl bg-fuchsia-50 border border-fuchsia-200"><span className="w-3 h-3 rounded-full bg-fuchsia-500 mt-1 shrink-0"/> <div><b>UAP — Magenta</b><p className="text-slate-600">Jalur uap dari ketel ke ruang proses. Perlu isolasi panas.</p></div></div>
              <div className="flex gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200"><span className="w-3 h-3 rounded-full bg-emerald-500 mt-1 shrink-0"/> <div><b>IPAL — Hijau</b><p className="text-slate-600">Jalur pengolahan limbah. Pisahkan dari jalur bersih.</p></div></div>
            </div>
          </div>
          <div className="card p-5 bg-amber-50 border-amber-200"><h3 className="font-bold text-lg">Catatan Penting</h3><ul className="mt-2 space-y-2 text-sm leading-relaxed list-disc pl-5"><li><b>WC jangan campur IPAL kimia.</b> Buang air WC dan limbah pewarnaan kimia lewat jalur terpisah.</li><li><b>Jarak tray PLN min 30 cm dari pipa uap.</b> Panas uap dapat merusak kabel dan isolasi.</li><li>Periksa jalur di Lab Pewarnaan, Pewarnaan Kimia, dan Ruang Proses Canting sebelum finishing.</li><li>Letakkan titik perawatan di lokasi yang mudah dijangkau, bukan di balik dinding tertutup.</li></ul><button className="btn mt-4" onClick={()=>setPage('denah')}>Kembali ke Denah</button></div>
        </section>
      )}
    </main>

    {/* Context menu */}
    {menu && (
      <>
        <div className="fixed inset-0 z-40" onClick={()=>setMenu(null)} onContextMenu={e=>{e.preventDefault(); setMenu(null);}}/>
        <div className="fixed z-50 bg-white border border-slate-200 rounded-xl shadow-2xl p-1.5 w-[230px]" style={{left:Math.min(menu.x, window.innerWidth-240), top:Math.min(menu.y, window.innerHeight-360)}} role="menu">
          <p className="px-2 py-1.5 text-[11px] font-bold text-slate-500 uppercase">Menu Kontrol — {rooms.find(r=>r.id===menu.roomId)?.nama || 'Lahan'}</p>
          {[
            ['Edit Ruangan',()=>{ setMenu(null); setNotice('Edit ruangan terpilih di form kiri.'); }],
            ['Duplikat',()=>duplicateRoom(menu.roomId||undefined)],
            ['Hapus',()=>deleteRoom(menu.roomId||undefined)],
            ['Jadikan Taman',()=>convertTo('Taman','#a7f3d0')],
            ['Jadikan Carpark',()=>convertTo('Carpark','#e7e5e4')],
            ['Jadikan Kantor',()=>convertTo('Kantor','#bfdbfe')],
            ['Tambah Pintu di Sini',()=>addDoorAt(menu.mx,menu.my)],
            ['Ubah Warna',()=>cycleColor()],
            [selected?.kunci?'Buka':'Kunci / Buka',()=>toggleLock()],
          ].map(([label,fn]:any)=> <button key={label} className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 text-[13px] font-semibold" onClick={fn}>{label}</button>)}
          <button className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-100 text-[13px] text-slate-500" onClick={()=>setMenu(null)}>Tutup</button>
        </div>
      </>
    )}
    <footer className="max-w-[1500px] mx-auto px-5 pb-6 text-xs text-slate-500">Denah 20×100 • Klik kanan dicegah agar menu arsitek tampil • Tekan lama 600 ms untuk mousepad / layar sentuh • F2 membuka Menu Kontrol.</footer>
  </div>
  );
}
