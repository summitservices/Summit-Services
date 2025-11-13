// Clear Peak Cleaning — full single-file React page
// Booking form includes required Terms checkbox (client must be home to protect workers from discrepancies),
// reviews marquee, calendar with 30‑min buffer, FAQ spacing. No '#' comments; only JS // or /* */.
import React from 'react';

// ——— Data ———
const SRV=[
  {k:'windows',t:'Window Cleaning',d:'Interior & exterior glass, screens, tracks, frames.'},
  {k:'bins',t:'Trash Bin Cleaning',d:'Deodorize and sanitize residential bins.'},
  {k:'exterior-glass',t:'Exterior Glass',d:'Storefronts, patio doors, mirrors.'},
];
const SOON=[{k:'gutters',t:'Gutter Cleaning',g:'Coming soon'},{k:'detailing',t:'Auto Detailing',g:'Coming soon'}];
const REV: [string, number, string][] = [

  ['Elena R.',3.9,'Good job overall; windows look much better.'],['Max T.',4.1,'Solid work and on time. Would book again.'],['Priya K.',4.3,'Friendly team and tidy cleanup.'],['Diego S.',4.4,'Nice attention to detail on the tracks.'],['Whitney L.',4.5,'Great value. Screens look brand new.'],
  ['Noah V.',4.6,'Easy booking and clear communication.'],['Sofia P.',4.6,'Streak-free finish.'],['Ben C.',4.7,'Fast, efficient, and respectful.'],['Riley J.',4.7,'The patio doors sparkle now.'],['Aria F.',4.7,'Professional and thorough.'],
  ['Marcus H.',4.8,'Showed up early and finished quickly.'],['Hannah D.',4.8,'Loved the extra care on the frames.'],['Leo W.',4.8,'Would recommend to my neighbors.'],['Jasmine N.',4.8,'Clear estimate and fair price.'],['Talia M.',4.8,'Windows and mirrors look amazing.'],
  ['Owen G.',4.9,'Super friendly, great results.'],['Avery B.',4.9,'Trash bin cleaning worked wonders.'],['Carmen Y.',4.9,'Sparkling glass—night and day difference.'],['Ethan Z.',4.9,'Great with pets and kids around.'],['Mia K.',4.9,'Five stars for communication.'],
  ['Zoe Q.',5,'Perfect job. Couldn’t find a streak.'],['Grayson P.',5,'Above and beyond—thank you!'],['Nora S.',5,'So polite and thorough.'],['Caleb R.',5,'Windows look brand new.'],['Isla T.',5,'Quick scheduling and beautiful results.'],
  ['Jonah A.',4.6,'Very happy with the finish.'],['Piper E.',4.7,'Careful with our plants—appreciated!'],['Hudson I.',4.5,'Great cleanup—no drips left behind.'],['Quinn O.',4.4,'Smooth process from start to finish.'],['Sage J.',4.2,'Good experience; will rebook.'],
];

// ——— Helpers ———
const ALL=['08:00 AM','08:30 AM','09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','01:00 PM','01:30 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM'];
const WE=new Set(['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','01:00 PM','01:30 PM','02:00 PM','02:30 PM','03:00 PM']);
const cn=(...c:(string|false|null|undefined)[])=>c.filter(Boolean).join(' ');
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d.toISOString().slice(0,10)};
const addDays=(iso:string,n:number)=>{const d=new Date(iso);d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const startMonth=(iso:string)=>{const d=new Date(iso);d.setDate(1);return d.toISOString().slice(0,10)};
const monthGrid=(iso:string)=>{const d=new Date(iso);d.setDate(1);const m=d.getMonth(),y=d.getFullYear();const s=new Date(y,m,1);s.setDate(s.getDate()-s.getDay());const a:any[]=[];for(let i=0;i<42;i++){const c=new Date(s);c.setDate(s.getDate()+i);a.push({iso:c.toISOString().slice(0,10),inM:c.getMonth()===m,day:c.getDate(),wd:c.getDay()});}return a};
const slots=(iso:string)=>{const wd=new Date(iso).getDay();return (wd===0||wd===6)?ALL.filter(t=>WE.has(t)):ALL};
function useLS<T>(k:string,init:T):[T,React.Dispatch<React.SetStateAction<T>>]{const [v,setV]=React.useState<T>(()=>{try{const s=localStorage.getItem(k);return s?JSON.parse(s):init}catch{return init}});React.useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return [v,setV]}

// ——— Lightweight tests (dev only) ———
if(typeof window!=='undefined'&&process.env.NODE_ENV!=='production'){
  try{
    console.assert(Array.isArray(REV)&&REV.length===30,'Expect 30 reviews');
    console.assert(REV.filter(r=>r[1]>=4.5).length>15,'Majority ≥ 4.5');
  }catch(e){console.warn(e)}
}

// ——— Bits ———
const Logo=({c='w-7 h-7'}:{c?:string})=> (
  <svg viewBox="0 0 64 64" className={c} aria-hidden>
    <path d="M4 52 L24 28 L32 36 L44 20 L60 52 Z" fill="#60a5fa"/>
    <path d="M44 20 L39 26 L42 26 L44 24 L46 26 L49 26 Z" fill="#e5f0ff"/>
    <path d="M24 28 L20 33 L23 33 L24 31 L26 33 L28 33 Z" fill="#e5f0ff"/>
  </svg>
);
const Stars=({r}:{r:number})=> <span className="text-yellow-500">{'⭐'.repeat(Math.round(Math.min(5,Math.max(0,r))))}</span>;

// ——— Reviews: horizontal marquee (~8 visible), pause-on-hover, seamless cycle ———
function ReviewsMarquee(){
  const trackRef=React.useRef<HTMLDivElement>(null);
  const rowRef=React.useRef<HTMLDivElement>(null);
  const wRef=React.useRef(0);
  const offRef=React.useRef(0);
  const [paused,setPaused]=React.useState(false);
  React.useEffect(()=>{
    const measure=()=>{ if(rowRef.current){ wRef.current=rowRef.current.scrollWidth; } };
    measure();
    const ro=new ResizeObserver(measure); if(rowRef.current) ro.observe(rowRef.current);
    let id:number; let last=performance.now();
    const speed=40; // px/sec
    const tick=(now:number)=>{
      const dt=(now-last)/1000; last=now;
      if(!paused && wRef.current>0){ offRef.current=(offRef.current + speed*dt) % wRef.current; }
      const el=trackRef.current; if(el){ el.style.transform=`translateX(${-offRef.current}px)`; }
      id=requestAnimationFrame(tick);
    };
    id=requestAnimationFrame(tick);
    return()=>{ cancelAnimationFrame(id); ro.disconnect(); };
  },[paused]);
  const Card=({r}:{r:[string,number,string]})=> (
    <figure className="shrink-0 w-[260px] p-4 rounded-xl border bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <figcaption className="text-xs font-semibold text-slate-800">{r[0]}</figcaption>
        <div className="flex items-center gap-1"><Stars r={r[1] as number}/><span className="text-[10px] text-slate-500">{(r[1] as number).toFixed(1)}</span></div>
      </div>
      <blockquote className="mt-2 text-slate-700 text-xs leading-snug">“{r[2]}”</blockquote>
    </figure>
  );
  return (
    <div className="relative w-full overflow-hidden" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
      <div ref={trackRef} className="flex gap-4 will-change-transform">
        <div ref={rowRef} className="flex gap-4">{REV.map((r,i)=>(<Card key={`a-${i}`} r={r as any}/>))}</div>
        <div className="flex gap-4">{REV.map((r,i)=>(<Card key={`b-${i}`} r={r as any}/>))}</div>
      </div>
    </div>
  );
}

// ——— Terms (checkbox + expandable mini‑agreement) ———
function Terms({checked,onCheck}:{checked:boolean;onCheck:(v:boolean)=>void}){
  const [open,setOpen]=React.useState(false);
  return(
    <div className="mt-2 border-t pt-4">
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={checked} onChange={e=>onCheck(e.target.checked)} required className="mt-1"/>
        <span>
          I accept the <button type="button" onClick={()=>setOpen(v=>!v)} className="text-blue-600 underline">terms and conditions</button> associated with Clear Peak Cleaning services.
        </span>
      </label>
      {open&&(
        <div className="mt-3 p-3 border rounded-xl bg-slate-50 text-xs text-slate-700 leading-snug max-h-48 overflow-auto">
          <p><b>Clear Peak Cleaning Service Agreement</b></p>
          <p className="mt-1">By booking, the client (“Customer”) agrees that Clear Peak Cleaning (“Contractor”) will perform the selected services (window cleaning, trash bin cleaning, exterior glass). Customer acknowledges that the use of water, cleaning agents, and pressure equipment carries normal risks of overspray or minor surface wear.</p>
          <p className="mt-1">Customer must be present during the appointment to <b>protect our workers from discrepancies</b> regarding service scope or payment. Failure to be present may result in rescheduling or cancellation fees.</p>
          <p className="mt-1">Customer releases Contractor and its workers from liability for incidental damage caused by standard cleaning activity except in cases of gross negligence or willful misconduct. Customer agrees that payment via Venmo, Zelle, or cash is due immediately upon job completion.</p>
          <p className="mt-1">Non‑payment after job completion constitutes breach of agreement. Dissatisfaction alone does not waive payment obligation unless Contractor fails to perform the listed services. Disputes are governed by California law and subject first to mediation.</p>
        </div>
      )}
    </div>
  );
}

// ——— Booking widget ———
function Book(){
  const [rows,setRows]=useLS<any[]>('cpc_bookings',[]);
  const [f,setF]=React.useState({name:'',phone:'',address:'',services:['windows'] as string[],date:today(),time:'10:00 AM',notes:''});
  const [ok,setOk]=React.useState(false);
  const [accept,setAccept]=React.useState(false);
  const min=today(),max=addDays(min,45);const [vm,setVm]=React.useState(startMonth(min));
  const blocked=React.useMemo(()=>{const b=new Set<string>();const idx=new Map(ALL.map((t,i)=>[t,i] as [string,number]));for(const r of rows){const i=idx.get(r.time);if(i==null)continue;for(const d of[-1,0,1]){const ti=i+d;if(ti>=0&&ti<ALL.length)b.add(`${r.date}|${ALL[ti]}`)}}return b},[rows]);
  const change=(e:any)=>{const {name,value}=e.target;setF(p=>({...p,[name]:value}))};
  const shift=(iso:string,dx:number)=>{const d=new Date(iso);d.setMonth(d.getMonth()+dx);return startMonth(d.toISOString().slice(0,10))};
  const submit=(e:any)=>{e.preventDefault(); if(!accept) return alert('Please accept terms to continue.'); const k=`${f.date}|${f.time}`; if(blocked.has(k)) return alert('That time is buffered. Pick another.'); setRows(s=>[...s,{...f,createdAt:new Date().toISOString(),status:'requested',acceptedTerms:true}]); setOk(true); };
  if(ok)return(<div className="p-6 bg-white rounded-2xl shadow border"><h3 className="text-xl font-semibold">Request received 🎉</h3><p className="mt-2 text-slate-600">We’ll text to confirm.</p><button className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white" onClick={()=>setOk(false)}>Book another</button></div>);
  return (
    <form onSubmit={submit} className="p-6 bg-white rounded-2xl shadow border grid gap-4">
      <div className="grid gap-2"><label className="text-sm font-medium">Choose services (multi-select)</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[{k:'windows',t:'Window Cleaning',d:'Interior & exterior glass'},{k:'bins',t:'Trash Bin Cleaning',d:'Sanitize residential bins'},{k:'exterior-glass',t:'Exterior Glass',d:'Storefronts, patio doors'},{k:'gutters',t:'Gutter Cleaning (coming soon)'},{k:'detailing',t:'Auto Detailing (coming soon)'}].map(s=>{const dis=s.k==='gutters'||s.k==='detailing';const sel=(f.services||[]).includes(s.k);return (
            <button key={s.k} type="button" disabled={dis} onClick={()=>{if(dis)return;setF(p=>{const c=new Set(p.services||[]);c.has(s.k)?c.delete(s.k):c.add(s.k);return {...p,services:[...c]};});}} className={cn('px-3 py-2 rounded-xl border text-left',sel?'border-blue-600 bg-blue-50':'border-slate-300',dis?'opacity-50 cursor-not-allowed':'hover:border-slate-400')} aria-pressed={sel}>
              <div className="font-medium text-sm">{s.t}</div>{s.d&&<div className="text-xs text-slate-500 mt-0.5">{s.d}</div>}
            </button>)})}
        </div>
        <p className="text-xs text-slate-500">Tip: Add trash bins to a window visit to save a trip.</p>
      </div>

      <div className="grid gap-3"><label className="text-sm font-medium">Pick a date</label>
        <div className="rounded-2xl border overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b"><button type="button" className="px-2 py-1 rounded hover:bg-slate-100" onClick={()=>setVm(shift(vm,-1))}>‹</button><div className="font-medium">{new Date(vm).toLocaleString(undefined,{month:'long',year:'numeric'})}</div><button type="button" className="px-2 py-1 rounded hover:bg-slate-100" onClick={()=>setVm(shift(vm,1))}>›</button></div>
          <div className="grid grid-cols-7 text-xs text-slate-500 px-3 py-2">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d} className="text-center">{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-1 p-3">
            {monthGrid(vm).map(({iso,inM,day,wd})=>{const dis=(iso<min)||(iso>max)||!inM;const wk=wd===0||wd===6;const sel=f.date===iso;return (
              <button key={iso} type="button" onClick={()=>!dis&&setF(p=>({...p,date:iso,time:slots(iso)[0]||p.time}))} className={cn('h-10 rounded-lg border text-sm',sel?'border-blue-600 bg-blue-50':'border-slate-300 hover:border-slate-400',dis?'opacity-40 cursor-not-allowed':'')} aria-pressed={sel} title={wk?'Weekends 9–3':'Weekdays as available'}>
                <div className="leading-none">{day}</div><div className="text-[10px] mt-0.5">{wk?'9–3':'Open'}</div>
              </button>)})}
          </div>
        </div>
      </div>

      <div className="grid gap-2"><label className="text-sm font-medium">Preferred time</label>
        <select name="time" value={f.time} onChange={change} className="rounded-xl border px-3 py-2">
          {slots(f.date).map(t=>{const k=`${f.date}|${t}`;const isB=blocked.has(k);return <option key={t} value={t} disabled={isB}>{t}{isB?' — buffer':''}</option>})}
        </select>
        <div className="text-xs text-slate-500">Legend: <b>buffer</b> = blocked 30 min before/after another job.</div>
      </div>

      <div className="grid gap-2"><label className="text-sm font-medium">Full name</label><input name="name" value={f.name} onChange={change} required className="rounded-xl border px-3 py-2" placeholder="Jane Doe"/></div>
      <div className="grid gap-2"><label className="text-sm font-medium">Mobile phone (for confirmations)</label><input name="phone" value={f.phone} onChange={change} required className="rounded-xl border px-3 py-2" placeholder="(562) 900-4387"/></div>
      <div className="grid gap-2"><label className="text-sm font-medium">Service address</label><input name="address" value={f.address} onChange={change} required className="rounded-xl border px-3 py-2" placeholder="123 Foothill Blvd, Upland, CA"/></div>
      <div className="grid gap-2"><label className="text-sm font-medium">Notes (optional)</label><textarea name="notes" value={f.notes} onChange={change} rows={3} className="rounded-xl border px-3 py-2" placeholder="Dogs on site, gate code, special requests…"/></div>

      <Terms checked={accept} onCheck={setAccept}/>

      <button className="mt-2 w-full md:w-auto px-5 py-3 rounded-2xl bg-blue-600 text-white font-semibold hover:bg-blue-700">Request appointment</button>
      <p className="text-xs text-slate-500">Most appointments take <b>30–45 minutes</b> for typical homes (larger or commercial jobs may vary).</p>
    </form>
  );
}

// ——— FAQ item with extra spacing ———
const QA=({q,a}:{q:string;a:string})=>{const[o,set]=React.useState(false);return(
  <div className="rounded-2xl border bg-white overflow-hidden transition-all duration-300 mb-5">
    <button onClick={()=>set(v=>!v)} className="w-full px-5 py-4 text-left font-medium flex items-center justify-between"><span>{q}</span><span className="text-slate-400">{o?'–':'+'}</span></button>
    {o&&<div className="px-5 pb-5 text-slate-600 mt-2">{a}</div>}
  </div>
)};

// ——— Page ———
export default function Page(){return(
  <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="sticky top-0 z-40 backdrop-blur bg-white/80 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-2"><Logo c="w-7 h-7"/><span className="font-bold text-lg">Clear Peak Cleaning</span></a>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <a href="#services" className="hover:text-blue-600">Services</a>
          <a href="#book" className="hover:text-blue-600">Schedule</a>
          <a href="#reviews" className="hover:text-blue-600">Reviews</a>
          <a href="#faq" className="hover:text-blue-600">FAQ</a>
          <a href="#contact" className="hover:text-blue-600">Contact</a>
        </nav>
        <a href="#book" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">Book now</a>
      </div>
    </header>

    <section id="home" className="relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Crystal-clear windows. <span className="text-blue-700">Five-star service.</span></h1>
          <p className="mt-4 text-lg text-slate-600">Upland & Foothill communities • Window washing • Trash bin cleaning • Fast, friendly, and local.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#book" className="px-5 py-3 rounded-2xl bg-blue-600 text-white font-semibold hover:bg-blue-700">Schedule now</a>
            <a href="#services" className="px-5 py-3 rounded-2xl border border-slate-300 hover:border-slate-400">See services</a>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span>⭐️⭐️⭐️⭐️✩ 4.5 rated by neighbors</span>
            <span>Weekends 9–3</span>
            <span>Weekdays as available</span>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-lg border bg-gradient-to-br from-blue-200 via-white to-blue-100">
            <svg viewBox="0 0 800 600" className="w-full h-full">
              <rect width="800" height="600" fill="#e0f2fe"/>
              <path d="M0 420 L200 300 L340 380 L470 260 L650 380 L800 320 L800 600 L0 600 Z" fill="#93c5fd"/>
              <path d="M0 480 L170 360 L300 430 L440 340 L620 420 L800 380 L800 600 L0 600 Z" fill="#60a5fa" opacity=".6"/>
            </svg>
          </div>
        </div>
      </div>
    </section>

    <section id="services" className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold">Services</h2>
        <p className="mt-2 text-slate-600">Transparent quotes. Bundle and save when you add trash bins to a window service.</p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SRV.map(s=>(
            <div key={s.k} className="p-6 rounded-2xl border shadow-sm bg-slate-50">
              <h3 className="text-xl font-semibold">{s.t}</h3>
              <p className="mt-2 text-slate-600">{s.d}</p>
            </div>
          ))}
          {SOON.map(s=>(
            <div key={s.k} className="p-6 rounded-2xl border shadow-sm bg-white">
              <div className="inline-flex items-center gap-2 text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">{s.g}</div>
              <h3 className="mt-2 text-xl font-semibold">{s.t}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section id="book" className="py-16 bg-slate-100">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-3xl font-bold">Schedule your service</h2>
            <p className="mt-2 text-slate-600">Pick a date and time that works for you. We’ll confirm by text and finalize details.</p>
            <ul className="mt-4 space-y-2 text-slate-600 text-sm list-disc list-inside">
              <li>Upland & nearby Foothill communities</li>
              <li>Most appointments take <b>30–45 minutes</b>; larger jobs and business scheduling may vary.</li>
              <li>Add multiple services in one visit</li>
              <li>Payment: Venmo, Zelle, Cash (no cards)</li>
              <li><b>Must be home</b> to protect our workers from discrepancies.</li>
            </ul>
          </div>
          <Book/>
        </div>
      </div>
    </section>

    <section id="reviews" className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold">Customer satisfaction</h2>
        <p className="mt-2 text-slate-600">Neighbors trust us for friendly service and spotless results.</p>
        <div className="mt-8"><ReviewsMarquee/></div>
      </div>
    </section>

    <section id="faq" className="py-16 bg-slate-100">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold">FAQ</h2>
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <QA q="How do quotes work?" a="Send your address and rough window count; we’ll provide a clear estimate. Final pricing confirmed onsite."/>
          <QA q="Do I need to be home?" a="Yes—required to avoid discrepancies about scope/payment and to protect our workers."/>
          <QA q="Payment options" a="Venmo, Zelle, and cash. No cards at this time. Receipts available."/>
          <QA q="Weather policy" a="Light rain is OK; heavy rain/wind may be rescheduled at no cost."/>
        </div>
      </div>
    </section>

    <section id="contact" className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold">Contact</h2>
        <div className="mt-4 grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border bg-slate-50">
            <h3 className="font-semibold">Phone</h3>
            <p className="text-slate-700 mt-1">Call or text <a className="text-blue-700 hover:underline" href="tel:+15629004387">(562) 900-4387</a></p>
          </div>
          <div className="p-6 rounded-2xl border bg-slate-50">
            <h3 className="font-semibold">Service area</h3>
            <p className="text-slate-700 mt-1">Upland, CA and Foothill communities</p>
          </div>
          <div className="p-6 rounded-2xl border bg-slate-50">
            <h3 className="font-semibold">Hours</h3>
            <p className="text-slate-700 mt-1">Weekends 9–3 • Weekdays as available</p>
          </div>
        </div>
      </div>
    </section>

    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-6 items-center">
        <div>
          <div className="flex items-center gap-2"><Logo c="w-6 h-6"/><span className="font-semibold">Clear Peak Cleaning</span></div>
          <p className="mt-2 text-sm">Excellence you can see. © {new Date().getFullYear()}</p>
        </div>
        <div className="justify-self-end flex gap-3">
          <a href="#book" className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700">Book now</a>
          <a href="#services" className="px-4 py-2 rounded-2xl border border-slate-500 hover:border-slate-300">Services</a>
        </div>
      </div>
    </footer>
  </div>
)}
