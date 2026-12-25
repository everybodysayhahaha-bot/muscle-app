/* 骨格の運動学。ページと Node (動画の取り込み) の両方で使う。
   座標: x=左+, y=上+, z=前+ [m]。角度は度。+x回り=前屈, +z回り=右へ側屈, +y回り=左へ回旋
   ポーズ: { pel:[前傾,側屈,回旋], lum, tho, neck:[前屈,側屈,回旋],
            L|R:{ sh:[挙上,面(0=横,90=前,-90=後),内旋], gd:[すくめ,前へ出す], gp:肩甲帯の計算に使う面(腕が真上に近いと面の角度が決まらないので、頭の上へ押す種目で指定), el, pr, wr, hip:[屈曲,外転,内旋], kn, an,
                  ik:{p:[胸郭基準の手首位置], pole:[肘の向き], ir:腕が伸びたときの内旋, ip:その内旋を決めた面(真上の近くでは、面が変わったぶん内旋も変える)} }, anchor:'feet'|'hands'|'chest', at:[x,y,z] } */
(function (root) {
const D = Math.PI / 180;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(...a), norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// 四元数 [x,y,z,w]
const qa=(ax,deg)=>{const h=deg*D/2,s=Math.sin(h);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(h)]};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qi=q=>[-q[0],-q[1],-q[2],q[3]];
const qr=(q,v)=>{const t=mul(cross(q,v),2);return add(add(v,mul(t,q[3])),cross(q,t))};
const qft=(a,b)=>{const c=cross(a,b),w=1+dot(a,b);if(w<1e-6)return[0,0,1,0];const n=Math.hypot(...c,w);return[c[0]/n,c[1]/n,c[2]/n,w/n]};
const qbasis=(x,y,z)=>{ // 列ベクトル→四元数
  const m=[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],t=m[0]+m[4]+m[8];let q;
  if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}
  else if(m[0]>m[4]&&m[0]>m[8]){const s=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}
  else if(m[4]>m[8]){const s=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}
  else{const s=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}
  return q};
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],DOWN=[0,-1,0];
const eul=(f,s,r)=>qm(qa(Y,r),qm(qa(X,f),qa(Z,s)));
const uneul=q=>{const f=qr(q,Z),u=qr(q,Y),x=qr(q,X);return[Math.asin(Math.max(-1,Math.min(1,-f[1])))/D,Math.atan2(x[1],u[1])/D,Math.atan2(f[0],f[2])/D]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), ss=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const nz=w=>{const s=w.reduce((a,b)=>a+b);return w.map(x=>x/s)};
// 背骨の各高さへの配分 (下から上へ)。可動域の文献値の傾向に合わせたおおよその比
const DIST={
 lum:{n:5,f:nz([26,24,20,16,14]),s:nz([8,20,25,25,22]),r:nz([1,1,1,1,1])},
 tho:{n:12,f:nz([20,14,12,8,7,6,6,5,5,5,6,6]),s:nz([12,12,10,8,8,8,7,7,7,7,7,7]),r:nz([3,4,7,9,10,10,10,10,10,10,9,8])},
 neck:{n:8,f:nz([10,14,16,14,10,8,8,20]),s:nz([10,14,16,16,14,12,6,12]),r:nz([5,7,8,8,8,7,52,5])}};

function Rig(meta){
  const J=meta.joints,B=meta.bones,I={};B.forEach((b,i)=>I[b]=i);
  const spine=meta.spine,E=meta.ellipsoid,sg={L:1,R:-1};
  const Q=B.map(()=>[0,0,0,1]),P=B.map(()=>[0,0,0]),out=new Float32Array(B.length*16);
  const at=(b,p)=>add(qr(Q[I[b]],sub(p,J[b])),P[I[b]]); // 静止位置 p が骨 b とともに動いた先
  const set=(b,parent,q)=>{const pp=at(parent,J[b]);Q[I[b]]=q;P[I[b]]=pp};
  const g=p=>Math.hypot((p[0]-E.c[0])/E.r[0],(p[1]-E.c[1])/E.r[1],(p[2]-E.c[2])/E.r[2]);
  const k={};
  for(const s of['L','R']){
    const S=J['hum_'+s],e=J['ulna_'+s],w=J['hand_'+s],ts=J['ts_'+s],ai=J['ai_'+s],ac=J['scap_'+s];
    const rd=norm(sub(e,S));let ax=norm(J['elax_'+s]);const fr=sub(w,e);
    if(qr(qa(ax,60),norm(fr))[2]<0)ax=mul(ax,-1);     // 曲げると前へ動く向き
    let n=norm(cross(sub(ac,ts),sub(ai,ts)));if(n[2]>0)n=mul(n,-1); // 肩甲骨面の法線(後ろ向き)
    k[s]={S,e,w,rd,ax,fr,l1:len(sub(e,S)),l2:len(fr),q0i:qi(qft(DOWN,rd)),ts,ai,ac,gt:g(ts),ga:g(ai),n,
      pro:norm(sub(J['ulnadist_'+s],J['radhead_'+s]))};
  }
  const dir=(s,e,p)=>[sg[s]*Math.cos(p*D)*Math.sin(e*D),-Math.cos(e*D),Math.sin(p*D)*Math.sin(e*D)];
  const humQ=(s,e,p,a)=>qm(qm(qft(DOWN,dir(s,Math.min(e,179),p)),qa(Y,-sg[s]*a)),k[s].q0i);
  /* 肩甲帯: 腕の挙上に応じた鎖骨・肩甲骨の動き(肩甲上腕リズム)。
     肩甲骨は「内側縁と下角が胸郭の楕円面から離れない」条件で向きを解く */
  function girdle(s,arm){
    const c=k[s],e=arm.sh?arm.sh[0]:0,p=arm.gp??(arm.sh?arm.sh[1]:0),gd=arm.gd||[0,0],r=ss((e-10)/150);
    const fwd=Math.sin(p*D)*Math.sin(Math.min(e,90)*D);
    const el=15*r+gd[0],pr=-24*r*(1-.5*Math.max(0,fwd))+(fwd>0?13*fwd*(1-.6*r):20*fwd)+gd[1];
    const qc=qm(qa(Y,-sg[s]*pr),qa(Z,sg[s]*el));
    const AC=add(qr(qc,sub(c.ac,J['clav_'+s])),J['clav_'+s]);
    const up=50*r+gd[0]*.35+(gd[1]>0?gd[1]*.5:gd[1]*.35);
    const qu=qa(c.n,-sg[s]*up);
    let a=0,b=0;
    const q=(a,b)=>qm(qa(Y,-sg[s]*a),qm(qa(X,b),qu));
    const f=(a,b)=>{const z=q(a,b);return[g(add(AC,qr(z,sub(c.ts,c.ac))))-c.gt,g(add(AC,qr(z,sub(c.ai,c.ac))))-c.ga]};
    for(let i=0;i<8;i++){
      const y=f(a,b),h=.5,ya=f(a+h,b),yb=f(a,b+h);
      const m=[(ya[0]-y[0])/h,(yb[0]-y[0])/h,(ya[1]-y[1])/h,(yb[1]-y[1])/h];
      // 減衰つき最小二乗 (急に跳ねないように)
      const l=2e-6,A=m[0]*m[0]+m[2]*m[2]+l,Bm=m[0]*m[1]+m[2]*m[3],C=m[1]*m[1]+m[3]*m[3]+l,u=-(m[0]*y[0]+m[2]*y[1]),v=-(m[1]*y[0]+m[3]*y[1]),d=A*C-Bm*Bm;
      a=clamp(a+clamp((u*C-v*Bm)/d,-8,8),-45,45);b=clamp(b+clamp((A*v-Bm*u)/d,-8,8),-35,35);
    }
    const qs=q(a,b);
    return{qc,AC,qs,GH:add(AC,qr(qs,sub(c.S,c.ac)))};
  }
  /* 胸郭基準の 肩→肘→手首 の向きから、挙上・面・内旋・肘を逆算 */
  function armFrom(s,ud,fd,prev,soft,turnAt){
    const c=k[s];ud=norm(ud);fd=norm(fd);
    const e=Math.acos(clamp(-ud[1],-1,1))/D;let p=Math.atan2(ud[2],sg[s]*ud[0])/D;
    if(p<-135)p+=360; if(e<4&&prev)p=prev.sh[1];
    const want=Math.acos(clamp(dot(ud,fd),-1,1));let el=0,best=9;
    for(let t=-10;t<=150;t+=1){const v=Math.acos(clamp(dot(c.rd,qr(qa(c.ax,t),norm(c.fr))),-1,1)),d=Math.abs(v-want);if(d<best-1e-9){best=d;el=t}}
    const q=humQ(s,e,p,0),f0=qr(qm(q,qa(c.ax,el)),norm(c.fr));
    const pf=norm(sub(f0,mul(ud,dot(f0,ud)))),pt=norm(sub(fd,mul(ud,dot(fd,ud))));
    let a=Math.atan2(dot(cross(pf,pt),ud),dot(pf,pt))/D*sg[s];   // ud まわり。下向き軸で正=左腕は内旋
    if(soft!==undefined){const z=ss((want/D-12)/22);a=a*z+(turnAt===undefined?soft:soft+p-turnAt)*(1-z)} // IK: 伸びきる手前で、なめらかに決めた値(ik.ir)へ
    else if(want<14*D)a=prev?prev.sh[2]:0;                           // 肘が伸びきると内旋は決められない
    return{sh:[e,p,a],el};
  }
  function solveIK(s,arm){
    const c=k[s],t=arm.ik;let r={...arm,sh:arm.sh||[30,40,0],el:arm.el||20};
    for(let i=0;i<7;i++){
      const G=girdle(s,r).GH,d=sub(t.p,G),l=clamp(len(d),.05,(c.l1+c.l2)*.998),u=norm(d);
      const ca=clamp((c.l1*c.l1+l*l-c.l2*c.l2)/(2*c.l1*l),-1,1),po=norm(sub(t.pole,mul(u,dot(t.pole,u))));
      const e=add(mul(u,ca*c.l1),mul(po,Math.sqrt(1-ca*ca)*c.l1));
      r={...r,...armFrom(s,e,sub(mul(u,l),e),r,t.ir||0,t.ip)};
    }
    return r;
  }
  function pose(p){
    const v=(k,d=[0,0,0])=>p[k]||d;
    Q[0]=p.pelQ||eul(...v('pel'));P[0]=J.pelvis.slice();
    let i=1;
    for(const seg of['lum','tho','neck']){const a=v(seg),w=DIST[seg];
      for(let j=0;j<w.n;j++,i++)set(spine[i],spine[i-1],qm(Q[i-1],eul(a[0]*w.f[j],a[1]*w.s[j],a[2]*w.r[j])))}
    const TQ=Q[I.T6],used={};
    for(const s of['L','R']){
      const a=p[s]||{},h=a.hip||[0,0,0],qh=qm(Q[0],qm(qa(Z,sg[s]*h[1]),qm(qa(X,-h[0]),qa(Y,-sg[s]*h[2]))));
      set('femur_'+s,'pelvis',qh);const qk=qm(qh,qa(X,a.kn||0));
      set('tibia_'+s,'femur_'+s,qk);set('foot_'+s,'tibia_'+s,qm(qk,qa(X,-(a.an||0))));
    }
    // 接地 / ぶら下がりの位置合わせ。足で立つときは、腕より先に全体の位置が決まる
    let o=[0,0,0];
    if(p.anchor==='chest')o=sub(p.at,P[I.T6]);                     // 胸(T6)の位置を直接決める(懸垂。棒は ik.hold で握り続ける)
    else if(p.anchor!=='hands'){const f=['L','R'].flatMap(s=>[at('foot_'+s,J['heel_'+s]),at('foot_'+s,J['toe_'+s])]);
      const m=mul(add(at('foot_L',J.foot_L),at('foot_R',J.foot_R)),.5),r=mul(add(J.foot_L,J.foot_R),.5);
      o=[r[0]-m[0],-Math.min(...f.map(q=>q[1])),r[2]-m[2]];if(p.at)o=add(o,p.at)}
    const place=(s,a)=>{used[s]=a;
      const G=girdle(s,a),sh=a.sh||[J0(s).e,J0(s).p,0];
      set('clav_'+s,'T6',qm(TQ,G.qc));
      set('scap_'+s,'clav_'+s,qm(TQ,G.qs));
      set('hum_'+s,'scap_'+s,qm(TQ,humQ(s,...sh)));
      const qe=qm(Q[I['hum_'+s]],qa(k[s].ax,a.el||0));
      set('ulna_'+s,'hum_'+s,qe);
      forearm(s,a)};
    const forearm=(s,a)=>{const qe=Q[I['ulna_'+s]],qp=qm(qe,qa(k[s].pro,sg[s]*(a.pr||0)));
      Q[I['rad_'+s]]=qp;P[I['rad_'+s]]=add(at('ulna_'+s,J['radhead_'+s]),qr(qp,sub(J['rad_'+s],J['radhead_'+s])));
      set('hand_'+s,'rad_'+s,qm(qp,qa(X,-(a.wr||0))))};
    // ax: 握る棒の向き(左手の小指→親指と逆の軸、世界座標)。こぶしが棒に沿うように前腕の回内を決める
    const turn=(s,a)=>{const t=a.ax||a.ik&&a.ik.ax;if(!t)return;const n=qr(Q[I['ulna_'+s]],k[s].pro),flat=v=>norm(sub(v,mul(n,dot(v,n)))),x=flat(qr(Q[I['hand_'+s]],X)),y=flat(s==='L'?t:[t[0],-t[1],-t[2]]);
      let q=(a.pr||0)+sg[s]*Math.atan2(dot(cross(x,y),n),dot(x,y))/D;while(q<-105)q+=360;while(q>255)q-=360;a.pr=clamp(q,-10,160);forearm(s,a)};
    for(const s of['L','R']){const a=p[s]||{},t=a.ik;
      if(!t){const b={...a};place(s,b);turn(s,b);continue}
      if(!t.hold){const b=solveIK(s,a);place(s,b);turn(s,b);continue}
      // hold: 床からの座標 p を握り続ける(バーや台は動かない)。手首の位置は握る点から逆算する
      const iq=qi(TQ),g=add(qr(iq,sub(sub(t.p,o),P[I.T6])),J.T6),pole=qr(iq,t.pole);let w=g.slice(); // 胸郭の座標に直して解く
      for(let i=0;i<8;i++){const b=solveIK(s,{...a,ik:{...t,p:w,pole}});place(s,b);turn(s,b);const h=add(qr(iq,sub(at('hand_'+s,J['grip_'+s]),P[I.T6])),J.T6);if(i<7)w=add(w,mul(sub(g,h),i<3?1:.7))}
    }
    if(p.anchor==='hands'){const m=mul(add(at('hand_L',J.grip_L),at('hand_R',J.grip_R)),.5);o=sub(p.at||[0,2.05,.1],m)}
    for(let b=0;b<B.length;b++){P[b]=add(P[b],o);
      const[x,y,z,w]=Q[b],j=J[B[b]],t=sub(P[b],qr(Q[b],j)),m=b*16;
      out[m]=1-2*(y*y+z*z);out[m+1]=2*(x*y+z*w);out[m+2]=2*(x*z-y*w);out[m+3]=0;
      out[m+4]=2*(x*y-z*w);out[m+5]=1-2*(x*x+z*z);out[m+6]=2*(y*z+x*w);out[m+7]=0;
      out[m+8]=2*(x*z+y*w);out[m+9]=2*(y*z-x*w);out[m+10]=1-2*(x*x+y*y);out[m+11]=0;
      out[m+12]=t[0];out[m+13]=t[1];out[m+14]=t[2];out[m+15]=1}
    return{m:out,used,at,Q,P};
  }
  const J0=s=>{const r=k[s].rd;return{e:Math.acos(-r[1])/D,p:Math.atan2(r[2],sg[s]*r[0])/D}};
  return{pose,armFrom,girdle,joints:J,k,rest:J0,Q,I,at};
}

/* 数値の入れ子(ポーズ)の線形補間。片方にしかない値は 0 とみなす */
function mix(a,b,t){
  if(typeof a==='number'||typeof b==='number')return(a||0)*(1-t)+(b||0)*t;
  if(Array.isArray(a)||Array.isArray(b)){const n=Math.max(a?a.length:0,b?b.length:0);return Array.from({length:n},(_,i)=>mix(a&&a[i],b&&b[i],t))}
  if(typeof a==='string'||typeof b==='string')return a||b;
  const o={};for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})]))o[k]=mix(a&&a[k],b&&b[k],t);return o}
const ease=t=>t*t*(3-2*t);
/* キーフレーム [[秒,ポーズ],...] から時刻 t のポーズ */
function sample(keys,t,smooth=true){
  if(t<=keys[0][0])return keys[0][1];
  let lo=0,hi=keys.length-1;if(t>=keys[hi][0])return keys[hi][1];
  while(hi-lo>1){const m=(lo+hi)>>1;keys[m][0]<=t?lo=m:hi=m}
  const u=(t-keys[lo][0])/(keys[hi][0]-keys[lo][0]);return mix(keys[lo][1],keys[hi][1],smooth&&!keys.lin?ease(u):u)}
/* 上腕二頭筋のように、肩の骨の丸みに沿って回り込む腱の長さ。M: 骨ごとの行列, S/H: 肩甲骨と上腕骨の番号, piv: 関節の中心(静止位置)
   pts: 腱の中心線の点 [位置, 回り込みの割合 w]。w=0 は肩甲骨に、w=1 は上腕骨に付いて動き、あいだは関節のまわりに少しずつ回る */
function wound(M,S,H,piv,pts){
  const col=b=>{const o=b*16;return qbasis([M[o],M[o+1],M[o+2]],[M[o+4],M[o+5],M[o+6]],[M[o+8],M[o+9],M[o+10]])},at=(b,p)=>{const o=b*16;return[0,1,2].map(k=>M[o+k]*p[0]+M[o+4+k]*p[1]+M[o+8+k]*p[2]+M[o+12+k])};
  let q=qm(col(H),qi(col(S)));if(q[3]<0)q=q.map(x=>-x);const c=at(H,piv),a=Math.acos(Math.min(1,q[3])),n=norm(q.slice(0,3));let l=0,b=null;
  for(const[p,w]of pts){const h=a*w,s=Math.sin(h),x=add(c,qr([n[0]*s,n[1]*s,n[2]*s,Math.cos(h)],sub(at(S,p),c)));if(b)l+=len(sub(x,b));b=x}
  return l}
const api={Rig,mix,sample,wound,q:{qa,qm,qi,qr,qft,qbasis,eul,uneul},v:{add,sub,mul,dot,cross,len,norm}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RIG=api;
})(typeof self!=='undefined'?self:this);
