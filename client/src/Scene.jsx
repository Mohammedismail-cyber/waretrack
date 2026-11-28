import {useRef,useMemo,useEffect} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,RoundedBox,Html} from '@react-three/drei';
import * as THREE from 'three';
const dark=matchMedia('(prefers-color-scheme: dark)').matches,BLUE='#1f66e5',BLUE2='#5da2ff',PAPER='#f8fbff',ICE='#eaf2ff',ROAD=dark?'#263557':'#c9d9f3',CAR={Bluepeak:'#1f66e5',WareTrack:'#1f66e5',Nordline:'#0e9f8e',Cargoviva:'#f08a24'};
export const bayX=(i,n)=>(i-(n-1)/2)*3;
const rng=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
const Box=({s,p=[0,0,0],c,r=.05,map})=>{const rr=Math.min(r,Math.min(...s)*.4),pos=[p[0],p[1]+s[1]/2,p[2]];return rr<.02?<mesh position={pos} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} map={map} roughness={.75}/></mesh>:<RoundedBox args={s} radius={rr} smoothness={2} position={pos} castShadow receiveShadow><meshStandardMaterial color={c} map={map} roughness={.75}/></RoundedBox>};
const Cyl=({r,h,p,c,rz})=><mesh position={p} rotation={rz?[0,0,Math.PI/2]:[0,0,0]} castShadow><cylinderGeometry args={[r,r,h,16]}/><meshStandardMaterial color={c}/></mesh>;
const Label=({p,children,tone='blue'})=><Html position={p} center zIndexRange={[4,0]}><div className={'sceneTag '+tone}>{children}</div></Html>;
function Tree({p,s=1,i}){const c=['#54b982','#61c894','#3ca56b'][i%3];return <group position={p} scale={s}>
 <Cyl r={.12} h={1.15} p={[0,.55,0]} c="#8b6746"/>
 <mesh position={[0,1.35,0]} castShadow><sphereGeometry args={[.62,18,14]}/><meshStandardMaterial color={c} roughness={.85}/></mesh>
 <mesh position={[.22,1.66,.12]} castShadow><sphereGeometry args={[.42,16,12]}/><meshStandardMaterial color={c} roughness={.85}/></mesh>
 <Box s={[1.15,.035,1.15]} p={[0,-.02,0]} c={dark?'#1b2a42':'#d9eadc'} r={.04}/>
 </group>}
function winTex(h){const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle=dark?'#2a3a6e':'#e6ecfc';g.fillRect(0,0,64,64);g.fillStyle=dark?'#6f93ff':'#a9c1f6';for(let y=6;y<64;y+=16)for(let x=6;x<64;x+=16)g.fillRect(x,y,9,9);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,h/4);return t}
function Tower({p,w,h,d}){const map=useMemo(()=>winTex(h),[h]);return <Box s={[w,h,d]} p={p} c="#ffffff" map={map}/>}
function House({p,rot=0}){return <group position={p} rotation={[0,rot,0]}><Box s={[2.6,1.6,2.2]} c="#f4f1ea"/><mesh position={[0,2.2,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[2.2,1.3,4]}/><meshStandardMaterial color="#e2745e" flatShading/></mesh><Box s={[.5,.9,.1]} p={[0,0,1.12]} c="#3b4a7a"/><Box s={[.5,.5,.1]} p={[.8,.7,1.12]} c="#a9c1f6"/></group>}
function Pallet({p,n=2,c='#d9a066'}){return <group position={p}><Box s={[1.3,.14,1.24]} c="#b98446"/>
 {Array.from({length:n},(_,i)=><group key={i} position={[0,.14+i*.62,0]}><Box s={[1.08,.56,1.04]} c={c}/><Box s={[1.11,.055,.1]} p={[0,.26,.34]} c="#fff5d8" r={.01}/><Box s={[.1,.055,1.08]} p={[-.36,.26,0]} c="#8b6a3d" r={.01}/><Box s={[.1,.055,1.08]} p={[.36,.26,0]} c="#8b6a3d" r={.01}/></group>)}</group>}
function LogoDisc({p}){return <group position={p}><mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.82,36]}/><meshStandardMaterial color="#fff"/></mesh><Box s={[.42,.035,.42]} p={[-.08,.02,0]} c={BLUE} r={.03}/><Box s={[.28,.04,.58]} p={[.18,.03,.08]} c={BLUE2} r={.03}/></group>}
function Warehouse({s,L}){const{W,D,n}=L,big=s.id==='WH-04',body=big?'#ffffff':s.cold?'#f8fbff':BLUE;return <group>
 <Box s={[W,3.7,D]} c={body} r={.08}/><Box s={[W+.12,.35,D+.12]} c={BLUE} r={.04}/><Box s={[W+.8,.28,D+.8]} p={[0,3.72,0]} c={big?'#e7f0ff':s.cold?'#dbe7f8':BLUE} r={.06}/>
 <Box s={[W+.35,.18,.22]} p={[0,2.72,D/2+.12]} c={BLUE} r={.02}/><Box s={[W+.35,.16,.22]} p={[0,2.72,-D/2-.12]} c={BLUE} r={.02}/>
 <Box s={[W*.74,.42,D*.72]} p={[0,3.98,-.1]} c={big?BLUE:'#e7f0ff'} r={.04}/>
 <LogoDisc p={[W*.24,4.22,D*.12]}/>
 {Array.from({length:Math.floor(W/2.6)},(_,i)=><Box key={i} s={[1.15,.22,.8]} p={[-W/2+1.8+i*2.6,4.16,-D*.23]} c={big?'#ffffff':'#d7e5f7'} r={.04}/>)}
 {Array.from({length:n},(_,i)=>{const x=bayX(i,n);return <group key={i}><Box s={[2.25,2.45,.22]} p={[x,0,D/2+.08]} c={BLUE}/><Box s={[1.56,1.64,.12]} p={[x,.16,D/2+.24]} c="#eef5ff"/><Box s={[1.12,.7,.14]} p={[x,.2,D/2+.34]} c="#d9a066"/><Box s={[2.8,.04,3.2]} p={[x,0,D/2+1.85]} c="#edf4ff" r={.04}/><Box s={[2.55,.04,.06]} p={[x,0,D/2+3.25]} c="#e7c66a" r={0}/><Box s={[.06,.04,2.45]} p={[x-1.28,0,D/2+1.95]} c="#e7c66a" r={0}/></group>})}</group>}
function CampusNode({p,type,label,color=BLUE,onClick}){const airport=type==='airport',depot=type==='depot',harbor=type==='harbor',site=type==='site';return <group position={p} onClick={e=>{e.stopPropagation();onClick?.()}}>
 <Box s={[airport?7:depot?6:harbor?8:site?5.2:7,airport ? .55 : site?1.65:2.3,airport?3:harbor?5:site?3.4:4]} c={airport?'#dfe7f8':harbor?'#1689a7':site?PAPER:color} r={airport ? .25 : .08}/>
 {airport?<><Box s={[11,.08,.5]} p={[0,.05,0]} c="#7b879d" r={.04}/><Box s={[3.6,.1,.24]} p={[0,.12,0]} c="#f8fbff" r={.02}/><mesh position={[0,.65,0]} rotation={[0,Math.PI/2,0]} castShadow><coneGeometry args={[.45,1.8,3]}/><meshStandardMaterial color="#ffffff"/></mesh><Box s={[.18,.08,3.4]} p={[0,.52,0]} c="#ffffff" r={.02}/></>:harbor?<><Box s={[9,.09,1]} p={[0,.08,3.2]} c="#59677f" r={.04}/><Box s={[2.4,.55,1.1]} p={[-2.2,.08,3.8]} c="#f7f9ff"/><Box s={[2.9,.35,.85]} p={[1.6,.08,3.9]} c="#d6e3f0"/><Cyl r={.08} h={2.1} p={[3.3,1.2,2.9]} c="#f08a24"/></>:<>
  <Box s={[depot?4.8:site?4.6:5.8,.35,depot?4.4:site?3.6:4.2]} p={[0,site?1.65:2.3,0]} c={depot?'#0e9f8e':site?BLUE:'#2450c8'} r={.05}/>
  <Box s={[1.15,.9,.1]} p={[-1.55,.15,site?1.75:2.08]} c="#26345f"/><Box s={[1.15,.9,.1]} p={[0,.15,site?1.75:2.08]} c="#26345f"/><Box s={[1.15,.9,.1]} p={[1.55,.15,site?1.75:2.08]} c="#26345f"/>
 </>}
 <Label p={[0,airport?1.25:site?2.55:3.4,0]} tone={airport?'amber':depot?'green':harbor?'teal':'blue'}>{label}</Label></group>}
function Route({pts,color='#2f5fe6',speed=1,offset=0,mode='truck'}){const curve=useMemo(()=>new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,.14,z)),false,'catmullrom',.25),[pts]);
 const line=useMemo(()=>new THREE.BufferGeometry().setFromPoints(curve.getPoints(120)),[curve]);return <group>
  <line geometry={line}><lineBasicMaterial color={color} transparent opacity={.72}/></line>
  <RouteVehicle curve={curve} color={color} speed={speed} offset={offset} mode={mode}/></group>}
function RouteVehicle({curve,color,speed,offset,mode}){const r=useRef();useFrame(({clock})=>{const u=((clock.elapsedTime*.035*speed+offset)%1+1)%1,p=curve.getPoint(u),q=curve.getPoint((u+.01)%1);r.current.position.copy(p);r.current.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)});return <group ref={r}>{mode==='air'?<><mesh position={[0,.35,0]} rotation={[0,Math.PI/2,0]}><coneGeometry args={[.28,1.3,3]}/><meshStandardMaterial color="#ffffff"/></mesh><Box s={[.1,.04,2.1]} p={[0,.25,0]} c={color} r={.01}/></>:<><Box s={[.72,.38,1.25]} p={[0,.12,0]} c={color} r={.06}/><Box s={[.56,.36,.45]} p={[0,.2,.55]} c="#f8fbff" r={.04}/></>}</group>}
function Road({p,s,rot=0}){return <group position={p} rotation={[0,rot,0]}><Box s={s} c={ROAD} r={.02}/><Box s={[s[0],.02,.08]} p={[0,.04,0]} c="#ffffff" r={0}/><Box s={[s[0],.025,.12]} p={[0,.04,-s[2]/2+.22]} c="#8ca3c5" r={0}/><Box s={[s[0],.025,.12]} p={[0,.04,s[2]/2-.22]} c="#8ca3c5" r={0}/></group>}
function Fence({p,w=18,rot=0}){return <group position={p} rotation={[0,rot,0]}>{Array.from({length:Math.ceil(w/2)+1},(_,i)=><Box key={i} s={[.06,1.25,.06]} p={[-w/2+i*2,0,0]} c="#8ea1bb" r={.01}/>)}
 <Box s={[w,.05,.05]} p={[0,.95,0]} c="#8ea1bb" r={0}/><Box s={[w,.04,.04]} p={[0,.35,0]} c="#8ea1bb" r={0}/></group>}
function Truck({t,idx,L,docks,sel,onSel}){const g=useRef(),m=useRef({pos:null,rot:0,path:[],key:''}),bi=docks.findIndex(d=>d.id===t.dock);
 useFrame((_,dt)=>{dt=Math.min(dt,.1);const s=m.current,rz=L.road,sz=L.D/2+8.6,bz=L.D/2+2.85,sx=-22+(idx%5)*5.5,parkX=-L.W/2-8-(idx%2)*3.6,parkZ=L.D/2+4.5+Math.floor(idx/2)*1.9,key=t.state+t.dock+t.eta,work=t.state==='Loading'||t.state==='Unloading',dk=t.state==='Docking';
  if(key!==s.key){const first=!s.pos;let P;
   if(work){const bx=bayX(Math.max(0,bi),L.n);P=[[sx,rz,0],[bx,rz,0],[bx,sz,1],[bx,bz,1]]}
   else if(dk)P=[[sx,rz,0],[sx,sz,1],[parkX,parkZ,0]];
   else if(t.state==='En route'){if(!first&&s.pos[0]>18){s.pos=[-52,rz];s.rot=Math.PI/2}P=[[-46+(5-t.eta)*10,rz,0],[-28+(idx%4)*4,L.road+(idx%2?1.8:-1.8),0]]}
   else P=first?[[44,rz,0]]:[[s.pos[0],sz,0],[s.pos[0],rz,0],[50,rz,0]];
   if(first){const e=P[P.length-1];s.pos=[e[0],e[1]];s.rot=work||dk?0:Math.PI/2;P=[]}s.path=P;s.key=key}
  const p=s.path[0];if(p){const dx=p[0]-s.pos[0],dz=p[1]-s.pos[1],d=Math.hypot(dx,dz);if(d<.05)s.path.shift();else{const k=Math.min(1,Math.min(7,.8+d*1.6)*dt/d);s.pos[0]+=dx*k;s.pos[1]+=dz*k;let da=(p[2]?0:Math.atan2(dx,dz))-s.rot;da=Math.atan2(Math.sin(da),Math.cos(da));s.rot+=da*Math.min(1,dt*4)}}
  g.current.position.set(s.pos[0],0,s.pos[1]);g.current.rotation.y=s.rot});
 const c=CAR[t.carrier]||BLUE;return <group ref={g} onClick={e=>{e.stopPropagation();onSel({kind:'truck',id:t.id})}}>
  <Box s={[1.65,1.75,3.45]} p={[0,.58,-.95]} c="#ffffff" r={.09}/><Box s={[1.7,.16,3.5]} p={[0,1.48,-.95]} c={ICE} r={.04}/><Box s={[1.68,.28,3.5]} p={[0,1.02,-.95]} c={c} r={.04}/>
  <Box s={[1.55,1.25,1.18]} p={[0,.5,1.28]} c="#ffffff" r={.08}/><Box s={[1.48,.44,.08]} p={[0,1.17,1.9]} c="#101a3a" r={.02}/><Box s={[1.58,.18,1.22]} p={[0,1.18,1.28]} c={c} r={.03}/>
  <Box s={[.16,.34,.92]} p={[-.86,.64,1.23]} c={c} r={.02}/><Box s={[.16,.34,.92]} p={[.86,.64,1.23]} c={c} r={.02}/>
  <Html position={[0,1.78,-.95]} center distanceFactor={18} zIndexRange={[2,0]}><div className="carrierMark">{t.carrier}</div></Html>
  {[[-.85,-1.85],[.85,-1.85],[-.85,-.65],[.85,-.65],[-.82,1.28],[.82,1.28]].map((w,i)=><group key={i}><Cyl r={.34} h={.24} p={[w[0],.32,w[1]]} c="#151b2f" rz/><Cyl r={.17} h={.26} p={[w[0],.32,w[1]]} c="#dce6f5" rz/></group>)}
  {sel&&<><mesh position={[0,.08,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[2.3,2.6,40]}/><meshBasicMaterial color="#2f5fe6" transparent opacity={.85}/></mesh><Html position={[0,3,0]} center zIndexRange={[5,0]}><div className="lab">{t.id} · {t.state}</div></Html></>}</group>}
function Fork({f,idx,L,docks,trucks,sel,onSel}){const g=useRef(),c=useRef();
 useFrame(({clock})=>{const t=f.truck&&trucks.find(x=>x.id===f.truck),T=clock.elapsedTime;let x,z,ry=0,carry=false;
  if(t&&t.dock){const i=docks.findIndex(d=>d.id===t.dock),ph=T*.7+i,dz=Math.sin(ph);x=bayX(i,L.n)+1.5;z=L.D/2+1.2+(1-Math.cos(ph))/2*4.2;ry=dz>0?0:Math.PI;carry=t.dir==='in'?dz>0:dz<0}else{x=-L.W/2-1.8;z=L.D/2+1.5+idx*1.4}
  const p=g.current.position;if(p.lengthSq()===0)p.set(x,0,z);p.x+=(x-p.x)*.08;p.z+=(z-p.z)*.08;let da=ry-g.current.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.current.rotation.y+=da*.15;c.current.visible=carry});
 return <group ref={g} onClick={e=>{e.stopPropagation();onSel({kind:'forklift',id:f.id})}}>
  <Box s={[.8,.55,1.1]} p={[0,.2,-.2]} c="#f5b02e"/><Box s={[.7,.06,.7]} p={[0,1.05,-.3]} c="#2a3358"/>
  {[[-.3,-.55],[.3,-.55],[-.3,.1],[.3,.1]].map((q,i)=><Box key={i} s={[.05,.8,.05]} p={[q[0],.3,q[1]]} c="#2a3358"/>)}
  <Box s={[.1,1.5,.1]} p={[-.2,.2,.45]} c="#2a3358"/><Box s={[.1,1.5,.1]} p={[.2,.2,.45]} c="#2a3358"/><Box s={[.12,.06,.9]} p={[-.22,.15,.9]} c="#2a3358"/><Box s={[.12,.06,.9]} p={[.22,.15,.9]} c="#2a3358"/>
  <group ref={c}><Box s={[.7,.5,.7]} p={[0,.25,1]} c="#d9a066"/></group>
  {sel&&<Html position={[0,2.2,0]} center zIndexRange={[5,0]}><div className="lab">{f.id}</div></Html>}</group>}
function Parking({L}){return <group>{Array.from({length:8},(_,i)=>{const x=-L.W/2-8-(i%2)*3.6,z=L.D/2+4.5+Math.floor(i/2)*1.9;return <group key={i}><Box s={[2.3,.04,1.25]} p={[x,0,z]} c={dark?'#34416d':'#d8e0f3'} r={.02}/><Box s={[.08,.05,1.1]} p={[x-1.2,0,z]} c="#ffffff" r={0}/><Box s={[.08,.05,1.1]} p={[x+1.2,0,z]} c="#ffffff" r={0}/></group>})}</group>}
function World({s,L,trucks,docks,forks,sel,onSel}){const r=useMemo(()=>{const R=rng(s.id.charCodeAt(4)*977+s.name.length),tr=[];for(let i=0;i<46;i++){const x=(R()-.5)*118,z=R()<.55?-L.D/2-6-R()*18:L.road+9+R()*15;if(Math.abs(x)<L.W/2+12&&z<20&&z>-L.D/2-5)continue;tr.push([x,z,.7+R()*.52])}
  return{tr,tw:Array.from({length:7},(_,i)=>({x:-52+i*16+R()*4,h:6+R()*10,w:5+R()*2.5}))}},[s.id]);
 return <>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.04,0]} receiveShadow><planeGeometry args={[280,280]}/><meshStandardMaterial color={dark?'#18234a':'#f3f7ff'}/></mesh>
  <Box s={[112,.04,72]} p={[0,-.01,6]} c={dark?'#222f5c':'#edf4ff'} r={0}/>
  <Box s={[L.W+22,.05,22]} p={[-1,0,L.D/2+6]} c={dark?'#222f5c':'#f8fbff'} r={0}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[-48,.005,-21]}><planeGeometry args={[34,16]}/><meshStandardMaterial color={dark?'#112c47':'#8fc9df'} roughness={.8}/></mesh>
  <Road s={[260,.06,7.2]} p={[0,0,L.road]}/><Road s={[6,.055,48]} p={[-L.W/2-6,0,L.D/2+6]}/><Road s={[54,.055,5.2]} p={[L.W/2+25,0,-12]}/>
  <Road s={[58,.055,4.4]} p={[16,0,22]} rot={.04}/><Road s={[42,.055,4]} p={[-32,0,-16]} rot={.38}/>
  {Array.from({length:31},(_,i)=><Box key={i} s={[2.2,.07,.16]} p={[-72+i*5,0,L.road]} c="#fff" r={0}/>)}
  {Array.from({length:8},(_,i)=><Box key={i} s={[.16,.07,1.9]} p={[-L.W/2-6,0,-10+i*5]} c="#fff" r={0}/>)}
  <Route pts={[[-52,L.road],[-30,L.road+5],[-12,L.road],[0,L.D/2+8]]} color={BLUE} speed={1.2}/>
  <Route pts={[[L.W/2+4,-4],[L.W/2+18,-10],[L.W/2+36,-12],[L.W/2+49,-5]]} color="#0e9f8e" speed={.8} offset={.1}/>
  <Route pts={[[-L.W/2-8,L.D/2+15],[-28,24],[8,26],[38,19]]} color="#f08a24" speed={1.4} offset={.2} mode="air"/>
  <Route pts={[[-39,-20],[-32,-13],[-20,L.road],[-5,L.road+4]]} color="#1689a7" speed={.7} offset={.34}/>
  <Warehouse s={s} L={L}/>
  <Fence p={[-L.W/2-13,0,L.D/2+7]} w={22} rot={Math.PI/2}/><Fence p={[0,0,L.D/2+15.2]} w={L.W+22}/><Fence p={[L.W/2+12,0,L.D/2+7]} w={22} rot={Math.PI/2}/>
  <CampusNode p={[L.W/2+27,0,-12]} type="depot" label="Depot staging" color="#0e9f8e" onClick={()=>onSel({kind:'facility',id:'depot',title:'Depot staging',status:'Cross-dock transfer',lane:'Outbound consolidation'})}/>
  <CampusNode p={[L.W/2+52,0,-5]} type="airport" label="Air freight" onClick={()=>onSel({kind:'facility',id:'airport',title:'Air freight',status:'Flight handoff',lane:'Airport cargo apron'})}/>
  <CampusNode p={[38,0,19]} type="warehouse" label="Partner warehouse" color="#4f67d7" onClick={()=>onSel({kind:'facility',id:'partner',title:'Partner warehouse',status:'Regional destination',lane:'Inter-warehouse route'})}/>
  <CampusNode p={[-42,0,-22]} type="harbor" label="Harbor berth" onClick={()=>onSel({kind:'facility',id:'harbor',title:'Harbor berth',status:'Container intake',lane:'Drayage corridor'})}/>
  <CampusNode p={[-28,0,27]} type="site" label="WH-01 Riverside" onClick={()=>onSel({kind:'facility',id:'warehouse',title:'WH-01 Riverside Hub',status:'Depot route',lane:'Riverside to active warehouse'})}/>
  <CampusNode p={[-8,0,30]} type="site" label="WH-02 Harbor" onClick={()=>onSel({kind:'facility',id:'warehouse',title:'WH-02 Harbor Depot',status:'Harbor route',lane:'Harbor to active warehouse'})}/>
  <CampusNode p={[13,0,31]} type="site" label="WH-03 Eastport" onClick={()=>onSel({kind:'facility',id:'warehouse',title:'WH-03 Eastport Cold Chain',status:'Cold-chain route',lane:'Eastport to active warehouse'})}/>
  <CampusNode p={[34,0,29]} type="site" label="WH-04 Southfield" onClick={()=>onSel({kind:'facility',id:'warehouse',title:'WH-04 Southfield Cross-Dock',status:'Large cross-dock route',lane:'Southfield to active warehouse'})}/>
  <CampusNode p={[54,0,24]} type="site" label="WH-05 Hudson" onClick={()=>onSel({kind:'facility',id:'warehouse',title:'WH-05 Hudson Fulfillment',status:'Fulfillment route',lane:'Hudson to active warehouse'})}/>
  <Parking L={L}/>
  <Pallet p={[L.W/2+3,0,L.D/2+3]} n={3}/><Pallet p={[L.W/2+3,0,L.D/2+4.5]} c={BLUE}/><Pallet p={[-L.W/2-3.5,0,L.D/2+7]} c={BLUE}/><Pallet p={[-L.W/2-3,0,-1]} n={4}/>
  <Box s={[.1,3.4,.1]} p={[L.W/2+5.5,0,-3]} c={BLUE}/><Box s={[.1,3.4,.1]} p={[L.W/2+8,0,-3]} c={BLUE}/><Box s={[2.6,.1,1.2]} p={[L.W/2+6.75,1.4,-3]} c={BLUE}/><Pallet p={[L.W/2+6.75,1.5,-3]} n={1}/>
  {r.tr.map((t,i)=><Tree key={i} p={[t[0],0,t[1]]} s={t[2]} i={i}/>)}
  {r.tw.map((b,i)=><Tower key={i} p={[b.x,0,-34]} w={b.w} h={b.h} d={5}/>)}
  {[-30,-14,6,24,40].map((x,i)=><House key={i} p={[x,0,L.road+14]} rot={Math.PI*(i%2)}/>)}
  {trucks.map((t,i)=><Truck key={t.id} t={t} idx={i} L={L} docks={docks} sel={sel?.id===t.id} onSel={onSel}/>)}
  {forks.map((f,i)=><Fork key={f.id} f={f} idx={i} L={L} docks={docks} trucks={trucks} sel={sel?.id===f.id} onSel={onSel}/>)}</>}
function Rig({api}){const c=useThree(s=>s.controls);useEffect(()=>{if(!c)return;c.saveState();api.current={zoom:f=>{c.object.position.sub(c.target).multiplyScalar(f).add(c.target);c.update()},rot:a=>{const v=c.object.position.clone().sub(c.target).applyAxisAngle(new THREE.Vector3(0,1,0),a);c.object.position.copy(v.add(c.target));c.update()},home:()=>c.reset()}},[c]);return null}
const K=innerWidth<820?2.4:1.35,CAM={position:[26*K,30*K,38*K],fov:28,near:.5,far:500},DPR=[1,1.75],TGT=[0,0,3],SM=[1024,1024];
export default function Scene({s,docks,trucks,forks,sel,onSel,api}){const big=s.id==='WH-04',L={n:docks.length,W:docks.length*3+(big?12:4),D:big?10:7,road:(big?10:7)/2+10.5};
 return <Canvas shadows dpr={DPR} camera={CAM} onPointerMissed={()=>onSel(null)}>
  <hemisphereLight args={[0xffffff,0xa9b8e8,dark?.5:.95]}/><directionalLight position={[-14,28,18]} intensity={dark?.6:1} castShadow shadow-mapSize={SM} shadow-bias={-.0004} shadow-normalBias={.06} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={120}/>
  <World key={s.id} s={s} L={L} trucks={trucks} docks={docks} forks={forks} sel={sel} onSel={onSel}/>
  <OrbitControls enablePan={false} target={TGT} minDistance={22} maxDistance={170} minPolarAngle={.5} maxPolarAngle={1.25} makeDefault/><Rig api={api}/></Canvas>}
