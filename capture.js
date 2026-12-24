/* 体の33点 → 骨格ポーズの時系列。アプリ内の撮影と tools/landmarks_to_clip.js の両方で使う。
   直接測れるもの: 骨盤と胸郭の向き、肩・肘・股・膝・足首
   推定で補うもの: 背骨の各高さ、肩甲骨、前腕のひねり(手の点が見えるときだけ使う) */
(function(root){
const make=(R,meta)=>{
const L={nose:0,ear:[7,8],sh:[11,12],el:[13,14],wr:[15,16],pinky:[17,18],index:[19,20],hip:[23,24],kn:[25,26],an:[27,28],heel:[29,30],toe:[31,32]};
const{q:Q,v:V}=R,D=Math.PI/180;
const rest=meta.joints,rig=R.Rig(meta),mid=(a,b)=>V.mul(V.add(a,b),.5);
function smooth(frames,cut=6){ // 前後両方向の低域フィルタ(時間遅れなし)。見えにくい点は前後から補う
  const n=frames.length,out=frames.map(f=>({...f,p:f.p.map(x=>x.slice())}));if(n<4)return out;
  for(let k=0;k<33;k++)for(let c=0;c<3;c++){
    const x=frames.map(f=>f.p[k][c]),w=frames.map(f=>Math.max(.02,f.v[k])**2);
    const pass1=(x,w,rev)=>{const o=new Array(n);let y=null;for(let j=0;j<n;j++){const i=rev?n-1-j:j,pi=rev?i+1:i-1;
      if(y===null)y=x[i];else{const dt=Math.abs(frames[i].t-frames[pi].t)||1/30,a=1-Math.exp(-2*Math.PI*cut*dt*w[i]);y+=a*(x[i]-y)}o[i]=y}return o};
    const y=pass1(pass1(x,w,false),w,true),z=pass1(pass1(x,w,true),w,false);for(let i=0;i<n;i++)out[i].p[k][c]=(y[i]+z[i])/2}
  return out}
const frame=(right2left,up)=>{const x=V.norm(right2left),z=V.norm(V.cross(x,up)),y=V.cross(z,x);return Q.qbasis(x,y,z)}; // x=左, y=上, z=前
const headFrame=(l,r,n)=>{const c=mid(l,r),x=V.sub(l,r);return frame(x,V.cross(V.sub(n,c),x))};
const wrap=a=>((a+180)%360+360)%360-180;
function poses(fr){
  // 基準姿勢(モデルの立ち姿)で同じ計算をした値。測った値から差し引いて使う
  let prev={},spine=[0,0];const upR=V.sub(mid(rest.hum_L,rest.hum_R),mid(rest.femur_L,rest.femur_R)),lr=Q.qi(frame(V.sub(rest.hum_L,rest.hum_R),upR));
  const headR=Q.qi(headFrame([.072,1.52,.09],[-.072,1.52,.09],[0,1.505,.185]));
  const leg={};for(const s of'LR'){const t=V.norm(V.sub(rest['tibia_'+s],rest['femur_'+s])),k=V.norm(V.sub(rest['foot_'+s],rest['tibia_'+s])),ft=V.norm(V.sub(rest['toe_'+s],rest['heel_'+s]));leg[s]={t,kn:Math.atan2(-k[2],-k[1])/D,an:Math.acos(V.dot(ft,V.mul(k,-1)))/D}}
  // 骨盤基準で見た「股関節の中点→肩の中点」の向きが、測った向きに一致する背骨の曲がりを解く
  const modelUp=(lum,tho)=>{rig.pose({lum,tho});return V.norm(V.sub(mid(rig.at('hum_L',rest.hum_L),rig.at('hum_R',rest.hum_R)),mid(rig.at('femur_L',rest.femur_L),rig.at('femur_R',rest.femur_R))))};
  return fr.map(f=>{
    const P=f.p,g=(n,i)=>P[L[n][i]],sc=mid(g('sh',0),g('sh',1)),hc=mid(g('hip',0),g('hip',1)),up=V.sub(sc,hc);
    let TQ=Q.qm(frame(V.sub(g('sh',0),g('sh',1)),up),lr);
    // 骨盤: 左右軸は股関節から。前傾は体幹と太ももの向きの間に置く(腰の丸まりは写らないため)
    const T0=Q.qm(frame(V.sub(g('hip',0),g('hip',1)),up),lr),ti=Q.qi(T0);
    const th=[0,1].map(i=>Q.qr(ti,V.norm(V.sub(g('kn',i),g('hip',i)))));
    const hipFlex=th.map(d=>Math.atan2(d[2],-d[1])/D),mean=(hipFlex[0]+hipFlex[1])/2;
    const lumFlex=mean>0?Math.min(38,mean*.26):Math.max(-20,mean*.5);      // 腰椎骨盤リズムの目安
    const PQ=Q.qm(T0,Q.qa([1,0,0],-lumFlex*.62));
    const pose={pelQ:PQ},tw=wrap(Q.uneul(Q.qm(Q.qi(PQ),TQ))[2]),uo=Q.qr(Q.qi(PQ),V.norm(up));
    let[F,Sd]=spine;const split=()=>[[F*.6,Sd*.45,tw*.18],[F*.4,Sd*.55,tw*.82]];
    for(let i=0;i<7;i++){const m=modelUp(...split());F+=1.5*(Math.atan2(uo[2],uo[1])-Math.atan2(m[2],m[1]))/D;Sd-=1.5*(Math.asin(uo[0])-Math.asin(m[0]))/D*1;F=Math.max(-55,Math.min(95,F));Sd=Math.max(-50,Math.min(50,Sd))}
    spine=[F,Sd];[pose.lum,pose.tho]=split();rig.pose(pose);TQ=rig.Q[rig.I.T6].slice();
    const hr=Q.uneul(Q.qm(Q.qi(rig.Q[rig.I.T1]),Q.qm(headFrame(P[7],P[8],P[0]),headR)));pose.neck=[Math.max(-55,Math.min(50,hr[0])),Math.max(-40,Math.min(40,hr[1])),Math.max(-75,Math.min(75,wrap(hr[2])))];
    ['L','R'].forEach((s,i)=>{
      const iv=Q.qi(TQ),S=g('sh',i),E=g('el',i),W=g('wr',i);
      const a=rig.armFrom(s,Q.qr(iv,V.sub(E,S)),Q.qr(iv,V.sub(W,E)),prev[s]);a.el=Math.max(-8,a.el);
      // 肩の点の高さ・前後のずれ → すくめ/前へ出す動き
      const sl=Q.qr(iv,V.sub(S,sc));a.gd=[0,Math.max(-14,Math.min(14,Math.atan2(sl[2],Math.abs(sl[0]))/D*.6))];
      const ip=Q.qi(PQ),t=Q.qr(ip,V.norm(V.sub(g('kn',i),g('hip',i)))),k=Q.qr(ip,V.norm(V.sub(g('an',i),g('kn',i)))),sg=s==='L'?1:-1,z=leg[s];
      const ab=u=>Math.asin(Math.max(-1,Math.min(1,u[0]*sg)))/D,fx=u=>Math.atan2(u[2],-u[1])/D,abd=ab(t)-ab(z.t),fl=fx(t)-fx(z.t);
      const base=Q.qm(Q.qa([0,0,1],sg*abd),Q.qa([1,0,0],-fl)),k1=Q.qr(Q.qi(base),k);
      let rot=prev[s]?prev[s].hip[2]:0;const side=Math.hypot(k1[0],k1[2]),bend=Math.atan2(side,-k1[1])/D,w=Math.max(0,Math.min(1,(bend-20)/25));
      if(w>0)rot=rot*(1-w)+w*Math.max(-45,Math.min(45,Math.atan2(k1[0]*sg,-k1[2])/D)); // 膝が十分曲がっているときだけ、すねの向きから大腿のひねりを求める
      const kn=Math.max(0,Math.atan2(-Q.qr(Q.qa([0,1,0],sg*rot),k1)[2],-k1[1])/D-z.kn);
      a.hip=[fl,abd,rot];a.kn=kn;const ft=V.norm(V.sub(g('toe',i),g('heel',i))),sh=V.norm(V.sub(g('an',i),g('kn',i)));
      a.an=Math.max(-50,Math.min(35,z.an-Math.acos(Math.max(-1,Math.min(1,V.dot(ft,V.mul(sh,-1)))))/D));a.pr=prev[s]?prev[s].pr:60;
      if(f.v[L.index[i]]>.6&&f.v[L.pinky[i]]>.6){ // 人差し指と小指の並びから前腕のひねりを探す
        const want=V.norm(Q.qr(iv,V.sub(g('index',i),g('pinky',i))));let best=-9,bp=a.pr;
        for(let p=0;p<=160;p+=8){rig.pose({[s]:{...a,pr:p}});const hq=Q.qm(Q.qi(rig.Q[rig.I.T6]),rig.Q[rig.I['hand_'+s]]),d=V.dot(Q.qr(hq,[sg,0,0]),want)-Math.abs(p-a.pr)*.002;if(d>best){best=d;bp=p}}
        a.pr=bp}
      prev[s]=a;pose[s]={sh:a.sh,gd:a.gd,el:a.el,pr:a.pr,hip:a.hip,kn:a.kn,an:a.an}});
    return[f.t,pose]})}
function unwrapTrack(k){ // 角度の飛び(±360)をならし、四元数の符号を揃える
  for(let i=1;i<k.length;i++){const a=k[i-1][1],b=k[i][1];if(a.pelQ.reduce((s,x,j)=>s+x*b.pelQ[j],0)<0)b.pelQ=b.pelQ.map(x=>-x);
    for(const s of'LR')for(const j of[1,2])while(Math.abs(b[s].sh[j]-a[s].sh[j])>180)b[s].sh[j]+=b[s].sh[j]<a[s].sh[j]?360:-360}
  return k}
function faceFront(k){ // 撮影方向によらず、動画全体の平均で前(+z)を向くように回す
  let x=0,z=0;for(const[,p]of k){const f=Q.qr(p.pelQ,[0,0,1]);x+=f[0];z+=f[2]}const r=Q.qa([0,1,0],-Math.atan2(x,z)/D);for(const[,p]of k)p.pelQ=Q.qm(r,p.pelQ);return k}
const rnd=x=>Array.isArray(x)?x.map(rnd):typeof x==='number'?+x.toFixed(3):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,rnd(v)])):x;
/* 姿勢推定が前後を取り違えたコマを直す。facing='back' なら体の左が画像の左に写るはず。
   逆のコマは左右の点を入れ替え、奥行きを反転する(画面上の形はそのまま) */
const PAIR=[[1,4],[2,5],[3,6],[7,8],[9,10],...Array.from({length:11},(_,i)=>[11+2*i,12+2*i])];
let fixed=0;
function fixFacing(fr,facing){if(facing!=='back'&&facing!=='front')return fr;const w=facing==='back'?1:-1;let n=0;
  const out=fr.map(f=>{const d=f.p[12][0]-f.p[11][0]+f.p[24][0]-f.p[23][0];if(d*w>=0)return f;n++;
    const p=f.p.map(x=>[x[0],x[1],-x[2]]),v=f.v.slice();for(const[a,b]of PAIR){[p[a],p[b]]=[p[b],p[a]];[v[a],v[b]]=[v[b],v[a]]}return{...f,p,v}});
  fixed=n/fr.length;return out}
/* 左右・上下は画面上の点(正確)、奥行きは立体推定(やや不安定)を使う。縮尺は動画全体で1つ */
function useImage(d){if(!d.frames[0]||!d.frames[0].s)return d.frames;const B=[[11,13],[12,14],[13,15],[14,16],[11,23],[12,24],[23,25],[24,26],[25,27],[26,28],[11,12]],A=d.aspect||1;
  const r=[];for(const f of d.frames){let a=0,b=0;for(const[i,j]of B)if(Math.min(f.v[i],f.v[j])>.5){a+=Math.hypot(f.p[i][0]-f.p[j][0],f.p[i][1]-f.p[j][1]);b+=Math.hypot((f.s[i][0]-f.s[j][0])*A,f.s[i][1]-f.s[j][1])}if(b)r.push(a/b)}
  if(!r.length)return d.frames;const k=r.sort((x,y)=>x-y)[r.length>>1];
  return d.frames.map(f=>{const h=[(f.s[23][0]+f.s[24][0])/2,(f.s[23][1]+f.s[24][1])/2];return{...f,p:f.p.map((q,i)=>[(f.s[i][0]-h[0])*A*k,-(f.s[i][1]-h[1])*k,q[2]])}})}
/* 写っていない部分: 半分より多くのコマで見えない関節は、測った値として使わない */
const med=a=>a.sort((x,y)=>x-y)[a.length>>1]||0,seen=(fr,ids)=>Math.max(...ids.map(i=>med(fr.map(f=>f.s&&(f.s[i][1]>1.02||f.s[i][1]<-.02||f.s[i][0]>1.02||f.s[i][0]<-.02)?0:f.v[i]))));
function hideLegs(fr){return fr.map(f=>{const p=f.p.slice(),v=f.v.slice(),l=V.sub(p[11],p[12]),fw=V.norm(V.cross([l[0],0,l[2]],[0,1,0]));
  for(const i of[0,1]){const h=p[23+i],k=V.add(h,[0,-.42,0]),a=V.add(h,[0,-.84,0]);p[25+i]=k;p[27+i]=a;p[29+i]=V.add(a,V.add([0,-.06,0],V.mul(fw,-.05)));p[31+i]=V.add(a,V.add([0,-.06,0],V.mul(fw,.15)));for(const j of[25,27,29,31])v[j+i]=.9}return{...f,p,v}})}
function heading(k){let x=0,z=0;for(const[,p]of k){const f=Q.qr(p.pelQ,[0,0,1]);x+=f[0];z+=f[2]}const a=Math.atan2(x,-z)/D;return Math.abs(a)<50?'back':Math.abs(a)>130?'front':a>0?'side':'sideL'} // 撮った向き
function toClip(d,o){fixed=0;let fr=fixFacing(o.image===false?d.frames:useImage(d),o.facing);const legs=!d.frames[0].s||seen(d.frames,[25,26,27,28])>.5,arms=!d.frames[0].s||seen(d.frames,[15,16])>.4;
  if(!legs)fr=hideLegs(fr);const{image,cut,...info}=o,k=unwrapTrack(poses(smooth(fr,o.cut||5))),dir=heading(k),un=[...(legs?[]:['femur','tibia','foot','bic_fem','semiten','semimem']),...(arms?[]:['ulna','rad','hand'])];
  return{...info,dir,fixed,...(un.length?{unseen:un}:{}),smooth:false,keys:rnd(faceFront(k))}}
return{toClip,poses,smooth,L}};
if(typeof module!=='undefined'&&module.exports)module.exports=make;else root.CAPTURE=make;
})(typeof self!=='undefined'?self:this);
