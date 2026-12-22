export type V=[number,number,number];
const a=Math.abs;
const F:((x:number,y:number,z:number)=>boolean)[]=[
 (x,y,z)=>a(x)<=5&&((y<2&&a(z)<=4)||(y<11&&a(z+2+Math.floor(y/4))<=.5)||(y<4&&z===4)),
 (x,y,z)=>(y<2&&x*x+z*z<=26)||(y>1&&y<5&&a(x)>=1&&a(x)<=2&&a(z)<=1)||(y>=5&&y<9&&a(x)<=2&&a(z)<=1)||(y>=5&&y<9&&a(x)===4&&!z)||(y===8&&a(x)===3&&!z)||(y>=9&&y<13&&a(x)<=2&&a(z)<=2&&!(y===11&&z===2&&a(x)===1))||(y===13&&!x&&a(z)<=2),
 (x,y,z)=>a(z)<=3&&a(x)<=5&&((y<3&&!(x>=2&&x<=3&&a(z)<=1))||(x<=-3&&y<12)||(!z&&x+y<=3)),
 (x,y,z)=>{const X=x/5,Z=-(z-1)/5,d=Math.hypot(x,z+5);return y<3&&(((X*X+Z*Z-1)**3-X*X*Z**3<=0&&!(x*x+(z+2)**2<2))||(d<=2.6&&d>=1.3))},
 (x,y,z)=>{const d=Math.hypot(x,y-6);return a(z)<=2&&((y<2&&a(x)<=4)||(d<=5&&d>=3&&!(y>7&&a(x)<3)))},
];
export const voxels=(shape:number):V[]=>{const out:V[]=[];for(let y=0;y<14;y++)for(let z=-7;z<=7;z++){const row:V[]=[];for(let x=-7;x<=7;x++)if(F[shape](x,y,z))row.push([x,y,z]);out.push(...(z%2?row.reverse():row))}return out};
export const COLORS={PLA:'#ff8a2a',PETG:'#36c5d8',ABS:'#e8475f',TPU:'#8bd450','PLA-CF':'#8a86a8'};
