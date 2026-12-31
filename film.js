/* スマホの画面録画から、動画の部分と使う範囲を自動で見つける。
   スマホのブラウザには画面を読み取る機能が無いので、coach.js が動画のまわりに緑の枠を出して流し、利用者がそれを録画する。
   枠が出ているのは使う範囲を流しているあいだだけ。枠の内側=動画の部分、枠が出ている時間=使う範囲 になる */
(function(root){
const GREEN='#00e05a',green=(r,g,b)=>g-Math.max(r,b)>60&&g>110;
/* 1枚の絵(RGBA)から緑の枠を探し、内側を絵に対する割合 [左,上,右,下] で返す。無ければ null。
   録画の操作ボタンなどが枠に重なることがあるので、辺は最長の6割つながっていればよい */
function find(d,w,h){
  const runs=(n,m,at)=>{const o=[];for(let i=0;i<n;i++){let k=0,best=0,gap=0;for(let j=0;j<m;j++){const p=at(i,j)*4;if(green(d[p],d[p+1],d[p+2])){k+=gap+1;gap=0;if(k>best)best=k}else if(k&&++gap>2){k=0;gap=0}}o.push(best)}return o};
  // 両端の辺だけを見る。戻り値は [最初の辺の内側, 最後の辺の内側]
  const ends=(r,min)=>{const top=Math.max(...r);if(top<min)return null;const on=r.map(x=>x>=top*.6),a=on.indexOf(true),b=on.lastIndexOf(true),lim=Math.max(4,Math.ceil(Math.min(w,h)*.05));let i=a,j=b;while(on[i]&&i-a<lim)i++;while(on[j]&&b-j<lim)j--;return j-i<min*.4?null:[i,j,top]};
  const x=ends(runs(w,h,(i,j)=>j*w+i),Math.min(w,h)*.25),y=ends(runs(h,w,(i,j)=>i*w+j),Math.min(w,h)*.25);if(!x||!y)return null;
  // 横の辺の長さと左右の辺の間、縦の辺の長さと上下の辺の間が合っていなければ、枠ではない
  if(y[2]<(x[1]-x[0])*.55||x[2]<(y[1]-y[0])*.55)return null;
  let n=0,g=0;for(let j=y[0]+2;j<y[1]-1;j+=3)for(let i=x[0]+2;i<x[1]-1;i+=3){const p=(j*w+i)*4;n++;if(green(d[p],d[p+1],d[p+2]))g++}if(!n||g/n>.6)return null; // 中まで緑なら、ただの緑の面
  return[(x[0]+1)/w,(y[0]+1)/h,x[1]/w,y[1]/h]}
const near=(a,b)=>a&&b&&a.every((x,i)=>Math.abs(x-b[i])<.03);
/* 枠が続いて見えた、いちばん長い区間を選ぶ。look: 秒→枠(無ければ null)。戻り値は {a,b,crop} */
async function span(look,T,on=()=>{}){const n=Math.max(8,Math.min(160,Math.ceil(T/.5))),st=T/n,S=[];for(let i=0;i<=n;i++){S.push(await look(Math.min(T-.02,i*st)));on(i/n)}
  let best=null;for(let i=0;i<=n;i++){if(!S[i])continue;let j=i;while(j<n&&near(S[j+1],S[i]))j++;if(!best||j-i>best[1]-best[0])best=[i,j];i=j}if(!best)return null;
  const[i,j]=best,crop=S[(i+j)>>1],edge=async(out,inn)=>{for(let k=0;k<5;k++){const m=(out+inn)/2;if(near(await look(m),crop))inn=m;else out=m}return inn};
  const a=i?await edge((i-1)*st,i*st):0,b=j<n?await edge((j+1)*st,j*st):T-.02;return b-a<1?null:{a:a+.08,b:b-.08,crop}}
/* 録画(video要素)を調べる。seek: record.js の頭出し */
async function scan(v,seek,on,stop){const W=v.videoWidth,H=v.videoHeight,k=Math.min(1,360/Math.min(W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d',{willReadFrequently:true});
  return span(async t=>{if(stop&&stop())throw 0;await seek(v,t);g.drawImage(v,0,0,c.width,c.height);return find(g.getImageData(0,0,c.width,c.height).data,c.width,c.height)},v.duration,on)}
const api={GREEN,find,span,scan};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FILM=api;
})(typeof self!=='undefined'?self:this);
