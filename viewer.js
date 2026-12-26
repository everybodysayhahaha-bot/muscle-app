{
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z);
// 筋肉の働き(部位を押したときの説明)
const INFO={trap_up:'首の後ろから鎖骨・肩甲骨へ。肩をすくめ、肩甲骨を上へ回します。',trap_mid:'背骨から肩甲骨へ横に走り、肩甲骨を背骨へ寄せます。',trap_low:'胸椎から肩甲骨へ斜めに上がり、肩甲骨を引き下げながら上へ回します。',
lat:'背中の下半分から上腕骨へ集まる、体で最も広い筋肉。腕を下へ、後ろへ引きます。',delt_a:'腕を前へ上げます。',delt_m:'腕を横へ上げます。',delt_p:'腕を後ろへ引き、外へひねります。',
rhomb_maj:'胸椎から肩甲骨の内側縁へ。肩甲骨を寄せ、下へ回します。',rhomb_min:'大菱形筋のすぐ上にあり、肩甲骨を寄せて引き上げます。',levator:'首の横から肩甲骨の上角へ。肩甲骨を引き上げます。肩こりを感じやすい場所です。',
supra:'腱板の一つ。腕を横へ上げ始めるときに働き、上腕骨の頭を安定させます。',infra:'腱板の一つ。腕を外へひねります。',teres_min:'腱板の一つ。腕を外へひねります。',teres_maj:'肩甲骨の下角から上腕骨へ。広背筋と一緒に腕を引きます。',subscap:'腱板の一つ。肩甲骨の裏側にあり、腕を内へひねります。',
serr_ant:'肋骨から肩甲骨の内側縁へ。肩甲骨を前へ出し、上へ回します。',serr_ps:'上位の肋骨につき、息を吸う動きを助けるとされます。',serr_pi:'下位の肋骨につき、肋骨を引き下げるとされます。',splen_cap:'頭を後ろへ反らし、同じ側へ回します。',splen_cerv:'首を後ろへ反らし、同じ側へ回します。',
iliocost:'脊柱起立筋の外側の列。背骨を反らし、横へ倒します。',longiss:'脊柱起立筋の中央の列で、最も長い部分。背骨を反らします。',longiss_cap:'頭を後ろへ反らし、同じ側へ回します。',spinalis:'脊柱起立筋の最も内側の列。背骨を反らします。',
semi_cap:'後頭部の下にある太い筋肉。頭を後ろへ反らします。',semi:'背骨を反らし、反対側へひねります。',multifid:'背骨のすぐ脇にあり、椎骨どうしを安定させます。腰で特に厚くなります。',ql:'骨盤と腰椎・第12肋骨をつなぎ、体を横へ倒します。',subocc:'頭と首の境目で、頭の細かな傾きを調整します。',
glut_max:'お尻の最も大きな筋肉。股関節を伸ばし、立ち上がる力を出します。',glut_med:'片脚立ちのときに骨盤を水平に保ちます。',glut_min:'中殿筋の深層で、股関節を外へ開きます。',pirif:'仙骨から大腿骨へ。股関節を外へひねります。',
bic_fem:'ハムストリングスの外側。膝を曲げ、股関節を伸ばします。',semiten:'ハムストリングスの内側。膝を曲げ、股関節を伸ばします。',semimem:'半腱様筋の深層。膝を曲げ、股関節を伸ばします。',tri:'ひじを伸ばします。長頭・外側頭・内側頭の3つに分かれています。',tri_lo:'上腕三頭筋の内側寄りの頭。肩甲骨から始まって肩をまたぐので、腕を頭の上へ上げると伸びます。',tri_la:'上腕三頭筋の外側の頭。ひじを伸ばします。上腕骨から始まるので、肩の角度では長さが変わりません。',tri_me:'上腕三頭筋の深い所にある頭。ひじを伸ばします。',bic:'力こぶの筋肉。肘を曲げ、手のひらを上へ向けます。長頭と短頭の2つに分かれています。',bic_l:'上腕二頭筋の外側の頭。腱が肩の骨の上を回り込むので、腕を体の後ろへ引くと伸び、前へ上げるとゆるみます。',bic_s:'上腕二頭筋の内側の頭。肩甲骨の前の突起(烏口突起)から始まり、長頭と合わさって前腕の橈骨につきます。',brach:'上腕二頭筋の深層で、肘を曲げます。肩をまたがないので、肩の角度では長さが変わりません。',brachrad:'上腕の外側から手首の親指側へ。肘を曲げます。手のひらを内や下へ向けると、よく働きます。',coraco:'肩甲骨の前の突起から上腕骨へ。腕を前へ上げ、体へ寄せます。',pron_t:'肘の内側から橈骨へ。手のひらを下へ向け、肘を曲げるのを少し助けます。',
psoas:'腰椎から大腿骨へ。脚を持ち上げます。',pec_c:'大胸筋のうち、鎖骨から始まる上の部分。腕を前へ上げるときや、頭の上へ押し上げるときにも働きます。',pec_s:'大胸筋のうち、胸骨と肋骨から始まる部分。腕を前へ寄せ、内へひねります。',ext_obl:'体を横へ倒し、反対側へひねります。',rect_abd:'体を前へ曲げます。',scm:'頭を反対側へ回し、横へ倒します。'};
const DEPTH={'表層':3,'中層':2,'深層':1,'殿部・脚':1,'腕':1,'体の前側':1};
const LAY=[['split','左右で見比べ'],['3','表層まで'],['2','中層まで'],['1','深層だけ'],['0','骨格だけ']];
const CAM={back:['後ろ',0,1.22,-1],quarter:['斜め',-.72,1.34,-.8],side:['横',-1,1.2,-.02],front:['前',0,1.22,1],sideL:['',1,1.2,-.02],film:['動画']};
const{SRC,PARTS,TYPES,TOOLS,EX}=DATA;
let mode='split',front=false,autoF=false,tint='len',part='all',tool='',dimOn=true,cur=null,sel=null,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,t=0,rig,meshes=[],clips=[],pick,dirty=true;
let store={};try{store=JSON.parse(localStorage.getItem('sebone')||'{}')}catch{}
const save=()=>{try{localStorage.setItem('sebone',JSON.stringify({mode,tint,part,tool,id:cur&&cur.id,inside:!!store.inside}))}catch{}};
if(LAY.some(l=>l[0]===store.mode))mode=store.mode;if(['len','emg','off'].includes(store.tint))tint=store.tint;if(PARTS.some(p=>p.k===store.part&&!p.sub))part=store.part;if(TOOLS.includes(store.tool))tool=store.tool;

const canvas=$('c'),gl=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
gl.outputEncoding=THREE.sRGBEncoding;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=.92;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.03,20),ctl=new THREE.OrbitControls(cam,canvas);
ctl.enableDamping=true;ctl.minDistance=.1;ctl.maxDistance=6;ctl.addEventListener('change',()=>dirty=true);
scene.add(new THREE.HemisphereLight(0xfff1ec,0x2a1828,.42));
const key=new THREE.DirectionalLight(0xfff4e6,1.75),rim=new THREE.DirectionalLight(0xa9c4ff,.75);scene.add(key,rim,key.target,rim.target);
const floor=new THREE.Mesh(new THREE.CircleGeometry(.62,64),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(.05,.02,.05,.55*(1.-smoothstep(.1,1.,d)));}'}));
floor.rotation.x=-Math.PI/2;scene.add(floor);
// 寝て行う動きのマット
const mat=new THREE.Mesh(new THREE.BoxGeometry(.74,.012,2.06),new THREE.MeshBasicMaterial({color:0x140e19}));mat.position.set(0,-.0075,-.24);mat.visible=false;scene.add(mat);
const bar=new THREE.Mesh(new THREE.CylinderGeometry(.0135,.0135,1.5,20),new THREE.MeshStandardMaterial({color:0xaab2bd,metalness:.7,roughness:.35}));bar.rotation.z=Math.PI/2;bar.visible=false;scene.add(bar);
// 器具: ダンベル・ベンチ・ケーブル・ラック。kit に書いた寸法[m]から組み立てる
const kit=new THREE.Group(),STEEL=bar.material,IRON=new THREE.MeshStandardMaterial({color:0x0e0f13,metalness:.35,roughness:.5}),PAD=new THREE.MeshStandardMaterial({color:0x0d0a13,roughness:.8});scene.add(kit);let bells=[],rope=null,tbar=null,dyn=[];
function setKit(m){kit.traverse(o=>o.geometry&&o.geometry.dispose());kit.clear();bells=[];dyn=[];rope=tbar=null;const k=m.kit||{},hs=k.hands||['L','R'];
  const put=(g,mat,p,to=kit)=>{const o=new THREE.Mesh(g,mat);o.position.set(...p);to.add(o);return o},box=(w,h,l,mat,p,to)=>put(new THREE.BoxGeometry(w,h,l),mat,p,to),rod=(a,l,mat,p,to,n=18)=>{const o=put(new THREE.CylinderGeometry(a,a,l,n),mat,p,to);o.rotation.z=Math.PI/2;return o};
  if(k.db)for(const s of hs){const o=new THREE.Group();o.matrixAutoUpdate=false;rod(.0135,.15,STEEL,[0,0,0],o);for(const x of[-1,1]){rod(k.db,k.db*1.25,IRON,[x*(.066+k.db*.62),0,0],o,6);rod(k.db*.8,k.db*1.25+.008,IRON,[x*(.066+k.db*.62),0,0],o,6)}kit.add(o);bells.push({o,b:'hand_'+s,g:'grip_'+s})}
  for(const b of k.pad||[]){const a=(b.tilt||0)*Math.PI/180,o=box(b.w||.29,b.h||.075,b.l,PAD,b.at);o.rotation.x=-a; // tilt: 頭側(z+)が上がる角度
    if(b.legs){for(const[x,z]of b.legs)for(const e of[-1,1]){const y=b.at[1]+(z-b.at[2])*Math.tan(a)-.05;box(.05,y,.05,IRON,[e*x,y/2,z]);box(.05,.035,.5,IRON,[e*x,.0175,z])}continue} // legs: 中央を空けて左右に立てる脚[x,z]
    if(b.post){for(const d of b.post){const z=b.at[2]+d,y=b.at[1]+d*Math.tan(a)-.02;box(.06,y,.06,IRON,[b.at[0],y/2,z])}continue} // post: 真ん中に立てる柱の位置(z)
    for(const e of[-1,1]){const z=b.at[2]+e*b.l*.38*Math.cos(a),y=b.at[1]+e*b.l*.38*Math.sin(a)-.035;if(y>.05){box(.05,y,.05,IRON,[b.at[0],y/2,z]);box(.42,.035,.05,IRON,[b.at[0],.0175,z])}}}
  // cable:[x,y,z,腕の長さ]。grip は先に付ける物: rope(既定) / bar / v
  if(k.cable){const[x,y,z,h=0]=k.cable,H=Math.max(2.15,y+.09);box(.09,H,.07,IRON,[x,H/2,z+h+.1]);box(.6,.05,.4,IRON,[x,.025,z+h+.12]);if(h)box(.06,.06,h+.1,IRON,[x,y+.075,z+h/2+.02]);rod(.045,.03,STEEL,[x,y,z+(h?0:.03)]);
    rope=[0,1,2].map(i=>put(new THREE.CylinderGeometry(i?.009:.004,i?.009:.004,1,8),i&&k.grip!=='v'?PAD:STEEL,[0,0,0]));rope.p=V(x,y,z);rope.g=k.grip;
    if(k.grip==='v')for(const s of hs){const o=new THREE.Group();o.matrixAutoUpdate=false;rod(.013,.13,STEEL,[0,0,0],o);kit.add(o);bells.push({o,b:'hand_'+s,g:'grip_'+s})}}
  for(const[x,y,z,a,l]of k.roll||[]){rod(a,l,PAD,[x,y,z],kit,28);box(.04,.04,Math.max(.05,(k.cable?k.cable[2]+k.cable[3]:z)-z),IRON,[x,y,(z+(k.cable?k.cable[2]+k.cable[3]:z))/2+.04])} // ももを押さえるパッド
  for(const b of k.plate||[]){const o=box(.46,.3,.03,IRON,b.at);o.rotation.x=(b.tilt||0)*Math.PI/180;box(.06,b.at[1],.05,IRON,[b.at[0],b.at[1]/2,b.at[2]+.04])} // 足を置く板
  // tbar:[支点の高さ, 支点のz, 握りから先の長さ, プレートの半径]。床の支点を中心に回る棒
  if(k.tbar){const[y,z,e,a,f=.045]=k.tbar;tbar=new THREE.Group();tbar.f=f;tbar.p=V(0,y,z);const L=2.05+e;rod(.0145,1,STEEL,[0,0,0],tbar);tbar.children[0].rotation.set(Math.PI/2,0,0);tbar.children[0].scale.y=L;tbar.children[0].position.z=L/2;tbar.children[0].userData.e=e;
    for(const[r,w,d,q]of[[a,.05,0,IRON],[a*.97,.05,.055,IRON],[.032,.16,.03,STEEL]]){const o=put(new THREE.CylinderGeometry(r,r,w,40),q,[0,0,0],tbar);o.rotation.x=Math.PI/2;o.userData.d=d}
    kit.add(tbar);box(.16,.05,.16,IRON,[0,.025,z]);if(!k.tee)for(const s of hs){const o=new THREE.Group();o.matrixAutoUpdate=false;rod(.013,.13,STEEL,[0,0,0],o);kit.add(o);bells.push({o,b:'hand_'+s,g:'grip_'+s})}}
  const unit=(a,mat)=>put(new THREE.CylinderGeometry(a,a,1,16),mat,[0,0,0]),grip=(s,r)=>V(...xf([{b:rig.I['hand_'+s],w:1,p:rig.joints['grip_'+s]}],r.m)),both=f=>{for(const s of['L','R'])f(s,s==='L'?1:-1)};
  // tee: 棒に横木を渡し、左右のハンドルを台の外側へ立ち上げる(数字は横木の半分の長さ)
  if(k.tee){const w=k.tee,c=unit(.017,STEEL),P={};both(s=>P[s]=[unit(.015,STEEL),unit(.013,STEEL)]);dyn.push(r=>{const G={};both(s=>G[s]=grip(s,r));const y=(G.L.y+G.R.y)/2+tbar.f,z=(G.L.z+G.R.z)/2;link(c,V(-w,y,z),V(w,y,z));both((s,e)=>{link(P[s][0],V(e*w,y,z),V(e*w,G[s].y,G[s].z));link(P[s][1],V(e*w,G[s].y,G[s].z),V(G[s].x-e*.07,G[s].y,G[s].z))})})}
  // lever: 上の支点からつり下がる左右の腕。引いたぶんだけ、おもりが上がる
  if(k.lever){const{p:[x,y,z],z0,stack:q}=k.lever,P={};both((s,e)=>{P[s]=[unit(.02,IRON),unit(.014,STEEL)];box(.07,.09,.09,IRON,[e*x,y,z])});rod(.024,x*2,STEEL,[0,y,z]);box(.07,.07,q-z+.05,IRON,[0,y+.05,(q+z)/2]);
    for(const e of[-1,1])box(.045,y+.1,.045,IRON,[e*.17,(y+.1)/2,q]);box(.46,.05,.5,IRON,[0,.025,q]);box(.36,.05,.06,IRON,[0,y+.08,q]);const st=new THREE.Group();kit.add(st);for(let i=0;i<11;i++)box(.27,.036,.13,STEEL,[0,.09+i*.041,q],i>5?st:kit);const cb=unit(.005,STEEL);
    dyn.push(r=>{let u=0;both((s,e)=>{const g=grip(s,r),E=V(e*x,g.y,g.z);link(P[s][0],V(e*x,y,z),E);link(P[s][1],E,V(g.x-e*.07,g.y,g.z));u+=Math.max(0,z0-g.z)/2});st.position.y=u*.8+.006;link(cb,V(0,y+.05,q),V(0,.54+st.position.y,q))})}
  if(k.beam){const[a,b]=k.beam;box(.07,.045,b-a,IRON,[0,.0225,(a+b)/2]);for(const z of[a,b])box(.44,.035,.05,IRON,[0,.0175,z])} // 床を通る梁
  // ez: 曲がったバー。握りは手の向きに合わせて傾き、その外側はまっすぐ(数字はプレートの半径)
  if(k.ez){const R=.0125,P=[0,1,2,3,4,5,6].map(()=>unit(R,STEEL)),J=[0,1,2,3,4,5].map(()=>put(new THREE.SphereGeometry(R,14,10),STEEL,[0,0,0])),W=[];both(()=>{const g=new THREE.Group();rod(k.ez,.03,IRON,[0,0,0],g,40);rod(.03,.075,STEEL,[0,0,0],g);kit.add(g);W.push(g)});
    dyn.push(r=>{const I=[],O=[],Q=[];both((s,e)=>{const G=grip(s,r),a=V(r.m[rig.I['hand_'+s]*16],r.m[rig.I['hand_'+s]*16+1],r.m[rig.I['hand_'+s]*16+2]).multiplyScalar(e);I.push(G.clone().addScaledVector(a,-.06));O.push(G.clone().addScaledVector(a,.06));Q.push(G)});
      const y=(Q[0].y+Q[1].y)/2,z=(Q[0].z+Q[1].z)/2,S=[1,-1].map((e,i)=>V(O[i].x+e*.07,y,z)),E=[1,-1].map((e,i)=>V(S[i].x+e*.2,y,z));link(P[0],I[0],I[1]);[0,1].forEach(i=>{link(P[1+i],I[i],O[i]);link(P[3+i],O[i],S[i]);link(P[5+i],S[i],E[i]);J[i*3].position.copy(I[i]);J[i*3+1].position.copy(O[i]);J[i*3+2].position.copy(S[i]);W[i].position.copy(S[i]).lerp(E[i],.55)})})}
  if(k.chest){const[y,z,h,q]=k.chest;box(.26,h,.07,PAD,[0,y,z+.035]);box(.05,.05,q-z,IRON,[0,y-.08,(q+z)/2+.03])} // 胸当て[高さ, 手前の面のz, 縦の長さ, 支柱のz]
  // press: 後ろの支点を中心に回る左右の腕の先に、前向きのハンドル。p は支点[横, 高さ, z]、stack はおもりのz、y0 は動き始めの手の高さ
  const pile=q=>{for(const e of[-1,1])box(.045,1.25,.045,IRON,[e*.17,.625,q]);box(.46,.05,.4,IRON,[0,.025,q]);box(.39,.05,.06,IRON,[0,1.25,q]);const st=new THREE.Group();kit.add(st);for(let i=0;i<11;i++)box(.27,.036,.13,STEEL,[0,.09+i*.041,q],i>5?st:kit);const cb=unit(.005,STEEL);return h=>{st.position.y=h+.006;link(cb,V(0,1.23,q),V(0,.54+h,q))}};
  if(k.press){const{p:[x,y,z],y0,stack:q}=k.press,P={},up=pile(q);both((s,e)=>{P[s]=[unit(.022,IRON),unit(.018,IRON),unit(.014,STEEL)];box(.05,.1,.1,IRON,[e*x,y,z]);box(.05,y,.05,IRON,[e*x,y/2,z]);box(.05,.035,.5,IRON,[e*x,.0175,z+.05])});rod(.024,x*2,STEEL,[0,y,z]);box(.06,.05,Math.abs(q-z),IRON,[0,y,(q+z)/2]);box(.06,.05,Math.abs(q)-.45,IRON,[0,.025,(q-.45)/2]);
    dyn.push(r=>{let u=0;both((s,e)=>{const g=grip(s,r),d=V(0,g.y-y,g.z-z).setLength(1),E=V(e*x,g.y,g.z).addScaledVector(d,-.1),B=V(g.x,E.y,E.z);link(P[s][0],V(e*x,y,z),E);link(P[s][1],E,B);link(P[s][2],B,g.clone().addScaledVector(d,.075));u+=(g.y-y0)/2});up(Math.max(0,u)*.7)})}
  // wing: 肩の高さの軸(体の前)で回る腕と、ひじの外側に当てるパッド。[軸の横, 高さ, z, おもりのz]
  if(k.wing){const[x,y,z,q]=k.wing,P={},up=pile(q);both((s,e)=>{P[s]=[unit(.018,IRON),unit(.045,PAD),unit(.013,STEEL),unit(.013,STEEL)];const h=put(new THREE.CylinderGeometry(.045,.045,.05,28),IRON,[e*x,y,z+.02]);h.rotation.x=Math.PI/2});box(x*2,.05,.05,IRON,[0,y,z+.06]);box(.07,y,.06,IRON,[0,y/2,z+.09]);box(.07,.05,q-z,IRON,[0,y-.02,(q+z+.1)/2]);box(.06,.05,q+.3,IRON,[0,.025,(q-.3)/2]);
    dyn.push(r=>{let u=0;both((s,e)=>{const g=grip(s,r),b=V(...xf([{b:rig.I['ulna_'+s],w:1,p:rig.joints['ulna_'+s]}],r.m)),H=V(e*x,y,z),d=V(b.x-H.x,b.y-H.y,0).normalize(),n=V(-d.y*e,d.x*e,0),A=b.clone().addScaledVector(n,.088),F=V(A.x,A.y,z);A.z-=.035;link(P[s][0],H,F);link(P[s][1],A,F.clone().add(V(0,0,-.02)));const G=g.clone().addScaledVector(n,.07);link(P[s][2],F,G);link(P[s][3],G,g.clone().addScaledVector(n,-.06));u+=Math.acos(Math.max(-1,Math.min(1,-d.y)))/2});up(u*.22)})}
  // fly: 頭の上の縦の軸で回る腕から、縦のハンドルが下がる。[軸の横, 腕の高さ, 軸のz, おもりのz]
  if(k.fly){const[x,y,z,q]=k.fly,P={},up=pile(q);let a0=null;both((s,e)=>{P[s]=[unit(.02,IRON),unit(.014,STEEL)];put(new THREE.CylinderGeometry(.04,.04,.07,28),IRON,[e*x,y+.03,z])});box(x*2+.1,.06,.06,IRON,[0,y+.09,z]);box(.07,.06,q-z,IRON,[0,y+.09,(q+z)/2]);box(.07,y+.1,.07,IRON,[0,(y+.1)/2,q-.12]);box(.06,.05,q+.3,IRON,[0,.025,(q-.3)/2]);
    dyn.push(r=>{let u=0;both((s,e)=>{const g=grip(s,r),T=V(g.x,y,g.z);link(P[s][0],V(e*x,y,z),T);link(P[s][1],T,V(g.x,g.y-.075,g.z));u+=Math.atan2((g.x-e*x)*e,g.z-z)/2});a0??=u;up(Math.max(0,u-a0)*.2)})}
  // low: 横に立つ柱の低い滑車から、片手のハンドルへ延びるケーブル。[x, y, z]、手は hands[0]
  if(k.low){const[x,y,z]=k.low,s=hs[0],e=Math.sign(x),c=unit(.004,STEEL),o=new THREE.Group();box(.07,2.1,.09,IRON,[x+e*.09,1.05,z]);box(.4,.05,.6,IRON,[x+e*.12,.025,z]);const w=rod(.045,.03,STEEL,[x,y,z]);w.rotation.set(Math.PI/2,0,0);o.matrixAutoUpdate=false;rod(.014,.12,STEEL,[0,0,0],o);kit.add(o);bells.push({o,b:'hand_'+s,g:'grip_'+s});const D=[unit(.004,STEEL),unit(.004,STEEL)];
    dyn.push(r=>{const g=grip(s,r),a=V(r.m[rig.I['hand_'+s]*16],r.m[rig.I['hand_'+s]*16+1],r.m[rig.I['hand_'+s]*16+2]),p=V(x,y,z),j=g.clone().add(p.clone().sub(g).setLength(.11));link(c,p,j);link(D[0],j,g.clone().addScaledVector(a,.055));link(D[1],j,g.clone().addScaledVector(a,-.055))})}
  if(k.smith){const[y,z,go]=k.smith;if(go){const S=[box(.07,.1,.07,IRON,[-.56,y,z]),box(.07,.1,.07,IRON,[.56,y,z])];dyn.push(r=>{const h=(grip('L',r).y+grip('R',r).y)/2;for(const o of S)o.position.y=h})} // go: バーと一緒に上下する
    for(const e of[-1,1]){put(new THREE.CylinderGeometry(.016,.016,2.1,20),STEEL,[e*.56,1.05,z]);box(.06,2.15,.06,IRON,[e*.56,1.075,z-.12]);box(.08,.05,.9,IRON,[e*.56,.025,z]);box(.06,.05,.2,IRON,[e*.56,2.12,z-.05]);if(!go)box(.07,.1,.07,IRON,[e*.56,y,z]);for(let i=0;i<9;i++)box(.03,.018,.05,STEEL,[e*.56,.45+i*.15,z-.085])}box(1.18,.05,.05,IRON,[0,2.12,z-.12])}
  if(k.rack)for(const x of[-1,1]){box(.05,k.rack[0]+.2,.05,IRON,[x*.68,k.rack[0]/2+.1,k.rack[1]-.04]);box(.06,.04,.6,IRON,[x*.68,.02,k.rack[1]-.04])}
  bar.scale.y=(m.bar>1.01||m.bar<1?m.bar:1.5)/1.5;while(bar.children.length)bar.remove(bar.children[0]);
  if(k.disc)for(const x of[-1,1]){const o=put(new THREE.CylinderGeometry(k.disc,k.disc,.045,40),IRON,[0,x*.66,0],bar);put(new THREE.CylinderGeometry(.03,.03,.09,20),STEEL,[0,x*.66,0],bar)}
  for(const q of meshes)if(q.geo){const s=q.id.slice(-1);q.o.geometry=q.geo[m.bar||k.cable||k.tbar||k.lever||k.ez||k.press||k.wing||k.fly||k.low||k.db&&hs.includes(s)?1:0]}}
const link=(o,a,b)=>{const d=b.clone().sub(a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(V(0,1,0),d.divideScalar(l))};

/* 頂点シェーダー: 骨は通常のスキニング、筋肉は「起始アンカーA―停止アンカーB」の線維に沿って変形。
   線維が縮んだぶん断面を太らせ、体積をおおむね保つ */
const uB={value:null},uCol={value:1},uEmg={value:0};
const SPH={coraco:['scap','hum',.7],delt_a:['clav','hum',.5],delt_m:['scap','hum'],delt_p:['scap','hum',.55],supra:['scap','hum'],infra:['scap','hum'],teres_min:['scap','hum'],subscap:['scap','hum'],glut_max:['pelvis','femur'],glut_med:['pelvis','femur'],glut_min:['pelvis','femur'],pirif:['pelvis','femur']};
// 腕を高く上げると起始と停止が同じ向きに並び、関節のまわりに回すだけでは厚みがつぶれる。回した角度[度]がこの間で、起始と停止を結ぶ線に沿った変形へ切り替える
const FADE={delt_a:[76,118],delt_m:[62,105],delt_p:[70,120],coraco:[40,90]};
// 起始が腱でなく肉のまま骨に付く筋肉は、起始側を白くしない(1=腱、0=肉)
// 上腕二頭筋: 線維の位置 h がこの値になるまで、肩甲骨から上腕骨へ少しずつ乗り移る(長頭の腱は骨の丸みに沿って回り込む。.25以上なら、短頭のように起始からまっすぐ渡す)
const WRAP={bic_l:.22,bic_s:.32};
// ひじをまたぐ筋肉: 肉の中心を通る1本の軸(上腕骨側の点→前腕側の点)に沿って全体を縮める。付着部の近くは骨と一緒に動かすので、深く曲げても裂けない
// [上腕骨側の点の、ひじからの高さ[m](null なら起始の中心), 上腕骨になじませる長さ(軸の割合), 前腕の骨になじませる h の幅(0 なら軸の向きのまま骨に入る), 前腕の骨, 軸の丸み]
const AXIS={brach:[.105,.4,0,'ulna',0],brachrad:[.07,.35,.15,'rad',.5],pron_t:[null,.25,.15,'rad',0]};
const FLESH={brachrad:.1,coraco:.6,pron_t:.4,lat:0,infra:0,supra:0,subscap:0,teres_min:0,teres_maj:0,brach:0,psoas:0,glut_med:.15,glut_min:0,glut_max:.6,pirif:0,serr_ant:.2,delt_a:.5,delt_m:.6,delt_p:.7,ext_obl:.2,ql:.2};
// 腹と腱がはっきり分かれる紡錘形の筋肉。[厚みの向きを決める骨の両端, いちばん縮んだときの長さの変化(腹の縮みすぎを防ぐ目安)]
const SPIN={bic_l:['hum','ulna',.2],bic_s:['hum','ulna',.2],brachrad:['ulna','hand',.41],semiten:['femur','tibia',.2],semimem:['femur','tibia',.2]};
const TUBE=new Set(['lat','trap_low','trap_mid','rhomb_maj','rhomb_min','serr_ant']);
const COMMON=n=>`uniform mat4 uB[${n}];uniform vec3 uLo;uniform float uHi;`;
const BONE=`attribute vec4 bi;attribute vec4 bw;`;
const MUS=`attribute vec4 a0;attribute vec4 a1;attribute vec4 a2;attribute vec4 b0;attribute vec4 b1;attribute vec4 b2;attribute vec4 ia;attribute vec4 ib;attribute float h;attribute vec4 fib;uniform vec3 uRef;uniform vec3 uCen;uniform float uFq,uLev;uniform vec4 uRel;uniform vec3 uPiv;uniform float uSph;uniform float uWr,uHb,uBb,uDel,uFr,uThk;uniform vec2 uAc;uniform vec4 uBk;uniform vec3 uEnd;uniform vec3 uAO,uAI;varying float vS;varying float vH;varying vec3 vP;varying float vC;varying vec3 vR;varying float vQ;varying float vT;varying vec3 vF;varying float vG;`;
// 紡錘形の筋肉(SPIN): 線維に沿った位置ごとの、縮みやすさ(肉=大、腱=ほぼ0)・その積み重ね・肉の割合と、断面の中心・厚みの半分
const SPINE=`uniform vec4 uCc[13];uniform vec3 uPr[13],uTh;
vec3 prK(float h){float x=clamp(h,0.,1.)*12.;int i=int(min(x,11.));float u=x-float(i);vec3 a=uPr[i],b=uPr[i+1];return vec3(mix(a.x,b.x,u),a.y+(a.x*u+(b.x-a.x)*u*u*.5)/12.,mix(a.z,b.z,u));}
vec2 wid(float h,float d){vec3 k=prK(h);float r=inversesqrt(clamp(1.+d*k.x,.42,1.7)),f=uAc.y*k.z;return vec2(r*(1.+.25*f),r*(1.-.1*f));} // 縮んだぶん太く。力が入ると厚みが増し、幅は少し狭くなって丸くなる
`;
const SLIDE=`
#ifndef SPIN
uniform float uTubeK;uniform vec3 uTube[16];
vec3 tubeAt(float y){float k=clamp((y-1.04)/.36,0.,1.)*15.;int i=int(min(k,14.));return mix(uTube[i],uTube[i+1],k-float(i));}
#endif
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
`;
const fnB=`vec3 P0=uLo+position*uHi;mat4 M=uB[int(bi.x+.5)]*bw.x+uB[int(bi.y+.5)]*bw.y+uB[int(bi.z+.5)]*bw.z+uB[int(bi.w+.5)]*bw.w;vec3 PX=(M*vec4(P0,1.)).xyz;`;
const fnM=`vec3 P0=uLo+position*uHi;
#define DP(q) (uLo+q.xyz*uHi)
mat4 A0=uB[int(ia.x+.5)],A1=uB[int(ia.y+.5)],A2=uB[int(ia.z+.5)],B0=uB[int(ib.x+.5)],B1=uB[int(ib.y+.5)],B2=uB[int(ib.z+.5)];
vec3 cor=vec3(0.);
if(uWr>0.){ // 上腕二頭筋: 腹は上腕骨に付いて動き、肩の近くだけ肩甲骨との間を埋める
  float hw=acos(clamp(uRel.w,-1.,1.))*smoothstep(0.,uWr,h);vec3 ax=uRel.xyz/max(length(uRel.xyz),1e-5);mat4 MH=uB[int(uHb+.5)];
  vec4 o=vec4(DP(a0)*a0.w+DP(a1)*a1.w+DP(a2)*a2.w,1.);
  cor=uWr<.25?uPiv+qrot(vec4(ax*sin(hw),cos(hw)),(A0*vec4(P0,1.)).xyz-uPiv)-(MH*vec4(P0,1.)).xyz:(A0*o-MH*o).xyz*(1.-clamp(h/uWr,0.,1.));A0=MH;A1=MH;A2=MH;}
if(uBk.w>0.){B0=B1=B2=uB[int(uHb+.5)];} // 上腕三頭筋: いったん上腕骨まで伸ばし、最後にひじの丸みに沿って回す
vec3 aR=DP(a0)*a0.w+DP(a1)*a1.w+DP(a2)*a2.w,bR=DP(b0)*b0.w+DP(b1)*b1.w+DP(b2)*b2.w;
vec3 aN=(A0*vec4(DP(a0),1.)).xyz*a0.w+(A1*vec4(DP(a1),1.)).xyz*a1.w+(A2*vec4(DP(a2),1.)).xyz*a2.w;
vec3 bN=(B0*vec4(DP(b0),1.)).xyz*b0.w+(B1*vec4(DP(b1),1.)).xyz*b1.w+(B2*vec4(DP(b2),1.)).xyz*b2.w;
float hh=h;
if(uEnd.x>0.){ // 1本の軸に沿って縮む筋肉
  aR=uAO;bR=uAI;A0=A1=A2=uB[int(uHb+.5)];B0=B1=B2=uB[int(uBb+.5)];aN=(A0*vec4(aR,1.)).xyz;bN=(B0*vec4(bR,1.)).xyz;hh=clamp(dot(P0-aR,bR-aR)/dot(bR-aR,bR-aR),0.,1.);}
mat3 RM=mat3(A0)*(a0.w*(1.-h))+mat3(A1)*(a1.w*(1.-h))+mat3(A2)*(a2.w*(1.-h))+mat3(B0)*(b0.w*h)+mat3(B1)*(b1.w*h)+mat3(B2)*(b2.w*h);
vec3 dR=bR-aR,dN=bN-aN;float lR=max(length(dR),1e-4),lN=max(length(dN),1e-4);
vec3 e1=dR/lR,f1=dN/lN;vec3 u=normalize(uRef-e1*dot(uRef,e1)),v=cross(e1,u);
vec3 fu=RM*u;fu-=f1*dot(fu,f1);vec3 fv=RM*v;fv-=f1*dot(fv,f1);fu=normalize(fu+cross(fv,f1));fv=cross(f1,fu);
float st=(lN+uDel+.012)/(lR+.012),hs=hh;vec3 of=P0-mix(aR,bR,hh),nR=normal;vT=ib.w/255.;
#ifdef SPIN
{ // 腱は長さを保ち、肉の部分だけが縮んで太くなる(体積はそのまま)。太くなるのは骨と反対の向き
  float dT=(lN+uDel-lR)/lR;vec3 kc=prK(hh);hs=(hh+(lN-lR)/lR*kc.y)*lR/lN;if(uWr>0.)hs-=uDel/lN*(1.-kc.y)*smoothstep(0.,.3,h);
  vec2 w0=wid(hh,dT),dw=(wid(hh+.03,dT)-wid(hh-.03,dT))/(.06*lR);float x=clamp(hh,0.,1.)*12.;int i=int(min(x,11.));vec4 cc=mix(uCc[i],uCc[i+1],x-float(i));
  vec3 nT=normalize(uTh-e1*dot(uTh,e1)),wT=cross(e1,nT),r=P0-cc.xyz;float y=dot(r,nT)+cc.w*.7,z=dot(r,wT);
  of+=nT*(y*(w0.x-1.))+wT*(z*(w0.y-1.));
  float ny=dot(normal,nT)/w0.x,nz=dot(normal,wT)/w0.y;nR=normalize(e1*(dot(normal,e1)-y*dw.x*ny-z*dw.y*nz)/clamp(1.+dT*kc.x,.42,1.7)+nT*ny+wT*nz);
  vT=max(vT,1.-smoothstep(.08,.6,kc.z));}
#endif
if(uFr>0.){ // 三角筋など: 太さの向きは、関節を半分だけ回した向きから決める(深く上げても、ねじれたり裏返ったりしない)
  float w2=acos(clamp(uRel.w,-1.,1.))*.5;vec3 ax=uRel.xyz/max(length(uRel.xyz),1e-5);vec4 q=vec4(ax*sin(w2),cos(w2));mat3 MA=mat3(A0)*a0.w+mat3(A1)*a1.w+mat3(A2)*a2.w;
  vec3 g=normalize(qrot(q,MA*e1)),c=cross(g,f1);float d=dot(g,f1);vec3 p=qrot(q,MA*u),r=qrot(q,MA*v);
  fu=p+cross(c,p)+cross(c,cross(c,p))/(1.+d+1e-3);fv=r+cross(c,r)+cross(c,cross(c,r))/(1.+d+1e-3);}
mat3 RA;vec3 cN=mix(aN,bN,hs);
if(uEnd.x>0.){RA=mat3(A0);
  if(uEnd.z>0.){vec3 c=mix((aN+bN)*.5,aN+RA*e1*lN*.5,uEnd.z);cN=aN*(1.-hs)*(1.-hs)+c*2.*hs*(1.-hs)+bN*hs*hs; // 軸を丸く曲げる
    vec3 g=normalize((c-aN)*(1.-hs)+(bN-c)*hs);fu=normalize(fu-g*dot(fu,g));fv=cross(g,fu)*sign(dot(cross(g,fu),fv));f1=g;}
  float ka=1.-smoothstep(0.,uEnd.x,hh);f1=mix(f1,RA*e1,ka);fu=mix(fu,RA*u,ka);fv=mix(fv,RA*v,ka);}
vec3 PX=cN+f1*dot(of,e1)+fu*dot(of,u)+fv*dot(of,v)+cor;
if(uEnd.y>0.){float kb=smoothstep(1.-uEnd.y,1.,h);mat3 RB=mat3(B0);PX=mix(PX,(B0*vec4(P0,1.)).xyz,kb);f1=mix(f1,RB*e1,kb);fu=mix(fu,RB*u,kb);fv=mix(fv,RB*v,kb);}
if(uBk.w>0.){float hw=acos(clamp(uRel.w,-1.,1.))*(1.-smoothstep(.012,.05,P0.y-uBk.y))*smoothstep(.1,.75,h);vec3 ax=uRel.xyz/max(length(uRel.xyz),1e-5);vec4 q=vec4(ax*sin(hw),cos(hw));PX=uPiv+qrot(q,PX-uPiv);f1=qrot(q,f1);fu=qrot(q,fu);fv=qrot(q,fv);}
if(uSph>0.){ // 肩・股関節を覆う筋肉: 関節中心のまわりを、線維上の位置 h の割合だけ回す
  float hw=acos(clamp(uRel.w,-1.,1.))*h;vec3 ax=uRel.xyz/max(length(uRel.xyz),1e-5);vec4 q=vec4(ax*sin(hw),cos(hw));
  mat4 MA=A0*a0.w+A1*a1.w+A2*a2.w;PX=mix(PX,uPiv+qrot(q,(MA*vec4(P0,1.)).xyz-uPiv),uSph);float ks=uFr>0.?uSph:1.;f1=mix(f1,qrot(q,mat3(MA)*e1),ks);fu=mix(fu,qrot(q,mat3(MA)*u),ks);fv=mix(fv,qrot(q,mat3(MA)*v),ks);}
#ifndef SPIN
if(uTubeK>.5){ // 胸郭の面より内側へ沈まないように、面の上を滑らせる
  float bi=clamp(5.+(P0.y-1.05)/.0265,1.,16.);int i0=int(bi);mat4 TM=uB[i0]*(1.-fract(bi))+uB[i0+1]*fract(bi);mat3 TR=mat3(TM); // その高さの椎骨を基準にする
  vec3 q=(PX-TM[3].xyz)*TR,t0=tubeAt(P0.y),t1=tubeAt(q.y);
  float r0=length(vec2(P0.x/t0.x,(P0.z-t0.z)/t0.y)),r1=length(vec2(q.x/t1.x,(q.z-t1.z)/t1.y));
  r0=min(r0,1.35)+.055*smoothstep(.008,.05,abs(q.y-P0.y))*h/(h+.02); // 滑ったぶん、下の筋肉のふくらみを乗り越える
  float k=smoothstep(.98,1.04,P0.y)*(1.-smoothstep(1.35,1.41,q.y))*smoothstep(0.,.008,h);
  if(r1<r0){vec2 c=vec2(0.,t1.z);q.xz=mix(q.xz,c+(q.xz-c)*(r0/max(r1,.3)),k);PX=TR*q+TM[3].xyz;}}
{ // 平たい筋肉: 縮んだぶんだけ、表と裏へ厚くする(体積はそのまま)。力が入ると、さらに少し盛り上がる
  float g=(clamp(1./max(st,.3),.86,1.75)*(1.+.22*uAc.y)-1.)*smoothstep(0.,.16,h)*(1.-smoothstep(.8,1.,h));PX+=normalize(f1*dot(nR,e1)+fu*dot(nR,u)+fv*dot(nR,v))*uThk*g;}
#endif
vS=st;vH=h;vP=fib.xyz*uFq;vC=fib.w*8.-4.;vR=P0-uCen;vQ=ia.w/255.;vF=uLev>.5?vR-e1*dot(vR,e1)*.95:bR-uCen-e1*.08;vG=uLev>.5?0.:log2(.08/max(length(bR-P0),.02));`;
function patch(m,kind,nb,u){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB,uCol,uEmg},u);
  s.vertexShader=COMMON(nb)+(kind==='m'?(u.uCc?'\n#define SPIN\n':'')+MUS+(u.uCc?SPINE:'')+SLIDE:BONE)+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>',(kind==='m'?fnM+'vec3 objectNormal=f1*dot(nR,e1)+fu*dot(nR,u)+fv*dot(nR,v);':fnB+'vec3 objectNormal=mat3(M)*normal;')).replace('#include <begin_vertex>',(m.isMeshBasicMaterial?(kind==='m'?fnM:fnB):'')+'vec3 transformed=PX;');
  if(kind==='m'&&!m.isMeshBasicMaterial){s.fragmentShader=`${u.uCc?'\n#define SPIN\n':''}uniform vec2 uAc;uniform float uCol,uTen,uTenA,uDim,uEmg,uAct;varying float vS;varying float vH;varying vec3 vP;varying float vC;varying vec3 vR;varying float vQ;varying float vT;varying vec3 vF;varying float vG;
float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* 1mあたり F 本の細かさで線維を横切る模様。線維が扇状に広がる所では途中で枝分かれさせ、太さをそろえる */
float oct(vec3 p,float c,float F){float l=log2(F)-c,k=floor(l),t=smoothstep(.25,.75,l-k),a=exp2(k);return t<=0.?ns(p*a+7.):t>=1.?ns(p*a*2.+7.):mix(ns(p*a+7.),ns(p*a*2.+7.),t);}
float fbr(float F,vec3 w){float r=vQ>.02?oct(vP+w*exp2(vC),vC,F):.5;return vQ<.98?mix(oct(vF+w*exp2(vG),vG,F),r,vQ):r;} // 流れがはっきりしない所は、起始と停止を結ぶ向きの模様で補う
float ridge(float n,float w){float e=max(w,fwidth(n)*1.6);return(1.-smoothstep(0.,e,abs(n-.5)))*w/e;} // 束と束のあいだの細い溝(画素より細いときは薄く)
`+s.fragmentShader.replace('#include <color_fragment>',`float px=max(length(dFdx(vR)),length(dFdy(vR)));         // 1画素が何mか。画素より細かい層は消してちらつきを防ぐ
float F=uAc.x,loose=(1.-smoothstep(.05,.3,F))*(1.-smoothstep(.8,.97,vS)); // F: 力の入り具合, loose: 力が抜けたまま縮んでいる度合い
vec3 wv=(vec3(ns(vR*38.),ns(vR*38.+19.),ns(vR*38.+41.))-.5)*(.0012+.0022*loose);if(loose>.02)wv+=(vec3(ns(vR*150.),ns(vR*150.+19.),ns(vR*150.+41.))-.5)*.0009*loose;      // 線維のわずかなうねり
float q1=1.-smoothstep(.0011,.0032,px),q2=1.-smoothstep(.00035,.0011,px),q3=1.-smoothstep(.0001,.00034,px);
float n1=fbr(210.,wv),n2=q2>0.?fbr(760.,wv):.5,n3=q3>0.?fbr(2600.,wv*.6):.5;
float q0=(1.-q1)*(1.-smoothstep(.003,.008,px)),n0=q0>.01?fbr(95.,wv):.5;     // 遠くから見て細い束が画素より細くなったら、太い束の模様に引き継ぐ
float br=ns(vR*vec3(130.));                                                      // 線維に沿った途切れ
float g1=(ridge(n1,.085)*q1+(q0>.01?ridge(n0,.1)*q0:0.))*(.55+.45*br),g2=ridge(n2,.13)*q2*(.35+.65*br),g3=ridge(n3,.2)*q3;
float fb=.5+(n0-.5)*.6*q0+(n1-.5)*.55*q1+(n2-.5)*.75*q2+(n3-.5)*.5*q3;
float bh=(abs(n0-.5)*.0022*q0+abs(n1-.5)*.0011*q1+abs(n2-.5)*.00038*q2)*(1.+.35*F)+(n3-.5)*.00006*q3; // 表面の凹凸[m]
vec3 base=diffuse*(.46+.92*(.5+(fb-.5)*(1.+.3*F)));
float dv=clamp(log(max(vS,.05))/log(1.35),-1.,1.);vec3 tint=dv<0.?vec3(1.,.09,.03):vec3(.07,.3,.95);
base=mix(base,tint*(.5+.85*fb),uCol*smoothstep(.06,1.,abs(dv))*.95);
if(uEmg>.5)base=(uAct<0.?vec3(.115,.088,.11):mix(vec3(.10,.05,.028),vec3(1.,.6,.09),pow(uAct,1.25)))*(.46+.85*fb); // 刺激の強さ: 金色が明るいほど強い。灰色は値なし
base*=1.-(.5*g1+.34*g2)*(1.+.34*F)-.2*g3;                                                     // 溝は暗く
base=mix(base,vec3(.72,.46,.38)*(.5+fb),(1.-g1)*smoothstep(.66,.86,n1)*.13*q1);  // 束を包む薄い膜の白み
float ed=(n1-.5)*.07+(n2-.5)*.05*q2;                                             // 腱へは束ごとに長さを変えて入り込む
float td=(1.-smoothstep(.0,.075,vH+ed))*uTenA+smoothstep(.89,.985,vH+ed);
#ifdef SPIN
td=smoothstep(.2,.8,vT-ed*11.);
#else
td=max(td,smoothstep(.4,.6,vT-ed*5.));
#endif

base=mix(base,vec3(.76,.65,.53)*(.62+.62*fb)*(1.-.22*g1-.16*g2),clamp(td,0.,1.)*uTen);
diffuseColor.rgb=mix(base,vec3(.16,.115,.15),uDim);`).replace('#include <normal_fragment_maps>',`{ // 線維の凹凸で光の当たり方を変える
vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1)*faceDirection;
vec2 dh=vec2(dFdx(bh),dFdy(bh))*(1.-uDim*.6);vec3 gd=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt)*normal-gd);}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness-.05*F+.16*(1.-fb)+.2*g1,.26,1.);');}
  else if(!m.isMeshBasicMaterial)s.fragmentShader='uniform float uDim;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.115,.15),uDim);');
  // 溝の折り返しで面の裏側が1画素だけのぞくと、光が当たらない計算になって黒い点に見える。見る向きと合わない裏側だけ、見ている側を向いた面として照らし、縁の画素の法線は面の内側で取る
  if(!m.isMeshBasicMaterial){if(gl.capabilities.isWebGL2)for(const[k,c]of[['vertexShader','normal_pars_vertex'],['fragmentShader','normal_pars_fragment']])s[k]=s[k].replace(`#include <${c}>`,THREE.ShaderChunk[c].replace('varying vec3 vNormal','centroid varying vec3 vNormal'));
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(!gl_FrontFacing){vec3 w=normalize(vViewPosition);normal=normalize(mix(normalize(w+.35*normalize(vNormal)),normal,smoothstep(.15,.6,dot(normal,w))));}')}
 };m.customProgramCacheKey=()=>kind+(u.uCc?'s':'')+m.type;return m}

async function getBin(u,cb){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;cb(n)}const o=new Uint8Array(n);let k=0;for(const c of ch){o.set(c,k);k+=c.length}return o.buffer}
function normals(P,ix,n){const N=new Float32Array(n*3);for(let i=0;i<ix.length;i+=3){const a=ix[i]*4,b=ix[i+1]*4,c=ix[i+2]*4,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],p=P[c]-P[a],q=P[c+1]-P[a+1],r=P[c+2]-P[a+2],nx=y*r-z*q,ny=z*p-x*r,nz=x*q-y*p;for(const v of[ix[i],ix[i+1],ix[i+2]]){N[v*3]+=nx;N[v*3+1]+=ny;N[v*3+2]+=nz}}
 const o=new Int8Array(n*4);for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++)o[i*4+k]=Math.round(N[i*3+k]/l*127)}return o}
const IB=(a,s)=>new THREE.InterleavedBuffer(a,s),IA=(b,n,o,z)=>new THREE.InterleavedBufferAttribute(b,n,o,z);
const HUE={'表層':[.4,.05,.04],'中層':[.35,.042,.04],'深層':[.31,.036,.036],'殿部・脚':[.37,.045,.038],'腕':[.37,.045,.038],'体の前側':[.37,.045,.038]};

// 握った手: 指の骨(つながった面のまとまり)を節ごとに関節で曲げる。並びは手根骨8・中手骨5・基節4・中節4・末節4・親指2
function fist(P,ix,n,lo,hi,sg){
  const u=Uint16Array.from({length:n},(_,i)=>i),f=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i};for(let i=0;i<ix.length;i+=3){u[f(ix[i])]=f(ix[i+1]);u[f(ix[i+1])]=f(ix[i+2])}
  const g={};for(let i=0;i<n;i++)(g[f(i)]??=[]).push(i);const c=Object.values(g).filter(a=>a.length>9).sort((a,b)=>a[0]-b[0]);if(c.length!==27)return P;
  const{qa,qm,qr}=RIG.q,{add,sub}=RIG.v,O=P.slice(),pt=i=>[0,1,2].map(k=>lo[k]+P[i*4+k]/65535*hi),mean=a=>a.reduce((s,p)=>add(s,p),[0,0,0]).map(x=>x/a.length);
  const bend=(ids,ax,an)=>{let q=[0,0,0,1],T=p=>p;ids.forEach((id,k)=>{const v=c[id].map(pt).sort((a,b)=>b[1]-a[1]),b=mean(v.slice(0,Math.ceil(v.length*.18))),b1=T(b);q=qm(q,qa(ax,an[k]));const w=q;T=p=>add(b1,qr(w,sub(p,b)));
    for(const i of c[id]){const p=T(pt(i));for(let a=0;a<3;a++)O[i*4+a]=Math.round((p[a]-lo[a])/hi*65535)}})};
  for(let k=0;k<4;k++)bend([13+k,17+k,21+k],[1,0,0],[-52+k*2,-88,-45]);
  bend([25,26],RIG.v.norm([-.55,.25*sg,.8*sg].map((x,i)=>i?-x:x)),[62,28]);return O}
const N12=12;
function spindle(m,P,p,u,meta,twin){const[a,b,dmax]=SPIN[m.key],c=(P,nv,f)=>{const B=Array.from({length:N12+1},()=>[]);for(let v=0;v<nv;v++){const q=p(P,v*4),h=f(q,P[v*4+3]/65535),k=Math.round(h*N12);if(Math.abs(h*N12-k)<.36)B[k].push(q)}return B},V3=RIG.v;
  const ax=u.uEnd.value.x>0?(()=>{const A=u.uAO.value.toArray(),d=V3.sub(u.uAI.value.toArray(),A),l=V3.dot(d,d);return q=>Math.max(0,Math.min(1,V3.dot(V3.sub(q,A),d)/l))})():(q,h)=>h; // 腕橈骨筋は軸に沿った位置で数える
  const B=c(P,m.nv,ax),mean=L=>[0,1,2].map(i=>L.reduce((s,q)=>s+q[i],0)/L.length);let C=B.map(L=>L.length>5?mean(L):null);for(let k=0;k<=N12;k++)if(!C[k]){const i=C.findIndex((x,j)=>x&&j>k),j=C.slice(0,k).map((x,j)=>x?j:-1).reduce((a,b)=>Math.max(a,b),-1);C[k]=i<0?C[j]:j<0?C[i]:C[i]}
  const sec=(B,C)=>B.map((L,k)=>{if(L.length<6)return 0;const d=V3.norm(V3.sub(C[Math.min(N12,k+1)],C[Math.max(0,k-1)]));return L.reduce((s,q)=>{const r=V3.sub(q,C[k]),t=V3.dot(r,d);return s+V3.dot(r,r)-t*t},0)/L.length});
  let S=sec(B,C);if(twin)S=S.map((x,k)=>x+twin[k]);const top=Math.max(...S),area=S.map(x=>x/top);
  const flesh=area.map(x=>sm(.03,.34,x)),raw=flesh.map(x=>.07+.93*x),I=k=>k.reduce((s,x,i)=>s+x*(i&&i<N12?1:.5),0)/N12,k1=raw.map(x=>x/I(raw)),mx=Math.max(...k1),g=Math.min(1,(.5/dmax-1)/(mx-1)),K=k1.map(x=>1+(x-1)*g); // 平均は1。いちばん縮んでも、腹はもとの長さの半分までにする
  const pr=[];let y=0;for(let k=0;k<=N12;k++){if(k)y+=(K[k-1]+K[k])/2/N12;pr.push(V(K[k],y,flesh[k]))}
  const j=b=>meta.joints[b+'_'+m.side],A0=j(a),d=V3.norm(V3.sub(j(b),A0)),q=C[area.indexOf(1)],r=V3.sub(q,A0),out=V3.norm(V3.sub(r,V3.mul(d,V3.dot(r,d)))),hf=B.map((L,k)=>L.length<6?0:L.map(q=>Math.abs(V3.dot(V3.sub(q,C[k]),out))).sort((a,b)=>a-b)[Math.floor(L.length*.9)]);
  u.uPr={value:pr};u.uCc={value:C.map((c,k)=>new THREE.Vector4(...c,hf[k]))};u.uTh={value:V(...out)};return S}
function thick(P,ix,p){let S=0,W=0;const{sub,cross,dot,len}=RIG.v;for(let i=0;i<ix.length;i+=3){const a=p(P,ix[i]*4),n=cross(sub(p(P,ix[i+1]*4),a),sub(p(P,ix[i+2]*4),a));S+=len(n)/2;W+=dot(a,n)/6}return Math.min(.012,Math.abs(W)/S)} // 体積÷表面積 = 平たい筋肉の厚みの半分
function wrap(m,P,p,u,meta){const g=WRAP[m.key],H=meta.bones.indexOf('hum_'+m.side),S=meta.bones.indexOf('scap_'+m.side),pts=[];u.uHb.value=H;m.sph=['scap_'+m.side,'hum_'+m.side,u];
  for(let k=0;k<=8;k++){let n=0,c=[0,0,0];for(let v=0;v<m.nv;v++)if(Math.abs(P[v*4+3]/65535-g*k/8)<=(k?g/16:.004)){n++;p(P,v*4).forEach((x,i)=>c[i]+=x)}if(n){const w=k/8;pts.push([c.map(x=>x/n),w*w*(3-2*w)])}}
  for(const q of m.smp)for(const z of q.A)z.b=H; // 腹の長さは上腕骨から測り、肩で伸び縮みする分(del)を足す
  const A=pts[0][0],B=m.smp[0].B,I=new Float32Array(meta.bones.length*16);for(let b=0;b<meta.bones.length;b++)for(let k=0;k<4;k++)I[b*16+k*5]=1;const piv=meta.joints['hum_'+m.side],d=(M,b)=>RIG.v.len(RIG.v.sub(xf([{b,w:1,p:A}],M),xf(B,M)));
  const T=m.key==='bic_l'?M=>RIG.wound(M,S,H,piv,pts):M=>d(M,S)-d(M,H),T0=T(I);m.del=M=>T(M)-T0} // 長頭は回り込む長さ、短頭は起始と停止を結ぶ直線の長さ
const still=meta=>{const I=new Float32Array(meta.bones.length*16);for(let b=0;b<meta.bones.length;b++)for(let k=0;k<4;k++)I[b*16+k*5]=1;return I};
// 上腕三頭筋: 3つの頭は1本の腱に集まる。腱がひじの後ろの丸みに沿って回る。ひじの上5cmから1cmのあいだで、上腕骨から尺骨へ乗り移る
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function back(m,p,u,meta,buf){const H=meta.bones.indexOf('hum_'+m.side),U=meta.bones.indexOf('ulna_'+m.side),c=meta.joints['ulna_'+m.side],pts=[],T3=meta.meshes.filter(q=>q.side===m.side&&q.key.startsWith('tri_')).map(q=>({nv:q.nv,P:new Uint16Array(buf,q.pos,q.nv*4)}));u.uHb.value=H;u.uBk.value.set(...c,1);m.sph=['hum_'+m.side,'ulna_'+m.side,u];
  for(let k=0;k<=8;k++){const y=.055-.06*k/8,a=[];for(const w of T3)for(let v=0;v<w.nv;v++){const q=p(w.P,v*4);if(w.P[v*4+3]/65535>.5&&Math.abs(q[1]-c[1]-y)<.004)a.push(q)}if(!a.length)continue;a.sort((s,t)=>t[2]-s[2]);const b=a.slice(0,Math.ceil(a.length/3)); // 長さは、骨に近い側の腱で測る
    pts.push([[0,1,2].map(i=>b.reduce((s,q)=>s+q[i],0)/b.length),1-sm(.012,.05,y)])}
  for(const q of m.smp)for(const z of q.B)z.b=H;const T=M=>RIG.wound(M,H,U,c,pts),T0=T(still(meta));m.del=M=>T(M)-T0}
function axis(m,P,p,u,meta){const[y,ka,kb,bone,cv]=AXIS[m.key],H=meta.bones.indexOf('hum_'+m.side),B=meta.bones.indexOf(bone+'_'+m.side),c=meta.joints['ulna_'+m.side],mean=f=>{let n=0,s=[0,0,0];for(let v=0;v<m.nv;v++){const q=p(P,v*4);if(f(q[1]-c[1],P[v*4+3]/65535)){n++;q.forEach((x,i)=>s[i]+=x)}}return s.map(x=>x/n)};
  const O=mean((q,h)=>y===null?h<.06:Math.abs(q-y)<.008),I=mean((q,h)=>h>.97),d=RIG.v.sub(I,O),L=RIG.v.len(d);u.uHb.value=H;u.uBb.value=B;u.uAO.value.set(...O);u.uAI.value.set(...I);u.uEnd.value.set(ka,kb,cv);u.uRef.value.set(1,0,0);
  for(const q of m.smp){const S=still(meta),a=xf(q.A,S),b=xf(q.B,S),P0=a.map((x,k)=>x*(1-q.h)+b[k]*q.h+q.o[k]),t=Math.max(0,Math.min(1,RIG.v.dot(RIG.v.sub(P0,O),d)/L/L));q.A=[{b:H,w:1,p:O}];q.B=[{b:B,w:1,p:I}];q.l=L;q.h=t;q.o=P0.map((x,k)=>x-O[k]*(1-t)-I[k]*t)}}
function build(meta,buf){
  const nb=meta.bones.length,[lo,hi]=meta.q,uLo={value:V(...lo)},uHi={value:hi},uTube={value:meta.tube.map(t=>V(...t))};
  uB.value=new Float32Array(nb*16);
  meta.meshes.forEach((m,i)=>{
    const g=new THREE.BufferGeometry(),P=new Uint16Array(buf,m.pos,m.nv*4),ix=new Uint16Array(buf,m.idx,m.nf*3),pb=IB(P,4),mus=m.ab!==undefined;
    g.setIndex(new THREE.BufferAttribute(ix,1));g.setAttribute('position',IA(pb,3,0,true));g.setAttribute('normal',IA(IB(normals(P,ix,m.nv),4),3,0,true));
    const uDim={value:0},u={uLo,uHi,uDim,uAct:{value:-1}};let mat;
    if(mus){
      g.setAttribute('h',IA(pb,1,3,true));const AB=new Uint16Array(buf,m.ab,m.nv*24),ab=IB(AB,24);['a0','a1','a2','b0','b1','b2'].forEach((n,k)=>g.setAttribute(n,IA(ab,4,k*4,true)));
      const I=new Uint8Array(buf,m.abi,m.nv*8),ib=IB(I,8);g.setAttribute('ia',IA(ib,4,0,false));g.setAttribute('ib',IA(ib,4,4,false));g.setAttribute('fib',IA(IB(new Uint16Array(buf,m.fib,m.nv*4),4),4,0,true));
      const p=(a,o)=>[0,1,2].map(k=>lo[k]+a[o+k]/65535*hi);
      // 標本点: 長さの計算用。平均線維方向と重心も求める
      m.smp=[];const d=[0,0,0],c=[0,0,0],lv=m.layer==='深層'&&P[3]===32768,st=Math.max(1,Math.floor(m.nv/90));
      for(let v=0;v<m.nv;v+=st){const o=v*24,ref=q=>[0,1,2].map(k=>({b:I[v*8+q*4+k],w:AB[o+q*12+k*4+3]/65535,p:p(AB,o+q*12+k*4)})).filter(z=>z.w>.001);
        const A=ref(0),B=ref(1),avg=r=>[0,1,2].map(k=>r.reduce((s,z)=>s+z.w*z.p[k],0)),a=avg(A),b=avg(B),x=p(P,v*4),h=P[v*4+3]/65535;
        for(let k=0;k<3;k++){d[k]+=b[k]-a[k];c[k]+=x[k]}if(h>.02&&h<.98)m.smp.push({A,B,h,o:x.map((q,k)=>q-a[k]*(1-h)-b[k]*h),l:RIG.v.len(RIG.v.sub(b,a))})}
      const n=RIG.v.norm(d),ax=[0,1,2].sort((i,j)=>Math.abs(n[i])-Math.abs(n[j]))[0],rf=[0,0,0];rf[ax]=1;
      u.uRef={value:V(...rf)};u.uRel={value:new THREE.Vector4(0,0,0,1)};u.uPiv={value:V(0,0,0)};u.uTube=uTube;
      const sp=SPH[m.key];if(sp)m.sph=[sp[0]+(sp[0]==='pelvis'?'':'_'+m.side),sp[1]+'_'+m.side,u];u.uSph={value:sp?sp[2]||1:0};u.uFr={value:FADE[m.key]?1:0};u.uWr={value:WRAP[m.key]||0};u.uHb={value:0};u.uDel={value:0};u.uBb={value:0};u.uEnd={value:V(0,0,0)};u.uAO={value:V()};u.uAI={value:V()};u.uBk={value:new THREE.Vector4(0,0,0,0)};if(AXIS[m.key])axis(m,P,p,u,meta);if(WRAP[m.key])wrap(m,P,p,u,meta);if(m.key.startsWith('tri_'))back(m,p,u,meta,buf);u.uAc=m.ac={value:new THREE.Vector2(0,0)};if(SPIN[m.key])m.sec=spindle(m,P,p,u,meta,m.key==='bic_s'?meshes.find(q=>q.key==='bic_l'&&q.side===m.side)?.sec:null);else u.uThk={value:thick(P,ix,p)};u.uTubeK={value:TUBE.has(m.key)?1:0};u.uCen={value:V(...c.map(x=>x/Math.ceil(m.nv/st)))};u.uFq={value:m.fq[3]};u.uLev={value:lv?1:0};u.uTenA={value:FLESH[m.key]??1};u.uTen={value:P.some((v,k)=>k%4===3&&v<32000)?1:0};
      mat=new THREE.MeshStandardMaterial({color:new THREE.Color(...HUE[m.layer]),roughness:.5,metalness:0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:{'表層':-2600,'中層':-600}[m.layer]||0}); // 浅い層を数mm手前に描き、下の層の透けを防ぐ
    }else{g.setAttribute('bi',IA(IB(new Uint8Array(buf,m.bi,m.nv*4),4),4,0,false));g.setAttribute('bw',IA(IB(new Uint8Array(buf,m.bw,m.nv*4),4),4,0,true));
      mat=new THREE.MeshStandardMaterial({color:m.ja.includes('椎間板')||m.ja.includes('肋軟骨')?new THREE.Color(.5,.56,.58):new THREE.Color(.7,.58,.41),roughness:.62,side:THREE.DoubleSide})}
    m.mat=patch(mat,mus?'m':'b',nb,u);if(u.uPr)m.mat.userData.k=Math.max(...u.uPr.value.map(x=>x.x));m.pmat=patch(new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB((i+1&255)/255,(i+1>>8)/255,1),side:THREE.DoubleSide,toneMapped:false}),mus?'m':'b',nb,u);
    m.uDim=uDim;m.mus=mus;m.act=u.uAct;m.i=i;m.o=new THREE.Mesh(g,m.mat);m.o.frustumCulled=false;scene.add(m.o);meshes.push(m);
    if(m.id.startsWith('hand_')){const F=fist(P,ix,m.nv,lo,hi,m.id==='hand_L'?1:-1),q=new THREE.BufferGeometry();q.setIndex(g.index);q.setAttribute('position',IA(IB(F,4),3,0,true));q.setAttribute('normal',IA(IB(normals(F,ix,m.nv),4),3,0,true));for(const k of['bi','bw'])q.setAttribute(k,g.getAttribute(k));m.geo=[g,q]}});
}
// 背中全体のように、いくつもの筋肉をまとめて目立たせるときの一覧。PARTS は研究で比べられた部位(表に出す)
const BACK=new Set(['lat','trap_up','trap_mid','trap_low','rhomb_maj','rhomb_min','levator','supra','infra','teres_min','teres_maj','serr_ps','serr_pi','iliocost','longiss','spinalis','semi','multifid','delt_p']);
INFO.es='背骨の両側を縦に走る3列の筋肉。背骨を反らし、前かがみの姿勢を支えます。';
const partOf=k=>PARTS.find(p=>p.k===k),GR={es:['longiss','iliocost','spinalis'],bic:['bic_l','bic_s'],arm:['bic_l','bic_s','brach','brachrad'],back:[...BACK],tri:['tri_la','tri_lo','tri_me'],pec:['pec_c'],sho:[...BACK,'delt_a','delt_m','subscap','serr_ant','tri_la','tri_lo','tri_me','pec_c']},one=k=>GR[k]?GR[k][0]:k;
// 種目 id の部位 k の刺激。測った値が無ければ、似た種目の値を参考(ref)として返す
const mid=([lo,hi])=>hi?(lo+hi)/2:lo,rng=([lo,hi,,f])=>hi?`${lo}〜${hi}%`:`${lo}%${f==='+'?'超':''}`,lvl=v=>v>90?5:v>60?4:v>40?3:v>20?2:1,WORD=['','弱い','中くらい','強い','とても強い','とても強い'];
function emg(id,k){const e=EX[id];if(!e)return null;const a=e.emg&&e.emg[k];if(a)return{a,v:mid(a[0]),ref:!!e.ref};if(!e.like||e.emg||(e.without||[]).includes(k))return null;const r=emg(e.like,k);return r&&{...r,ref:true}}
// 立体モデルの筋肉1つの値。長頭だけを測った値は、短頭には当てはめない
function emgOf(id,key){const p=PARTS.find(p=>p.keys.includes(key)),q=p&&emg(id,p.k);return q&&!(key==='bic_s'&&q.a[0][3]==='長')?q:null}
// カールの途中の刺激: ひじの曲がり具合で、3つに分けて測った値のあいだをつなぐ
function phase(m,ps){const K=m.keys,a=K[0][1].L.el,b=RIG.sample(K,K.top).L.el,x=(ps.L.el-a)/(b-a)*3-.5,v=t>K.top?EX[m.id].ph.dn:EX[m.id].ph.up,i=Math.min(1,Math.max(0,Math.floor(x))),u=Math.min(1,Math.max(0,x-i));return v[i]+(v[i+1]-v[i])*u}
// カールの見本から計算する値: 長頭・短頭の長さ、重さがかかる強さ(ひじから握りまでの水平の距離)と、いちばん重くなるひじの角度
const CU={};function curl(m){if(CU[m.id])return CU[m.id];const keep=uB.value.slice(),J=rig.joints,V3=RIG.v,o={load:0},P=[];for(let i=0;i<=40;i++){const r=rig.pose(RIG.sample(m.keys,m.keys.top*i/40));const at=(b,p)=>xf([{b:rig.I[b],w:1,p}],r.m),s=at('hum_R',J.hum_R),e=at('ulna_R',J.ulna_R),w=at('hand_R',J.hand_R),g=at('hand_R',J.grip_R),u=V3.sub(e,s),f=V3.sub(w,e);
    P.push({a:Math.acos(V3.dot(u,f)/V3.len(u)/V3.len(f))*180/Math.PI,l:Math.abs(g[2]-e[2])});if(!i||i===40){uB.value.set(r.m);for(const x of lengths())if(x.side==='R'&&x.key.startsWith('bic_')&&x.key!=='bic_fem')(o[x.key]??=[]).push(x.len-1)}}
  uB.value.set(keep);dirty=true;const T=P.reduce((x,y)=>y.l>x.l?y:x);return CU[m.id]={...o,top:Math.round(T.a/10)*10,from:P[0].l/T.l,to:P[40].l/T.l}}
// 斜め懸垂と比べる表: 引き始めから引き切りまでに、筋肉が何%縮むか(モデルの計算値)
const SIM=[['lat','広背筋'],['trap_mid','僧帽筋 中部'],['trap_low','僧帽筋 下部'],['rhomb_maj','菱形筋'],['teres_maj','大円筋'],['longiss','脊柱起立筋']],SQ={};
function squeeze(m){if(SQ[m.id])return SQ[m.id];const keep=uB.value.slice(),at=t=>{uB.value.set(rig.pose(RIG.sample(m.keys,t)).m);const o={};for(const x of lengths())(o[x.key]??=[]).push(x.len);return o},a=at(0),b=at(m.keys.top),r={};uB.value.set(keep);for(const[k]of SIM)r[k]=(b[k][0]+b[k][1])/(a[k][0]+a[k][1])-1;dirty=true;return SQ[m.id]=r}
/* 力の入り具合(0〜1)。大きさ = その種目で測った刺激の値(EMG)。値の無い筋肉は、重さを上げるときに縮む筋肉だけを控えめ(.35)に張らせる。
   動きの中の変化 = 見本の動きから計算: 上げるとき 1、止めているとき .8、下ろすとき .56(肩の種目53通りで測った「下ろすとき÷上げるとき」の中央値)、伸びきって止まった所 .5 */
const DOWN=.56,DR={};let fixF=null; // fixF: 確認用に力の入り具合を固定する値
function motion(m){if(DR[m.id])return DR[m.id];const T=m.keys[m.keys.length-1][0],N=m.my?Math.min(240,Math.max(60,Math.ceil(T*2)*6)):60,J=['hum_L','hum_R','ulna_L','ulna_R','hand_L','hand_R','scap_L','scap_R','tibia_L','tibia_R','T4','skull'].map(b=>rig.I[b]),X=[],keep=uB.value.slice(),L=[];
  for(let i=0;i<=N;i++){const r=rig.pose(RIG.sample(m.keys,T*i/N*.9999,m.smooth!==false)),o=r.P[rig.I.pelvis];X.push(J.flatMap(j=>r.P[j].map((x,k)=>x-o[k])));if(i%6===0){uB.value.set(r.m);L.push(Object.fromEntries(lengths().map(q=>[q.id,q.len])))}}uB.value.set(keep);dirty=true;
  const c=X[0].map((_,k)=>X.reduce((s,x)=>s+x[k],0)/X.length),Y=X.map(x=>x.map((v,k)=>v-c[k]));let d=Y[Math.round(N/2)].map((v,k)=>v-Y[0][k]);for(let i=0;i<12;i++){const w=Y.map(y=>y.reduce((s,v,k)=>s+v*d[k],0));d=d.map((_,k)=>Y.reduce((s,y,i)=>s+y[k]*w[i],0));const l=Math.hypot(...d)||1;d=d.map(x=>x/l)}
  let p=Y.map(y=>y.reduce((s,v,k)=>s+v*d[k],0)),a=Math.min(...p),b=Math.max(...p);if(m.my?m.topAt!==undefined&&p[Math.min(N,Math.round(m.topAt/T*N))]<(a+b)/2:p[0]-a>b-p[0])p=p.map(x=>-x),[a,b]=[-b,-a];p=p.map(x=>(x-a)/(b-a||1)); // 動きの進み具合(0=始め, 1=上げきり)
  const vel=p.map((_,i)=>(p[Math.min(N,i+1)]-p[Math.max(0,i-1)])),vm=Math.max(...vel.map(Math.abs))||1,lo=L.reduce((x,y,i)=>p[i*6]<p[x*6]?i:x,0),hi=L.reduce((x,y,i)=>p[i*6]>p[x*6]?i:x,0),still=b-a<.03;
  return DR[m.id]={p,v:vel.map(x=>still?0:x/vm),T,N,still,pull:Object.fromEntries(Object.keys(L[0]).map(k=>[k,L[hi][k]/L[lo][k]-1]))}}
const side1=m=>m.kit&&m.kit.hands&&m.kit.hands.length===1?m.kit.hands[0]:''; // 片手の種目の、使うほうの手
function peakOf(m,q,D){const id=m.ex||m.id,e=emgOf(id,q.key),h=side1(m);if(e&&(!h||h===q.side))return Math.min(1,e.v/100);return D.pull[q.id]<-.04?.35:.05}
function level(D,t){const x=Math.min(D.N-1e-3,Math.max(0,t/D.T*D.N)),i=Math.floor(x),u=x-i,p=D.p[i]*(1-u)+D.p[i+1]*u,v=D.v[i]*(1-u)+D.v[i+1]*u,hold=.5+.3*sm(0,.25,p),k=sm(.04,.5,Math.abs(v));return{p,v,f:v>0?hold+(1-hold)*k:hold+(DOWN-hold)*k}}
function drive(ps){const D=motion(cur),l=level(D,t),ph=cur.arm&&EX[cur.id]&&EX[cur.id].ph;for(const m of meshes)if(m.mus){let f=peakOf(cur,m,D)*l.f;if(ph&&(m.key==='bic_l'||m.key==='bic_s'&&emgOf(cur.id,m.key)))f=phase(cur,ps)/100*(.75+.25*sm(.04,.4,Math.abs(l.v))); // カールは、動きを3つに分けて測った値がある
  if(fixF!==null)f=fixF;m.F=f;m.ac.value.set(f,(1-Math.exp(-5*f))/(1-Math.exp(-5)))}} // 太さは弱い力でも大きく変わり、強い力では頭打ちになる(Raiteri 2016)
// 肩の種目では、左腕に三角筋の下の筋肉(回旋筋腱板と前鋸筋)を見せる
const CUFF=new Set(['supra','infra','teres_min','subscap','serr_ant']);
const hit=m=>GR[sel.key]?GR[sel.key].includes(m.key):sel.key===(m.key||m.id);
function show(){for(const m of meshes){let v=true;if(m.mus){const d=DEPTH[m.layer];
    if(m.layer==='体の前側')v=front&&mode!=='0'&&!((cur.arm||cur.sho)&&(mode==='split'?m.side==='L':mode==='1'));
    else if(mode==='split')v=m.side==='R'||d<2&&(m.layer!=='腕'||!!cur.arm||!!cur.sho)||!!cur.sho&&CUFF.has(m.key);
    else v=d<=+mode}
    if(sel&&sel.key!=='back'&&hit(m)&&(!sel.side||sel.side===m.side))v=true;
    m.o.visible=v;m.uDim.value=sel&&(dimOn&&tint!=='emg'||!sel.auto)&&!hit(m)?(m.mus?.8:.45):cur&&cur.unseen&&cur.unseen.includes((m.key||m.id).replace(/_[LR]$/,''))?.62:0}
  for(const[k]of LAY)$('l-'+k).setAttribute('aria-pressed',k===mode);dirty=true}

const xf=(z,M)=>{let r=[0,0,0];for(const{b,w,p}of z){const o=b*16;for(let k=0;k<3;k++)r[k]+=w*(M[o+k]*p[0]+M[o+4+k]*p[1]+M[o+8+k]*p[2]+M[o+12+k])}return r};
function lengths(){const M=uB.value,o=[];for(const m of meshes)if(m.mus){let s=0,r=0;for(const q of m.smp){s+=RIG.v.len(RIG.v.sub(xf(q.B,M),xf(q.A,M)));r+=q.l}m.len=(s+(m.del?m.del(M)*m.smp.length:0))/r;o.push(m)}return o}
const pct=x=>{const r=Math.round(x*100);return(r>0?'+':r<0?'−':'±')+Math.abs(r)+'%'};
let lastL=0;
function live(now){if(now-lastL<180)return;lastL=now;const a=lengths(),g={};
  for(const m of a){if(m.layer==='体の前側'&&!front)continue;(g[m.key]??=[]).push(m)}
  if(!$('p-mus').hidden){const e=Object.values(g).flatMap(p=>Math.abs(p[0].len-p[1].len)<.03?[{ja:p[0].ja,k:p[0].key,s:'',v:(p[0].len+p[1].len)/2-1}]:p.map(m=>({ja:(m.side==='L'?'左 ':'右 ')+m.ja,k:m.key,s:m.side,v:m.len-1})));
  e.sort((x,y)=>x.v-y.v);const put=(id,r,c)=>{const box=$(id);while(box.children.length<4){const b=document.createElement('button');b.innerHTML='<span></span><b></b><u><i></i></u>';b.onclick=()=>choose(b.dataset.k,b.dataset.s);box.append(b)}
    [...box.children].forEach((b,i)=>{const x=r[i];b.style.visibility=x?'':'hidden';if(!x)return;b.dataset.k=x.k;b.dataset.s=x.s;b.className=c;b.children[0].textContent=x.ja;b.children[1].textContent=pct(x.v);b.querySelector('i').style.width=Math.min(100,Math.abs(x.v)*170)+'%'})};
  put('ls',e.filter(x=>x.v<-.015).slice(0,4),'s');put('ll',e.filter(x=>x.v>.015).reverse().slice(0,4),'l')}
  if(sel&&!sel.auto){const k=one(sel.key),m=a.filter(m=>m.key===k&&(!sel.side||m.side===sel.side)),q=emgOf(cur.id,k);
    $('cl').textContent=m.length?'いまの長さ '+(m.length>1&&Math.abs(m[0].len-m[1].len)<.03?pct((m[0].len+m[1].len)/2-1):m.map(x=>(m.length>1?(x.side==='L'?'左 ':'右 '):'')+pct(x.len-1)).join(' / '))+(q?`・この種目の刺激 ${rng(q.a[0])}${q.ref?'(参考)':''}`:''):'';$('cs').textContent=m.length?how(m.find(x=>x.side===(side1(cur)||'R'))||m[0]):''}}
// いま、どう力を出しているか(見本の動きと力の入り具合からの推定)
function how(m){const D=motion(cur),l=level(D,t),v=l.v*Math.sign(D.pull[m.id])*(Math.abs(D.pull[m.id])>.03);return m.F<.12?(m.len<.95?'力は抜けたまま、動きにつれて縮んでいる':'あまり力が入っていない'):v<-.08?(m.F>.6?'縮みながら、強く力を出している':'縮みながら、力を出している'):v>.08?'伸びながら、重さに耐えている':'長さを変えずに、力を出している'}
/* 筋線維の中の模式図: 太い線維と細い線維は長さが変わらず、重なりが深くなることで縮む。
   長さの比は人の筋肉の値(太い線維 1.66、細い線維 1.30、力をいちばん出しやすい節の長さ 2.8 マイクロメートル。Lieber 1994)。立って腕を下ろした姿勢で 2.8 と仮定する */
const fibre=on=>{$('ck').hidden=$('cq').hidden=!on;$('card').className=on?'in':'';$('ci').setAttribute('aria-expanded',!!on)};
function inside(){const c=$('ck');if(c.hidden||$('card').hidden||!sel)return;const m=meshes.find(m=>m.mus&&m.key===one(sel.key)&&m.side===(sel.side||side1(cur)||'R'));if(!m||!m.len)return;const w=c.clientWidth,h=c.clientHeight,d=Math.min(3,devicePixelRatio||1);if(!w)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const g=c.getContext('2d'),k=w/(3.3*2.8),dm=SPIN[m.key]?m.mat.userData.k:1,S=2.8*Math.max(.62,Math.min(1.45,1+(m.len-1)*dm)),F=m.F;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const ph=t*F*2.2;
  for(let r=0;r<3;r++){const y=h*(r+.5)/3;for(let i=-3;i<=3;i++){const x=w/2+i*S*k;g.lineCap='butt';g.lineWidth=3;g.strokeStyle='#5b4a58';g.beginPath();g.moveTo(x,y-h/6+1);g.lineTo(x,y+h/6-1);g.stroke();
      g.lineWidth=1.6;g.strokeStyle='#c98a4b';for(const e of[-1,1]){g.beginPath();g.moveTo(x-1.3*k,y+e*h*.105);g.lineTo(x+1.3*k,y+e*h*.105);g.stroke()}
      const a=x+S*k/2;g.lineWidth=4;g.strokeStyle='#b3392f';g.beginPath();g.moveTo(a-.83*k,y);g.lineTo(a+.83*k,y);g.stroke();
      if(F>.1){g.lineWidth=1.3;g.strokeStyle='#b3392f';const ov=Math.max(0,1.3+.83-S/2);for(const e of[-1,1])for(let q=0;q<9;q++){const u=.12+q*.08;if(u<.83-Math.min(.75,ov))continue;const s=(q*.37+r*.21+ph)%1;if((q*7+r*3+i*5+90)%10/10>F)continue;const X=a+e*u*k;for(const z of[-1,1]){g.beginPath();g.moveTo(X,y);g.lineTo(X+e*(.05-.1*s)*k,y+z*h*.095);g.stroke()}}}}}}
// 筋肉を選ぶ(カードを出す)。null なら閉じて、一覧でねらっている部位の強調に戻す
function choose(k,side){fol=null;const c=$('card');if(!k){c.hidden=true;auto();return}
  sel={key:k,side:side||''};c.hidden=false;const p=partOf(k),m=meshes.find(m=>(m.key||m.id)===one(k)&&(!side||m.side===side||!m.mus)),q=PARTS.find(p=>!p.sub&&(p.k===k||p.keys.includes(k)));
  $('cn').textContent=(m.mus&&side?(side==='L'?'左 ':'右 '):'')+(p?p.ja:m.ja);$('cd').textContent=m.mus?INFO[k]||'':'骨格';$('cl').textContent='';$('cz').hidden=$('ci').hidden=!m.mus;fibre(m.mus&&store.inside);$('cs').textContent='';$('cf').hidden=!q;$('cf').onclick=()=>{setPart(q.k);choose(null);tab('list')};lastL=0;$('tip').hidden=true;
  for(const b of $('list').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.k===k);show()}
function auto(){sel=cur&&EX[cur.id]?{key:cur.arm?(part==='bic'?'bic':'arm'):part==='all'||cur.sho&&!partOf(part).sho?(cur.sho?'sho':'back'):part,side:'',auto:true}:null;for(const b of $('list').querySelectorAll('button'))b.setAttribute('aria-pressed',false);show()}

let tw=null,fol=null,pose=null;
// 浅い層を少し手前に置いて、動作中に下の筋肉がのぞくのを防ぐ。どの距離から見ても同じ厚み[m]になるよう毎回計算する
const LIFT={lat:.019,trap_up:.014,trap_mid:.022,trap_low:.026,rhomb_maj:.005,rhomb_min:.005,levator:.004,serr_ps:.001,serr_pi:.001};
function layers(){const d=cam.position.distanceTo(ctl.target),k=cam.near/(d*d)*16777216,z=Math.min(1,Math.max(.4,d/.8));
  for(const m of meshes)if(m.mus)m.mat.polygonOffsetUnits=-k*(sel&&sel.key!=='back'&&sel.key!=='sho'&&hit(m)?.045:(LIFT[m.key]??({'表層':.010,'中層':.0024}[m.layer]||0))*z)} // 選んだ筋肉は手前の筋肉を透かして見せる
// 選んだ筋肉へ寄る。いまの姿勢での中心を求め、その筋肉の外側から見る。動いているあいだは追いかける
const FACE={bic_l:[.5,1],bic_s:[.1,1],coraco:[-.3,1],brachrad:[.9,.7],pron_t:[-.2,1],brach:[.9,.6],pec_c:[.35,1],pec_s:[.35,1],ext_obl:[1,.7],rect_abd:[.1,1],scm:[.8,.7],psoas:[.2,1],serr_ant:[.8,.75],delt_m:[1,-.35],delt_a:[.7,1],delt_p:[.6,-1],tri_lo:[-.1,-1],tri_la:[.8,-1],tri_me:[.35,-1],glut_med:[.8,-1],glut_min:[.8,-1],levator:[.35,-1]};
function centre(m){const M=uB.value,c=[0,0,0];let R=0;const q=m.smp.map(q=>{const a=xf(q.A,M),b=xf(q.B,M);return a.map((x,k)=>x*(1-q.h)+b[k]*q.h+q.o[k])});for(const x of q)for(let k=0;k<3;k++)c[k]+=x[k]/q.length;for(const x of q)R=Math.max(R,Math.hypot(x[0]-c[0],x[1]-c[1],x[2]-c[2]));return{c:V(...c),R}}
function closeUp(){const m=sel&&meshes.find(m=>m.mus&&m.key===one(sel.key)&&m.side===(sel.side||'R'));if(!m)return;const{c,R}=centre(m),f=FACE[m.key]||[.2,-1],b=m.layer==='腕'||m.key.startsWith('delt')?'hum_'+m.side:m.layer==='殿部・脚'?'pelvis':'T7';
  const n=V(...RIG.q.qr(pose.Q[rig.I[b]],[f[0]*(m.side==='L'?1:-1),cur.pitch>40?-.4:.12,f[1]])).normalize(),d=Math.min(.62,Math.max(.2,R*2.1));
  tw={p0:cam.position.clone(),p:c.clone().addScaledVector(n,d),t0:ctl.target.clone(),at:c,s:performance.now()};fol={m,c:c.clone()};dirty=true}
function follow(){if(!fol)return;const{c}=centre(fol.m),d=c.clone().sub(fol.c);fol.c=c;if(d.lengthSq()<1e-12)return;if(tw){tw.p.add(d);tw.at.add(d)}else{cam.position.add(d);ctl.target.add(d)}}
// 体が傾く動きでは、見る向きも体に合わせて傾ける(pitch: 前へ倒す角度。うつ伏せで67前後、あお向けは負)
function dir(k){const c=CAM[k],v=[c[1],c[2]-1.2,c[3]];if(cur&&(cur.arm||cur.fr)&&k==='quarter')v[2]=.8;const p=cur&&cur.pitch||0;if(!p)return V(...v);if(k==='side')return p<0?V(-1,.14,.8):V(-1,.13,.05);if(k==='front'&&p>0)return V(0,.42,1);return V(...v).applyAxisAngle(V(1,0,0),p*(k==='quarter'?.8:1)*Math.PI/180)}
const fit=a=>a<.8?.8/a*.94:1;
function view(k,fast){fol=null;let d;if(k==='film'&&cur&&cur.look)return film(cur.look,fast);if(k==='film')k='back';const at=V(0,cur&&cur.hang?1.68:cur&&cur.id==='raise'?1.32:(cur&&['row','deadlift','flex'].includes(cur.id)?.9:1.17),0);d=(cur&&cur.hang?3.7:cur&&['row','deadlift','flex'].includes(cur.id)?3.3:cur&&cur.id==='raise'?2.75:cur&&cur.smooth===false?3.1:2.05)*fit(cam.aspect);if(cur&&cur.cam){d=cur.cam[0]*fit(cam.aspect);at.y=cur.cam[1];at.z=cur.cam[2]||0}
  glide(at.clone().add(dir(k).normalize().multiplyScalar(d)),at,fast)}
// 動画を撮ったカメラと同じ向き・同じ大きさで見る
function film(l,fast){const at=V(...l.q),k=Math.max(1,l.a/cam.aspect)*1.04;glide(at.clone().add(V(...l.p).sub(at).normalize().multiplyScalar(l.h*k/Math.tan(cam.fov*Math.PI/360))),at,fast)}
function glide(p,at,fast){
  if(fast){cam.position.copy(p);ctl.target.copy(at);tw=null}else tw={p0:cam.position.clone(),p,t0:ctl.target.clone(),at,s:performance.now()};dirty=true}
function setMotion(m,fast){cur=m;t=0;bar.visible=!!m.bar;$('nm').textContent=m.ja;document.querySelector('#cams [data-k=film]').hidden=!m.look;setKit(m);mat.visible=!!m.lie;floor.scale.set(m.lie?1.25:1,m.lie?2.1:1,1);floor.position.set(0,m.lie?-.014:0,m.lie?-.24:0);
  for(const q of meshes)if(q.mus){const e=emgOf(m.ex||m.id,q.key);q.act.value=e?Math.min(1,e.v/100):-1}
  const fx=m.ex&&byId(m.ex)||m,ff=fx.arm||fx.fr;if(ff&&!front){front=autoF=true}else if(!ff&&autoF)front=autoF=false; // 腕の種目と、押し上げる種目は前から見るので、体の前側の筋肉も出す
  $('fro').setAttribute('aria-pressed',front);
  if($('card').hidden)auto();else show();lastL=0;if(m.view)view(m.view,fast);detail();mark();save();self.onmotion&&self.onmotion(m);dirty=true}
const ICON={0:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',1:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'};
function setPlay(p){playing=p;$('play').innerHTML=ICON[+p];$('play').setAttribute('aria-label',p?'止める':'動かす')}
function apply(){const ps=RIG.sample(cur.keys,t,cur.smooth!==false),r=rig.pose(ps);uB.value.set(r.m);pose=r;
  const ph=cur.arm&&EX[cur.id].ph;if(ph){const x=phase(cur,ps);for(const m of meshes)if(m.key==='bic_l')m.act.value=x/100} // 動きの途中で変わる刺激
  for(const m of meshes)if(m.sph){const[a,b,u]=m.sph,q=RIG.q.qm(r.Q[rig.I[b]],RIG.q.qi(r.Q[rig.I[a]])),s=q[3]<0?-1:1;u.uRel.value.set(q[0]*s,q[1]*s,q[2]*s,q[3]*s);u.uPiv.value.set(...r.P[rig.I[b]]);if(m.del)u.uDel.value=m.del(r.m);const F=FADE[m.key];if(F)u.uSph.value=(SPH[m.key][2]||1)*(1-sm(F[0],F[1],2*Math.acos(Math.min(1,q[3]*s))*180/Math.PI))}
  if(bar.visible){const J=rig.joints,a=r.at('hand_L',J.grip_L),b=r.at('hand_R',J.grip_R),L=V(...a),R=V(...b);
    // rig.at は接地補正前の値なので行列で求め直す
    const f=(n,p)=>V(...xf([{b:rig.I[n],w:1,p}],r.m));L.copy(f('hand_L',J.grip_L));R.copy(f('hand_R',J.grip_R));bar.position.copy(L).add(R).multiplyScalar(.5);bar.quaternion.setFromUnitVectors(V(0,1,0),L.sub(R).normalize())}
  for(const h of bells){h.o.matrix.fromArray(r.m,rig.I[h.b]*16).multiply(new THREE.Matrix4().makeTranslation(...rig.joints[h.g]))}
  if(rope){const[a,b]=['L','R'].map(s=>V(...xf([{b:rig.I['hand_'+s],w:1,p:rig.joints['grip_'+s]}],r.m))),m=a.clone().add(b).multiplyScalar(.5),c=m.clone();if(rope.g!=='bar')c.add(rope.p.clone().sub(m).setLength(rope.g==='v'?.13:Math.sqrt(Math.max(.01,.115-a.distanceToSquared(b)/4))));link(rope[0],rope.p,c);rope[1].visible=rope[2].visible=rope.g!=='bar';link(rope[1],c,a);link(rope[2],c,b)}
  if(tbar){const[a,b]=['L','R'].map(s=>V(...xf([{b:rig.I['hand_'+s],w:1,p:rig.joints['grip_'+s]}],r.m))),g=a.add(b).multiplyScalar(.5).sub(tbar.p).add(V(0,tbar.f,0)),l=g.length();tbar.position.copy(tbar.p);tbar.quaternion.setFromUnitVectors(V(0,0,1),g.divideScalar(l));
    const[c,...o]=tbar.children,L=l+c.userData.e+.1;c.scale.y=L;c.position.z=L/2;for(const x of o)x.position.z=l+c.userData.e+x.userData.d}
  for(const f of dyn)f(r);drive(ps);
  floor.visible=!cur.hang}
// 画面の左 left px に別の絵を重ねるとき、骨格を右へ寄せる。広い画面では重ならないので動かさない
let left=0;function place(){const r=$('stage').getBoundingClientRect(),x=r.width<700?left/2-(left?36:0):0;x?cam.setViewOffset(r.width,r.height,-x,0,r.width,r.height):cam.clearViewOffset();return x}
function size(){const r=$('stage').getBoundingClientRect();if(r.height<20)return;full=Math.min(devicePixelRatio||1,3,Math.max(2,Math.sqrt(5e6/r.width/r.height)));gl.setSize(r.width,r.height,false);const a=r.width/r.height,k=fit(a)/fit(cam.aspect);cam.aspect=a;cam.updateProjectionMatrix();place();
  if(cur&&!fol&&Math.abs(k-1)>.001){const z=(p,t)=>p.sub(t).multiplyScalar(k).add(t);z(cam.position,ctl.target);if(tw){z(tw.p,tw.at);z(tw.p0,tw.t0)}}dirty=true}
const rt=new THREE.WebGLRenderTarget(1,1);
function pickAt(x,y){const r=canvas.getBoundingClientRect();const sx=place();cam.setViewOffset(r.width,r.height,x-r.left-sx,y-r.top,1,1);for(const m of meshes)m.o.material=m.pmat;floor.visible=false;const bv=bar.visible,mv=mat.visible;bar.visible=mat.visible=kit.visible=false;
  gl.setRenderTarget(rt);gl.setClearColor(0,0);gl.clear();gl.render(scene,cam);const p=new Uint8Array(4);gl.readRenderTargetPixels(rt,0,0,1,1,p);gl.setRenderTarget(null);place();for(const m of meshes)m.o.material=m.mat;bar.visible=bv;mat.visible=mv;kit.visible=floor.visible=true;dirty=true;
  const m=p[2]>200?meshes[p[0]+p[1]*256-1]:null;m?choose(m.key||m.id,m.side):choose(null)}
let dn=null;canvas.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];tw=null;if(tint!=='emg')$('tip').hidden=true});
canvas.addEventListener('pointerup',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6)pickAt(e.clientX,e.clientY);dn=null});
let last=0,full=1,res=0,was=false,moved=0,span=[],trial=null,top=0,low=0;
ctl.addEventListener('change',()=>moved=performance.now());
/* 解像度: 止まっているときは画面の細かさのまま(full)描く。動いているあいだは res で描き、余裕があれば上げ、追いつかなければ少し下げる。
   一瞬の引っかかりでは変えない(40コマの真ん中の値で決める)。下げても速くならない端末では、粗くなるだけなので元に戻す */
function pace(raw){const mv=playing||tw||performance.now()-moved<250,start=Math.min(full,2),floor=Math.min(full,1.5);if(!res||res>full)res=start;
  if(mv&&was&&raw<.25&&span.push(raw)>=40){const m=span.sort((a,b)=>a-b)[20];span=[];
    if(trial){const ok=trial.up?m<.021:m<trial.m*.88;if(!ok){if(trial.up)top=trial.r;else low=1;res=trial.r}trial=null}
    else if(m>.042&&!low&&res>floor+.01){trial={r:res,m};res=Math.max(floor,res*.86)}
    else if(m<.0185&&res<(top||full)-.01){trial={r:res,m,up:1};res=Math.min(top||full,res*1.25)}}
  if(!mv)span=[];was=mv;const p=mv?res:full;if(Math.abs(p-gl.getPixelRatio())>.01){gl.setPixelRatio(p);dirty=true}}
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(.1,raw);last=now;pace(raw);const T=cur.keys[cur.keys.length-1][0];
  if(playing){t=(t+dt*+$('spd').value)%T;$('t').value=t/T*1000;dirty=true}
  if(tw){let k=Math.min(1,(now-tw.s)/700);if(k>=1){cam.position.copy(tw.p);ctl.target.copy(tw.at);tw=null}else{k=k*k*(3-2*k);const a=tw.p0.clone().sub(tw.t0),b=tw.p.clone().sub(tw.at),r=a.length()*(1-k)+b.length()*k;const sa=new THREE.Spherical().setFromVector3(a),sb=new THREE.Spherical().setFromVector3(b);let dth=sb.theta-sa.theta;dth-=Math.round(dth/2/Math.PI)*2*Math.PI;ctl.target.lerpVectors(tw.t0,tw.at,k);cam.position.setFromSpherical(new THREE.Spherical(r,sa.phi+(sb.phi-sa.phi)*k,sa.theta+dth*k)).add(ctl.target)}dirty=true}
  ctl.update();if(!dirty)return;dirty=false;apply();follow();layers();inside();
  key.position.copy(cam.position).sub(ctl.target).setLength(2.05).add(ctl.target).add(V(0,1.6,0).applyAxisAngle(V(1,0,0),(cur.pitch||0)*Math.PI/180)).add(V(1.1,0,0).applyQuaternion(cam.quaternion)); // 寄っても光の当たり方を変えない
  key.target.position.copy(ctl.target);
  rim.position.copy(ctl.target).add(V(-2.2,.7,-1).applyQuaternion(cam.quaternion));rim.target.position.copy(ctl.target);
  gl.setClearColor(0,0);gl.render(scene,cam);live(now)}
const all=()=>[...clips,...MOTIONS],byId=id=>all().find(m=>m.id===id),el=(n,p={},...c)=>{const e=document.createElement(n);for(const k in p)k==='on'?e.onclick=p[k]:k in e?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c);return e};
const cut=s=>s.split(/(?<=つき|マシン(?=斜)|オーバー|ケーブル(?=[ロサ])|スミスマシン(?=シ)|ショルダー|ミリタリー|サイドレイズ(?=マ)|プレス(?=マ)|リアデルト|ストレート|アーム|クライン|うつ伏せ|アップ|ラット|チャー|スパイダー)/).flatMap((x,i)=>i?[el('wbr'),x]:[x]); // 種目名を折り返してよい所
let order=[]; // いま一覧に並んでいる順。前へ・次へはこの順に進む
function go(id,ev){const m=byId(id);setMotion(m);setPlay(id!=='rest');if(ev){tab('one');if(!ev.detail)$('t-one').focus({preventScroll:true})}}
function step(d){const n=order.length,i=order.indexOf(cur.id);go(order[i<0?(d>0?0:n-1):(i+d+n)%n])}
function mark(){for(const e of $('exs').querySelectorAll('[data-id]')){const on=e.dataset.id===cur.id;if(e.tagName==='TR'){e.classList.toggle('on',on);e.querySelector('button').setAttribute('aria-current',on)}else e.setAttribute(e.dataset.chip?'aria-pressed':'aria-current',on)}}
const bars=(q,max=130)=>{const[lo,hi]=q.a[0],b=el('span',{className:'bar'+(q.ref?' ref':'')});if(hi){const h=el('i',{className:'hi'});h.style.width=hi/max*100+'%';b.append(h)}const i=el('i');i.style.width=lo/max*100+'%';b.append(i);return b};
const chip=(id,s)=>{const b=el('button',{on:e=>go(id,e)},byId(id).ja);if(s)b.append(el('small',{style:'display:block;line-height:1.2'},s));b.dataset.id=id;b.dataset.chip=1;return b};
function setPart(k){part=k;list();save();if($('card').hidden)auto();$('p-list').scrollTop=0}
function list(){const box=$('exs'),ids=Object.keys(EX).filter(id=>!tool||EX[id].tool===tool);box.innerHTML='';order=[];
  for(const b of $('parts').children)b.setAttribute('aria-pressed',b.dataset.g===part);
  if(part==='all'){$('cnt').textContent=ids.length+'種目・刺激の強さ(%)';
    const P=PARTS.filter(p=>!p.sub&&!p.arm&&!p.sho),tb=el('tbody'),t=el('table',{id:'heat',className:'heat'},el('thead',{},el('tr',{},el('th',{scope:'col'},'種目'),...P.map(p=>el('th',{scope:'col'},el('button',{on:()=>setPart(p.k),'aria-label':p.ja+'の強い順に並べる'},...p.s.map(x=>el('span',{},x))))))),tb);
    const head=id=>el('th',{scope:'row'},el('button',{},...cut(byId(id).ja),el('small',{},EX[id].tool))),line=(id,...c)=>{order.push(id);const r=el('tr',{on:e=>go(id,e)},head(id),...c);r.dataset.id=id;return r};
    const w=id=>EX[id].emg&&Object.keys(EX[id].emg).length&&!EX[id].ref?0:EX[id].like||EX[id].ref?1:2,cells=(id,P)=>P.map(p=>{const q=emg(id,p.k);return q?el('td',{className:q.ref?'ref':'v'+lvl(q.v),title:`${p.ja} ${rng(q.a[0])}${q.ref?'(参考)':''}`},Math.round(q.v)+(q.a[0][3]==='+'?'+':'')):el('td',{className:'no',title:p.ja+' 値を確認できず'},'－')});
    for(const[k,n]of TYPES){const L=ids.filter(id=>EX[id].t===k&&k!=='a'&&k!=='s').sort((a,b)=>w(a)-w(b));if(!L.length)continue; // 測った値のある種目、参考値の種目、値の無い種目の順
      tb.append(el('tr',{className:'g'},el('th',{colSpan:6,scope:'colgroup'},n)),...L.map(id=>line(id,...cells(id,P))))}
    if(tb.children.length)box.append(t,el('p',{className:'fine'},'部位の名前を押すと、強い順に並びます。懸垂、チンアップ、ラットプルダウン、ベントオーバーロウ、斜め懸垂、シーテッドロウ、I-Y-Tレイズの7種目は同じ19人で測った値なので、そのまま比べられます。それ以外は別々の研究なので目安です。100は、全力で力を入れたときの強さで、超えることもあります。枠だけの数字は、測った研究がないため似た種目の値を借りた参考です。＋は「それより上」、－は値を確認できなかったものです。'));
    // 肩の種目は、三角筋を前・中・後ろに分けた別の表にする
    const H=ids.filter(id=>EX[id].t==='s').sort((a,b)=>w(a)-w(b)),HP=['delt_a','delt_m','delt_p','trap_up','tri'].map(partOf);if(H.length)box.append(el('p',{className:'sec'},el('b',{},TYPES.find(t=>t[0]==='s')[1])),
      el('table',{className:'heat'},el('thead',{},el('tr',{},el('th',{scope:'col'},'種目'),...HP.map(p=>el('th',{scope:'col'},...(p.sho?[el('button',{on:()=>setPart(p.k),'aria-label':p.ja+'の強い順に並べる'},...p.s.map(x=>el('span',{},x)))]:p.s.map(x=>el('span',{},x))))))),el('tbody',{},...H.map(id=>line(id,...cells(id,HP))))),
      el('p',{className:'fine'},'サイドレイズ、ミリタリープレス、ショルダープレスマシンは、同じ研究室が同じ方法で測った値なので比べやすい3種目です。ダンベルのショルダープレスとリアデルトマシンは別の研究で、測り方が違います。枠だけの数字は、似た種目の値を借りた参考です。'));
    // 腕の種目は、二頭筋の刺激を動きの段階に分けて別の表にする
    const A=ids.filter(id=>EX[id].t==='a');if(A.length)box.append(el('p',{className:'sec'},el('b',{},TYPES.find(t=>t[0]==='a')[1])),
      el('table',{className:'heat'},el('thead',{},el('tr',{},el('th',{scope:'col'},'二頭筋の長頭の刺激'),...[['伸びた','所'],['中ほど'],['曲げ','切り'],['いちばん','重い所']].map((s,i)=>el('th',{scope:'col',colSpan:i>2?2:1},...s.map(x=>el('span',{},x)))))),
        el('tbody',{},...A.map(id=>{const ph=EX[id].ph;return line(id,...[0,1,2].map(i=>ph?el('td',{className:'v'+lvl(ph.up[i])},ph.up[i]):el('td',{className:'no',title:'測った研究が見つからない'},'－')),el('td',{className:'t',colSpan:2},`ひじ約${curl(byId(id)).top}度`))}))),
      el('p',{className:'fine'},'上げるときを3つの段階に分けた値です。「いちばん重い所」は見本の動きから計算した、ひじに最も力がかかる角度です。'));
    if(!tool){const B=all().filter(m=>!EX[m.id]&&!m.my);box.append(el('p',{className:'sec'},el('b',{},'骨と筋肉の基本の動き')),el('div',{className:'row'},...B.map(m=>chip(m.id))));order.push(...B.map(m=>m.id))}
  }else{const p=partOf(part),own=p.arm?'a':p.sho?'s':'',R=ids.map(id=>({id,q:emg(id,part)})).filter(({id,q})=>q||(own?EX[id].t===own||p.arm&&EX[id].t!=='s':!'as'.includes(EX[id].t))).sort((a,b)=>(EX[b.id].t===own)-(EX[a.id].t===own)),row=({id,q})=>{order.push(id);const b=el('button',{className:'ex',on:e=>go(id,e)},el('span',{},byId(id).ja),el('b',{},rng(q.a[0])),bars(q),el('small',{},EX[id].tool+'・'+WORD[lvl(q.v)]+'・'+SRC[q.a[0][2]].n));b.dataset.id=id;return b};
    const by=(a,b)=>b.q.v-a.q.v,A=R.filter(x=>x.q&&!x.q.ref).sort(by),C=R.filter(x=>x.q&&x.q.ref).sort(by),N=R.filter(x=>!x.q);
    $('cnt').textContent=A.length?`${p.ja}の刺激が強い順`:`${p.ja}を測った種目がありません`;box.append(...A.map(row));
    if(C.length)box.append(el('p',{className:'sec'},el('b',{},'参考の値'),'測った研究がなく、動きが似た種目の値を借りています'),...C.map(row));
    if(N.length){box.append(el('p',{className:'sec'},el('b',{},'値を確認できなかった種目')),el('div',{className:'row'},...N.map(x=>chip(x.id))));order.push(...N.map(x=>x.id))}}
  if(!ids.length)box.append(el('p',{className:'sec'},'この器具の種目はありません'));
  if(cur)mark()}
// 「この種目」の欄
function detail(){const e=EX[cur.id],x=$('txt');x.innerHTML='';for(const k of['evs','cmp','nears'])$(k).hidden=true;
  if(!e){$('meta').textContent='';x.append(el('p',{},cur.note||''));return}
  $('meta').textContent=TYPES.find(t=>t[0]===e.t)[1]+'・'+e.tool;x.append(...[['やり方',e.how],['コツ',e.tip],['研究でわかったこと',e.fact]].filter(r=>r[1]).flatMap(([h,s])=>[el('h2',{},h),el('p',{},s)]));
  const own=e.t==='a'?p=>p.arm:e.t==='s'?p=>p.sho||p.k==='trap_up'||p.k==='tri':p=>!['delt_a','delt_m','tri','pec'].includes(p.k),Q=PARTS.map(p=>({p,q:emg(cur.id,p.k)})).filter(({p,q})=>own(p)||q&&e.t!=='a'),V=Q.filter(r=>r.q).sort((a,b)=>b.q.v-a.q.v),N=Q.filter(r=>!r.q).map(r=>r.p.ja),like=e.ref||!e.emg&&`動きが近い「${byId(e.like).ja}」`;$('evs').hidden=false;$('ev').innerHTML='';$('paint').hidden=!V.length;
  if(e.t==='a')return curls(e);
  for(const{p,q}of V){const s=([lo,hi,k,f])=>SRC[k].n+(f==='静'?'、止めた姿勢':'');$('ev').append(el('button',{className:'ex',on:()=>choose(p.k)},el('span',{},p.ja),el('b',{},el('small',{},WORD[lvl(q.v)]),rng(q.a[0])),bars(q),el('small',{},s(q.a[0])+(q.a.length>1?'。ほかの研究では '+q.a.slice(1).map(z=>`${rng(z)}(${s(z)})`).join('、'):''))))}
  $('evn').textContent=(like?`この種目を測った研究は見つかっていません。${like}の値を参考に出しています。`:'')+(N.length?`値を確認できなかった部位: ${N.join('、')}。`:'')+'全力で力を入れたときを100%とした強さです。'+(V.some(r=>r.q.a.some(z=>z[0]>100))?'100%を超えるのは、基準にした全力のテストより大きな信号が出たためです。':'');
  if(e.inv&&cur.id!=='invrow'){$('cmp').hidden=false;$('ch').textContent='斜め懸垂との比較';$('cp').textContent='引き始めから引き切りまでに筋肉が縮む量です。このページで作った見本の動きから計算した値で、実際に測った値でも、刺激の強さでもありません。';$('ct').className='';const A=squeeze(byId('invrow')),B=squeeze(cur);$('ct').innerHTML='<tr><th>部位</th><th>斜め懸垂</th><th>この種目</th></tr>'+SIM.map(([k,n])=>`<tr><td>${n}</td><td>${pct(A[k])}</td><td>${pct(B[k])}</td></tr>`).join('')}
  if(RISE[cur.id]){$('cmp').hidden=false;$('ch').textContent='腕の角度と重さ';$('ct').className='';const A=heavy('sideraise'),B=heavy('cableraise'),on=i=>cur.id===['sideraise','cableraise'][i]?' class="on"':'';$('ct').innerHTML=`<tr><th>腕の角度</th><th>ダンベル</th><th>ケーブル</th></tr>`+[20,45,70,88].map(a=>`<tr><td>${a>80?'水平近く':'約'+a+'度'}</td><td${on(0)}>${A(a)}%</td><td${on(1)}>${B(a)}%</td></tr>`).join('');$('cp').textContent='このページの見本の動きから計算した値で、実際に測った値ではありません。いちばん重い所を100%としたときの、肩にかかる重さです。角度は、腕を真下へ下ろしたときが0度です。ケーブルは、滑車の高さや立つ位置で変わります。'+(cur.id==='machineraise'?'マシンは機種ごとに重さのかかり方が違うので、数値を出していません。':'')}
  const L=Object.keys(EX).filter(id=>id!==cur.id&&EX[id].t===e.t).sort((a,b)=>e.inv?!!EX[b].inv-!!EX[a].inv:0).slice(0,e.inv?4:7);$('nears').hidden=!L.length;$('near').replaceChildren(...L.map(id=>chip(id,cur.id==='invrow'&&EX[id].inv||EX[id].tool)))}
// サイドレイズ: 腕の角度ごとの、肩の関節まわりの重さのかかり方。ダンベルは真下へ、ケーブルは滑車へ引かれる
const RISE={sideraise:1,cableraise:1,machineraise:1};
const heavy=id=>{const m=byId(id),w=m.kit.low,{sub,norm,cross,len}=RIG.v,o=[];for(let i=0;i<=40;i++){const r=rig.pose(RIG.sample(m.keys,m.keys[m.keys.length-1][0]*i/80)),h=r.P[rig.I.hum_R],e=r.P[rig.I.ulna_R],g=r.at('hand_R',rig.joints.grip_R),d=w?norm(sub(w,g)):[0,-1,0];o.push([Math.acos((h[1]-e[1])/len(sub(e,h)))*180/Math.PI,len(cross(sub(g,h),d))])}
  const M=Math.max(...o.map(x=>x[1]));return a=>Math.round(o.reduce((b,x)=>Math.abs(x[0]-a)<Math.abs(b[0]-a)?x:b)[1]/M*20)*5};
// 腕の種目の「この種目」: 動きの段階ごとの刺激と、3種目の違い
function curls(e){if(e.ph)['伸びた所(上げ始め)','中ほど','曲げ切り(上げ終わり)'].forEach((n,i)=>{const v=e.ph.up[i];$('ev').append(el('button',{className:'ex',on:()=>choose('bic_l')},el('span',{},n),el('b',{},el('small',{},WORD[lvl(v)]),v+'%'),bars({a:[[v,0]]},130)))});
  $('evn').textContent=e.ph?`二頭筋の長頭の値です(${SRC[e.ph.k].n})。全力で力を入れたときを100%としています。人による差が大きいので、10〜20%の差は気にせず見てください。短頭、上腕筋、腕橈骨筋の値は確認できませんでした。`:'この種目を測った研究が見つからないので、数値は出していません。';
  const L=Object.keys(EX).filter(id=>EX[id].t==='a'),C=L.map(id=>curl(byId(id))),p=x=>Math.round(x*20)*5+'%',row=(n,f)=>`<tr><td>${n}</td>${C.map((c,i)=>`<td${L[i]===cur.id?' class="on"':''}>${f(c,i)}</td>`).join('')}</tr>`;
  $('cmp').hidden=false;$('ch').textContent='3つのカールの違い';$('ct').className='c3';$('ct').innerHTML=`<tr><th></th>${L.map(id=>`<th>${byId(id).ja.replace('カール','')}</th>`).join('')}</tr>`+row('腕の向き<br>(体に対して)',(c,i)=>byId(L[i]).arm)+row('長頭の長さ<br>伸びた所',c=>pct(c.bic_l[0]))+row('長頭の長さ<br>曲げ切り',c=>pct(c.bic_l[1]))+row('短頭の長さ<br>伸びた所',c=>pct(c.bic_s[0]))+row('いちばん重い所',c=>`ひじ<br>約${c.top}度`)+row('重さ<br>伸びた所',c=>p(c.from))+row('重さ<br>曲げ切り',c=>p(c.to));
  $('cp').textContent='このページで作った見本の動きから計算した値で、実際に測った値ではありません。長さは、立って腕を下ろした姿勢と比べた伸び縮みです。重さは、いちばん重い所を100%としたときの、ひじにかかる力です。ひじの角度は、まっすぐ伸ばしたときが0度です。';
  $('nears').hidden=false;$('near').replaceChildren(...L.filter(id=>id!==cur.id).map(id=>chip(id,EX[id].tool)))}
const tabs=()=>[...$('tabs').children].map(b=>b.id.slice(2));
function tab(k){for(const x of tabs()){const on=x===k;$('t-'+x).setAttribute('aria-selected',on);$('t-'+x).tabIndex=on?0:-1;$('p-'+x).hidden=!on}if(k==='one')$('p-one').scrollTop=0;if(k==='list'){const c=$('exs').querySelector('.on,[aria-current=true]');c&&c.scrollIntoView({block:'nearest'})}
  now=k;sheet(innerHeight*(high[k]||.47));lastL=0;dirty=true}
let now='list';const high={list:.66,one:.47,mus:.47}; // 下の欄の高さ(画面に対する割合)。引いて変えたら、その欄の高さとして覚える
function setTint(k){tint=k;save();uCol.value=k==='len'?1:0;uEmg.value=k==='emg'?1:0;for(const b of $('tint').children)b.setAttribute('aria-pressed',b.dataset.c===k);$('paint').setAttribute('aria-pressed',k==='emg');
  const s=$('scale');s.hidden=k==='off';s.className=k;s.children[1].textContent=k==='emg'?'弱い':'縮む';s.children[2].textContent=k==='emg'?'強い':'伸びる';$('tip').hidden=k!=='emg';$('tip').textContent='明るい金色ほど刺激が強い筋肉です。灰色は値なし';if(meshes.length&&cur)show();dirty=true}
// 下の欄の高さ: つまみを引いて変える。押すだけなら広い・ふつうを切り替える
function sheet(h){const lo=$('grab').offsetHeight+$('bar').offsetHeight+$('tabs').offsetHeight;document.documentElement.style.setProperty('--sheet',Math.min(innerHeight*.82,Math.max(lo,h))/innerHeight*100+'%')}
const drag=h=>{sheet(h);high[now]=$('panel').offsetHeight/innerHeight};
function ui(){
  $('cams').innerHTML=Object.entries(CAM).filter(([,c])=>c[0]).map(([k,c])=>`<button data-k="${k}"${k==='film'?' hidden aria-label="動画を撮ったのと同じ向き"':''}>${c[0]}</button>`).join('');$('cams').onclick=e=>e.target.dataset.k&&view(e.target.dataset.k);
  $('lay').innerHTML=LAY.map(([k,n])=>`<button id="l-${k}">${n}</button>`).join('');$('lay').onclick=e=>{if(e.target.id!=='lay'){mode=e.target.id.slice(2);save();show()}};
  $('parts').append(...[{k:'all',ja:'すべて'},...PARTS.filter(p=>p.sho),...PARTS.filter(p=>p.arm),...PARTS.filter(p=>!p.sub&&!p.arm&&!p.sho)].map(p=>{const b=el('button',{on:()=>setPart(p.k)},p.ja);b.dataset.g=p.k;return b}));
  $('tool').append(new Option('器具: すべて',''),...TOOLS.map(t=>new Option('器具: '+t,t)));$('tool').value=tool;$('tool').onchange=()=>{tool=$('tool').value;save();list()};
  $('srcs').innerHTML=Object.values(SRC).map(s=>`<li><a href="${s.u}">${s.n}</a>: ${s.d}。${s.how}</li>`).join('');
  $('tint').onclick=e=>e.target.dataset.c&&setTint(e.target.dataset.c);$('paint').onclick=()=>setTint(tint==='emg'?'len':'emg');
  $('dimb').onclick=()=>{dimOn=!dimOn;$('dimb').setAttribute('aria-pressed',dimOn);show()};$('fro').onclick=()=>{front=!front;autoF=false;$('fro').setAttribute('aria-pressed',front);lastL=0;show()};
  $('play').onclick=()=>setPlay(!playing);$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('t').oninput=()=>{setPlay(false);t=$('t').value/1000*cur.keys[cur.keys.length-1][0]*.9999;lastL=0;dirty=true};
  $('cx').onclick=()=>choose(null);$('cz').onclick=closeUp;$('ci').onclick=()=>{store.inside=!store.inside;fibre(store.inside);save();dirty=true};
  const T=tabs();T.forEach((k,i)=>{$('t-'+k).onclick=()=>tab(k);$('t-'+k).onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const n=T[(i+d+T.length)%T.length];tab(n);$('t-'+n).focus()}}});
  const G=$('grab');let g=null;G.onpointerdown=e=>{g={y:e.clientY,h:$('panel').offsetHeight,mv:0};G.setPointerCapture(e.pointerId)};G.onpointermove=e=>{if(!g)return;const d=g.y-e.clientY;if(Math.abs(d)>5)g.mv=1;if(g.mv)drag(g.h+d)};G.onpointerup=G.onpointercancel=()=>{if(g&&g.mv)G.dataset.mv=1;g=null};
  G.onclick=()=>{if(G.dataset.mv){delete G.dataset.mv;return}drag(innerHeight*($('panel').offsetHeight>innerHeight*.6?.47:.74))};G.onkeydown=e=>{const d=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;if(d){e.preventDefault();drag($('panel').offsetHeight+d*innerHeight*.1)}};
  addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button,input,select,summary,a')){e.preventDefault();setPlay(!playing)}});
  const by={};for(const m of meshes)if(m.mus&&m.side==='L')(by[m.layer]??=[]).push(m);
  $('list').innerHTML=Object.entries(by).map(([l,a])=>`<section><h3>${l}</h3>${a.map(m=>`<button data-k="${m.key}">${m.ja}</button>`).join('')}</section>`).join('');
  $('list').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.getAttribute('aria-pressed')==='true'?null:b.dataset.k)};
  $('dimb').setAttribute('aria-pressed',dimOn);const tp=$('tip').textContent;setTint(tint);if(tint!=='emg'){$('tip').textContent=tp;$('tip').hidden=false}
  list();tab('list');setPlay(playing)}
(async()=>{try{
  const[meta,cl]=await Promise.all([fetch('body.json').then(r=>r.json()),fetch('clips.json').then(r=>r.ok?r.json():[]).catch(()=>[])]);
  const total=meta.meshes.reduce((s,m)=>s+m.nf*6+m.nv*(m.ab!==undefined?72:16),0);
  const buf=await getBin('body.bin',n=>{$('pg').value=n/total;$('pt').textContent=(n/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB'});
  clips=cl;build(meta,buf);rig=RIG.Rig(meta);ui();size();setMotion(byId(store.id)||byId('row'),true);show();$('load').remove();
  const ro=new ResizeObserver(size);ro.observe($('stage'));
  if(!playing){t=cur.keys[1][0]}
  self.viewer={seek:x=>{t=x;$('t').value=x/cur.keys[cur.keys.length-1][0]*1000;lastL=0;dirty=true},play:setPlay,motion:id=>all().find(m=>m.id===id),
    retag:c=>{delete DR[c.id];if(cur===c)for(const q of meshes)if(q.mus){const e=emgOf(c.ex,q.key);q.act.value=e?Math.min(1,e.v/100):-1}dirty=true},
    lenAt:p=>{const k=uB.value.slice(),o={};uB.value.set(rig.pose(p).m);for(const x of lengths())(o[x.key]??=[]).push(x.len);uB.value.set(k);dirty=true;return o},names:()=>Object.fromEntries(meshes.filter(m=>m.mus).map(m=>[m.key,m.ja])),
    meta,store,go:id=>go(id),stop:()=>setPlay(false),addClip:c=>{delete DR[c.id];clips=[...clips.filter(x=>x.id!==c.id),c]},removeClip:id=>{clips=clips.filter(x=>x.id!==id);if(cur.id===id)go('row')},now:()=>({id:cur.id,t,playing,speed:+$('spd').value}),set:(id,time,v,md)=>{const m=[...clips,...MOTIONS].find(m=>m.id===id);setMotion(m,true);if(v)view(v,true);if(md){mode=md;show()}setPlay(false);t=time;lastL=0;dirty=true},choose,tab,setPart,setTint,emg,order:()=>order,squeeze:id=>squeeze(MOTIONS.find(m=>m.id===id)),force:()=>Object.fromEntries(meshes.filter(m=>m.mus).map(m=>[m.id,Math.round(m.F*100)])),level:t=>level(motion(cur),t),tense:f=>{fixF=f;dirty=true},lens:()=>Object.fromEntries(lengths().map(m=>[m.id,Math.round((m.len-1)*100)])),front:v=>{front=v;show()},shift:w=>{left=w;place();dirty=true},cam,ctl,pickAt,closeUp};
  requestAnimationFrame(frame)}catch(e){$('load').innerHTML='<strong>3Dモデルを表示できませんでした</strong><span></span>';$('load').lastChild.textContent=e.message;console.error(e)}})();
}
