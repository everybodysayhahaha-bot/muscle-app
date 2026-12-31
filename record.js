/* 自分の動画: アプリ内で撮影 → 端末の中で体の33点を読み取る → 骨と筋肉の動きにして保存する。
   動画も結果も IndexedDB(端末の中)に置き、外へは送らない(index.html の CSP でも通信先を絞ってある) */
(()=>{
const $=id=>document.getElementById(id),MAX=30,VER=2; // VER: 読み取り方の版。古い版で保存した動画には「読み直す」をすすめる
document.head.insertAdjacentHTML('beforeend',`<style>
#tabs{grid-template-columns:auto auto auto auto}#tabs button{padding-inline:4px;white-space:nowrap}
#p-my .go{display:grid;grid-template-columns:1fr 1fr;gap:8px}#p-my .go #r-pro{grid-column:1/-1;line-height:1.35}#p-my .go button,#rec .main{background:var(--on);color:var(--onink);border-color:var(--on);font-weight:700}
#p-my .go button+button,#p-my .del.sure{background:none;color:var(--ink);border-color:var(--line)}#p-my .del.sure{border-color:var(--short);color:var(--short)}
#mine{display:grid;gap:8px;margin:14px 0 0;padding:0;list-style:none}#mine li{border:1px solid var(--line);border-radius:10px;overflow:hidden}
#mine .play{display:grid;grid-template-columns:1fr auto;gap:0 8px;width:100%;text-align:left;border:0;border-radius:0;padding:9px 13px;line-height:1.4}#mine .play small{color:var(--sub);font-weight:400}
#mine li:has(.play[aria-current=true]){border-color:var(--on)}#mine .play b{font-size:13px;font-weight:700;border:1px solid var(--line);border-radius:5px;padding:0 6px;margin-right:7px;color:var(--gold)}#mine .an{background:var(--on);color:var(--onink);border-color:var(--on);font-weight:700}#mine .more{padding:0 13px 12px;display:grid;gap:8px}#mine .more p{margin:0;font-size:14px;color:var(--sub);line-height:1.5}
#rec input[type=text],#mine input{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:6px 12px;width:100%}
#howto{margin:14px 0 0;padding-left:1.2em;font-size:15px}#howto li{margin:3px 0}
#rec{border:0;padding:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;background:var(--bg);color:var(--ink)}#rec[open]{display:grid;grid-template-rows:minmax(0,1fr) auto}
#rec .see{position:relative;background:#120c12;overflow:hidden}#rec video{width:100%;height:100%;object-fit:contain;display:block}#rec video.mir{transform:scaleX(-1)}
#rec .x{position:absolute;top:10px;right:10px;background:#241a24d9}#rec .turn{position:absolute;top:10px;left:10px;background:#241a24d9}
#rcnt{position:absolute;inset:0;display:grid;place-items:center;font-size:min(46vw,46vh);font-weight:900;line-height:1;pointer-events:none;text-shadow:0 0 24px #000}#rtime{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#241a24d9;border-radius:8px;padding:4px 12px;font-variant-numeric:tabular-nums;white-space:nowrap}
#rec .ctl{padding:12px 16px calc(14px + env(safe-area-inset-bottom));display:grid;gap:10px;max-width:560px;width:100%;margin:auto;max-height:62vh;overflow:auto}#rec .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#rec label{display:grid;gap:3px;font-size:14px;color:var(--sub)}#rec select{width:100%}#rec input[type=range]{width:100%;height:36px;accent-color:var(--gold)}#rec p{margin:0;font-size:15px;line-height:1.55}#rec progress{width:100%}#rec .err{color:#ffb3a8}
.crp{position:absolute;overflow:hidden;pointer-events:none}.crp.on{pointer-events:auto;touch-action:none;cursor:crosshair;outline:2px dashed var(--gold);outline-offset:-2px}.crp i{position:absolute;border:3px solid var(--gold);border-radius:6px;box-shadow:0 0 0 4000px #120c12a6}
#rcrop{position:absolute;top:10px;left:10px;background:#241a24d9}#shot{justify-self:center;width:72px;height:72px;border-radius:50%;border:4px solid var(--on);padding:5px;display:grid;place-items:center}#shot i{width:100%;height:100%;border-radius:50%;background:var(--short);transition:.15s}#shot.on i{width:46%;height:46%;border-radius:6px}
#orig{position:absolute;left:12px;top:64px;width:min(32%,210px);max-height:calc(100% - 128px);border-radius:8px;border:1px solid var(--line);background:#120c12;pointer-events:none}
@media(min-width:900px){#orig{top:84px}}
@container stage (max-height:270px){#orig{top:58px;max-height:calc(100% - 116px);width:auto;max-width:30%}}
</style>`);
$('t-list').textContent='種目';$('t-mus').textContent='筋肉';
$('tabs').insertAdjacentHTML('beforeend','<button role="tab" id="t-my" aria-controls="p-my">動画</button>');
$('p-mus').insertAdjacentHTML('afterend',`<div class="pane" id="p-my" role="tabpanel" aria-labelledby="t-my" hidden>
<div class="go"><button id="r-cam">撮影する</button><button id="r-pick">動画を選ぶ</button><button id="r-pro">選手の動きを分析する(YouTubeなど)</button></div><input type="file" id="r-file" accept="video/*" hidden>
<p class="fine">撮った動きを、骨と筋肉の動きに変えて分析します。動画はこの端末の中だけに保存し、外へは送りません。</p>
<p class="err" id="myerr" role="alert" hidden></p><ul id="mine"></ul>
<section><h2>うまく読み取るコツ</h2><ul id="howto"><li>2〜3m離れ、頭から足先まで全身を入れる</li><li>動かしたときに、ひじと手が画面からはみ出さないようにする</li><li>背中側から、腰の高さで撮る。腕が体に隠れる動きは、斜め後ろから撮る</li><li>スマホは三脚や台に固定する</li><li>体の線がわかる服を着て、明るい場所で撮る</li><li>ほかの人が映らないようにする</li></ul></section></div>`);
$('stage').insertAdjacentHTML('beforeend','<video id="orig" muted playsinline hidden aria-label="元の動画"></video>');
document.body.insertAdjacentHTML('beforeend',`<dialog id="rec" aria-label="動画の撮影"><div class="see"><video id="rv" muted playsinline></video><div id="rcnt" aria-live="assertive"></div><div id="rtime" hidden></div><button class="turn" id="rturn">カメラを切り替え</button><button id="rcrop" hidden></button><button class="x" id="rx">閉じる</button></div>
<div class="ctl" id="r1"><div class="two"><label>押してから始まるまで<select id="rwait"><option value="0">すぐ</option><option value="5" selected>5秒</option><option value="10">10秒</option></select></label><label>撮る長さ<select id="rlen"><option value="5">5秒</option><option value="10" selected>10秒</option><option value="20">20秒</option><option value="30">30秒</option></select></label></div><button id="shot" aria-label="撮影を始める"><i></i></button></div>
<div class="ctl" id="r2" hidden><p id="rlab"></p><div class="two"><label>使う範囲の始め<input type="range" id="ra" min="0" step="0.1"></label><label>使う範囲の終わり<input type="range" id="rb" min="0" step="0.1"></label></div>
<div class="two"><label>映っている向き<select id="rface"><option value="back">背中側</option><option value="front">前側</option><option value="">横・斜め</option></select></label><label>種目の形<select id="rkind"><option value="">立つ・座る・寝る</option><option value="bar">バーを両手で持つ</option><option value="hang">バーにぶら下がる</option></select></label></div>
<div class="two"><label>名前<input type="text" id="rname" maxlength="30"></label><label>動画の速さ<select id="rslow"><option value="1">ふつう</option><option value="0.5">半分の速さのスロー</option><option value="0.25">4分の1のスロー</option></select></label></div><div class="two"><button id="rback">やり直す</button><button class="main" id="rgo">動きに変える</button></div><p class="err" id="rerr" role="alert" hidden></p></div>
<div class="ctl" id="r3" hidden><p id="rmsg" aria-live="polite"></p><progress id="rpg" max="1" value="0"></progress><button id="rstop">やめる</button></div></dialog>`);

// ---- 端末の中の保存場所。clip: 動きと情報 / video: 元の動画 ----
const db=()=>new Promise((ok,ng)=>{const r=indexedDB.open('sebone-my',1);r.onupgradeneeded=()=>{r.result.createObjectStore('clip',{keyPath:'id'});r.result.createObjectStore('video',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ng(r.error)});
const tx=async(mode,f)=>{const d=await db();try{return await new Promise((ok,ng)=>{const t=d.transaction(['clip','video'],mode),q=f(t.objectStore('clip'),t.objectStore('video'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>ng(t.error||Error('保存できませんでした'))})}finally{d.close()}};
let mine=[],now='',url='',showV=true,ready=null;
const fail=(id,m)=>{$(id).textContent=m||'';$(id).hidden=!m};

// ---- 動画を1コマずつ見て、体の33点を取る ----
const MODEL=['vision_wasm.wasm','pose.task'];
async function load(f,on){const r=await fetch(f);if(!r.ok)throw Error('読み取りの部品を取得できませんでした。電波のある所でもう一度お試しください');const n=+r.headers.get('content-length')||0,rd=r.body.getReader(),a=[];let k=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);k+=value.length;on(k)}return new Blob(a,{type:f.endsWith('wasm')?'application/wasm':'application/octet-stream'})}
async function detector(on){
  if(!ready)ready=(async()=>{const got=[0,0],p=i=>k=>{got[i]=k;on((got[0]+got[1])/19e6)};const[m,w,t]=await Promise.all([import('./vision.js'),load(MODEL[0],p(0)),load(MODEL[1],p(1))]);return{m,w:URL.createObjectURL(w),t:new Uint8Array(await t.arrayBuffer())}})().catch(e=>{ready=null;throw e});
  const{m,w,t}=await ready;return m.PoseLandmarker.createFromOptions({wasmLoaderPath:new URL('vision_wasm.js',location).href,wasmBinaryPath:w},{baseOptions:{modelAssetBuffer:t.slice(),delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.4,minTrackingConfidence:.4})}
const seek=(v,t)=>new Promise(ok=>{let z;const f=()=>{clearTimeout(z);v.removeEventListener('seeked',f);ok()};v.addEventListener('seeked',f);z=setTimeout(f,3000);v.currentTime=t});
let halt=false;
// 場面の切り替わりを見つける: 小さく縮めた画面が、それまでの変わり方に比べて急に大きく変わったコマ
function cutter(){const c=document.createElement('canvas');c.width=32;c.height=18;const g=c.getContext('2d',{willReadFrequently:true});let last=null;const h=[];return src=>{g.drawImage(src,0,0,32,18);const q=g.getImageData(0,0,32,18).data,x=new Float32Array(576);for(let i=0;i<576;i++)x[i]=q[i*4]*.3+q[i*4+1]*.59+q[i*4+2]*.11;let d=0;if(last){for(let i=0;i<576;i++)d+=Math.abs(x[i]-last[i]);d/=576}
  const m=h.slice(-24).sort((a,b)=>a-b)[Math.min(h.length,24)>>1]||0,cut=!!last&&d>24&&d>4*Math.max(m,3);last=x;if(!cut)h.push(d);return cut}}
// 場面ごとに分け、いちばん長い場面だけを残す。cuts: 切り替わった秒
function longest(d,cuts,T){if(!cuts.length)return d;const e=[0,...cuts,T+1e-3],S=e.slice(1).map((z,i)=>({a:e[i],b:z,f:d.frames.filter(f=>f.t>=e[i]-1e-6&&f.t<z-1e-6)})).sort((x,y)=>y.f.length-x.f.length)[0];return{...d,frames:S.f,rate:S.f.length/Math.max(1,d.at.filter(t=>t>=S.a-1e-6&&t<S.b-1e-6).length),scenes:{n:cuts.length+1,a:S.a,b:Math.min(T,S.b)}}}
async function read(v,a,b,on,crop){ // 秒 a〜b を読む。戻り値は tools/video_to_landmarks.py と同じ形
  const lm=await detector(k=>on('読み取りの準備をしています。初回だけ約19MBを読み込みます',k));if(halt){lm.close();throw 0}
  const st=Math.min(1/12,Math.max(1/20,(b-a)/300)),N=Math.floor((b-a)/st+1e-6)+1,warm=Math.min(8,N-1),[x0,y0,x1,y1]=crop||[0,0,1,1],W=v.videoWidth,H=v.videoHeight,sw=(x1-x0)*W,sh=(y1-y0)*H,k=Math.min(crop?2:1,720/Math.max(sw,sh)),c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);const g=c.getContext('2d',{willReadFrequently:true}),fr=[],cut=cutter(),cuts=[],at=[];
  try{for(let j=-warm;j<N;j++){if(halt)throw 0;const i=Math.abs(j);await seek(v,Math.min(a+i*st,v.duration-.01));g.drawImage(v,x0*W,y0*H,sw,sh,0,0,c.width,c.height);if(cut(c)){if(j>0)cuts.push(+(i*st).toFixed(4));await lm.setOptions({numPoses:1})}const r=lm.detectForVideo(c,Math.round((j+warm)*st*1000)+1);if(j<0)continue;at.push(i*st); // 最初は読み取りが安定しないので、数コマ先から逆向きに助走する
    if(r.landmarks[0])fr.push({t:+(i*st).toFixed(4),p:r.worldLandmarks[0].map(q=>[q.x,-q.y,-q.z]),v:r.landmarks[0].map(q=>q.visibility??1),s:r.landmarks[0].map(q=>[q.x,q.y])});
    on('体の動きを読み取っています',i*st/(b-a));await new Promise(r=>setTimeout(r))}}finally{lm.close()}
  return longest({aspect:c.width/c.height,frames:fr,rate:fr.length/at.length,at},cuts,b-a)}

/* 読み取る人を指で囲む部品。box: 画面の入れ物, size: 中の絵の[幅,高さ]。値は絵に対する割合 [左,上,右,下] */
function cropper(box,size,onset){const l=document.createElement('div');l.className='crp';l.innerHTML='<i hidden></i>';box.append(l);const i=l.firstChild;let c=null,s=null;
  const put=()=>{const[w,h]=size(),W=box.clientWidth,H=box.clientHeight,k=Math.min(W/w,H/h)||1;Object.assign(l.style,{left:(W-w*k)/2+'px',top:(H-h*k)/2+'px',width:w*k+'px',height:h*k+'px'});i.hidden=!c;if(c)Object.assign(i.style,{left:c[0]*100+'%',top:c[1]*100+'%',width:(c[2]-c[0])*100+'%',height:(c[3]-c[1])*100+'%'})},at=e=>{const r=l.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(x=>Math.max(0,Math.min(1,x)))};
  l.onpointerdown=e=>{s=at(e);l.setPointerCapture(e.pointerId);e.preventDefault()};l.onpointermove=e=>{if(!s)return;const q=at(e);c=[Math.min(s[0],q[0]),Math.min(s[1],q[1]),Math.max(s[0],q[0]),Math.max(s[1],q[1])];put()};l.onpointerup=l.onpointercancel=()=>{if(!s)return;s=null;if(c&&(c[2]-c[0]<.08||c[3]-c[1]<.12))c=null;else l.classList.remove('on');put();onset(c)};
  new ResizeObserver(put).observe(box);return{get:()=>c,set:x=>{c=x||null;l.classList.remove('on');put();onset(c)},draw:v=>{l.classList.toggle('on',v);put()},put,drawing:()=>l.classList.contains('on')}}

// ---- 撮影 ----
const D=$('rec'),v=$('rv'),CR=cropper(D.querySelector('.see'),()=>[v.videoWidth||16,v.videoHeight||9],c=>{$('rcrop').textContent=c?'囲みを消す':'読み取る人を囲む'});$('rcrop').onclick=()=>{if(CR.get())return CR.set(null);const on=!CR.drawing();CR.draw(on);$('rcrop').textContent=on?'人のまわりを、指でななめになぞる':'読み取る人を囲む'};let stream=null,mr=null,face='environment',tick=0,blob=null,cur=null,ac=null;
const step=k=>{for(const i of[1,2,3])$('r'+i).hidden=i!==k;$('rturn').hidden=k!==1;$('rcrop').hidden=k!==2;if(k!==2)CR.draw(false);D.querySelector('.crp').hidden=k===1;$('rx').hidden=k===3};
const off=()=>{stream&&stream.getTracks().forEach(t=>t.stop());stream=null};
const beep=(f,d=.12)=>{try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.25;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
function idle(){clearInterval(tick);tick=0;$('rcnt').textContent='';$('rtime').hidden=true;$('shot').className='';$('shot').setAttribute('aria-label','撮影を始める');for(const k of['rwait','rlen','rturn'])$(k).disabled=false}
async function camera(){fail('myerr');if(!navigator.mediaDevices?.getUserMedia){fail('myerr','この画面ではカメラを使えません。「動画を選ぶ」から、撮影済みの動画を使ってください。');return}
  off();let s;try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:face,width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}
  catch(e){if(D.open)D.close();fail('myerr',e.name==='NotAllowedError'?'カメラの使用が許可されていません。スマホの設定でこのアプリ(またはブラウザ)のカメラを許可するか、「動画を選ぶ」から撮影済みの動画を使ってください。':'カメラを開けませんでした。ほかのアプリがカメラを使っていないか確かめてください。');return}
  stream=s;viewer.stop();if(!D.open)D.showModal();idle();step(1);v.controls=false;v.removeAttribute('src');v.srcObject=s;v.className=s.getVideoTracks()[0].getSettings().facingMode==='user'||face==='user'?'mir':'';v.play().catch(()=>{})}
function start(){const type=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  if(!window.MediaRecorder){fail('myerr','この端末ではアプリ内の撮影ができません。スマホのカメラで撮って、「動画を選ぶ」から使ってください。');D.close();return}
  const parts=[],T=+$('rlen').value;mr=new MediaRecorder(stream,{...(type?{mimeType:type}:{}),videoBitsPerSecond:4e6});mr.ondataavailable=e=>e.data.size&&parts.push(e.data);
  mr.onstop=()=>{const m=mr;mr=null;idle();off();if(!D.open||m.drop)return;beep(660,.35);edit(new Blob(parts,{type:(m.mimeType||'video/mp4').split(';')[0]}),'')};
  mr.start(500);beep(1320,.3);const t0=performance.now();$('rcnt').textContent='';$('rtime').hidden=false;$('shot').className='on';$('shot').setAttribute('aria-label','撮影を止める');
  const show=()=>{const s=(performance.now()-t0)/1000;$('rtime').textContent=`撮影中 ${Math.min(T,s).toFixed(0)} / ${T}秒`;if(s>=T)halt1()};clearInterval(tick);tick=setInterval(show,200);show()}
const halt1=()=>{if(mr&&mr.state!=='inactive'){clearInterval(tick);mr.stop()}};
$('shot').onclick=()=>{if(mr)return halt1();if(tick)return idle();try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
  for(const k of['rwait','rlen','rturn'])$(k).disabled=true;let n=+$('rwait').value;if(!n)return start();$('shot').className='on';$('shot').setAttribute('aria-label','取り消す');const f=()=>{if(!n)return start();$('rcnt').textContent=n;if(n<=3)beep(880);n--};clearInterval(tick);tick=setInterval(f,1000);f()};
$('rturn').onclick=()=>{face=face==='user'?'environment':'user';camera()};
$('r-cam').onclick=camera;$('r-pick').onclick=()=>$('r-file').click();
$('r-file').onchange=()=>{const f=$('r-file').files[0];$('r-file').value='';if(f){fail('myerr');viewer.stop();if(!D.open)D.showModal();edit(f,f.name)}};
D.addEventListener('close',()=>{if(mr){mr.drop=1;halt1()}halt=true;idle();off();v.pause();v.srcObject=null;v.removeAttribute('src');v.load();if(cur)URL.revokeObjectURL(cur);cur=null;blob=null});
D.addEventListener('cancel',e=>{if(!$('r3').hidden)e.preventDefault()});$('rx').onclick=()=>D.close();

// ---- 使う範囲と向きを決める ----
let eg=0;D.addEventListener('close',()=>{eg++;zoom(null)});
async function edit(b,from,redo,pro){const my=++eg;edit.mark=false;zoom(null);blob=b;edit.pro=pro;CR.set(redo?redo.crop:null);$('rslow').value=redo?redo.slow||1:pro?pro.speed||1:1;edit.from=from;edit.redo=redo;$('rback').textContent=redo?'やめる':'やり直す';fail('rerr');step(2);v.className='';v.srcObject=null;if(cur)URL.revokeObjectURL(cur);v.src=cur=URL.createObjectURL(b);v.preload='auto';$('rgo').disabled=true;
  try{await new Promise((ok,ng)=>{v.onloadeddata=ok;v.onerror=()=>ng(Error('この動画は開けませんでした。別の動画でお試しください'));setTimeout(()=>ng(Error('動画を開くのに時間がかかりすぎています。別の動画でお試しください')),20000);v.load()});
    if(!isFinite(v.duration)){await new Promise(ok=>{const f=()=>{if(isFinite(v.duration)){v.removeEventListener('durationchange',f);ok()}};v.addEventListener('durationchange',f);setTimeout(ok,5000);v.currentTime=1e7});await seek(v,0)}
    if(!isFinite(v.duration)||v.duration<.8)throw Error('動画が短すぎます。1秒以上の動画を使ってください');
  }catch(e){v.onerror=null;fail('rerr',e.message);return}
  v.onerror=null;const T=v.duration;for(const k of['ra','rb'])$(k).max=T.toFixed(1);$('ra').value=0;$('rb').value=Math.min(T,MAX);const d=new Date;$('rname').value=pro?pro.ja:`${d.getMonth()+1}月${d.getDate()}日の動画${mine.length?' '+(mine.length+1):''}`;if(pro){$('rface').value=pro.facing;$('rkind').value=pro.kind}CR.put();if(pro?.film){const q=await frame(my);if(my!==eg)return;if(q){edit.mark=true;CR.set(q.crop);zoom(q.crop);$('ra').value=q.a;$('rb').value=q.b}else if(pro.share){edit.pro=null;$('rname').value=`${d.getMonth()+1}月${d.getDate()}日の動画${mine.length?' '+(mine.length+1):''}`}else fail('rerr','緑の枠が見つかりませんでした。つまみで使う範囲を決め、「読み取る人を囲む」で選手を囲んでください。')}if(redo){$('ra').value=redo.a;$('rb').value=redo.a+redo.keys.at(-1)[0]/(redo.slow||1);$('rname').value=redo.ja;$('rface').value=redo.facing||'';$('rkind').value=redo.hang?'hang':redo.bar?'bar':''}$('rgo').disabled=false;lab();loop()}
/* 画面録画は動画の部分が小さいので、そこだけを大きく見せる。選手を囲む部品も同じだけ動かす(指の位置は、動かしたあとの場所から計算される) */
let big=null;function zoom(q){big=q||null;const B=D.querySelector('.see'),l=B.querySelector('.crp'),W=B.clientWidth,H=B.clientHeight,w=v.videoWidth,h=v.videoHeight;if(!big||!w||!W){v.style.transform=l.style.transform='';return}
  const k=Math.min(W/w,H/h),x=(W-w*k)/2,y=(H-h*k)/2,cw=(q[2]-q[0])*w*k,ch=(q[3]-q[1])*h*k,s=Math.min(W/cw,H/ch)*.97,T=`translate(${W/2-s*(x+q[0]*w*k+cw/2)}px,${H/2-s*(y+q[1]*h*k+ch/2)}px) scale(${s})`;v.style.transformOrigin='0 0';l.style.transformOrigin=`${-x}px ${-y}px`;v.style.transform=l.style.transform=T}
new ResizeObserver(()=>zoom(big)).observe(D.querySelector('.see'));
// 画面録画から、緑の枠に囲まれた動画の部分と範囲を探す
async function frame(my){const L=['ra','rb','rcrop'].map($);L.forEach(x=>x.disabled=true);try{return await FILM.scan(v,seek,k=>{if(my===eg)$('rlab').textContent=`録画の中から、動画の部分を探しています(${Math.round(k*100)}%)`},()=>my!==eg)}catch{return null}finally{L.forEach(x=>x.disabled=false)}}
const lab=()=>$('rlab').textContent=`使う範囲 ${(+$('ra').value).toFixed(1)}〜${(+$('rb').value).toFixed(1)}秒。${edit.mark?'動画の部分と範囲は、緑の枠から自動で合わせました。ほかの人も映っているときは「囲みを消す」を押し、選手だけを囲み直してください':edit.pro?'選手のまわりを囲み、選手がひとりで映り続けている所だけにします':'歩いて入る所や止めに行く所は外します'}`;
const loop=()=>{v.currentTime=+$('ra').value;v.play().catch(()=>{})};v.addEventListener('timeupdate',()=>{if(!$('r2').hidden&&v.src&&!v.paused&&v.currentTime>=+$('rb').value)loop()});v.addEventListener('ended',()=>{if(!$('r2').hidden)loop()});
$('ra').oninput=()=>{const a=$('ra'),b=$('rb');if(+a.value>b.max-.8)a.value=b.max-.8;if(b.value-a.value<.8)b.value=+a.value+.8;if(b.value-a.value>MAX)b.value=+a.value+MAX;lab();v.pause();v.currentTime=+a.value};
$('rb').oninput=()=>{const a=$('ra'),b=$('rb');if(+b.value<.8)b.value=.8;if(b.value-a.value<.8)a.value=b.value-.8;if(b.value-a.value>MAX)a.value=b.value-MAX;lab();v.pause();v.currentTime=+b.value};$('ra').onchange=$('rb').onchange=loop;
$('rback').onclick=()=>{if(edit.redo)D.close();else if(edit.pro){D.close();COACH.back()}else if(edit.from)$('r-file').click();else camera()};$('rstop').onclick=()=>{halt=true};
$('rgo').onclick=async()=>{const a=+$('ra').value,b=+$('rb').value,redo=edit.redo,pro=edit.pro,crop=CR.get(),o={a,ja:$('rname').value.trim()||(pro?'選手の動画':'自分の動画'),facing:$('rface').value,kind:$('rkind').value,slow:+$('rslow').value,crop,redo,blob,...(pro||redo?.pro?{pro:1}:{}),...(pro?.yt?{yt:pro.yt}:redo?.yt?{yt:redo.yt}:{})};halt=false;fail('rerr');step(3);v.pause();
  let lock;try{lock=await navigator.wakeLock?.request('screen')}catch{}
  try{say('準備しています',0);const d=await read(v,a,b,say,crop);say('骨と筋肉の動きに変えています',1);await new Promise(r=>setTimeout(r,60));const id=await save(d,o);if(edit.mark)COACH.done();D.close();viewer.go(id);viewer.tab(o.pro?'one':'my')
  }catch(e){step(2);if(e!==0)fail('rerr',e.message||'読み取れませんでした');v.play().catch(()=>{})}finally{lock?.release?.()}};
const say=(m,k)=>{$('rmsg').textContent=m;$('rpg').value=Math.min(1,k)};
/* 読み取った点を動きに変えて保存する。a: 動画の中の始まりの秒, slow: 動画の再生の速さ(0.5 なら半分の速さのスロー), yt: YouTube の {id}, blob: 元の動画(無いこともある) */
async function save(d,{a,ja,facing,kind,redo,blob,crop,slow=1,yt,pro}){
    if(d.frames.length<8||d.rate<.3)throw Error('体を見つけられませんでした。全身が映っているか、明るさは足りているかを確かめて、'+(pro?'別の場面を選んでください。':'撮り直してください。'));
    if(slow!==1)d.frames.forEach(f=>{f.t=+(f.t*slow).toFixed(4)});
    const c=CAPTURE(RIG,viewer.meta).toClip(d,{ja,facing,kind}),id=redo?redo.id:'my'+Date.now(),t0=c.keys[0][0],warn=[],away=pro?'もっと引いて映っている場面を選ぶと正確になります':'あと1mほど離れて撮ると正確になります',back=pro?'斜め後ろから映っている場面を選ぶと正確になります':'斜め後ろから撮ると正確になります';
    if(d.scenes)warn.push(`途中で場面が切り替わっていたので、${d.scenes.n}つの場面のうち、いちばん長い場面(${((a+d.scenes.a)).toFixed(1)}〜${(a+d.scenes.b).toFixed(1)}秒)だけを使いました`);
    if(d.rate<.85)warn.push(`体を見失ったコマが${Math.round((1-d.rate)*100)}%ありました`);if(c.legs)warn.push('脚が体や器具の陰に隠れているので、脚の形は推定です');else if(c.unseen?.includes('femur'))warn.push('脚が映っていないので、脚は立った形の仮の表示です');if(c.unseen?.includes('hand'))warn.push('手首から先が映っていないので、前腕と手は仮の表示です');if(c.out>.25)warn.push('ひじが画面の外に出ている時間が長く、その間の腕の向きは推定です。'+away);if(c.hid>.25)warn.push('腕が体の陰に隠れている時間が長く、その間の腕の向きは推定です。'+back);if(c.bad>.1)warn.push(`読み取りが乱れたコマ(${Math.round(c.bad*100)}%)は、前後のコマからつなぎました`);if(c.fixed>.25)warn.push('前後の見分けがつきにくい動画でした。「映っている向き」が合っているか確かめてください');
    c.keys.forEach(k=>{k[0]=+(k[0]-t0).toFixed(3)});
    const rec={...c,id,my:1,ver:VER,view:'film',cam:kind==='hang'?[4.1,1.5]:[4,.98],date:redo?redo.date:Date.now(),a:a+t0/slow,warn,...(slow!==1?{slow}:{}),...(crop?{crop}:{}),...(pro?{pro:1}:{}),...(yt?{yt}:{}),...(blob?{file:1}:{}),...(redo?.ex&&!redo.auto?{ex:redo.ex}:{}),...(redo?.vs?{vs:redo.vs}:{}),...(kind?{bar:1}:{}),...(kind==='hang'?{hang:1}:{}),note:[(pro?'選手の動画':'自分の動画')+'から読み取った動きです。背骨の細かい曲がりと肩甲骨の動きは推定です。',...warn.map(w=>w+'。')].join('')};
    const buf=blob&&await blob.arrayBuffer(),type=blob?.type;try{await tx('readwrite',(k,z)=>{k.put(rec);if(buf)z.put({id,buf,type})})}catch(e){throw Error('端末の空きが足りず、保存できませんでした。いらない動画を消してからお試しください。')}
    navigator.storage?.persist?.();if(redo)mine[mine.indexOf(redo)]=rec;else mine.unshift(rec);viewer.addClip(rec);return id}

// ---- 保存した動画の一覧と、元の動画の同時再生 ----
const O=$('orig');
function draw(){const u=$('mine');u.innerHTML='';for(const c of mine){const li=document.createElement('li'),b=document.createElement('button'),on=c.id===now;b.className='play';b.setAttribute('aria-current',on);{const n=document.createElement('span');if(c.pro){const k=document.createElement('b');k.textContent='選手';n.append(k)}n.append(c.ja);b.append(n)}const s=document.createElement('small');s.textContent=`${c.keys.at(-1)[0].toFixed(0)}秒`;b.append(s);b.onclick=()=>viewer.go(c.id);li.append(b);
  if(on){const m=document.createElement('div');m.className='more';m.innerHTML='<p></p><input type="text" maxlength="30" aria-label="名前"><p class="old" hidden>動きの読み取り方を改善しました。「読み直す」を押すと、この動画を新しい方法で計算し直します。</p><div class="row"><button class="an">動きを分析する</button><button class="redo">読み直す</button><button class="vis"></button><button class="get">動画を取り出す</button><button class="del">消す</button></div>';m.firstChild.textContent=c.note;const i=m.querySelector('input');i.value=c.ja;i.onchange=()=>{c.ja=i.value.trim()||c.ja;tx('readwrite',k=>k.put(c));$('nm').textContent=c.ja;draw()};
    m.querySelector('.old').hidden=c.ver===VER;m.querySelector('.an').onclick=()=>viewer.tab('one');const film=c.file||!c.yt;for(const q of['.vis','.get'])m.querySelector(q).hidden=!film;m.querySelector('.redo').onclick=async()=>{if(!film)return COACH.open(c);const r=await tx('readonly',(k,z)=>z.get(c.id)).catch(()=>0);if(!r)return fail('myerr','元の動画が見つかりませんでした');fail('myerr');viewer.stop();if(!D.open)D.showModal();edit(new Blob([r.buf],{type:r.type}),c.ja,c)};
    const w=m.querySelector('.vis');w.textContent=showV?'元の動画を隠す':'元の動画を並べる';w.onclick=()=>{showV=!showV;O.hidden=!showV;room();draw()};m.querySelector('.get').onclick=()=>give(c);
    const x=m.querySelector('.del');x.onclick=async()=>{if(!x.classList.contains('sure')){x.classList.add('sure');x.textContent='本当に消す';return}await tx('readwrite',(k,z)=>{k.delete(c.id);z.delete(c.id)});mine=mine.filter(q=>q!==c);viewer.removeClip(c.id);draw()};li.append(m)}u.append(li)}}
async function give(c){const r=await tx('readonly',(k,z)=>z.get(c.id));if(!r)return;const f=new File([r.buf],c.ja.replace(/[\\/:*?"<>|]/g,'_')+(/webm/.test(r.type)?'.webm':/quicktime/.test(r.type)?'.mov':'.mp4'),{type:r.type||'video/mp4'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
self.onmotion=async m=>{const id=m.my?m.id:'';if(id===now){draw();return}now=id;draw();O.hidden=true;room();O.pause();if(url){URL.revokeObjectURL(url);url='';O.removeAttribute('src');O.load()}if(!id)return;
  const r=await tx('readonly',(k,z)=>z.get(id)).catch(()=>0);if(!r||now!==id)return;O.src=url=URL.createObjectURL(new Blob([r.buf],{type:r.type}));O.hidden=!showV;room()};
const room=()=>viewer.shift(O.hidden?0:O.offsetWidth+12); // 元の動画と重ならないよう、骨格を右へ寄せる
// 囲んだ動画は、囲んだ所だけを大きく見せる
function fit(){const c=mine.find(c=>c.id===now),q=c&&c.crop;O.style.clipPath=O.style.transform='';if(!q||!O.offsetWidth)return;const w=O.offsetWidth,h=O.offsetHeight,k=Math.min(1/(q[2]-q[0]),($('stage').clientHeight-140)/(h*(q[3]-q[1])));O.style.transformOrigin='0 0';O.style.clipPath=`inset(${q[1]*100}% ${(1-q[2])*100}% ${(1-q[3])*100}% ${q[0]*100}%)`;O.style.transform=`scale(${k}) translate(${-q[0]*w}px,${-q[1]*h}px)`}
O.addEventListener('loadedmetadata',()=>{room();fit()});addEventListener('resize',fit);addEventListener('resize',room);
(function sync(){requestAnimationFrame(sync);if(!now||O.hidden||O.readyState<1||!self.viewer)return;const n=viewer.now(),c=mine.find(c=>c.id===now);if(!c||n.id!==now)return;const sp=c.slow||1,t=c.a+n.t/sp,d=Math.abs(O.currentTime-t);
  if(n.playing&&!D.open){{const q=Math.max(.0625,Math.min(16,n.speed/sp));if(O.playbackRate!==q)O.playbackRate=q}if(d>.25&&!O.seeking)O.currentTime=t;if(O.paused)O.play().catch(()=>{})}else{if(!O.paused)O.pause();if(d>.03&&!O.seeking)O.currentTime=t}})();
const w=setInterval(async()=>{if(!self.viewer)return;clearInterval(w);const all=await tx('readonly',k=>k.getAll()).catch(()=>[]);mine=(all||[]).sort((a,b)=>b.date-a.date);mine.forEach(viewer.addClip);draw();if(mine.some(c=>c.id===viewer.store.id)){viewer.tab('my');viewer.go(viewer.store.id)}},100);
$('r-pro').onclick=()=>COACH.open();
self.REC={read,edit,save,detector,cutter,longest,cropper,put:c=>tx('readwrite',k=>k.put(c)),mine:()=>mine,draw,show:o=>{viewer.stop();if(!D.open)D.showModal();edit(o.file,o.name||o.file.name||'動画',null,o)},mineFile:(f,n)=>{fail('myerr');viewer.stop();if(!D.open)D.showModal();edit(f,n||f.name||'動画')},stop:v=>v===undefined?halt:halt=v};
})();
