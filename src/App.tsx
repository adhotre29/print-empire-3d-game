import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Scene from './Scene';
import Icon from './Icon';
import {COLORS} from './models';
import {State,Mat,MATS,TIERS,FACS,fresh,tick,plan,start,spend,makeOrder} from './game';
import './style.css';
const KEY='print-empire-v1';
function load():State{try{const s=JSON.parse(localStorage.getItem(KEY)!);if(s?.printers)return s}catch{}const s=fresh();makeOrder(s);makeOrder(s);return s}
function App(){
  const [s,setS]=useState(load),[tab,setTab]=useState('Print farm'),[speed,setSpeed]=useState(1),[sel,setSel]=useState(1),[oid,setOid]=useState(0),[x,setX]=useState({layer:.2,infill:20,speed:100,sup:false});
  const act=(f:(d:State)=>void)=>setS(v=>{const d=structuredClone(v);f(d);return d});
  useEffect(()=>{const i=setInterval(()=>speed&&act(d=>tick(d,.1*speed)),100);return()=>clearInterval(i)},[speed]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}},[s]);
  const pr=s.printers.find(p=>p.id===sel)??s.printers[0];
  const active=s.orders.filter(o=>o.on),cur=s.orders.find(o=>o.id===(pr.job?.oid??oid))??active[0];
  const e=cur&&plan(cur,pr,x,s.tech);
  const buy=(cost:number,label:string,f:(d:State)=>void)=><button disabled={s.cash<cost} onClick={()=>act(d=>{spend(d,label,cost);f(d)})}>Buy for ${cost}</button>;
  const awards=[['First print',s.done>=1],['Zero waste: 20 in a row',s.streak>=20],['Print farm: 10 printers',s.printers.length>=10],['Industrialist',s.fac>=3]] as const;
  return <main>
    <div className="top"><header><h1>Print Empire 3D</h1><b>${s.cash.toFixed(0)}</b><span>Reputation {s.rep}/100</span><span>Day {s.day+1}</span><span>{FACS[s.fac].name}</span>
      {[0,1,2,4].map(v=><button key={v} aria-pressed={speed===v} onClick={()=>setSpeed(v)}>{v?v+'×':'Pause'}</button>)}</header>
    <nav>{['Print farm','Orders','Inventory','Upgrades','Business'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</nav></div>
    {tab!=='Print farm'&&<p className="log">{s.log[0]}</p>}
    {tab==='Print farm'&&<div className="farm">
      <section className="view"><p className="toast">{s.log[0]}</p><Scene p={pr.job?.p??0} shape={cur?.shape??0} color={COLORS[cur?.mat??'PLA']}/>
        <div className="hud"><progress value={pr.job?.p??0}/><div>{pr.job?`Printing ${cur?.name}: ${Math.floor(pr.job.p*100)}%, ${Math.ceil((1-pr.job.p)*pr.job.dur)}s left, ${pr.job.g} g, nozzle 215°C, bed 60°C`:'Idle, nozzle 24°C'}</div></div></section>
      <section>
        <div>{s.printers.map(p=><button key={p.id} aria-pressed={p===pr} onClick={()=>setSel(p.id)}>#{p.id} {p.job?Math.floor(p.job.p*100)+'%':'idle'}</button>)}</div>
        <p>{TIERS[pr.tier].name}, wear {pr.wear}%</p>
        <button disabled={!!pr.job||!pr.wear||s.cash<15} onClick={()=>act(d=>{spend(d,'Maintenance',15);d.printers.find(p=>p.id===pr.id)!.wear=0})}>Service printer ($15)</button>
        {!pr.job&&(!cur?<p>Accept a job on the Orders tab first.</p>:<>
          <label>Order<select value={cur.id} onChange={v=>setOid(+v.target.value)}>{active.map(o=><option key={o.id} value={o.id}>{o.name}, {o.mat} ({o.made}/{o.qty})</option>)}</select></label>
          <label>Layer height<select value={x.layer} onChange={v=>setX({...x,layer:+v.target.value})}>{[.12,.2,.28].map(v=><option key={v} value={v}>{v} mm</option>)}</select></label>
          <label>Infill {x.infill}%<input type="range" min="5" max="80" step="5" value={x.infill} onChange={v=>setX({...x,infill:+v.target.value})}/></label>
          <label>Speed {x.speed}%<input type="range" min="50" max="200" step="10" value={x.speed} onChange={v=>setX({...x,speed:+v.target.value})}/></label>
          <label><input type="checkbox" checked={x.sup} onChange={v=>setX({...x,sup:v.target.checked})}/> Supports</label>
          <p>{Math.ceil(e!.dur)}s, {e!.g} g, quality {e!.q}, failure risk {Math.round(e!.risk*100)}%</p>
          <button className="go" disabled={s.stock[cur.mat]<e!.g} onClick={()=>act(d=>start(d,pr.id,cur.id,x))}>{s.stock[cur.mat]<e!.g?`Not enough ${cur.mat}`:'Start print'}</button></>)}
      </section></div>}
    {tab==='Orders'&&<ul>{s.orders.map(o=><li key={o.id}><Icon shape={o.shape} color={COLORS[o.mat]}/><span><b>{o.name}</b> × {o.qty} for {o.who.toLowerCase()}<br/>{o.mat}, {o.g} g each, ${o.pay}, due in {Math.ceil(o.due)}s</span>
      {o.on?<span>Accepted, {o.made}/{o.qty} made</span>:<span><button onClick={()=>act(d=>{d.orders.find(v=>v.id===o.id)!.on=true})}>Accept</button><button onClick={()=>act(d=>{d.orders=d.orders.filter(v=>v.id!==o.id)})}>Reject</button></span>}</li>)}</ul>}
    {tab==='Inventory'&&<ul>{(Object.keys(MATS) as Mat[]).map(m=><li key={m}><span><b>{m}</b>: {s.stock[m]} g</span><span>1 kg {buy(MATS[m].kg,'Filament',d=>{d.stock[m]+=1000})} 5 kg {buy(Math.round(MATS[m].kg*4.25),'Filament',d=>{d.stock[m]+=5000})}</span></li>)}</ul>}
    {tab==='Upgrades'&&<ul>{TIERS.map((t,i)=><li key={t.name}><span><b>{t.name}</b>: {t.speed}× speed, {Math.round(t.rel*100)}% reliable</span>{s.printers.length<FACS[s.fac].slots?buy(t.price,'Equipment',d=>{d.printers.push({id:d.next++,tier:i,wear:0})}):<span>No free slot</span>}</li>)}
      {FACS[s.fac+1]&&<li><span><b>{FACS[s.fac+1].name}</b>: {FACS[s.fac+1].slots} printer slots, ${FACS[s.fac+1].rent}/day rent</span>{buy(FACS[s.fac+1].cost,'Expansion',d=>{d.fac++})}</li>}
      {s.tech<3&&<li><span><b>Hire print technician</b>: −3% failure risk, $20/day ({s.tech}/3)</span>{buy(200,'Hiring',d=>{d.tech++})}</li>}</ul>}
    {tab==='Business'&&<ul><li>Orders delivered<b>{s.done}</b></li><li>Revenue<b>${s.rev}</b></li>{Object.entries(s.exp).map(([k,v])=><li key={k}>{k}<b>−${v.toFixed(2)}</b></li>)}<li>Profit<b>${(s.rev-Object.values(s.exp).reduce((a,b)=>a+b,0)).toFixed(2)}</b></li>
      {awards.map(([n,ok])=><li key={n}>{n}<b>{ok?'Unlocked':'Locked'}</b></li>)}{s.log.map((l,i)=><li key={i}>{l}</li>)}
      <li><button onClick={()=>act(d=>{Object.assign(d,fresh())})}>Restart game</button></li></ul>}
  </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
