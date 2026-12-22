import {Canvas} from '@react-three/fiber';
const R=[(h:number)=>h<.15?1:.25+h*.2,(h:number)=>.35+.4*Math.abs(Math.sin(h*7))*(1-h*.4),(h:number)=>h<.25?1:.45,(h:number)=>h<.1||h>.9?.7:.9];
export default function Scene({p,shape,layer}:{p:number;shape:number;layer:number}){
  const n=Math.round(8/layer),done=Math.floor(p*n),h=1.8/n,y=done*h,a=p*n*Math.PI*2,r=R[shape](done/n);
  return <Canvas camera={{position:[3,3,4],fov:40}} onCreated={({camera})=>camera.lookAt(0,.7,0)}>
    <ambientLight intensity={.8}/><directionalLight position={[3,6,4]} intensity={2}/>
    <mesh position={[0,-.06,0]}><boxGeometry args={[2.8,.1,2.8]}/><meshStandardMaterial color="#46525c"/></mesh>
    {[-1.5,1.5].map(x=><mesh key={x} position={[x,1.2,-1.4]}><boxGeometry args={[.12,2.5,.12]}/><meshStandardMaterial color="#8b98a3"/></mesh>)}
    {Array.from({length:done},(_,i)=><mesh key={i} position={[0,i*h+h/2,0]}><cylinderGeometry args={[R[shape](i/n),R[shape](i/n),h*.85,shape===2?4:shape===3?6:32]}/><meshStandardMaterial color="#ff7a1a"/></mesh>)}
    <mesh position={[0,y+.3,-1.4]}><boxGeometry args={[3,.1,.1]}/><meshStandardMaterial color="#8b98a3"/></mesh>
    <group position={p>0?[Math.cos(a)*r,y+.18,Math.sin(a)*r]:[-1,.5,-1]}>
      <mesh position={[0,.12,0]}><boxGeometry args={[.3,.25,.3]}/><meshStandardMaterial color="#d8dee3"/></mesh>
      <mesh position={[0,-.08,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[.08,.16,12]}/><meshStandardMaterial color="#e0b040"/></mesh>
    </group>
  </Canvas>;
}
