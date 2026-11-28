// WareTrack API: live simulation + REST + WebSocket push. Swap `step()` for a real WMS/telematics feed.
import express from 'express';import http from 'http';import fs from 'fs';import {WebSocketServer} from 'ws';
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const CARR=['Bluepeak','WareTrack','Nordline','Cargoviva'],DRV=['Mia Ortiz','Sam Reyes','Lena Park','Omar Said','Ivy Chen','Dev Patel','Noah Tanaka','Rae Kim','Alex Haddad','Ana Silva'];
const CUST=['Keystone Foods','Harbor & Co.','Halcyon Retail','Atlas Retail','Northgate Pharma'],DEST=['Philadelphia, PA','Providence, RI','Boston, MA','Baltimore, MD','Hartford, CT'];
const SITES=[['WH-01','Riverside Hub','Depot','12 Riverside Dr, Newark NJ',1800,['Bay 1','Bay 2']],['WH-02','Harbor Depot','Depot','40 Pier Rd, Jersey City NJ',2200,['Bay 1','Bay 2','Bay 3']],['WH-03','Eastport Cold Chain','Cold store','7 Harbor Way, Elizabeth NJ',1400,['Bay 1','Bay 2','Bay 3'],1],['WH-04','Southfield Cross-Dock','Cross-dock','88 Foundry Rd, Newark NJ',1600,['In 1','In 2','Out 1','Out 2']],['WH-05','Hudson Fulfillment','Fulfillment','3 Dock St, Hoboken NJ',1900,['Bay 1','Bay 2','Bay 3','Bay 4']]];
const ITEMS=[['Cardboard Box (M)',1900,300],['Plastic Container',300,150],['Safety Helmet',230,120],['Packing Tape',4400,500],['Pallet Wrap',820,200],['Nitrile Gloves',500,220],['Frozen Peas 10 kg',334,150],['Spring Water 24-pack',364,150]];
const st={sites:[],docks:[],trucks:[],ship:[],forklifts:[],inv:[],alerts:[],min:0};let seq=78400,tn=2000,fl=0;const acked=new Set();
const clock=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()},hh=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function mkShip(t,name){const out=t.dir==='out';return{id:'SHP-'+(++seq),truck:t.id,cust:out?pick(CUST):name,to:out?pick(DEST):name,tm:[hh(clock()-130),hh(clock()-70),hh(clock()-30),hh(clock()-5)]}}
for(const [id,name,kind,addr,cap,labels,cold] of SITES){
 st.sites.push({id,name,kind,addr,cap,stock:Math.round(cap*(.45+Math.random()*.4)),out:20+rnd(25),put:10+rnd(20),otd:+(95.5+Math.random()*1.5).toFixed(1),d:10+rnd(15),cold:!!cold});
 labels.forEach((l,i)=>st.docks.push({id:id+'-D'+(i+1),site:id,label:l,truck:null,dir:/^In/.test(l)?'in':/^Out/.test(l)?'out':'any'}));
 for(let i=0;i<labels.length+1;i++){const dir=labels.length===4?(i%2?'out':'in'):pick(['in','out']),t={id:'TRK-'+(++tn),site:id,carrier:pick(CARR),state:i<2?'Docking':'En route',done:0,total:4+rnd(5),dock:null,dir,drv:pick(DRV),plate:'NJX-'+tn,eta:1+rnd(4),wt:0,wait:0};st.trucks.push(t);st.ship.push(mkShip(t,name))}
 labels.forEach(()=>st.forklifts.push({id:'FL-'+String(++fl).padStart(2,'0'),site:id,truck:null,pct:55+rnd(45),charging:false}));
 for(const it of [...ITEMS].sort(()=>Math.random()-.5).slice(0,4))st.inv.push({site:id,name:it[0],qty:Math.round(it[1]*(.5+Math.random()*.9)),min:it[2]});}
const S=id=>st.sites.find(s=>s.id===id),D=id=>st.docks.find(d=>d.id===id),working=t=>t.state==='Loading'||t.state==='Unloading';
function step(){st.min=clock();
 for(const t of st.trucks){const s=S(t.site);
  if(working(t)){if(Math.random()<.5){t.done++;const q=t.dir==='in'?1:-1;s.stock=Math.max(0,s.stock+q);s.d+=q}if(t.done>=t.total){t.state='Done';t.wait=2;D(t.dock).truck=null}}
  else if(t.state==='Done'){if(--t.wait<=0){t.state='Departed';t.wait=3;t.dock=null}}
  else if(t.state==='Departed'){if(--t.wait<=0){Object.assign(t,{state:'En route',eta:4,done:0,total:4+rnd(5),wt:0});const i=st.ship.findIndex(x=>x.truck===t.id);st.ship[i]=mkShip(t,s.name)}}
  else if(t.state==='En route'){if(--t.eta<=0)t.state='Docking'}
  else if(t.state==='Docking'){const d=st.docks.find(x=>x.site===t.site&&!x.truck&&(x.dir==='any'||x.dir===t.dir));if(d){d.truck=t.id;t.dock=d.id;t.wt=0;t.state=t.dir==='in'?'Unloading':'Loading'}else t.wt++}}
 for(const f of st.forklifts){const t=f.truck&&st.trucks.find(x=>x.id===f.truck);if(t&&!working(t))f.truck=null;
  if(!f.truck&&!f.charging){const w=st.trucks.find(x=>x.site===f.site&&working(x)&&!st.forklifts.some(g=>g.truck===x.id));if(w)f.truck=w.id}
  if(f.truck)f.pct=Math.max(5,f.pct-.6);else if(f.charging){f.pct=Math.min(100,f.pct+4);if(f.pct>=100)f.charging=false}else f.pct=Math.min(100,f.pct+1);if(f.pct<=20&&!f.truck)f.charging=true}
 for(const i of st.inv)i.qty=Math.max(0,i.qty+rnd(7)-3);
 alerts()}
function alerts(){const A=[],add=(key,sev,site,text)=>A.push({id:key,sev,site,text,ack:acked.has(key)});
 for(const s of st.sites)if(s.stock/s.cap>.85)add('cap-'+s.id,'warn',s.id,`${s.name} at ${Math.round(s.stock/s.cap*100)}% capacity`);
 for(const i of st.inv)if(i.qty<i.min)add('inv-'+i.site+i.name,'warn',i.site,`Low stock: ${i.name} (${i.qty}) at ${i.site}`);
 for(const f of st.forklifts)if(f.pct<25&&!f.charging)add('bat-'+f.id,'warn',f.site,`${f.id} battery at ${Math.round(f.pct)}%`);
 for(const t of st.trucks)if(t.state==='Docking'&&t.wt>=3)add('wait-'+t.id,'crit',t.site,`${t.id} waiting for a free bay`);
 const keys=new Set(A.map(a=>a.id));for(const k of acked)if(!keys.has(k))acked.delete(k);st.alerts=A}
const app=express();app.use(express.json());
app.get('/api/state',(_,r)=>r.json(st));app.get('/api/sites',(_,r)=>r.json(st.sites));
app.get('/api/trucks/:id',(q,r)=>{const t=st.trucks.find(x=>x.id===q.params.id);t?r.json({...t,shipment:st.ship.find(s=>s.truck===t.id)}):r.sendStatus(404)});
app.post('/api/alerts/:id/ack',(q,r)=>{acked.add(q.params.id);alerts();push();r.json({ok:true})});
if(fs.existsSync('../client/dist'))app.use(express.static('../client/dist'));
const srv=http.createServer(app),wss=new WebSocketServer({server:srv,path:'/ws'});
const push=()=>{const m=JSON.stringify(st);wss.clients.forEach(c=>c.readyState===1&&c.send(m))};
wss.on('connection',c=>c.send(JSON.stringify(st)));
for(let i=0;i<8;i++)step();setInterval(()=>{step();push()},2000);
srv.listen(process.env.PORT||3001,()=>console.log('WareTrack API on :'+(process.env.PORT||3001)));
