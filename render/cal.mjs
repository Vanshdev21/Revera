import {createRequire} from 'module';const sharp=createRequire(import.meta.url)('sharp');
const K=30,TOP=8,P='../public/room/light/';const dec=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const N=['day','cove','spots','lamp'];const w=320,h=180;
const lin={};
for(const n of N){const {data,info}=await sharp(`out/layers2/${n}.png`).flatten().toColourspace('rgb16').raw({depth:'ushort'}).toBuffer({resolveWithObject:true});const px=new Uint16Array(data.buffer,data.byteOffset,data.length/2);const ch=info.channels;
 const out=Buffer.alloc(info.width*info.height*3),L=Math.log2(1+K*TOP);let mx=0;const sm=new Float64Array(w*h*3),f=info.width/w;
 for(let i=0;i<info.width*info.height;i++)for(let c=0;c<3;c++){const v=dec(px[i*ch+c]/65535)*TOP;mx=Math.max(mx,v);out[i*3+c]=Math.round(255*Math.log2(1+K*v)/L);const x=Math.floor((i%info.width)/f),y=Math.floor(Math.floor(i/info.width)/f);sm[(y*w+x)*3+c]+=v/(f*f)}
 lin[n]=sm;console.log(n,'max',mx.toFixed(2));
 await sharp(out,{raw:{width:info.width,height:info.height,channels:3}}).webp({quality:88,smartSubsample:true}).toFile(P+n+'.webp')}
const ref=(await sharp('out/poster_l/107.png').flatten().resize(w,h,{kernel:'cubic'}).removeAlpha().raw().toBuffer());const mask=(await sharp('out/layers/mask.png').flatten().resize(w,h).greyscale().raw().toBuffer());
const hx=s=>[1,3,5].map(i=>dec(parseInt(s.slice(i,i+2),16)/255));const nt=hx('#CFCDC6'),pt=hx('#17494D');
const A=[[.842479062253094,.0784335999999992,.0792237451477643],[.0423282422610123,.878468636469772,.0791661274605434],[.0423756549057051,.0784336,.879142973793104]],B=[[1.19687900512017,-.0980208811401368,-.0990297440797205],[-.0528968517574562,1.15190312990417,-.0989611768448433],[-.0529716355144438,-.0980434501171241,1.15107367264116]];
const mul=(m,c)=>m.map(r=>r[0]*c[0]+r[1]*c[1]+r[2]*c[2]);
function run(pw,sat,off,sl){let e=0,n=0;for(let i=0;i<w*h;i+=5){let c=[0,1,2].map(k=>{const m=mask[i]/255;return N.reduce((s,q)=>s+lin[q][i*3+k],0)*(1-m+m*pt[k]/nt[k])});c=mul(A,c).map(v=>Math.min(1,Math.max(0,(Math.log2(Math.max(v,1e-10))+12.47393)/16.5)));
 c=c.map(v=>{const a=v*v,b=a*a;return 15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232}).map(v=>Math.pow(Math.max(0,v*sl+off),pw));const l=.2126*c[0]+.7152*c[1]+.0722*c[2];c=mul(B,c.map(v=>l+(v-l)*sat));
 for(let k=0;k<3;k++){const d=Math.min(1,Math.max(0,c[k]))-ref[i*3+k]/255;e+=d*d;n++}}return Math.sqrt(e/n)}
let best=[9];for(let pw=.9;pw<=1.9;pw+=.1)for(let s=.9;s<=1.5;s+=.1)for(const o of [-.04,-.02,0,.02])for(const sl of [.95,1,1.05,1.1,1.2]){const e=run(pw,s,o,sl);if(e<best[0])best=[e,pw,s,o,sl]}
console.log('best rms,pow,sat,off,slope',best.map(x=>+x.toFixed(3)),'plain',run(1.42,1.2,0,1).toFixed(3))
