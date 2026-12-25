/* 組み込みの動き。各 keys は [秒, ポーズ]。最後と最初が同じならループする。
   動画から取り込んだ動きは clips.json に入る(形式は同じ、smooth:false) */
(function(root){
const two=o=>({L:o,R:o}),g=(o,x)=>({...o,...x});
const ik=(x,y,z,px,py,pz,o={})=>({L:{ik:{p:[x,y,z],pole:[px,py,pz]},...o},R:{ik:{p:[-x,y,z],pole:[-px,py,pz]},...o}});
// 床からの座標をつかんだままにする腕(バー・台・ケーブル)
// e.ax は棒の向き(OVER=順手, UNDER=逆手)、e.ir は腕が伸びたときの上腕の内旋
const ikw=(x,y,z,px,py,pz,o={},e={})=>({L:{ik:{p:[x,y,z],pole:[px,py,pz],hold:1,...e},...o},R:{ik:{p:[-x,y,z],pole:[-px,py,pz],hold:1,...e},...o}});
const OVER=[-1,0,0],UNDER=[1,0,0];
// k が 0→1→0 と進む動きを、細かい姿勢に分けて作る(弧を描く手の軌道や、握ったままの棒のため)
const path=(n,up,hold,down,rest,f)=>{const e=t=>t*t*(3-2*t),K=[];for(let i=0;i<=n;i++)K.push([up*i/n,f(e(i/n))]);for(let i=0;i<=n;i++)K.push([up+hold+down*i/n,f(1-e(i/n))]);K.push([up+hold+down+rest,f(0)]);K.lin=1;K.top=up+hold/2;return K};
// 懸垂: 棒は動かず、胸の高さ y が変わる
const hangup=(x,ax,f)=>path(6,1.7,.5,2,.5,k=>{const q=f(k);return g(ikw(x,2.28,.1,...q.po,{hip:[4+6*k,2,0],kn:12+26*k,an:-25,gd:q.gd},{ax,ir:q.ir}),{anchor:'chest',at:[0,q.y,q.z],pel:[-10*k,0,0],lum:[-6-8*k,0,0],tho:[-4-8*k,0,0],neck:[-6*k,0,0]})});
const loop=(a,b,up,hold,down,rest)=>[[0,a],[up,b],[up+hold,b],[up+hold+down,a],[up+hold+down+rest,a]];
const hang={sh:[10,-8,0]};
const SEAT=[{at:[0,.338,-.33],l:.36,w:.34,post:[0]},{at:[0,.7,-.545],l:.68,w:.28,tilt:-80,post:[0]}],LEGS={hip:[80,14,0],kn:88,an:0},sit=a=>g(a,{pel:[-8,0,0],lum:[1,0,0],tho:[0,0,0],neck:[5,0,0]});
const MOTIONS=[
// ここには動きと器具だけを書く。種目の説明・部位別の刺激は exercises.js
// ---- 背中全体のウエイト種目 ----
{id:'iyt',ja:'I-Y-Tレイズ',view:'back',pitch:46,cam:[3.75,1.04,.92],kit:{db:.032,pad:[{at:[0,.754,.766],l:.64,tilt:30}]},
 keys:(()=>{const b=a=>g(two(g({hip:[20,3,0],kn:6,an:-10},a)),{pel:[53,0,0],lum:[-2,0,0],tho:[3,0,0],neck:[2,0,0]}),lo=b({sh:[45,76,12],pr:70,el:4,gd:[2,4]}),set=b({sh:[45,75,12],pr:70,el:4,gd:[-4,-3]});
  const I=b({sh:[168,70,-2],pr:50,el:3,gd:[-2,-4]}),Y=b({sh:[135,-6,-72],pr:0,el:2,gd:[-7,-9]}),T=b({sh:[94,-8,-88],pr:0,el:4,gd:[-6,-10]});
  return[[0,lo],[.4,set],[1.9,I],[2.5,I],[4,set],[5.4,Y],[6,Y],[7.4,set],[8.8,T],[9.4,T],[10.8,set],[11.2,lo],[11.5,lo]]})()},
{id:'deadlift',ja:'デッドリフト',view:'quarter',bar:1,cam:[3.5,.82,-.05],kit:{disc:.225},
 keys:(()=>{const P=[57,54.5,50,42,29,12,0],T=[71.5,61,49,36,22,8,0],H=[0.2368,0.3376,0.4521,0.5738,0.6873,0.7574,0.7711],at=(A,k)=>{const i=Math.min(5,Math.floor(k*6)),u=k*6-i,a=A[i],b=A[i+1],p=A[i-1]??2*a-b,q=A[i+2]??2*b-a;return a+u*((b-p)/2+u*(p-2.5*a+2*b-q/2+u*(1.5*(a-b)+(q-p)/2)))}; // 表をなめらかにつなぐ
  return path(12,1.9,.6,2,.6,k=>{const p=at(P,k),t=at(T,k);return g(ikw(.25,at(H,k),.152,1,-.2,-1,{hip:[p+t,6,0],kn:t*1.22,an:t*.22,gd:[1,3-4*k]},{ax:OVER,ir:10}),{pel:[p,0,0],lum:[4-7*k,0,0],tho:[7-9*k,0,0],neck:[-22*(1-k),0,0]})})})()},
{id:'tbar',ja:'Tバーロウ',view:'quarter',cam:[3.3,.8,.05],kit:{tbar:[.04,-1.5,.3,.19]},
 keys:path(6,1.2,.6,1.6,.4,k=>{const y=.57+.22*k,z=-1.5+Math.sqrt(1.86*1.86+.53*.53-(y-.04)*(y-.04));return g(ikw(.055,y,z,.45,-.5+.5*k,-1,{hip:[72,11,0],kn:23,an:7,gd:[2-6*k,8-17*k]},{ax:[0,.25,1],ir:20}),{pel:[56,0,0],lum:[-8-2*k,0,0],tho:[3-8*k,0,0],neck:[-27,0,0]})})},
// ---- 斜め懸垂と同じ「水平に胸へ引く」マシン。テンポを斜め懸垂とそろえてある ----
{id:'mrow',ja:'胸当てつきロウマシン',view:'quarter',cam:[3.6,.92,.02],kit:{pad:[{at:[0,.338,-.4],l:.4,w:.34}],chest:[.89,-.172,.34,.78],lever:{p:[.4,1.76,0],z0:.225,stack:.84}},
 keys:path(6,1.4,.8,2,.5,k=>g(ikw(.29,.90-.06*k,.225-.445*k,.8,-.25-.75*k,-.8,{hip:[93,8,0],kn:92,an:0,gd:[2-7*k,7-16*k]},{ax:OVER,ir:20}),{pel:[5,0,0],lum:[-2,0,0],tho:[-2*k,0,0],neck:[-2,0,0]}))},
{id:'smithrow',ja:'スミスマシン斜め懸垂',view:'back',pitch:-46,cam:[3.1,.78,-.62],bar:1.5,kit:{smith:[1.05,-.56]},
 keys:path(6,1.4,.8,2,.5,k=>{const ph=31.5+19*k,z=.25+.75*k;return g(ikw(.29,1.05,-.56,.8,-.78-.21*z,.98*z-.17,{hip:[0,3,0],gd:[2-7*k,6-15*k]},{ax:OVER,ir:0}),{pel:[ph-90,0,0],lum:[-2,0,0],tho:[-3,0,0],neck:[4,0,0]})})},
{id:'cstbar',ja:'胸当てつきTバーロウ',view:'quarter',cam:[3.5,.8,.5],kit:{pad:[{at:[0,.80,.845],l:.6,tilt:37,legs:[[.17,.62]]}],plate:[{at:[0,.045,.13],tilt:109}],tbar:[.1,-.33,.3,.17,-.15],tee:.37},
 keys:path(6,1.4,.8,2,.5,k=>{const y=.60+.27*k,z=-.33+Math.sqrt(1.35*1.35+.5*.5-(y-.1)*(y-.1)),q=-.25-.75*k;return g(ikw(.29,y,z,.8,.6*q+.64,.8*q-.48,{hip:[20,9,0],kn:6,an:20,gd:[2-7*k,7-16*k]},{ax:OVER,ir:10}),{pel:[53,0,0],lum:[-2,0,0],tho:[3-2*k,0,0],neck:[-6,0,0],at:[0,.04,0]})})},
{id:'widerow',ja:'ワイドケーブルロウ',view:'quarter',bar:.95,cam:[3.15,.82,-.36],kit:{cable:[0,.84,.95],grip:'bar',pad:[{at:[0,.388,-.62],l:.5,w:.34}],plate:[{at:[0,.205,.165],tilt:43}]},
 keys:path(6,1.4,.8,2,.5,k=>{const pel=5-8*k;return g(ikw(.29,.93-.07*k,.005-.445*k,.8,-.25-.75*k,-.8,{hip:[84+pel,6,0],kn:32,an:-6,gd:[2-7*k,8-17*k]},{ax:OVER,ir:20}),{pel:[pel,0,0],lum:[4-9*k,0,0],tho:[5-11*k,0,0],neck:[-7+6*k,0,0],at:[0,.14,0]})})},
// ---- 広背筋のウエイト種目 ----
{id:'chinup',ja:'チンアップ(逆手)',view:'back',bar:1,hang:1,cam:[3.7,1.68],
 keys:hangup(.2,UNDER,k=>({y:1.635+.475*k,z:-.03-.07*k,po:[.12-.1*k,-.5-.5*k,1-.75*k],ir:-60,gd:[6-11*k,3-8*k]}))},
{id:'latpull',ja:'ラットプルダウン',view:'back',bar:1.25,cam:[3.6,1.1,-.2],kit:{cable:[0,2.02,-.38,.8],grip:'bar',pad:[{at:[0,.338,-.4],l:.4,w:.34}],roll:[[0,.57,-.06,.05,.46]]},
 keys:path(6,1.6,.6,2,.5,k=>{const pel=-6-9*k;return g(ikw(.33,1.55-.58*k,-.38,1-.6*k,-.5-.5*k,-.1*k,{hip:[88+pel,8,0],kn:92,an:0,gd:[7-13*k,2-9*k]},{ax:OVER,ir:-30}),{pel:[pel,0,0],lum:[-4-4*k,0,0],tho:[-2-9*k,0,0],neck:[4-2*k,0,0]})})},
{id:'seatrow',ja:'シーテッドロウ',view:'quarter',cam:[3.15,.78,-.36],kit:{cable:[0,.78,.95],grip:'v',pad:[{at:[0,.388,-.62],l:.5,w:.34}],plate:[{at:[0,.205,.165],tilt:43}]},
 keys:path(6,1.4,.7,1.9,.5,k=>{const pel=8-12*k;return g(ikw(.05,.88-.03*k,.075-.52*k,.6,-1+.6*k,-.2-.8*k,{hip:[84+pel,6,0],kn:32,an:-6,gd:[2-6*k,9-18*k]},{ax:[0,1,0],ir:37}),{pel:[pel,0,0],lum:[5-11*k,0,0],tho:[7-15*k,0,0],neck:[-10+8*k,0,0],at:[0,.14,0]})})},
{id:'sapull',ja:'ストレートアームプルダウン',view:'quarter',bar:.95,cam:[3.6,1.08,.36],kit:{cable:[0,2.08,1.05],grip:'bar'},
 keys:path(8,1.8,.7,2,.5,k=>{const pel=30-12*k,e=(138-120*k)*Math.PI/180;return g(ikw(.2,1.335-.02*k-.555*Math.cos(e),.32-.11*k+.555*Math.sin(e),1,-.1,-.3,{hip:[pel+10,4,0],kn:20,an:10,gd:[4-9*k,4-7*k]},{ax:OVER,ir:30}),{pel:[pel,0,0],lum:[-4,0,0],tho:[0,0,0],neck:[-14+6*k,0,0]})})},
// ---- 腕(ひじを曲げる)の種目。上腕は動かさず、ひじだけを曲げる ----
// el は基準の姿勢からの角度。基準の姿勢ですでに12.5度曲がっているので、実際のひじの角度は el+12.5
{id:'inclinecurl',ja:'インクラインカール',view:'quarter',arm:'後ろへ約45度',cam:[3.25,.6,-.4],kit:{db:.036,pad:[{at:[0,.588,-.73],l:.8,w:.23,tilt:-45},{at:[0,.296,-.24],l:.3,w:.3,tilt:6}]},
 keys:path(10,1.5,.4,2.2,.4,k=>g(two({sh:[46,-75,10],el:8+117*k,pr:0,gd:[1,4],hip:[50,9,0],kn:88,an:0}),{pel:[-42,0,0],lum:[-2,0,0],tho:[-1,0,0],neck:[10,0,0]}))},
{id:'preachercurl',ja:'プリーチャーカール',view:'quarter',arm:'前へ約50度',cam:[3.45,.8,-.08],kit:{ez:.105,pad:[{at:[0,.751,-.049],l:.3,w:.5,h:.055,tilt:-40,post:[0]},{at:[0,.4,-.35],l:.28,w:.32,h:.06,post:[0]}],beam:[-.5,.12]},
 keys:path(10,1.5,.4,2.2,.4,k=>{const e=8+92*k,q=Math.max(0,e-28)/84;return g(two({sh:[53,86,7+6.9*q*q],el:e,pr:22,gd:[1,4],hip:[78,16,0],kn:78,an:0}),{pel:[2,0,0],lum:[0,0,0],tho:[1,0,0],neck:[14,0,0]})})},
{id:'spidercurl',ja:'スパイダーカール',view:'quarter',arm:'前へ約45度',cam:[3.35,.76,.6],kit:{db:.036,pad:[{at:[0,.738,.713],l:.66,w:.26,tilt:45}]},
 keys:path(10,1.5,.4,2.2,.4,k=>g(two({sh:[45,90,10],el:8+117*k,pr:0,gd:[3,4],hip:[14,4,0],kn:10,an:-14}),{pel:[45,0,0],lum:[-2,0,0],tho:[2,0,0],neck:[-8,0,0]}))},
// ---- 肩の種目 ----
// sho: 肩の種目(左腕は三角筋を外して、下の回旋筋腱板を見せる)。fr: 斜めは体の前側から。SEAT・LEGS・sit は、床から80度の背もたれに座る形
{id:'sideraise',ja:'サイドレイズ',view:'quarter',sho:1,cam:[3.3,1.02],kit:{db:.04},
 keys:path(10,1.4,.4,2.1,.4,k=>g(two({sh:[11+77*k,14,0],el:8,pr:88,gd:[0,1-2*k],hip:[2,5,0],kn:4,an:2}),{lum:[-1,0,0]}))},
{id:'shoulderpress',ja:'ショルダープレス',view:'quarter',sho:1,fr:1,cam:[3.35,.92,-.25],kit:{db:.046,pad:SEAT},
 keys:path(10,1.5,.4,2.1,.4,k=>sit(ikw(.375-.165*k,1.2+.368*k,-.29-.115*k,.35,-1,.25,{...LEGS,gp:22},{ax:OVER,ir:-61})))},
{id:'militarypress',ja:'ミリタリープレス',view:'quarter',sho:1,fr:1,bar:1,cam:[4.35,1.2,.05],kit:{disc:.2},
 keys:path(12,1.6,.4,2.2,.4,k=>{const s=(a,b)=>{const t=Math.min(1,Math.max(0,(k-a)/(b-a)));return t*t*(3-2*t)};
  return g(ikw(.265,1.41+.53*k,.185+.032*s(0,.2)-.175*s(.4,1),.3,-1,.45,{hip:[0,7,0],gd:[0,2],gp:45-33*k},{ax:OVER,ir:-93,ip:12}),{lum:[-3+2*k,0,0],tho:[-4+3*k,0,0],neck:[-3-9*s(0,.2)*(1-s(.45,.85)),0,0]})})},
{id:'machinepress',ja:'ショルダープレスマシン',view:'quarter',sho:1,fr:1,cam:[3.6,.9,-.45],kit:{pad:SEAT,press:{p:[.44,1.016,-1.2],y0:1.06,stack:-1.45}},
 keys:path(10,1.5,.4,2.1,.4,k=>{const a=(2.5+30.5*k)*Math.PI/180;return sit(ikw(.27-.05*k,1.016+Math.sin(a),-1.2+Math.cos(a),.45,-1,.2,LEGS,{ax:[0,0,1],ir:-43}))})},
{id:'smithpress',ja:'スミスマシンショルダープレス',view:'quarter',sho:1,fr:1,bar:1.5,cam:[4.1,1.02,-.3],kit:{disc:.18,pad:SEAT,smith:[1.05,-.285,1]},
 keys:path(10,1.5,.4,2.1,.4,k=>sit(ikw(.275,1.05+.482*k,-.285,.35,-1,.35,LEGS,{ax:OVER,ir:-40})))},
{id:'machineraise',ja:'サイドレイズマシン',view:'quarter',sho:1,cam:[3.3,.86,-.2],kit:{pad:[{at:[0,.352,-.4],l:.36,w:.32,post:[0]}],chest:[.84,-.186,.3,.02],wing:[.165,1.02,-.1,.5]},
 keys:path(10,1.4,.4,2.1,.4,k=>g(two({sh:[13+75*k,8,0],el:77,pr:88,gd:[0,1-2*k],hip:[88,14,0],kn:88,an:0}),{pel:[2,0,0]}))},
{id:'reardelt',ja:'リアデルトマシン',view:'back',sho:1,cam:[3.95,.93,-.15],kit:{pad:[{at:[0,.352,-.4],l:.36,w:.32,post:[0]}],chest:[.84,-.186,.3,.1],fly:[.17,1.4,-.36,.62]},
 keys:path(10,1.5,.4,2.1,.4,k=>{const p=82-90*k;return g(two({sh:[88,p,p],el:9,pr:80,ax:[0,1,0],gd:[-1-2*k,7-14*k],hip:[88,14,0],kn:88,an:0}),{pel:[2,0,0]})})},
{id:'cableraise',ja:'ケーブルサイドレイズ',view:'quarter',sho:1,fr:1,cam:[3.5,1.02,0],kit:{hands:['R'],low:[.62,.14,.17]},
 keys:path(12,1.4,.4,2.1,.4,k=>{const t=Math.min(1,k/.4),s=t*t*(3-2*t),b=ikw(.6,1.08,.15,.5,-1,-.3,{},{ax:[0,1,0]}).L,l={hip:[2,6,0],kn:4,an:2};return{L:g(l,b),R:g(l,{sh:[15+73*k,112-98*s,0],el:8,pr:88,gd:[0,2-3*k]}),lum:[-1,0,0]}})},
// ---- 僧帽筋下部のウエイト種目 ----
{id:'yincline',ja:'インクラインYレイズ',view:'back',pitch:46,cam:[3.1,1.02,.9],kit:{db:.036,pad:[{at:[0,.754,.766],l:.64,tilt:30}]},
 keys:(()=>{const b=a=>g(two(g({hip:[20,3,0],kn:6,an:-10},a)),{pel:[53,0,0],lum:[-2,0,0],tho:[3,0,0],neck:[2,0,0]});
  const lo=b({sh:[45,76,12],pr:70,el:4,gd:[2,4]}),set=b({sh:[45,74,12],pr:70,el:4,gd:[-5,-4]}),up=b({sh:[135,-6,-72],pr:0,el:2,gd:[-7,-9]});
  return[[0,lo],[.6,set],[2.1,up],[3.1,up],[5,set],[5.5,lo],[6,lo]]})()},
{id:'traise',ja:'うつ伏せTレイズ',view:'back',pitch:62,cam:[3.75,.55,1.05],kit:{db:.036,pad:[{at:[0,.477,.74],l:.95}]},
 keys:(()=>{const b=a=>g(two(g({hip:[33,3,0],kn:7},a)),{pel:[83,0,0],lum:[-2,0,0],tho:[3,0,0],neck:[-4,0,0]});return loop(b({sh:[75,80,20],pr:60,el:4,gd:[2,4]}),b({sh:[94,-8,-88],pr:0,el:4,gd:[-6,-10]}),1.4,.8,1.8,.5)})()},
{id:'proneer',ja:'うつ伏せ外旋',view:'back',pitch:62,cam:[2.7,.55,1.05],kit:{db:.036,pad:[{at:[0,.477,.74],l:.95}]},
 keys:(()=>{const b=a=>g(two(g({hip:[33,3,0],kn:7},a)),{pel:[83,0,0],lum:[-2,0,0],tho:[3,0,0],neck:[-4,0,0]});return loop(b({sh:[88,2,12],pr:90,el:90,gd:[0,1]}),b({sh:[90,-4,-84],pr:90,el:90,gd:[-6,-8]}),1.4,.8,1.8,.5)})()},
{id:'invrow',ja:'斜め懸垂',view:'back',pitch:-58,cam:[2.8,.62,-.85],bar:1,kit:{rack:[.92,-.76]},
 keys:(()=>{const a=(ph,pz,gd)=>g(ikw(.29,.92,-.76,.8,-.8,pz,{hip:[0,3,0],gd},{ax:OVER,ir:0}),{pel:[ph-90,0,0],lum:[-2,0,0],tho:[-3,0,0],neck:[4,0,0]}),m=k=>a(19.5+19*k,.25+.75*k,[2-7*k,6-15*k]);
  return path(6,1.4,.8,2,.5,m)})()},
{id:'scaption',ja:'スキャプション',view:'back',cam:[3.35,1.27],kit:{db:.042},
 keys:(()=>{const b=(e,i,gd)=>two({sh:[e,32,i],el:4,pr:40,gd});const a=b(9,34,[0,0]),m=b(90,-6,[-1,-1]),u=b(148,-62,[-2,-3]);return[[0,a],[1.1,m],[2,u],[2.6,u],[3.7,m],[5,a],[5.5,a]]})()},
{id:'facepull',ja:'フェイスプル',view:'quarter',cam:[2.8,1.15,.2],kit:{cable:[0,1.62,1.35]},
 keys:(()=>{const b=a=>g(a,{pel:[-3,0,0],lum:[-2,0,0],tho:[-2,0,0]}),l={hip:[6,4,0],kn:10,an:4};
  const s0=b(ikw(.07,1.43,.515,1,-.2,-.1,g(l,{pr:90,gd:[1,6]}))),s1=b(ikw(.17,1.52,.34,1,0,-.35,g(l,{pr:70,gd:[-1,-3]}))),s2=b(ikw(.25,1.58,.08,1,-.08,-.45,g(l,{pr:50,gd:[-4,-9]})));
  return[[0,s0],[.75,s1],[1.5,s2],[2.4,s2],[3.3,s1],[4.2,s0],[4.7,s0]]})()},
{id:'dbrow',ja:'ワンハンドロウ',view:'back',pitch:50,cam:[2.7,.88,.45],kit:{db:.058,hands:['R'],pad:[{at:[.19,.39,.75],l:1.05}]},
 keys:(()=>{const l={hip:[86,5,0],kn:22,an:14},b=(x,y,z,po,gd,r)=>({pel:[78,0,0],lum:[-6,0,0],tho:[0,0,r],neck:[-18,0,0],L:g(l,{ik:{p:[.18,.462,.70],pole:[1,.2,-.6],hold:1},pr:90,wr:-62,gd:[1,2]}),R:g(l,{ik:{p:[-x,y,z],pole:po,hold:1},pr:85,gd})});
  return loop(b(.175,.43,.60,[-.4,.2,-1],[2,8],2),b(.2,.85,.25,[-.25,.6,-1],[-5,-10],-5),1.2,.7,1.6,.4)})()},
{id:'yraise',ja:'床でYレイズ',view:'back',lie:1,pitch:67,cam:[2.75,.12,.27],
 keys:(()=>{const b=a=>g(two(g({hip:[0,3,0],an:-62,kn:2},a)),{pel:[83,0,0],lum:[-2,0,0],tho:[3,0,0],neck:[18,0,0],at:[0,0,-1.14]});
  const lo=b({sh:[132,13,-62],pr:10,el:0,gd:[2,3]}),set=b({sh:[132,11,-64],pr:10,el:0,gd:[-5,-5]}),up=b({sh:[135,-11,-80],pr:0,el:0,gd:[-7,-9]});
  return[[0,lo],[.8,set],[2.1,up],[4.1,up],[6.1,set],[6.7,lo],[7.3,lo]]})()},
{id:'raise',ja:'腕を横から上げる',view:'back',note:'腕を真上まで上げると、肩関節だけでなく肩甲骨も約50度、上向きに回ります。僧帽筋の上部・下部と前鋸筋が力を合わせて回します。',
 keys:loop(two(hang),two({sh:[166,14,-55],el:4}),2.6,.7,2.4,.6)},
{id:'squeeze',ja:'肩甲骨を寄せる',view:'back',note:'左右の肩甲骨が背骨へ近づきます。菱形筋と僧帽筋の中部が縮み、前鋸筋が伸びます。',
 keys:loop(two({sh:[16,20,0],el:70,pr:60,gd:[0,9]}),two({sh:[28,-48,0],el:80,pr:60,gd:[-2,-7]}),1.5,.8,1.5,.5)},
{id:'row',ja:'ベントオーバーロウ',kit:{disc:.2},view:'quarter',bar:1,
 keys:path(6,1.2,.4,1.5,.3,k=>g(ikw(.235,.56+.27*k,.32-.05*k,.7-.3*k,.3-.2*k,-.8-.2*k,{hip:[74,4,0],kn:26,an:8,gd:[2-6*k,7-15*k]},{ax:OVER,ir:0}),{pel:[56,0,0],lum:[-8-2*k,0,0],tho:[4-8*k,0,0],neck:[-28,0,0]}))},
{id:'pullup',ja:'懸垂',hang:1,view:'back',bar:1,
 keys:hangup(.28,OVER,k=>({y:1.62+.475*k,z:-.05-.08*k,po:[.8-.5*k,-.5-.5*k,.35-.3*k],ir:-30,gd:[6-11*k,3-9*k]}))},
{id:'flex',ja:'前屈と後屈',view:'side',note:'前へ曲げると背面の筋肉が上から下まで伸び、後ろへ反ると縮みます。腰椎と股関節が曲がりの大半を受け持ちます。',
 keys:[[0,two(hang)],[2,g(two({sh:[62,88,0],hip:[58,0,0],kn:4,an:0}),{pel:[54,0,0],lum:[44,0,0],tho:[24,0,0],neck:[26,0,0]})],[2.7,g(two({sh:[62,88,0],hip:[58,0,0],kn:4,an:0}),{pel:[54,0,0],lum:[44,0,0],tho:[24,0,0],neck:[26,0,0]})],[4.7,two(hang)],[6,g(two({sh:[14,-60,0],hip:[-10,0,0],an:2}),{pel:[-8,0,0],lum:[-26,0,0],tho:[-12,0,0],neck:[-24,0,0]})],[6.6,g(two({sh:[14,-60,0],hip:[-10,0,0],an:2}),{pel:[-8,0,0],lum:[-26,0,0],tho:[-12,0,0],neck:[-24,0,0]})],[8,two(hang)]]},
{id:'side',ja:'体を横へ倒す',view:'back',note:'倒した側の腰方形筋・腸肋筋・外腹斜筋が縮み、反対側が伸びます。',
 keys:(()=>{const b=k=>({lum:[0,22*k,0],tho:[0,24*k,0],neck:[0,14*k,0],L:{sh:[k>0?26:6,k>0?0:0,0],hip:[0,0,0]},R:{sh:[k<0?26:6,0,0],hip:[0,0,0]}});return[[0,two(hang)],[1.6,b(1)],[2.1,b(1)],[3.6,two(hang)],[5.2,b(-1)],[5.7,b(-1)],[7.2,two(hang)]]})()},
{id:'twist',ja:'体をひねる',view:'back',note:'回転の多くは胸椎で起こり、腰椎はあまり回りません。左へひねると、左の外腹斜筋と右の広背筋が伸びます。',
 keys:(()=>{const b=k=>g(two({sh:[62,78,30],el:88,pr:70}),{pel:[0,0,6*k],lum:[0,0,9*k],tho:[0,0,34*k],neck:[0,0,-6*k]});return[[0,b(0)],[1.4,b(1)],[1.9,b(1)],[3.3,b(0)],[4.7,b(-1)],[5.2,b(-1)],[6.6,b(0)]]})()},
{id:'shrug',ja:'肩をすくめる',view:'back',note:'僧帽筋の上部・肩甲挙筋・菱形筋が縮み、鎖骨と肩甲骨が持ち上がります。',
 keys:loop(two(g(hang,{gd:[-2,0]})),two(g(hang,{gd:[12,3]})),1.1,.6,1.2,.5)},
{id:'rest',ja:'静止',view:'back',note:'解剖学で基準とする立ち姿勢です。色は、この姿勢からの長さの変化を表します。',keys:[[0,{}],[1,{}]]}
];
if(typeof module!=='undefined'&&module.exports)module.exports=MOTIONS;else root.MOTIONS=MOTIONS;
})(typeof self!=='undefined'?self:this);
