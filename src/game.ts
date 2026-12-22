export const MATS={PLA:{kg:22,pay:1,risk:0},PETG:{kg:28,pay:1.2,risk:.02},ABS:{kg:26,pay:1.3,risk:.07},TPU:{kg:38,pay:1.6,risk:.06},'PLA-CF':{kg:48,pay:1.9,risk:.03}};
export type Mat=keyof typeof MATS;
export const TIERS=[{name:'Starter FDM',price:250,speed:1,rel:.92},{name:'Midrange FDM',price:900,speed:1.6,rel:.96},{name:'Advanced FDM',price:2500,speed:2.6,rel:.97},{name:'Professional FDM',price:8000,speed:3.5,rel:.99}];
export const FACS=[{name:'Garage workshop',cost:0,slots:2,rent:3},{name:'Small print studio',cost:1500,slots:4,rent:15},{name:'Professional workshop',cost:6000,slots:8,rent:45},{name:'Industrial facility',cost:20000,slots:14,rent:130},{name:'Printing company',cost:60000,slots:24,rent:350}];
const ITEMS=[['Phone stand','A student',20,0],['Custom miniature','A hobbyist',12,1],['Bracket prototype','An engineer',45,2],['Keychains','A local business',6,3],['Rush cable clip','An impatient customer',10,2]] as const;
export type Order={id:number;name:string;who:string;mat:Mat;g:number;shape:number;qty:number;made:number;pay:number;due:number;on:boolean};
export type Job={oid:number;p:number;dur:number;layer:number;g:number;fail:number;q:number};
export type Printer={id:number;tier:number;wear:number;job?:Job};
export type Opts={layer:number;infill:number;speed:number;sup:boolean};
export type State={t:number;day:number;cash:number;rep:number;fac:number;tech:number;done:number;streak:number;rev:number;exp:Record<string,number>;stock:Record<Mat,number>;orders:Order[];printers:Printer[];log:string[];next:number};
export const fresh=():State=>({t:0,day:0,cash:500,rep:30,fac:0,tech:0,done:0,streak:0,rev:0,exp:{},stock:{PLA:500,PETG:0,ABS:0,TPU:0,'PLA-CF':0},orders:[],printers:[{id:1,tier:0,wear:0}],log:['Your garage is open. Accept an order to start.'],next:2});
const say=(s:State,m:string)=>{s.log=[m,...s.log].slice(0,6)};
export const spend=(s:State,k:string,v:number)=>{s.cash-=v;s.exp[k]=(s.exp[k]||0)+v};
export function makeOrder(s:State){
  const [name,who,g,shape]=ITEMS[Math.random()*ITEMS.length|0];
  const mats=(Object.keys(MATS) as Mat[]).slice(0,s.rep<40?2:s.rep<60?4:5);
  const mat=mats[Math.random()*mats.length|0];
  const bulk=s.rep>45&&Math.random()<.2, qty=name==='Keychains'?(bulk?30:5):bulk?8:1;
  const rush=who.includes('impatient');
  const pay=Math.round((6+g*.4)*qty*MATS[mat].pay*(rush?1.7:1)*(1+s.rep/200));
  s.orders.push({id:s.next++,name,who,mat,g,shape,qty,made:0,pay,due:(rush?60:150)+qty*g*(rush?1:2),on:false});
}
export function plan(o:Order,pr:Printer,x:Opts,tech:number){
  const g=Math.round(o.g*(.6+x.infill/50)*(x.sup?1.15:1));
  const dur=o.g*(.2/x.layer)*(1+x.infill/200)*(x.sup?1.1:1)*(100/x.speed)/TIERS[pr.tier].speed;
  const risk=Math.min(.9,Math.max(.01,1-TIERS[pr.tier].rel+MATS[o.mat].risk+Math.max(0,x.speed-100)/250+pr.wear/300+(x.sup?0:o.shape===1?.15:0)-tech*.03));
  const q=Math.round(Math.min(100,100-(x.layer-.12)*200-Math.max(0,x.speed-100)*.2-(x.infill<15?15:0)));
  return {g,dur,risk,q};
}
export function start(s:State,pid:number,oid:number,x:Opts){
  const p=s.printers.find(v=>v.id===pid)!,o=s.orders.find(v=>v.id===oid)!;
  const e=plan(o,p,x,s.tech);
  if(p.job||s.stock[o.mat]<e.g)return;
  s.stock[o.mat]-=e.g;
  p.job={oid,p:0,dur:e.dur,layer:x.layer,g:e.g,q:e.q,fail:Math.random()<e.risk?.1+Math.random()*.8:2};
}
export function tick(s:State,dt:number){
  s.t+=dt;
  if(Math.floor(s.t/60)>s.day){s.day++;spend(s,'Rent',FACS[s.fac].rent);if(s.tech)spend(s,'Salaries',s.tech*20)}
  if(s.orders.filter(o=>!o.on).length<4&&Math.random()<dt*(.08+s.rep/600))makeOrder(s);
  for(const p of s.printers){const j=p.job;if(!j)continue;
    const o=s.orders.find(v=>v.id===j.oid);if(!o){p.job=undefined;continue}
    j.p+=dt/j.dur;spend(s,'Electricity',dt*.01);
    if(j.p>=j.fail){p.job=undefined;p.wear=Math.min(100,p.wear+8);s.rep=Math.max(0,s.rep-2);s.streak=0;say(s,`${o.name} failed on printer ${p.id}. Reprint needed.`)}
    else if(j.p>=1){p.job=undefined;p.wear=Math.min(100,p.wear+3);o.made++;
      if(o.made>=o.qty){s.cash+=o.pay;s.rev+=o.pay;s.done++;s.streak++;s.rep=Math.max(0,Math.min(100,s.rep+(j.q>60?3:-1)));
        const mat=j.g*o.qty*MATS[o.mat].kg/1000,pow=j.dur*o.qty*.01,profit=o.pay-mat-pow;
        say(s,`Delivered ${o.name}: paid $${o.pay}, material $${mat.toFixed(2)}, power $${pow.toFixed(2)}, profit $${profit.toFixed(2)} (${Math.round(profit/o.pay*100)}% before rent and salaries).`);
        s.orders=s.orders.filter(v=>v!==o)}}}
  for(const o of [...s.orders]){o.due-=dt;if(o.due<=0){s.orders=s.orders.filter(v=>v!==o);if(o.on){s.rep=Math.max(0,s.rep-6);say(s,`Missed the deadline for ${o.name}.`)}}}
}
