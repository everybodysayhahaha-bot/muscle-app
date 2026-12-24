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
/* 肩甲骨: 腕の向きにつれて動くぶんは rig が決める。そこからのずれを、写った肩幅(開く・寄せる)と、腰から肩までの長さ(すくめる・下げる)から足す。
   体型の差は動画全体の中央値で打ち消すので、使うのは変化だけ */
function girdle(k,g,fr){if(!g)return k;const n=k.length,med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]},m=k.map(([,p])=>{const r=rig.pose(p),q=['hum_L','hum_R','femur_L','femur_R'].map(b=>r.at(b,rest[b]).slice());const S=mid(q[0],q[1]),H=mid(q[2],q[3]);return[V.len(V.sub(q[0],q[1])),V.len(V.sub(S,H)),V.dot(V.sub(r.at('skull',[0,1.52,.09]),S),V.norm(V.sub(S,H)))]});
  const kw=med(g.w.map((x,t)=>x/m[t][0])),ku=med(g.up.map((x,t)=>x/m[t][1])),de=med(g.ear.map((x,t)=>x/ku-m[t][2])),dz=(x,d)=>Math.sign(x)*Math.max(0,Math.abs(x)-d),v=lowz(k.map((_,t)=>{const dw=(g.w[t]/kw-m[t][0])*g.k[t],d1=g.up[t]/ku-m[t][1],d2=m[t][2]+de-g.ear[t]/ku,du=d1*d2>0?Math.sign(d1)*Math.min(Math.abs(d1),Math.abs(d2)):0; // すくめると、腰からは遠く、耳へは近くなる。両方そろったときだけ採る
    return[clamp(dz(du/.0023,3),-8,16),clamp(dz((dw<0?dw/.003:dw/.0022)*.55,1),-15,15)]}),fr,3);
  k.forEach(([,p],t)=>{for(const s of'LR')p[s].gd=[p[s].gd[0]+v[t][0],p[s].gd[1]+v[t][1]]});return k}
function unwrapTrack(k){ // 角度の飛び(±360)をならし、四元数の符号を揃える
  for(let i=1;i<k.length;i++){const a=k[i-1][1],b=k[i][1];if(a.pelQ.reduce((s,x,j)=>s+x*b.pelQ[j],0)<0)b.pelQ=b.pelQ.map(x=>-x);
    for(const s of'LR')for(const j of[1,2])while(Math.abs(b[s].sh[j]-a[s].sh[j])>180)b[s].sh[j]+=b[s].sh[j]<a[s].sh[j]?360:-360}
  return k}
const front=k=>{let x=0,z=0;for(const[,p]of k){const f=Q.qr(p.pelQ,[0,0,1]);x+=f[0];z+=f[2]}return-Math.atan2(x,z)/D}; // 動画全体の平均で前(+z)を向かせるのに必要な回転
function faceFront(k,a){
  const r=Q.qa([0,1,0],a);for(const[,p]of k)p.pelQ=Q.qm(r,p.pelQ);return k}
const rnd=x=>Array.isArray(x)?x.map(rnd):typeof x==='number'?+x.toFixed(3):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,rnd(v)])):x;
/* 姿勢推定が前後を取り違えたコマを直す。facing='back' なら体の左が画像の左に写るはず。
   逆のコマは左右の点を入れ替え、奥行きを反転する(画面上の形はそのまま) */
const PAIR=[[1,4],[2,5],[3,6],[7,8],[9,10],...Array.from({length:11},(_,i)=>[11+2*i,12+2*i])];
let fixed=0;
function fixFacing(fr,facing){if(facing!=='back'&&facing!=='front')return fr;const w=facing==='back'?1:-1;let n=0;
  const out=fr.map(f=>{const d=f.p[12][0]-f.p[11][0]+f.p[24][0]-f.p[23][0];if(d*w>=0)return f;n++;
    const p=f.p.map(x=>[x[0],x[1],-x[2]]),v=f.v.slice(),q=f.s&&f.s.slice();for(const[a,b]of PAIR)for(const x of[p,v,q])if(x)[x[a],x[b]]=[x[b],x[a]];return{...f,p,v,s:q}});
  fixed=n/fr.length;return out}
/* 奥行きを解く。左右・上下は画面上の点(正確)を使い、奥行きは次の3つから決める
   1) 骨の長さは変わらない: 短く写っていれば、そのぶん手前か奥を向いている  2) 立体推定の値  3) 関節が曲がる範囲と動きのなめらかさ
   戻り値の座標はカメラから見た [m]: x=画像の右, y=上, z=手前 */
const LO=.95,F=.85, // 焦点距離/画像の長辺(スマホの標準カメラの目安)
 BL=(()=>{const l=(a,b)=>(V.len(V.sub(rest[a+'_L'],rest[b+'_L']))+V.len(V.sub(rest[a+'_R'],rest[b+'_R'])))/2;return{sw:V.len(V.sub(rest.hum_L,rest.hum_R)),hw:V.len(V.sub(rest.femur_L,rest.femur_R)),to:V.len(V.sub(mid(rest.hum_L,rest.hum_R),mid(rest.femur_L,rest.femur_R))),ua:l('hum','ulna'),fa:l('ulna','hand'),th:l('femur','tibia'),sh:l('tibia','foot')}})();
const qtl=(a,q)=>{a=a.filter(x=>isFinite(x)).sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(q*a.length))]:NaN},clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const BONES=[['sw',11,12],['hw',23,24],['ua',11,13],['ua',12,14],['fa',13,15],['fa',14,16],['th',23,25],['th',24,26],['sh',25,27],['sh',26,28]];
function lift(d,o={}){const fr=d.frames,kind=o.kind;if(!fr[0]||!fr[0].s)return fr;const A=d.aspect||1,K=F*Math.max(A,1),n=fr.length,cx=fr.map(f=>f.p.map((q,i)=>[(f.s[i][0]-.5)*A/K,(.5-f.s[i][1])/K])); // 光線の傾き
  const inn=(f,i)=>f.v[i]>.35&&f.s[i][0]>-.03&&f.s[i][0]<1.03&&f.s[i][1]>-.03&&f.s[i][1]<1.03,d2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  // 立体推定の縮尺(c)と、体までの距離(Z)
  const wl={};for(const[k,i,j]of BONES){const a=fr.filter(f=>inn(f,i)&&inn(f,j));if(a.length<n*.3)continue;(wl[k]??=[]).push(qtl(a.map(f=>V.len(V.sub(f.p[i],f.p[j]))),.5))}
  const tw=fr.map(f=>V.len(V.sub(mid(f.p[11],f.p[12]),mid(f.p[23],f.p[24]))));wl.to=[qtl(tw,.5)];
  const c=qtl(Object.entries(wl).flatMap(([k,a])=>a.map(x=>BL[k]/x)),.5)||1;
  const rk=[];fr.forEach((f,t)=>{for(const[k,i,j]of BONES)if(inn(f,i)&&inn(f,j)){const q=d2(cx[t][i],cx[t][j]);if(q>.02)rk.push(Math.hypot(f.p[i][0]-f.p[j][0],f.p[i][1]-f.p[j][1])/q)}});
  const zm=(qtl(rk,.5)||2.5)*c;
  const dt=fr.map((f,t)=>t?clamp(f.t-fr[t-1].t,.02,.3):.05),face=o.facing==='front'?1:o.facing==='back'?-1:0; // face: 体の前が向く方向(手前が+)
  const vis=(f,...a)=>clamp(Math.min(...a.map(i=>inn(f,i)?f.v[i]:Math.min(.3,f.v[i]))),.08,1);
  /* 親 p から長さ L の骨の先が光線 g の上にあるとき、奥行きの差 z を「手前」「奥」の2通り求める。
     長さの合い方(幅 sL)と立体推定 m(向きの奥行き成分, 幅 sz)の両方にいちばん合う値。c はその合わなさ */
  const cand=(p,g,L,m,sL,sz)=>[1,-1].map(sg=>{const D0=-p[2],f=z=>{const D=D0-z,l=Math.hypot(g[0]*D-p[0],g[1]*D-p[1],z);return((l-L)/(sL*L))**2+Math.min(9,((z/L-m)/sz)**2)};
    let b=0,fb=1e9;for(let i=0;i<=11;i++){const z=sg*i*.1*L,v=f(z);if(v<fb){fb=v;b=z}}for(let h=.05*L;h>.004*L;h/=2)for(const z of[b-h,b+h])if(z*sg>=0){const v=f(z);if(v<fb){fb=v;b=z}}
    const D=D0-b;return{p:[g[0]*D,g[1]*D,-D],c:fb}});
  const nz=(f,a,b)=>{const d=V.sub(f.p[a],f.p[b]);return d[2]/(V.len(d)||1)};
  // 全コマを通して、いちばん自然な候補の並びを選ぶ。st[t]=[{c:コスト, k:[動きを比べる点…]}…]
  const path=(st,v0)=>{const back=[],n=st.length;let acc=st[0].map(x=>x.c);for(let t=1;t<n;t++){const w=1/(dt[t]*v0)**2,na=[],bk=[];st[t].forEach((x,j)=>{let b=1e18,bi=0;st[t-1].forEach((y,i)=>{let d=acc[i];if(d>=b)return;for(let q=0;q<x.k.length;q++){const a=x.k[q],e=y.k[q];d+=Math.min(12,w*((a[0]-e[0])**2+(a[1]-e[1])**2+(a[2]-e[2])**2))}if(d<b){b=d;bi=i}});na[j]=b+x.c;bk[j]=bi});acc=na;back[t]=bk}
    let j=acc.indexOf(Math.min(...acc));const out=[];for(let t=n-1;t>=0;t--){out[t]=st[t][j];if(t)j=back[t][j]}return out};
  const sm=(a,cut)=>lowz(a,fr,cut),H2=cx.map(x=>mid2(x[23],x[24])),S2=cx.map(x=>mid2(x[11],x[12])),pen=(x,w)=>x>0?Math.min(16,(x/w)**2):0;
  /* 近くから撮るほど、画像認識は腕を体の前側へ寄せて読む(試験映像で、0.85m では約0.25、2.4m ではほぼ0)。画面の外へ出たひじの奥行きも当てにならない */
  const OUT=[[],[]],near=z=>clamp((1.9-z)/1.05,0,1),elZ=(f,t,i,z)=>(nz(f,13+i,11+i)*1.05-face*.25*near(z))*(1-.7*(OUT[i][t]||0));
  const HID=[13,14].map(k=>fr.map(f=>face?1-ss((f.v[k]-.2)/.35):0)); // ひじが体の陰に隠れている度合い
  /* 読み取りのくせを直す。(1) 画面の外に出た関節は、実際より内側に読まれる → 外へ出たぶんだけ伸ばす
     (2) 体の陰に隠れたひじは、実際より低く読まれる → 高さは、前後2秒ほどの見えていたコマの高さを保つ */
  [0,1].forEach(i=>{const e=13+i,w=15+i,a=11+i,edge=K=>A/2/K,W0=cx.map(x=>[x[w][0]-x[e][0],x[w][1]-x[e][1]]),out=q=>Math.max(0,Math.abs(q[0])-A/2/K,Math.abs(q[1])-.5/K)*zm,grow=(q,b)=>{const g=Math.min(1.6,1+4*out(q));return[b[0]+(q[0]-b[0])*g,b[1]+(q[1]-b[1])*g]};
    const y=cx.map(x=>x[e][1]-x[a][1]),h=HID[i],see=h.map((q,t)=>t).filter(t=>h[t]<.15);cx.forEach((x,t)=>{let q=x[e];OUT[i][t]=ss(out(q)/.08);if(h[t]>0){const w=see.filter(k=>Math.abs(fr[k].t-fr[t].t)<2.2).map(k=>y[k]);if(w.length>2){const k=h[t]*.85;q=[q[0],x[a][1]+y[t]*(1-k)+qtl(w,.5)*k]}}x[e]=grow(q,x[a]);x[w]=grow([x[e][0]+W0[t][0],x[e][1]+W0[t][1]],x[e])})});
  const mir=(a,b)=>1.5*Math.min(1.6,((a[0]+b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2)/.12); // 左右対称に近いほど小さい(片腕の動きでは効かないよう頭打ち)
  // 体の中へめり込む位置(胴の楕円柱と頭)。q は胸の向きで見た、腰の中点からの位置
  const inside=q=>{const h=BL.to,y=q[1]/h;let v=0;if(y>-.15&&y<.97)v=1-Math.hypot(q[0]/(.125+.03*clamp(y,0,1)),(q[2]-.015)/.105);return Math.max(v,1-Math.hypot(q[0]/.085,(q[1]-h-.2)/.13,(q[2]-.04)/.1))};
  let len={...BL},up2; // up2: 腕の上がり具合(-1=下げた, 1=真上)。腕を上げると肩甲骨ごと肩が上がり、胴(股関節〜肩)は長く、肩幅は狭くなる
  const Lto=t=>len.to/BL.to*(.506+.035*(up2[t]+.875)),Lsw=t=>len.sw/BL.sw*(.325-.045*ss((up2[t]+.5)/1.1));
  // 1コマぶんの候補。どれも [{c:合わなさ, k:動きを比べる点, …}]
  const trunk=(t,H)=>{const f=fr[t],d=V.sub(mid(f.p[11],f.p[12]),mid(f.p[23],f.p[24]));return cand(H,S2[t],Lto(t),d[2]/(V.len(d)||1)*1.15,.11,.15).map(x=>{const u=V.norm(V.sub(x.p,H)),b=face?-u[2]*face-.35:0;return{c:x.c+pen(b,.12)+Math.min(1,(u[2]/.4)**2),k:[x.p],p:x.p}})};
  // 肩と腰の左右: 中点は動かさず、奥行きの差だけを決める
  const pair=(t,C,l,r,L,m,sL,sS,sz)=>{const D=-C[2],r2=Math.hypot((cx[t][l][0]-cx[t][r][0])*D,(cx[t][l][1]-cx[t][r][1])*D);return[1,-1].map(sg=>{let b=0,fb=1e9;for(let i=0;i<=22;i++){const z=sg*i*.05*L,l=Math.hypot(r2,z)-L,v=(l/((l<0?sS:sL)*L))**2+Math.min(9,((z/L-m)/sz)**2);if(v<fb){fb=v;b=z}}
    const P=[1,-1].map((q,i)=>{const k=[l,r][i],D1=D-q*b/2;return[cx[t][k][0]*D1,cx[t][k][1]*D1,-D1]});return{P,c:fb,d:V.norm(V.sub(P[0],P[1]))}})};
  const girdles=(t,S,H)=>{const f=fr[t],a=pair(t,S,11,12,Lsw(t),nz(f,11,12),.09,.16,.16),b=pair(t,H,23,24,len.hw,nz(f,23,24),.12,.2,.2),o=[];for(const x of a)for(const y of b)o.push({c:x.c+y.c+(Math.acos(clamp(V.dot(x.d,y.d),-1,1))/D/30)**2,k:[V.mul(x.d,.3),V.mul(y.d,.3)],a:x.P,b:y.P});return o};
  /* 片側だけ体に隠れているとき(真横から撮った奥の腕など)は、反対側と同じ動きをしているとみた候補を加える。
     hid=[左の隠れ具合, 右の隠れ具合](0〜1), base=両側の付け根, len2=2本の骨の長さ, IT=体の向き */
  const mirX=(x,b,L1,L2,IT)=>{const m=q=>[-q[0],q[1],q[2]],u=m(x.u),v=m(x.v),e=V.add(b,V.mul(Q.qr(IT,u),L1)),w=V.add(e,V.mul(Q.qr(IT,v),L2));return{c:.6,e,w,u,v,q:x.q&&m(x.q)}};
  const two=(a,b,ex,hid,base,len2,TI)=>{const o=[];if(hid)for(const i of[0,1]){const h=hid[i]*(1-hid[1-i]);if(h>.4){const IT=Q.qi(TI),A=i?a:b;for(const x of A){const y=mirX(x,base[i],...len2,IT),l=i?x:y,r=i?y:x;o.push({c:x.c+y.c,k:[l.e,l.w,r.e,r.w],e:[l.e,r.e],w:[l.w,r.w],up:x.u[1]})}for(const y of i?b:a)y.c+=5*h}}
    for(const x of a)for(const y of b)o.push({c:x.c+y.c+mir(x.u,y.u)+mir(x.v,y.v)+(ex?ex(x,y):0),k:[x.e,x.w,y.e,y.w],e:[x.e,y.e],w:[x.w,y.w],up:(x.u[1]+y.u[1])/2});return o};
  const arms=(t,sp,TI,H)=>{const f=fr[t],one=i=>{const sg=i?-1:1,a=sp[i],e=13+i,w=15+i,ve=vis(f,e,11+i),vw=vis(f,w,e),o=[];
      const h=HID[i][t];for(const E of cand(a,cx[t][e],len.ua,elZ(f,t,i,-H[2])*(1-h)-.9*h,.18/Math.sqrt(ve),(h?.3:.36/Math.sqrt(ve))*.8)){const u=Q.qr(TI,V.norm(V.sub(E.p,a)));
        // 上腕: 後ろへ引ける範囲は、下げた腕で約60度、真横で約35度、頭上で約15度。体の内側へは前でしか回らない
        const lim=u[1]<0?35+25*-u[1]:35-20*u[1],cu=E.c+pen(Math.asin(clamp(-u[2],-1,1))/D-lim,10)+pen(-u[0]*sg-(.15+.55*Math.max(0,u[2])),.12)+(h&&E.p[2]>a[2]?4*h:0);
        for(const X of cand(E.p,cx[t][w],len.fa,nz(f,w,e)*.75,.21/Math.sqrt(vw),.34/Math.sqrt(vw))){const v=Q.qr(TI,V.norm(V.sub(X.p,E.p))),q=Q.qr(TI,V.sub(X.p,H)),k=rig.armFrom('LR'[i],u,v);let ir=k.sh[2];while(ir>180)ir-=360;while(ir<-180)ir+=360;
          o.push({c:cu+X.c+(k.el>20?pen(ir-80,20)+pen(-95-ir,20):0)+pen(k.el-150,8)+pen(inside(q),.25),e:E.p,w:X.p,u,v,q})}}return o};
    const hid=[0,1].map(i=>1-ss((Math.max(f.v[13+i],f.v[15+i])-.1)/.5));return two(one(0),one(1),kind?(x,y)=>Math.min(9,((x.q[2]-y.q[2])/.07)**2):0,hid,sp,[len.ua,len.fa],TI)}; // 棒を握る種目は、両手の前後がそろう
  const legs=(t,hp,PI)=>{const f=fr[t],one=i=>{const a=hp[i],e=25+i,w=27+i,ve=vis(f,e,23+i),vw=vis(f,w,e),o=[];
      for(const E of cand(a,cx[t][e],len.th,nz(f,e,23+i)*1.05,.05/Math.sqrt(ve),.24/Math.sqrt(ve))){const d=V.norm(V.sub(E.p,a)),u=Q.qr(PI,d),fx=Math.atan2(u[2],-u[1])/D,cu=E.c+pen(Math.abs(u[0])<.85?(fx<-90?180:-fx)-22:0,10);
        for(const X of cand(E.p,cx[t][w],len.sh,nz(f,w,e)*.7,.05/Math.sqrt(vw),.25/Math.sqrt(vw))){const s=V.norm(V.sub(X.p,E.p)),b=Math.atan2(V.dot(V.cross(d,s),Q.qr(Q.qi(PI),[1,0,0])),V.dot(d,s))/D; // 膝は後ろへしか曲がらない
          o.push({c:cu+X.c+pen(-b-4,8)+pen(b-150,8),e:E.p,w:X.p,u,v:Q.qr(PI,s)})}}return o};
    const hid=[0,1].map(i=>1-ss((Math.max(f.v[25+i],f.v[27+i])-.1)/.5));return two(one(0),one(1),0,hid,hp,[len.th,len.sh],PI)};
  const tf=(l,r,S,H)=>Q.qi(frame(V.sub(l,r),V.sub(S,H))),low=a=>a.reduce((x,y)=>y.c<x.c?y:x);
  const upOf=()=>fr.map((f,t)=>{const n=V.norm([S2[t][0]-H2[t][0],S2[t][1]-H2[t][1],0]);return[13,14].reduce((s,k)=>s+clamp(((cx[t][k][0]-cx[t][k-2][0])*n[0]+(cx[t][k][1]-cx[t][k-2][1])*n[1])*zm/BL.ua,-1,1),0)/2});
  /* 体までの距離: いくつか試し、骨の長さと関節の範囲にいちばん無理のないものを選ぶ */
  up2=upOf();let Z=zm;{const st=Math.max(1,Math.floor(n/24)),ix=fr.map((_,t)=>t).filter(t=>t%st===0),cost=z=>{const a=ix.map(t=>{const H=[H2[t][0]*z,H2[t][1]*z,-z],S=low(trunk(t,H)),g=low(girdles(t,S.p,H));return S.c+g.c+Math.min(40,low(arms(t,g.a,tf(...g.a,S.p,H),H)).c)+Math.min(40,low(legs(t,g.b,tf(...g.b,S.p,H))).c)});return a.reduce((x,y)=>x+y,0)/a.length+(Math.log(z/zm)/.12)**2};
    let b=1e9;const k=[];for(let i=-6;i<=6;i++){const z=zm*1.03**i,v=cost(z);k.push([z,v]);if(v<b){b=v;Z=z}}if(o.debug)o.debug({zm,Z,k})}
  /* 体型と読み取りのくせに合わせる: 動画の中でいちばん長く写ったときの長さを、その骨の長さとみなす。
     こうしないと、いつも少し短めに読まれた骨が「ずっと傾いている」ことになってしまう */
  const fit=(k,a,lo,hi)=>{const m=qtl(a,.85)*Z;if(isFinite(m))len[k]=BL[k]*clamp(m,lo,hi)},qx=(i,j,f)=>fr.map((x,t)=>inn(x,i)&&inn(x,j)?d2(cx[t][i],cx[t][j])/f(t):NaN);
  const fits=()=>{len={...BL};const lt=fr.map((_,t)=>Lto(t)),ls=fr.map((_,t)=>Lsw(t));for(const k of['ua','fa','th','sh'])fit(k,BONES.filter(x=>x[0]===k).flatMap(([,i,j])=>qx(i,j,()=>BL[k])),LO,1.1);fit('to',S2.map((g,t)=>d2(g,H2[t])/lt[t]),LO,1.1);fit('sw',qx(11,12,t=>ls[t]),LO,1.15);fit('hw',qx(23,24,()=>BL.hw),.8,1.35)};fits();
  let ZT=fr.map(()=>Z),R0;
  for(let it=0;it<3;it++){const H=H2.map((g,t)=>[g[0]*ZT[t],g[1]*ZT[t],-ZT[t]]),S=sm(path(fr.map((f,t)=>trunk(t,H[t])),1.5).map(x=>x.p),2),W=path(fr.map((f,t)=>girdles(t,S[t],H[t])),1.2);
    const sp=[0,1].map(i=>sm(W.map(x=>x.a[i]),4)),hw=sm(W.map((x,t)=>{ // 腰骨の左右の傾き: 6度までは読み取りの揺れとみて、胴に直角に戻す
      const u=V.norm(V.sub(S[t],H[t])),h=V.mul(V.sub(x.b[0],x.b[1]),.5),l=V.len(h)||1,c=V.dot(h,u)/l,k=Math.sign(c)*Math.max(0,Math.abs(c)-.1);return V.mul(V.norm(V.add(h,V.mul(u,(k-c)*l))),l)}),2),hp=[1,-1].map(q=>hw.map((h,t)=>V.add(H[t],V.mul(h,q)))),A=path(fr.map((f,t)=>arms(t,[sp[0][t],sp[1][t]],tf(sp[0][t],sp[1][t],S[t],H[t]),H[t])),2),G=path(fr.map((f,t)=>legs(t,[hp[0][t],hp[1][t]],tf(hp[0][t],hp[1][t],S[t],H[t]))),1.5);
    const ser=(P,k)=>[0,1].map(i=>sm(P.map(x=>x[k][i]),5));R0={H,S,sp,hp,E1:ser(A,'e'),W1:ser(A,'w'),K1:ser(G,'e'),A1:ser(G,'w')};if(it===2)break;up2=lowz(A.map(x=>[x.up]),fr,3).map(x=>x[0]);fits();
    // 足首が画面でほとんど動いていなければ、床に立っているとみて、足までの距離を一定にする(体の前後の移動がわかる)
    const an=[0,1].filter(i=>{const q=cx.map(x=>x[27+i]),r=k=>qtl(q.map(x=>x[k]),.92)-qtl(q.map(x=>x[k]),.08);return fr.filter(f=>inn(f,27+i)&&inn(f,25+i)).length>n*.8&&r(0)*Z<.05&&r(1)*Z<.05});
    if(an.length&&kind!=='hang'){const da=fr.map((f,t)=>an.reduce((s,i)=>s-R0.A1[i][t][2],0)/an.length),m=qtl(da,.5),dv=lowz(da.map(x=>[x-m]),fr,1.5);ZT=ZT.map((z,t)=>z-clamp(dv[t][0],-.3,.3)*.8)}}
  const{H,S,sp,hp,E1,W1,K1,A1}=R0,out=fr.map(f=>({...f,p:f.p.map(x=>x.slice())}));
  out.gd={up:S.map((x,t)=>V.len(V.sub(x,H[t]))),ear:S.map((x,t)=>{const u=V.norm(V.sub(x,H[t])),D=-x[2],e=mid2(cx[t][7],cx[t][8]);return V.dot(V.sub([e[0]*D,e[1]*D,x[2]],x),V.norm([u[0],u[1],0]))}),w:sp[0].map((x,t)=>V.len(V.sub(x,sp[1][t]))),k:sp[0].map((x,t)=>{const d=V.sub(x,sp[1][t]);return ss((Math.hypot(d[0],d[1])/(V.len(d)||1)-.6)/.3)})};
  const part=a=>a.reduce((s,x)=>s+(x>.5),0)/a.length;out.out=Math.max(...OUT.map(part));out.hid=Math.max(...HID.map(part)); // ひじが画面の外・体の陰にあったコマの割合
  fr.forEach((f,t)=>{const P=out[t].p;for(const i of[0,1]){const mv=(k,b,q)=>P[k]=V.add(q,V.mul(V.sub(f.p[k],f.p[b]),c));P[11+i]=sp[i][t];P[13+i]=E1[i][t];P[15+i]=W1[i][t];P[23+i]=hp[i][t];P[25+i]=K1[i][t];P[27+i]=A1[i][t];mv(17+i,15+i,W1[i][t]);mv(19+i,15+i,W1[i][t]);mv(29+i,27+i,A1[i][t]);mv(31+i,27+i,A1[i][t])}
    const z0=(f.p[7][2]+f.p[8][2])/2;for(const k of[0,7,8]){const D1=-S[t][2]-(f.p[k][2]-z0)*c;P[k]=[cx[t][k][0]*D1,cx[t][k][1]*D1,-D1]}});
  return out}
const mid2=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function lowz(a,fr,cut){const n=a.length,run=(x,rev)=>{const o=new Array(n);let y=null;for(let j=0;j<n;j++){const i=rev?n-1-j:j,p=rev?i+1:i-1;if(!y)y=x[i].slice();else{const k=1-Math.exp(-2*Math.PI*cut*Math.max(.01,Math.abs(fr[i].t-fr[p].t)));y=y.map((v,c)=>v+k*(x[i][c]-v))}o[i]=y}return o};const p=run(run(a),1),q=run(run(a,1));return p.map((v,i)=>v.map((x,c)=>(x+q[i][c])/2))} // 時間遅れのない低域フィルタ
/* 読み取りが壊れたコマ(左右が半分だけ入れ替わる、胴がつぶれるなど)を見つけ、前後のコマからつなぐ。
   肩と腰の4点が、その前後1秒ほどの中央値から大きく外れたコマを「壊れた」とみなす */
function mend(fr){const n=fr.length;if(n<8||!fr[0].s)return fr;const Q4=[11,12,23,24],med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]},M=fr.map((f,t)=>{const w=fr.filter(g=>Math.abs(g.t-f.t)<.6);return Q4.map(k=>[0,1].map(c=>med(w.map(g=>g.s[k][c]))))}),T=med(M.map(m=>Math.hypot(m[0][0]-m[1][0],m[0][1]-m[1][1])+Math.hypot(m[0][0]-m[2][0],m[0][1]-m[2][1])))||.5;
  const ok=fr.map((f,t)=>Q4.every((k,i)=>Math.hypot(f.s[k][0]-M[t][i][0],f.s[k][1]-M[t][i][1])<.2*T)),good=fr.map((_,t)=>t).filter(t=>ok[t]);if(good.length<n*.4)return fr;
  bad=1-good.length/n;return fr.map((f,t)=>{if(ok[t])return f;const b=good.find(x=>x>t),a=good.filter(x=>x<t).pop();if(a===undefined||b===undefined){const g=fr[a??b];return{...g,t:f.t}}const w=(f.t-fr[a].t)/(fr[b].t-fr[a].t),l=(x,y)=>x.map((q,i)=>Array.isArray(q)?l(q,y[i]):q*(1-w)+y[i]*w);return{...f,p:l(fr[a].p,fr[b].p),s:l(fr[a].s,fr[b].s),v:l(fr[a].v,fr[b].v)}})}
let bad=0;
// 画面上の点の飛び(1コマだけ外れた値)を前後の中央値に戻し、軽くならす
function clean(fr){const n=fr.length;if(n<5||!fr[0].s)return fr;const out=fr.map(f=>({...f,s:f.s.map(x=>x.slice()),p:f.p.map(x=>x.slice())}));for(let k=0;k<33;k++)for(const[key,cs]of[['s',[0,1]],['p',[0,1,2]]])for(const c of cs)for(let t=0;t<n;t++){const w=[];for(let j=Math.max(0,t-2);j<=Math.min(n-1,t+2);j++)w.push(fr[j][key][k][c]);const m=w.sort((a,b)=>a-b)[w.length>>1];if(Math.abs(fr[t][key][k][c]-m)>.04)out[t][key][k][c]=m}
  for(let k=0;k<33;k++){const a=lowz(out.map(f=>f.s[k]),fr,5),z=lowz(out.map(f=>f.p[k]),fr,3);out.forEach((f,t)=>{f.s[k]=a[t];f.p[k]=z[t]})}return out}
/* 写っていない部分: 半分より多くのコマで見えない関節は、測った値として使わない */
const med=a=>a.sort((x,y)=>x-y)[a.length>>1]||0,seen=(fr,ids)=>Math.max(...ids.map(i=>med(fr.map(f=>f.s&&(f.s[i][1]>1.02||f.s[i][1]<-.02||f.s[i][0]>1.02||f.s[i][0]<-.02)?0:f.v[i]))));
function hideLegs(fr){return fr.map(f=>{const p=f.p.slice(),v=f.v.slice(),l=V.sub(p[11],p[12]),fw=V.norm(V.cross([l[0],0,l[2]],[0,1,0]));
  for(const i of[0,1]){const h=p[23+i],k=V.add(h,[0,-.42,0]),a=V.add(h,[0,-.84,0]);p[25+i]=k;p[27+i]=a;p[29+i]=V.add(a,V.add([0,-.06,0],V.mul(fw,-.05)));p[31+i]=V.add(a,V.add([0,-.06,0],V.mul(fw,.15)));for(const j of[25,27,29,31])v[j+i]=.9}return{...f,p,v}})}
function heading(k){let x=0,z=0;for(const[,p]of k){const f=Q.qr(p.pelQ,[0,0,1]);x+=f[0];z+=f[2]}const a=Math.atan2(x,-z)/D;return Math.abs(a)<50?'back':Math.abs(a)>130?'front':a>0?'side':'sideL'} // 撮った向き
/* 撮ったときのカメラを、モデルの世界に置き直す。p: カメラの位置, q: 画面の中心にくる点, h: q の所で画面の上端までの高さ[m], a: 縦横比 */
function filmed(k,fr,yaw,A){const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]},r=Q.qa([0,1,0],yaw),P=[],T=[];let zs=[];k.forEach(([,p],t)=>{if(t%5)return;const g=rig.pose(p),w=mid(g.at('femur_L',rest.femur_L).slice(),g.at('femur_R',rest.femur_R).slice()),h=mid(fr[t].p[23],fr[t].p[24]),z=-h[2];zs.push(z);P.push(V.add(w,Q.qr(r,V.mul(h,-1))));T.push(V.add(w,Q.qr(r,V.sub([0,0,-z],h))))});
  const m=a=>[0,1,2].map(i=>+med(a.map(x=>x[i])).toFixed(3));return{p:m(P),q:m(T),h:+(med(zs)*.5/(F*Math.max(A,1))).toFixed(3),a:+A.toFixed(3)}}
function toClip(d,o){fixed=bad=0;const flat=o.image!==false&&!!d.frames[0].s;let fr=fixFacing(d.frames,o.facing);if(flat)fr=lift({...d,frames:clean(mend(fr))},o);
  const legs=!d.frames[0].s||seen(d.frames,[25,26,27,28])>.5,arms=!d.frames[0].s||seen(d.frames,[15,16])>.4,inside=flat&&[0,1].some(i=>d.frames.filter(f=>Math.max(f.s[25+i][1],f.s[27+i][1])<.97&&Math.max(f.s[23][1],f.s[24][1])<.88).length>d.frames.length*.6),{gd,out,hid}=fr;
  if(!legs&&!inside)fr=hideLegs(fr); // 腰・膝・足首のどれかが画面の端より外なら、立ち姿にする。画面の中で陰に隠れているだけ(座った姿勢など)なら、推定した形を使う
  const{image,cut,raw,kind,debug,...info}=o,k=girdle(unwrapTrack(poses(flat?fr:smooth(fr,cut||6))),gd,fr),dir=heading(k),un=[...(legs?[]:['femur','tibia','foot','bic_fem','semiten','semimem']),...(arms?[]:['ulna','rad','hand'])];
  if(kind==='hang')for(const[,p]of k)p.anchor='hands';const yaw=raw?0:front(k);if(!raw)faceFront(k,yaw);
  return{...info,dir,fixed,bad:+bad.toFixed(2),...(out===undefined?{}:{out:+out.toFixed(2),hid:+hid.toFixed(2)}),...(un.length?{unseen:un}:{}),...(!legs&&inside?{legs:'guess'}:{}),...(flat&&!raw?{look:filmed(k,fr,yaw,d.aspect||1)}:{}),smooth:false,keys:rnd(k)}}
return{toClip,poses,smooth,lift,clean,mend,fixFacing,L}};
if(typeof module!=='undefined'&&module.exports)module.exports=make;else root.CAPTURE=make;
})(typeof self!=='undefined'?self:this);
