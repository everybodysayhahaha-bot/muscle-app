/* 動きの分析: 骨格の動き(keys)から、回数・テンポ・関節の角度を出し、ほかの動きと同じ場面どうしで比べる。
   画面の部品は使わないので、ページと Node(tools/test_analyze.js) の両方で動く */
(function(root){
const make=(R,meta)=>{
const{q:Q,v:V}=R,rig=R.Rig(meta),J=meta.joints,D=180/Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ang=(a,b)=>Math.acos(clamp(V.dot(a,b),-1,1))*D,mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0};
/* 1コマの姿勢から取り出す値。角度は度
   el: ひじの曲がり(0=まっすぐ) up: 上腕と胴のあいだの角度(0=下ろした腕, 180=真上) fb: ひじの前後(体の横の面から。+=前, -=後ろ) tr: 体の傾き(0=まっすぐ立つ, +=前) hp: 股の曲がり(胴とももの線のあいだ。骨盤だけの傾きは動画から読みにくいので使わない) kn: ひざの曲がり */
function look(pose){const r=rig.pose(pose),g=b=>r.at(b,J[b]).slice(),d=(a,b)=>V.norm(V.sub(b,a)),TI=Q.qi(rig.Q[rig.I.T6]),PI=Q.qi(rig.Q[0]),o={pos:[],dir:{},el:[],up:[],fb:[],hp:[],kn:[]},P={},pel=r.P[rig.I.pelvis].slice();
  for(const s of'LR'){for(const b of['hum','ulna','hand','femur','tibia','foot'])P[b+s]=g(b+'_'+s);const u=d(P['hum'+s],P['ulna'+s]),f=d(P['ulna'+s],P['hand'+s]),t=d(P['femur'+s],P['tibia'+s]),k=d(P['tibia'+s],P['foot'+s]);
    o.el.push(ang(u,f));o.dir['ua'+s]=Q.qr(TI,u);o.dir['fa'+s]=Q.qr(TI,f);o.dir['th'+s]=Q.qr(PI,t);o.dir['sh'+s]=Q.qr(PI,k);o.up.push(ang(o.dir['ua'+s],[0,-1,0]));o.fb.push(Math.asin(clamp(o.dir['ua'+s][2],-1,1))*D);o.th=(o.th||[]);o.th.push(t);o.kn.push(ang(t,k));o.pos.push(P['hum'+s],P['ulna'+s],P['hand'+s],P['tibia'+s])}
  const c=(a,b)=>V.mul(V.add(a,b),.5),S=d(c(P.femurL,P.femurR),c(P.humL,P.humR)),x=V.sub(P.humL,P.humR),fw=V.norm(V.cross([x[0],0,x[2]],[0,1,0]));o.tr=Math.atan2(V.dot(S,fw),S[1])*D;o.hp=o.th.map(t=>{const u=V.mul(t,-1),x1=[V.dot(S,fw),S[1]],x2=[V.dot(u,fw),u[1]];let a=(Math.atan2(x1[0],x1[1])-Math.atan2(x2[0],x2[1]))*D;return a<-90?a+360:a});delete o.th;o.dir.tr=[Math.sin(o.tr/D),Math.cos(o.tr/D),0];o.pos.push(g('skull'),g('scap_L'),g('scap_R'));o.pos=o.pos.flatMap(p=>V.sub(p,pel));
  o.fig={...P,skull:g('skull'),neck:g('T4'),pel};return o}
const KEYS=['el','up','fb','tr','hp','kn'],get=(o,k)=>k==='tr'?[o.tr,o.tr]:o[k];
/* 動きを1本の「進み具合」(0〜1)にまとめる: いちばん大きく動いている向きの成分 */
function progress(X){const n=X.length,c=X[0].map((_,k)=>mean(X.map(x=>x[k]))),Y=X.map(x=>x.map((v,k)=>v-c[k]));let far=0;Y.forEach((y,i)=>{if(V.len(y)>V.len(Y[far]))far=i});let d=Y[far].slice();
  for(let i=0;i<25;i++){const w=Y.map(y=>y.reduce((s,v,k)=>s+v*d[k],0));d=d.map((_,k)=>Y.reduce((s,y,i)=>s+y[k]*w[i],0));const l=Math.hypot(...d)||1;d=d.map(x=>x/l)}
  const p=Y.map(y=>y.reduce((s,v,k)=>s+v*d[k],0)),q=p.slice().sort((a,b)=>a-b),lo=q[Math.floor(n*.03)],hi=q[Math.ceil(n*.97)-1];return{p:p.map(x=>(x-lo)/(hi-lo||1)),amp:hi-lo}}
/* 折り返しを探す。全体の幅の35%より小さい揺れは数えない */
function turns(p){const E=[];let a=0,b=0,dir=0;p.forEach((x,i)=>{if(x>p[b])b=i;if(x<p[a])a=i;if(dir>=0&&p[b]-x>.35){E.push([b,1]);dir=-1;a=i}else if(dir<=0&&x-p[a]>.35){E.push([a,-1]);dir=1;b=i}});if(dir)E.push(dir>0?[b,1]:[a,-1]);return E}
// 真横から撮った動画では、奥の腕の読み取りが乱れやすいので、手前の腕だけを使う
const nearArm=c=>c.dir==='side'?'R':c.dir==='sideL'?'L':'';
const M=20; // 片道を何等分するか
/* m: {keys, smooth, my}。戻り値: 折り返し、くり返しごとの秒数、1回分の平均の曲線(行き・帰り) */
function scan(m,o={}){const T0=m.keys[0][0],T=m.keys[m.keys.length-1][0]-T0,N=Math.max(24,Math.min(600,Math.round(T*20))),t=Array.from({length:N+1},(_,i)=>T0+T*i/N*.99999),F=t.map(x=>look(R.sample(m.keys,x,m.smooth!==false)));
  const nr=nearArm(m),skip=nr?(nr==='R'?0:12):-1;let{p,amp}=progress(F.map(f=>nr?f.pos.filter((_,k)=>!(k>=skip&&k<skip+9)):f.pos));{const w=Math.max(1,Math.round(N/T*.1)),q=p.map((_,i)=>mean(p.slice(Math.max(0,i-w),i+w+1)));if(m.my)p=q}
  if(amp<.12)return{still:true,F,t,T,amp};let E=turns(p);if(E.length<2)return{still:true,F,t,T,amp};
  if(m.my&&E.length>3){ // 端の、途中で切れた半回分は数えない
    const h=k=>med(E.filter(e=>e[1]===k).map(e=>p[e[0]])),w=h(1)-h(-1),ok=e=>Math.abs(p[e[0]]-h(e[1]))<.3*w;while(E.length>3&&!ok(E[0]))E.shift();while(E.length>3&&!ok(E[E.length-1]))E.pop()}
  // 止めている時間: 折り返しの5%以内にいる時間から、止まらずに折り返しても必ずかかる分を引く
  const half=E.slice(1).map((e,i)=>t[e[0]]-t[E[i][0]]),H=E.map(([i,k],n)=>{const w=n?Math.abs(p[i]-p[E[n-1][0]]):Math.abs(p[i]-p[E[1][0]]),c=.05*w;let a=i,b=i;while(a>0&&Math.abs(p[a-1]-p[i])<c)a--;while(b<N&&Math.abs(p[b+1]-p[i])<c)b++;const h=mean([half[n-1],half[n]].filter(x=>x)),z=Math.max(0,t[b]-t[a]-.29*h),k0=(t[a]+t[b])/2;return z>.12?[k0-z/2,k0+z/2]:[t[i],t[i]]});
  const seg=[];for(let n=1;n<E.length;n++){const a=H[n-1][1],b=Math.max(a+.05,H[n][0]),C=[];for(let j=0;j<=M;j++){const x=clamp((a+(b-a)*j/M-T0)/T*N,0,N),i=Math.min(N-1,Math.floor(x)),u=x-i;C.push(blend(F[i],F[i+1],u))}seg.push({up:E[n][1]>0,a,b,C})}
  return{p,t,T,F,E,H,seg,amp}}
const lerp=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>lerp(x,b[i],u)):a+(b-a)*u;
const blend=(a,b,u)=>{const o={};for(const k of[...KEYS,'pos'])o[k]=lerp(a[k],b[k],u);for(const g of['dir','fig']){o[g]={};for(const k in a[g])o[g][k]=lerp(a[g][k],b[g][k],u)}return o};
const avg=L=>{const o={};for(const k of KEYS)o[k]=k==='tr'?mean(L.map(x=>x.tr)):[0,1].map(i=>mean(L.map(x=>x[k][i])));for(const g of['dir','fig']){o[g]={};for(const k in L[0][g])o[g][k]=[0,1,2].map(i=>mean(L.map(x=>x[g][k][i])))}for(const k in o.dir)o.dir[k]=V.norm(o.dir[k]);return o};
/* 1回分にまとめる。flip: 「進み具合」の向きが、上げる向きと逆のとき */
function reps(s,flip){if(s.still)return null;const U=s.seg.filter(x=>x.up!==!!flip),L=s.seg.filter(x=>x.up===!!flip),rev=C=>C.slice().reverse(),A=U.length?U:L.map(x=>({...x,C:rev(x.C)})),B=L.length?L:U.map(x=>({...x,C:rev(x.C)}));
  const c=[];for(let j=0;j<=M;j++)c.push(avg(A.map(x=>x.C[j])));for(let j=1;j<=M;j++)c.push(avg(B.map(x=>x.C[j])));c[M]=avg([c[M],avg(B.map(x=>x.C[0]))]);
  const tops=s.E.map((e,i)=>[e,i]).filter(([e])=>(e[1]>0)!==!!flip),bots=s.E.map((e,i)=>[e,i]).filter(([e])=>(e[1]>0)===!!flip),hold=(q,inner)=>{const v=q.filter(([,i])=>!inner||i>0&&i<s.E.length-1).map(([,i])=>s.H[i][1]-s.H[i][0]);return v.length?med(v):0};
  const cut=i=>s.t[s.E[i][0]]-s.t[0]<.12||s.t[s.t.length-1]-s.t[s.E[i][0]]<.12,same=q=>{const v=q.slice(1).map(([,i],n)=>[mean(s.H[i])-mean(s.H[q[n][1]]),cut(i)||cut(q[n][1])]),w=v.filter(x=>!x[1]);return(w.length?w:v).map(x=>x[0])}, // 動画の端で切れた折り返しは、ほかにあれば使わない
  cy=[...same(tops),...same(bots)],up=U.map(x=>x.b-x.a),dn=L.map(x=>x.b-x.a),rom=[...U,...L].map(x=>{const k=main(c);return Math.abs(mean(get(x.C[M],k))-mean(get(x.C[0],k)))});
  const u=up.length?med(up):null,d=dn.length?med(dn):null,ht=hold(tops,true),hb=hold(bots,true);
  return{c,n:Math.max(1,s.seg.length>>1),first:[U[0]||null,L[0]||null],up:u,down:d,top:ht,bottom:hb,cycle:cy.length?med(cy):u&&d?u+d+ht+hb:null,each:cy.length?same(tops.length>=bots.length?tops:bots):[],rom,at:{top:tops.map(([,i])=>mean(s.H[i])),bottom:bots.map(([,i])=>mean(s.H[i]))}}}
const span=(c,k,i)=>{const v=c.map(f=>i===undefined?mean(get(f,k)):get(f,k)[i]);return Math.max(...v)-Math.min(...v)};
function main(c){return KEYS.reduce((b,k)=>span(c,k)>span(c,b)?k:b,'el')} // いちばん大きく動く関節
/* 見本の1回分。最初の姿勢から上げきり(top)までが行き */
const RF={};function ref(m){if(RF[m.id])return RF[m.id];const T=m.keys[m.keys.length-1][0],top=m.keys.top??T*.45,st=m.keys.start??0,K=72,F=Array.from({length:K+1},(_,i)=>look(R.sample(m.keys,st+(T-st)*i/K*.99999,m.smooth!==false))),at=t=>{const x=clamp((t-st)/(T-st)*K,0,K),i=Math.min(K-1,Math.floor(x));return blend(F[i],F[i+1],x-i)};
  // 始めと終わりの止まっている時間を除く
  const p0=F[0].pos,far=t=>{const a=at(t).pos;return V.len(a.map((v,i)=>v-p0[i]))},A=far(top)||1,q=T/200;let u0=st,u1=top,d0=top,d1=T;while(u0<top&&far(u0+q)<.02*A)u0+=q;while(u1>u0&&far(u1-q)>.98*A)u1-=q;while(d0<T&&far(d0+q)>.98*A)d0+=q;while(d1>d0&&far(d1-q)<.02*A)d1-=q;
  const c=[];for(let j=0;j<=M;j++)c.push(at(u0+(u1-u0)*j/M));for(let j=1;j<=M;j++)c.push(at(d0+(d1-d0)*j/M));
  return RF[m.id]={still:A<.12,c,n:1,cycle:T-st,each:[],rom:[],span:[u0,u1,d0,d1],sample:true}}
/* 種目を推定するための、見本の形の要点。全部の見本を計算すると遅いので、tools/make_forms.js で forms.js に書き出しておく */
const PH=[0,M/4,M/2,M*3/4,M,M*3/2],form=c=>({d:PH.map(j=>Object.fromEntries(Object.keys(W).map(k=>[k,c[j].dir[k].map(x=>+x.toFixed(3))]))),r:['el','up'].map(k=>+span(c,k).toFixed(1))});
// 見本の秒数。動画と同じ数え方で出す(3回くり返したものとして数える)
function tempo(m){const T=m.keys[m.keys.length-1][0],top=m.keys.top??T*.45,st=m.keys.start??0,k3=[0,1,2].flatMap(n=>m.keys.filter(k=>k[0]>=st&&(!n||k[0]>st)).map(k=>[k[0]-st+n*(T-st),k[1]])),s=scan({...m,keys:k3});if(s.still)return null;const x=T-st+top-st,e=s.E.reduce((a,b)=>Math.abs(s.t[b[0]]-x)<Math.abs(s.t[a[0]]-x)?b:a);return reps(s,e[1]<0)}
/* 形の近さ(度)。腕の向き・体の傾き・脚の形を、同じ場面どうしで比べる。写っていない部分は使わない */
const W={uaL:1,uaR:1,faL:.7,faR:.7,tr:1.3,thL:.6,thR:.6,shL:.4,shR:.4};
const SW=k=>k.slice(0,2)+(k[2]==='L'?'R':'L'),mir=v=>[-v[0],v[1],v[2]];
function apart(a,b,seen,swap){let s=0,w=0;for(let j=0;j<PH.length;j++){for(const k in W){const g=k==='tr'?'tr':k[0]==='u'?'arm':k[0]==='f'?'hand':'leg';if(!seen[g])continue;const x=a.d[j][k],y=swap&&k!=='tr'?mir(b.d[j][SW(k)]):b.d[j][k];s+=W[k]*Math.min(90,ang(x,y))**2;w+=W[k]}}
  // 動く幅が違いすぎる種目は遠いとみなす
  let r=0;if(seen.hand)r+=(a.r[0]-b.r[0])**2;r+=(a.r[1]-b.r[1])**2;return Math.sqrt(s/w+r/12)}
const seenOf=c=>{const u=c.unseen||[];return{arm:true,tr:true,hand:!u.includes('hand'),leg:!u.includes('femur')}};
/* いちばん近い見本を探す。戻り値は近い順の [{id, d, flip, swap}] */
function guess(c,forms,s=scan(c)){if(s.still)return[];const seen=seenOf(c),A=[form(reps(s,false).c),form(reps(s,true).c)],o=[];
  for(const id in forms){let b=null;for(const f of[0,1])for(const w of forms[id].one?[0,1]:[0]){const d=apart(A[f],forms[id],seen,w);if(!b||d<b.d)b={id,d,flip:!!f,swap:!!w}}o.push(b)}
  return o.sort((a,b)=>a.d-b.d)}
/* 角度と秒数の表。at: 始め, 上げきり */
const NAMES={el:'ひじの曲がり',up:'腕の上がり',fb:'ひじの前後',tr:'体の傾き',hp:'股の曲がり',kn:'ひざの曲がり'};
/* これより小さい差は言葉にしない。正解のわかる映像23本で測った読み取りのずれから決めた。
   後ろや斜めからの映像では、前後の動きが奥行きになって読みにくいので、向きで分ける。0 は「見本とくらべた言葉は出さない」 */
const NOISE={el:35,up:28,fb:32,tr:24,hp:30,kn:24},SIDE={el:35,up:24,fb:30,tr:12,hp:18,kn:15},isSide=c=>/^side/.test(c.dir||''),noise=(k,c)=>(isSide(c)?SIDE:NOISE)[k];
// side: 片手の種目で使う側。無ければ左右の平均
function joints(c,seen,side){const I=side==='L'?0:side==='R'?1:-1;const o={};for(const k of KEYS){if(k==='el'&&!seen.hand||(k==='hp'||k==='kn')&&!seen.leg)continue;const f=j=>I<0?mean(get(c[j],k)):get(c[j],k)[I],w=c.map((_,j)=>f(j)),v=w.map((x,j)=>j&&j<w.length-1?(w[j-1]+2*x+w[j+1])/4:x);o[k]={v,start:f(0),top:f(M),min:Math.min(...v),max:Math.max(...v),L:c.map(x=>get(x,k)[0]),R:c.map(x=>get(x,k)[1])}}return o}
return{form,nearArm,look,scan,reps,ref,tempo,guess,joints,seenOf,main,span,M,KEYS,NAMES,NOISE,noise,isSide}};
if(typeof module!=='undefined'&&module.exports)module.exports=make;else root.ANALYZE=make;
})(typeof self!=='undefined'?self:this);
