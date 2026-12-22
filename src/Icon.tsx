import {voxels} from './models';
export default function Icon({shape,color}:{shape:number;color:string}){
  const flat=shape===3, front=new Map<string,[number,number,number]>();
  for(const [x,y,z] of voxels(shape)){const u=x,v=flat?z:-y,d=flat?y:z,k=u+','+v;if(!front.has(k)||front.get(k)![2]<d)front.set(k,[u,v,d])}
  const c=[...front.values()],minV=Math.min(...c.map(p=>p[1])),maxV=Math.max(...c.map(p=>p[1]));
  return <svg width="48" height="48" viewBox={`-8 ${(minV+maxV)/2-7.5} 16 16`} shapeRendering="crispEdges" aria-hidden="true">
    {c.map(([u,v,d])=><rect key={u+','+v} x={u-.5} y={v} width="1" height="1" fill={color} opacity={flat?1:.65+.35*Math.min(1,(d+5)/10)}/>)}</svg>;
}
