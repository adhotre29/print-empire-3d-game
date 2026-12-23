import {useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {voxels} from './models';
type P=[number,number,number];
const Box=({p,s,c,glow}:{p:P;s:P;c:string;glow?:boolean})=><mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshLambertMaterial color={c} emissive={glow?c:'#000'} emissiveIntensity={glow?.8:0}/></mesh>;
const U=.13,BED=.3;
function Spool({p,c,spin}:{p:P;c:string;spin?:boolean}){
  const r=useRef<T.Group>(null!);useFrame((_,d)=>{if(spin)r.current.rotation.z-=d*2});
  return <group position={p}><group ref={r}>{[[-.14,.38,'#8d93ad'],[0,.34,c],[.14,.24,'#8d93ad']].map(([z,rad,col])=><mesh key={z} position={[0,0,z as number]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[rad as number,rad as number,z?.05:.24,10]}/><meshLambertMaterial color={col as string}/></mesh>)}<Box p={[0,0,.18]} s={[.5,.08,.02]} c="#777790"/></group></group>;
}
function Printer({p,shape,color}:{p:number;shape:number;color:string}){
  const all=useMemo(()=>voxels(shape),[shape]),n=Math.floor(p*all.length);
  const mesh=useRef<T.InstancedMesh>(null!),head=useRef<T.Group>(null!),gantry=useRef<T.Group>(null!);
  useLayoutEffect(()=>{const m=new T.Matrix4(),c=new T.Color();all.forEach(([x,y,z],i)=>{mesh.current.setMatrixAt(i,m.makeTranslation(x*U,BED+y*U+U/2,z*U));mesh.current.setColorAt(i,c.set(color).multiplyScalar(y%2?1:.82))});mesh.current.instanceMatrix.needsUpdate=true;mesh.current.instanceColor!.needsUpdate=true},[all,color]);
  useLayoutEffect(()=>{mesh.current.count=n},[n,all]);
  useFrame((_,d)=>{const v=p>0?all[Math.min(n,all.length-1)]:[-7,8,-7],k=Math.min(1,d*14),y=BED+(v[1]+1)*U+.22;
    head.current.position.x+=(v[0]*U-head.current.position.x)*k;head.current.position.z+=(v[2]*U-head.current.position.z)*k;
    gantry.current.position.y+=(y-gantry.current.position.y)*k;head.current.position.y=gantry.current.position.y;gantry.current.position.z=head.current.position.z});
  return <group>
    <Box p={[0,0,0]} s={[3,.3,2.8]} c="#2f3045"/><Box p={[0,.22,0]} s={[2.3,.12,2.3]} c="#55586e"/>
    {[-.9,-.45,0,.45,.9].map(i=><group key={i}><Box p={[i,.285,0]} s={[.02,.01,2.2]} c="#777b94"/><Box p={[0,.285,i]} s={[2.2,.01,.02]} c="#777b94"/></group>)}
    {[-1.4,1.4].map(x=>[-1.3,1.3].map(z=><Box key={x+' '+z} p={[x,1.45,z]} s={[.14,2.7,.14]} c="#b9bfd6"/>))}
    {[-1.3,1.3].map(z=><Box key={z} p={[0,2.8,z]} s={[2.94,.14,.14]} c="#e8475f"/>)}{[-1.4,1.4].map(x=><Box key={x} p={[x,2.8,0]} s={[.14,.14,2.6]} c="#e8475f"/>)}
    <Box p={[.8,0,1.42]} s={[.9,.22,.05]} c="#52f2a0" glow/><Box p={[-1.1,0,1.42]} s={[.14,.14,.08]} c={p>0?'#ffd23f':'#52f2a0'} glow/>
    <Spool p={[-.7,3.3,-.9]} c={color} spin={p>0}/>
    <instancedMesh key={shape} ref={mesh} args={[undefined,undefined,all.length]} castShadow receiveShadow frustumCulled={false}><boxGeometry args={[U*.96,U*.96,U*.96]}/><meshLambertMaterial/></instancedMesh>
    <group ref={gantry} position={[0,1,0]}><Box p={[0,.12,0]} s={[2.8,.1,.1]} c="#8d93ad"/></group>
    <group ref={head} position={[0,1,0]}><Box p={[0,.12,.08]} s={[.34,.34,.28]} c="#ffd23f"/><Box p={[0,.12,.23]} s={[.18,.18,.03]} c="#2b2b3a"/><Box p={[0,-.1,0]} s={[.14,.1,.14]} c="#c98b3a"/><Box p={[0,-.18,0]} s={[.06,.07,.06]} c="#ff5a1f" glow={p>0}/></group>
  </group>;
}
const Room=()=><group>
  <Box p={[0,-.35,0]} s={[9,.4,4.6]} c="#9a6038"/>{[-3,-1,1,3].map(x=><Box key={x} p={[x,-.14,0]} s={[.04,.01,4.6]} c="#6e4028"/>)}
  <Box p={[0,1.8,-2.4]} s={[11,6,.2]} c="#4a4e7a"/>
  <Box p={[-3,2.5,-2.25]} s={[2,1.5,.1]} c="#e8d8b0"/><Box p={[-3,2.5,-2.18]} s={[1.8,1.3,.05]} c="#1b2455" glow/><Box p={[-2.6,2.85,-2.14]} s={[.25,.25,.02]} c="#fff3b0" glow/><Box p={[-3,2.5,-2.12]} s={[.08,1.3,.03]} c="#e8d8b0"/>
  <Box p={[3,2.3,-2.1]} s={[2.4,.12,.55]} c="#c98b5a"/><Spool p={[2.4,2.8,-2.1]} c="#36c5d8"/><Spool p={[3.5,2.8,-2.1]} c="#8bd450"/>
  <Box p={[3,1.1,-2.25]} s={[2.2,1.3,.08]} c="#b98a58"/>{[2.3,2.8,3.3,3.8].map((x,i)=><group key={x}><Box p={[x,1,-2.17]} s={[.1,.6,.06]} c="#b9bfd6"/><Box p={[x,1.4,-2.17]} s={[.26,.22,.08]} c={['#e8475f','#ffd23f','#36c5d8','#8bd450'][i]}/></group>)}
  <Box p={[-3,.2,.3]} s={[.7,.7,.7]} c="#d9a066"/><Box p={[-3,.57,.3]} s={[.72,.05,.16]} c="#f0d7a0"/>
</group>;
function Orbit({a}:{a:number}){const cam=useThree(s=>s.camera),size=useThree(s=>s.size);useFrame(()=>{const k=Math.max(1.2,1.35*size.height/size.width);cam.position.set(Math.sin(a)*6.1*k,1.5+2.4*k,Math.cos(a)*6.1*k);cam.lookAt(0,1.3,0)});return null}
export default function Scene({p,shape,color}:{p:number;shape:number;color:string}){
  const [a,setA]=useState(.4);
  return <Canvas shadows="basic" flat dpr={.45} gl={{antialias:false,preserveDrawingBuffer:true}} camera={{fov:38}} style={{touchAction:'pan-y',cursor:'grab',imageRendering:'pixelated'}}
    onPointerMove={e=>{if(e.buttons)setA(v=>Math.max(-.9,Math.min(.9,v-e.movementX*.008)))}}>
    <color attach="background" args={['#232544']}/><hemisphereLight args={['#cfd6ff','#5a3a30',1.4]}/>
    <directionalLight position={[3,7,5]} intensity={2} castShadow shadow-mapSize={[512,512]}/><pointLight position={[-2,2,1.5]} color="#ffb060" intensity={4}/>
    <Orbit a={a}/><Room/><Printer p={p} shape={shape} color={color}/>
  </Canvas>;
}
