// Turns the first frame of the film and the cut-out ingredients into the 3D sheets in public/hero.
// Needs the frame, its cut-out and its depth map next to it; only run again if the film changes.
import sharp from 'sharp';import fs from 'fs';
const root=decodeURIComponent(new URL('../../',import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/,'');
const out=root+'site/public/hero/';
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
function edt(inside,W,H){ // distance to nearest outside pixel, two-pass exact
  const INF=1e10,f=new Float64Array(W*H);for(let i=0;i<W*H;i++)f[i]=inside[i]?INF:0;
  const n=Math.max(W,H),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);
  const one=(len)=>{let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<len;q++){let s;do{const r=v[k];s=(g[q]+q*q-g[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<len;q++){while(z[k+1]<q)k++;const r=v[k];d[q]=(q-r)*(q-r)+g[r]}};
  for(let x=0;x<W;x++){for(let y=0;y<H;y++)g[y]=f[y*W+x];one(H);for(let y=0;y<H;y++)f[y*W+x]=d[y]}
  for(let y=0;y<H;y++){for(let x=0;x<W;x++)g[x]=f[y*W+x];one(W);for(let x=0;x<W;x++)f[y*W+x]=d[x]}
  const o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=Math.sqrt(Math.min(f[i],1e8));return o}
function blur(a,W,H,r,it=2){let s=Float32Array.from(a);const t=new Float32Array(W*H);for(let k=0;k<it;k++){for(let y=0;y<H;y++){let c=0;for(let x=-r;x<=r;x++)c+=s[y*W+cl(x,0,W-1)];for(let x=0;x<W;x++){t[y*W+x]=c/(2*r+1);c+=s[y*W+Math.min(W-1,x+r+1)]-s[y*W+Math.max(0,x-r)]}}for(let x=0;x<W;x++){let c=0;for(let y=-r;y<=r;y++)c+=t[cl(y,0,H-1)*W+x];for(let y=0;y<H;y++){s[y*W+x]=c/(2*r+1);c+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}}return s}
// push solid colours outwards under soft edges
function bleed(px,W,H,it=14){const ok=new Uint8Array(W*H);for(let i=0;i<W*H;i++)ok[i]=px[i*4+3]>=250?1:0;for(let k=0;k<it;k++){const add=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(ok[i])continue;let r=0,g=0,b=0,n=0;for(const j of [i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1])if(ok[j]){r+=px[j*4];g+=px[j*4+1];b+=px[j*4+2];n++}if(n)add.push(i,r/n,g/n,b/n)}for(let a=0;a<add.length;a+=4){const i=add[a];px[i*4]=add[a+1];px[i*4+1]=add[a+2];px[i*4+2]=add[a+3];ok[i]=1}}}
const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
// ---------- cup
const W=1080,H0=1350,E=700,H=H0+E;
const src=await sharp('../f0.png').removeAlpha().raw().toBuffer();
const cut=await sharp('../f0-cut.png').ensureAlpha().raw().toBuffer();
const dep=await sharp('../f0-depth.png').toColourspace('b-w').extractChannel(0).raw().toBuffer();
const bar=[[744,52],[812,8],[856,31],[971,196],[968,222],[886,384],[848,384],[862,300],[840,310],[770,180],[735,85]];
const a0=new Float32Array(W*H0);
for(let y=0;y<H0;y++)for(let x=0;x<W;x++){const i=y*W+x;let a=cut[i*4+3]/255;a=ss(.28,.8,a);
  if(inPoly(bar,x,y))a=1;
  if(x>478&&y>1192+66*Math.sqrt(Math.max(0,1-((x-535)/216)**2)))a=0;if(y>1165&&x>762)a=0; // loose crumbs: real 3D ones replace them
  if(y>1284&&x<240)a=0;
  a0[i]=a}
for(let y=0;y<215;y++){const l=[],r=[];let x0=-1,x1=-1;for(let x=300;x<480;x++)if(a0[y*W+x]>.5){if(x0<0)x0=x;x1=x}if(y>140){x1=x0;while(x1<437&&a0[y*W+x1]>.25)x1++}if(y<200)for(let x=x0;x<=x1;x++)a0[y*W+x]=1;if(y>=140&&y<165)for(let x=438;x<458;x++)a0[y*W+x]=0}
// keep only big connected parts
{const lab=new Int32Array(W*H0).fill(-1);let id=0;for(let s=0;s<W*H0;s++){if(lab[s]>=0||a0[s]<.2)continue;const st=[s],all=[];lab[s]=id;while(st.length){const i=st.pop();all.push(i);const x=i%W;for(const j of [x?i-1:-1,x<W-1?i+1:-1,i-W,i+W])if(j>=0&&j<W*H0&&lab[j]<0&&a0[j]>=.2){lab[j]=id;st.push(j)}}if(all.length<6000)for(const i of all)a0[i]=0;id++}}
{const q=blur(a0,W,H0,1,1);for(let i=0;i<W*H0;i++)a0[i]=q[i]}
const px=Buffer.alloc(W*H*4);
for(let y=0;y<H0;y++)for(let x=0;x<W;x++){const i=y*W+x,o=((y+E)*W+x)*4;px[o]=src[i*3];px[o+1]=src[i*3+1];px[o+2]=src[i*3+2];px[o+3]=Math.round(a0[i]*255)}
// extend the pour upwards: continue the flow lines, flaring gently
{let l0=0,r0=0;const Y=3;for(let x=300;x<480;x++)if(a0[Y*W+x]>.5){if(!l0)l0=x;r0=x}
 for(let y=0;y<E+Y;y++){const k=(E+Y-y);const f=34*(1-Math.exp(-k/105));const wob=5*Math.sin(k/130)*ss(0,120,k);const l=l0-f*.6+wob,r=r0+f+wob*.6;const sy=Y,sl=l0,sr=r0;
  for(let x=Math.floor(l)-1;x<=r+1;x++){const u0=(x-l)/(r-l);const u=cl(u0+.035*Math.sin(k/95+u0*5)*ss(0,160,k)*Math.sin(u0*Math.PI));const sx=cl(sl+3+u*(sr-sl-6),sl+3,sr-3),xi=Math.floor(sx),t=sx-xi;const o=(y*W+x)*4;for(let c=0;c<3;c++)px[o+c]=src[(sy*W+xi)*3+c]*(1-t)+src[(sy*W+xi+1)*3+c]*t;px[o+3]=Math.round(255*cl(Math.min(x-l,r-x)+.5))}}}
bleed(px,W,H);
const ins=new Uint8Array(W*H);for(let i=0;i<W*H;i++)ins[i]=px[i*4+3]>127?1:0;
const dt=edt(ins,W,H);
// depth: body of revolution + rounded edges + estimated detail
const D=new Float32Array(W*H);for(let y=0;y<H0;y++)for(let x=0;x<W;x++)D[(y+E)*W+x]=dep[y*W+x];
for(let y=0;y<E;y++)for(let x=0;x<W;x++)D[y*W+x]=D[E*W+x];
const m=new Float32Array(W*H),md=new Float32Array(W*H);for(let i=0;i<W*H;i++){m[i]=ins[i];md[i]=ins[i]*D[i]}
const bm=blur(m,W,H,46),bd=blur(md,W,H,46);
const Z=new Float32Array(W*H),MID=new Float32Array(W*H); // half thickness, and where its middle sits
const prof=y=>{if(y>=440)return 352-(y-440)*(352-208)/(1240-440);if(y>=380)return 352;if(y>=120)return 352*Math.sqrt(cl(1-Math.pow((380-y)/270,2)));return 0};
for(let Y=0;Y<H;Y++){const y=Y-E;const R=y>1262?0:prof(y);for(let x=0;x<W;x++){const i=Y*W+x;const st=(1-ss(120,250,y))*(x>270&&x<510?1:0);const pud=ss(1185,1250,y)*ss(205,262,x)*(1-ss(462,492,x));MID[i]=st*95+(200+(y-1240)*.9)*pud;if(!ins[i])continue;const dx=x-538;const rev=R>0?Math.sqrt(Math.max(0,R*R-dx*dx)):0;const t=Math.min(dt[i],58);const inf=Math.sqrt(Math.max(0,58*58-(58-t)*(58-t)))*1.05;
  const inPour=x>290&&x<490?1-ss(60,190,y):0;const det=cl((D[i]-bd[i]/Math.max(bm[i],.05))*1.5,-45,60)*ss(0,14,dt[i])*(1-inPour);
  let z=Math.sqrt(rev*rev+inf*inf*(R>0?.25:1))+det;
                        // the pour hangs in front of the centre
  z=z*(1-pud)+inf*.55*pud; // puddle lies in front
  Z[i]=z}}
let Zs=blur(Z,W,H,5,2);for(let i=0;i<W*H;i++){const q=bm;Zs[i]=ins[i]?Zs[i]*ss(0,7,dt[i]):0}
const st=6,gw=W/st+1,gh=Math.floor(H/st)+1,grid=new Int16Array(gw*gh*1),mask=new Uint8Array(gw*gh),mid=new Int16Array(gw*gh);const Cs=blur(MID,W,H,5,2);
for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=Math.min(W-1,i*st),y=Math.min(H-1,j*st);let v=Zs[y*W+x],any=ins[y*W+x];if(!any)for(let b=-st;b<=st&&!any;b+=2)for(let a=-st;a<=st;a+=2){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H&&px[(Y*W+X)*4+3]>8){any=1;break}}grid[j*gw+i]=Math.round(v*32);mask[j*gw+i]=any?1:0;mid[j*gw+i]=Math.round(Cs[y*W+x]*32)}
fs.writeFileSync(out+'cup.bin',Buffer.concat([Buffer.from(grid.buffer),Buffer.from(mid.buffer),Buffer.from(mask.buffer)]));
await sharp(px,{raw:{width:W,height:H,channels:4}}).webp({quality:88,alphaQuality:95}).toFile(out+'cup.webp');
await sharp(px,{raw:{width:W,height:H,channels:4}}).png().toFile('../cup-full.png');
await sharp(px,{raw:{width:W,height:H,channels:4}}).resize(720).webp({quality:80}).toFile(out+'cup-poster.webp');
// ---------- ingredients
const names={'בראוני-1':'brownie1','בראוני-2':'brownie2','בראוני-3':'brownie3','וניל':'vanilla','פיסטוק-1':'pistachio1','פיסטוק-2':'pistachio2','קדאיף':'kadaif','קראמבל':'crumble','שוקולד':'chocolate'};
const S=512,G=49,meta=[],parts=[],tiles=[];let n=0;
for(const [he,en] of Object.entries(names)){
 const raw=await sharp(root+'חומרים/רכיבים-חתוכים/'+he+'.png').ensureAlpha().resize(S-24,S-24,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).extend({top:12,bottom:12,left:12,right:12,background:{r:0,g:0,b:0,alpha:0}}).raw().toBuffer();
 for(let i=0;i<S*S;i++){const r=raw[i*4],g=raw[i*4+1],b=raw[i*4+2];if(b>r*1.02&&g>r*1.02){raw[i*4+3]*=.0}else raw[i*4+2]=Math.min(b,Math.max(r,g)*(en==='vanilla'?.95:.72));raw[i*4+3]=255*ss(.35,.8,raw[i*4+3]/255)}
 bleed(raw,S,S,10);
 const I=new Uint8Array(S*S),L=new Float32Array(S*S);for(let i=0;i<S*S;i++){I[i]=raw[i*4+3]>127?1:0;L[i]=(raw[i*4]*.4+raw[i*4+1]*.5+raw[i*4+2]*.1)/255*I[i]}
 const d=edt(I,S,S),l1=blur(L,S,S,3),l2=blur(L,S,S,26);const dm=d.reduce((a,b)=>Math.max(a,b),0);const R=dm*(/brownie|choc/.test(en)?.62:.95);
 let z=new Float32Array(S*S);for(let i=0;i<S*S;i++){if(!I[i])continue;const t=Math.min(d[i],R);z[i]=Math.sqrt(R*R-(R-t)*(R-t))*(/brownie|choc/.test(en)?1.25:.92)+(l1[i]-l2[i])*46*ss(0,20,d[i])}
 z=blur(z,S,S,3,2);const g=new Int16Array(G*G),mk=new Uint8Array(G*G);
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const x=Math.min(S-1,Math.round(i*S/(G-1))),y=Math.min(S-1,Math.round(j*S/(G-1)));let any=0;for(let b=-11;b<=11&&!any;b+=2)for(let a=-11;a<=11;a+=2){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<S&&Y<S&&raw[(Y*S+X)*4+3]>8){any=1;break}}g[j*G+i]=I[y*S+x]?Math.round(z[y*S+x]*ss(0,6,d[y*S+x])*32):0;mk[j*G+i]=any}
 parts.push(Buffer.from(g.buffer),Buffer.from(mk.buffer),Buffer.alloc((G*G)%2));
 meta.push(en);tiles.push({input:await sharp(raw,{raw:{width:S,height:S,channels:4}}).png().toBuffer(),left:(n%3)*S,top:Math.floor(n/3)*S});n++}
await sharp({create:{width:S*3,height:S*3,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(tiles).png().toFile('../atlas.png');
await sharp('../atlas.png').webp({quality:86,alphaQuality:92}).toFile(out+'bits.webp');
fs.writeFileSync(out+'bits.bin',Buffer.concat(parts));
console.log(meta.join(),gw,gh);for(const f of fs.readdirSync(out))console.log(f,Math.round(fs.statSync(out+f).size/1024)+'KB');
const dv=Buffer.alloc(W*H);for(let i=0;i<W*H;i++)dv[i]=cl(Zs[i]/400)*255;
const A=await sharp('../cup-full.png').flatten({background:'#DCE58C'}).resize(500).toBuffer(),B=await sharp(dv,{raw:{width:W,height:H,channels:1}}).resize(500).toColourspace('srgb').png().toBuffer(),C=await sharp('../atlas.png').flatten({background:'#DCE58C'}).resize(700).toBuffer();
await sharp({create:{width:1720,height:949,channels:3,background:'#888'}}).composite([{input:A,left:0,top:0},{input:B,left:505,top:0},{input:C,left:1015,top:0}]).png().toFile('../v.png');
