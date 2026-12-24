/* 自分の動画: アプリ内で撮影 → 端末の中で体の33点を読み取る → 骨と筋肉の動きにして保存する。
   動画も結果も IndexedDB(端末の中)に置き、外へは送らない(index.html の CSP でも通信先を絞ってある) */
(()=>{
const $=id=>document.getElementById(id),MAX=30,VER=2; // VER: 読み取り方の版。古い版で保存した動画には「読み直す」をすすめる
document.head.insertAdjacentHTML('beforeend',`<style>
#tabs{grid-template-columns:auto auto auto auto}#tabs button{padding-inline:4px;white-space:nowrap}
#p-my .go{display:grid;grid-template-columns:1fr 1fr;gap:8px}#p-my .go button,#rec .main{background:var(--on);color:var(--onink);border-color:var(--on);font-weight:700}
#p-my .go button+button,#p-my .del.sure{background:none;color:var(--ink);border-color:var(--line)}#p-my .del.sure{border-color:var(--short);color:var(--short)}
#mine{display:grid;gap:8px;margin:14px 0 0;padding:0;list-style:none}#mine li{border:1px solid var(--line);border-radius:10px;overflow:hidden}
#mine .play{display:grid;grid-template-columns:1fr auto;gap:0 8px;width:100%;text-align:left;border:0;border-radius:0;padding:9px 13px;line-height:1.4}#mine .play small{color:var(--sub);font-weight:400}
#mine li:has(.play[aria-current=true]){border-color:var(--on)}#mine .more{padding:0 13px 12px;display:grid;gap:8px}#mine .more p{margin:0;font-size:14px;color:var(--sub);line-height:1.5}
#rec input[type=text],#mine input{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:6px 12px;width:100%}
#howto{margin:14px 0 0;padding-left:1.2em;font-size:15px}#howto li{margin:3px 0}
#rec{border:0;padding:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;background:var(--bg);color:var(--ink)}#rec[open]{display:grid;grid-template-rows:minmax(0,1fr) auto}
#rec .see{position:relative;background:#120c12;overflow:hidden}#rec video{width:100%;height:100%;object-fit:contain;display:block}#rec video.mir{transform:scaleX(-1)}
#rec .x{position:absolute;top:10px;right:10px;background:#241a24d9}#rec .turn{position:absolute;top:10px;left:10px;background:#241a24d9}
#rcnt{position:absolute;inset:0;display:grid;place-items:center;font-size:min(46vw,46vh);font-weight:900;line-height:1;pointer-events:none;text-shadow:0 0 24px #000}#rtime{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#241a24d9;border-radius:8px;padding:4px 12px;font-variant-numeric:tabular-nums;white-space:nowrap}
#rec .ctl{padding:12px 16px calc(14px + env(safe-area-inset-bottom));display:grid;gap:10px;max-width:560px;width:100%;margin:auto;max-height:62vh;overflow:auto}#rec .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#rec label{display:grid;gap:3px;font-size:14px;color:var(--sub)}#rec select{width:100%}#rec input[type=range]{width:100%;height:36px;accent-color:var(--gold)}#rec p{margin:0;font-size:15px;line-height:1.55}#rec progress{width:100%}#rec .err{color:#ffb3a8}
#shot{justify-self:center;width:72px;height:72px;border-radius:50%;border:4px solid var(--on);padding:5px;display:grid;place-items:center}#shot i{width:100%;height:100%;border-radius:50%;background:var(--short);transition:.15s}#shot.on i{width:46%;height:46%;border-radius:6px}
#orig{position:absolute;left:12px;top:64px;width:min(32%,210px);max-height:calc(100% - 128px);border-radius:8px;border:1px solid var(--line);background:#120c12;pointer-events:none}
@media(min-width:900px){#orig{top:84px}}
@container stage (max-height:270px){#orig{top:58px;max-height:calc(100% - 116px);width:auto;max-width:30%}}
</style>`);
$('t-list').textContent='種目';$('t-mus').textContent='筋肉';
$('tabs').insertAdjacentHTML('beforeend','<button role="tab" id="t-my" aria-controls="p-my">自分の動画</button>');
$('p-mus').insertAdjacentHTML('afterend',`<div class="pane" id="p-my" role="tabpanel" aria-labelledby="t-my" hidden>
<div class="go"><button id="r-cam">撮影する</button><button id="r-pick">動画を選ぶ</button></div><input type="file" id="r-file" accept="video/*" hidden>
<p class="fine">撮った動きを、骨と筋肉の動きに変えます。動画はこの端末の中だけに保存し、外へは送りません。</p>
<p class="err" id="myerr" role="alert" hidden></p><ul id="mine"></ul>
<section><h2>うまく読み取るコツ</h2><ul id="howto"><li>2〜3m離れ、頭から足先まで全身を入れる</li><li>動かしたときに、ひじと手が画面からはみ出さないようにする</li><li>背中側から、腰の高さで撮る。腕が体に隠れる動きは、斜め後ろから撮る</li><li>スマホは三脚や台に固定する</li><li>体の線がわかる服を着て、明るい場所で撮る</li><li>ほかの人が映らないようにする</li></ul></section></div>`);
$('stage').insertAdjacentHTML('beforeend','<video id="orig" muted playsinline hidden aria-label="元の動画"></video>');
document.body.insertAdjacentHTML('beforeend',`<dialog id="rec" aria-label="動画の撮影"><div class="see"><video id="rv" muted playsinline></video><div id="rcnt" aria-live="assertive"></div><div id="rtime" hidden></div><button class="turn" id="rturn">カメラを切り替え</button><button class="x" id="rx">閉じる</button></div>
<div class="ctl" id="r1"><div class="two"><label>押してから始まるまで<select id="rwait"><option value="0">すぐ</option><option value="5" selected>5秒</option><option value="10">10秒</option></select></label><label>撮る長さ<select id="rlen"><option value="5">5秒</option><option value="10" selected>10秒</option><option value="20">20秒</option><option value="30">30秒</option></select></label></div><button id="shot" aria-label="撮影を始める"><i></i></button></div>
<div class="ctl" id="r2" hidden><p id="rlab"></p><div class="two"><label>使う範囲の始め<input type="range" id="ra" min="0" step="0.1"></label><label>使う範囲の終わり<input type="range" id="rb" min="0" step="0.1"></label></div>
<div class="two"><label>映っている向き<select id="rface"><option value="back">背中側</option><option value="front">前側</option><option value="">横・斜め</option></select></label><label>種目の形<select id="rkind"><option value="">立つ・座る・寝る</option><option value="bar">バーを両手で持つ</option><option value="hang">バーにぶら下がる</option></select></label></div>
<label>名前<input type="text" id="rname" maxlength="30"></label><div class="two"><button id="rback">やり直す</button><button class="main" id="rgo">動きに変える</button></div><p class="err" id="rerr" role="alert" hidden></p></div>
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
async function read(v,a,b,on){ // 秒 a〜b を読む。戻り値は tools/video_to_landmarks.py と同じ形
  const lm=await detector(k=>on('読み取りの準備をしています。初回だけ約19MBを読み込みます',k));if(halt){lm.close();throw 0}
  const st=Math.min(1/12,Math.max(1/20,(b-a)/300)),N=Math.floor((b-a)/st+1e-6)+1,warm=Math.min(8,N-1),k=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);const g=c.getContext('2d',{willReadFrequently:true}),fr=[];let n=0;
  try{for(let j=-warm;j<N;j++){if(halt)throw 0;const i=Math.abs(j);await seek(v,Math.min(a+i*st,v.duration-.01));g.drawImage(v,0,0,c.width,c.height);const r=lm.detectForVideo(c,Math.round((j+warm)*st*1000)+1);if(j<0)continue;n++; // 最初は読み取りが安定しないので、数コマ先から逆向きに助走する
    if(r.landmarks[0])fr.push({t:+(i*st).toFixed(4),p:r.worldLandmarks[0].map(q=>[q.x,-q.y,-q.z]),v:r.landmarks[0].map(q=>q.visibility??1),s:r.landmarks[0].map(q=>[q.x,q.y])});
    on('体の動きを読み取っています',i*st/(b-a));await new Promise(r=>setTimeout(r))}}finally{lm.close()}
  return{aspect:c.width/c.height,frames:fr,rate:fr.length/n}}

// ---- 撮影 ----
const D=$('rec'),v=$('rv');let stream=null,mr=null,face='environment',tick=0,blob=null,cur=null,ac=null;
const step=k=>{for(const i of[1,2,3])$('r'+i).hidden=i!==k;$('rturn').hidden=k!==1;$('rx').hidden=k===3};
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
async function edit(b,from,redo){blob=b;edit.from=from;edit.redo=redo;$('rback').textContent=redo?'やめる':'やり直す';fail('rerr');step(2);v.className='';v.srcObject=null;if(cur)URL.revokeObjectURL(cur);v.src=cur=URL.createObjectURL(b);v.preload='auto';$('rgo').disabled=true;
  try{await new Promise((ok,ng)=>{v.onloadeddata=ok;v.onerror=()=>ng(Error('この動画は開けませんでした。別の動画でお試しください'));setTimeout(()=>ng(Error('動画を開くのに時間がかかりすぎています。別の動画でお試しください')),20000);v.load()});
    if(!isFinite(v.duration)){await new Promise(ok=>{const f=()=>{if(isFinite(v.duration)){v.removeEventListener('durationchange',f);ok()}};v.addEventListener('durationchange',f);setTimeout(ok,5000);v.currentTime=1e7});await seek(v,0)}
    if(!isFinite(v.duration)||v.duration<.8)throw Error('動画が短すぎます。1秒以上の動画を使ってください');
  }catch(e){v.onerror=null;fail('rerr',e.message);return}
  v.onerror=null;const T=v.duration;for(const k of['ra','rb'])$(k).max=T.toFixed(1);$('ra').value=0;$('rb').value=Math.min(T,MAX);const d=new Date;$('rname').value=`${d.getMonth()+1}月${d.getDate()}日の動画${mine.length?' '+(mine.length+1):''}`;if(redo){$('ra').value=redo.a;$('rb').value=redo.a+redo.keys.at(-1)[0];$('rname').value=redo.ja;$('rface').value=redo.facing||'';$('rkind').value=redo.hang?'hang':redo.bar?'bar':''}$('rgo').disabled=false;lab();loop()}
const lab=()=>$('rlab').textContent=`使う範囲 ${(+$('ra').value).toFixed(1)}〜${(+$('rb').value).toFixed(1)}秒。歩いて入る所や止めに行く所は外します`;
const loop=()=>{v.currentTime=+$('ra').value;v.play().catch(()=>{})};v.addEventListener('timeupdate',()=>{if(!$('r2').hidden&&v.src&&!v.paused&&v.currentTime>=+$('rb').value)loop()});v.addEventListener('ended',()=>{if(!$('r2').hidden)loop()});
$('ra').oninput=()=>{const a=$('ra'),b=$('rb');if(+a.value>b.max-.8)a.value=b.max-.8;if(b.value-a.value<.8)b.value=+a.value+.8;if(b.value-a.value>MAX)b.value=+a.value+MAX;lab();v.pause();v.currentTime=+a.value};
$('rb').oninput=()=>{const a=$('ra'),b=$('rb');if(+b.value<.8)b.value=.8;if(b.value-a.value<.8)a.value=b.value-.8;if(b.value-a.value>MAX)a.value=b.value-MAX;lab();v.pause();v.currentTime=+b.value};$('ra').onchange=$('rb').onchange=loop;
$('rback').onclick=()=>{if(edit.redo)D.close();else if(edit.from)$('r-file').click();else camera()};$('rstop').onclick=()=>{halt=true};
$('rgo').onclick=async()=>{const a=+$('ra').value,b=+$('rb').value,kind=$('rkind').value,ja=$('rname').value.trim()||'自分の動画',facing=$('rface').value,redo=edit.redo;halt=false;fail('rerr');step(3);v.pause();
  const say=(m,k)=>{$('rmsg').textContent=m;$('rpg').value=Math.min(1,k)};let lock;try{lock=await navigator.wakeLock?.request('screen')}catch{}
  try{say('準備しています',0);const d=await read(v,a,b,say);if(d.frames.length<8||d.rate<.3)throw Error('体を見つけられませんでした。全身が映っているか、明るさは足りているかを確かめて、撮り直してください。');
    say('骨と筋肉の動きに変えています',1);await new Promise(r=>setTimeout(r,60));
    const c=CAPTURE(RIG,viewer.meta).toClip(d,{ja,facing,kind}),id=redo?redo.id:'my'+Date.now(),t0=c.keys[0][0],warn=[];
    if(d.rate<.85)warn.push(`体を見失ったコマが${Math.round((1-d.rate)*100)}%ありました`);if(c.legs)warn.push('脚が体や器具の陰に隠れているので、脚の形は推定です');else if(c.unseen?.includes('femur'))warn.push('脚が映っていないので、脚は立った形の仮の表示です');if(c.unseen?.includes('hand'))warn.push('手首から先が映っていないので、前腕と手は仮の表示です');if(c.out>.25)warn.push('ひじが画面の外に出ている時間が長く、その間の腕の向きは推定です。あと1mほど離れて撮ると正確になります');if(c.hid>.25)warn.push('腕が体の陰に隠れている時間が長く、その間の腕の向きは推定です。斜め後ろから撮ると正確になります');if(c.bad>.1)warn.push(`読み取りが乱れたコマ(${Math.round(c.bad*100)}%)は、前後のコマからつなぎました`);if(c.fixed>.25)warn.push('前後の見分けがつきにくい動画でした。「映っている向き」が合っているか確かめてください');
    c.keys.forEach(k=>{k[0]=+(k[0]-t0).toFixed(3)});
    const rec={...c,id,my:1,ver:VER,view:'film',cam:kind==='hang'?[4.1,1.5]:[4,.98],date:redo?redo.date:Date.now(),a:a+t0,warn,...(kind?{bar:1}:{}),...(kind==='hang'?{hang:1}:{}),note:['自分の動画から読み取った動きです。背骨の細かい曲がりと肩甲骨の動きは推定です。',...warn.map(w=>w+'。')].join('')};
    const buf=await blob.arrayBuffer(),type=blob.type;try{await tx('readwrite',(k,z)=>{k.put(rec);z.put({id,buf,type})})}catch(e){throw Error('端末の空きが足りず、保存できませんでした。いらない動画を消してからお試しください。')}
    navigator.storage?.persist?.();if(redo)mine[mine.indexOf(redo)]=rec;else mine.unshift(rec);viewer.addClip(rec);D.close();viewer.tab('my');viewer.go(id)
  }catch(e){step(2);if(e!==0)fail('rerr',e.message||'読み取れませんでした');v.play().catch(()=>{})}finally{lock?.release?.()}};

// ---- 保存した動画の一覧と、元の動画の同時再生 ----
const O=$('orig');
function draw(){const u=$('mine');u.innerHTML='';for(const c of mine){const li=document.createElement('li'),b=document.createElement('button'),on=c.id===now;b.className='play';b.setAttribute('aria-current',on);b.append(c.ja);const s=document.createElement('small');s.textContent=`${c.keys.at(-1)[0].toFixed(0)}秒`;b.append(s);b.onclick=()=>viewer.go(c.id);li.append(b);
  if(on){const m=document.createElement('div');m.className='more';m.innerHTML='<p></p><input type="text" maxlength="30" aria-label="名前"><p class="old" hidden>動きの読み取り方を改善しました。「読み直す」を押すと、この動画を新しい方法で計算し直します。</p><div class="row"><button class="redo">読み直す</button><button class="vis"></button><button class="get">動画を取り出す</button><button class="del">消す</button></div>';m.firstChild.textContent=c.note;const i=m.querySelector('input');i.value=c.ja;i.onchange=()=>{c.ja=i.value.trim()||c.ja;tx('readwrite',k=>k.put(c));$('nm').textContent=c.ja;draw()};
    m.querySelector('.old').hidden=c.ver===VER;m.querySelector('.redo').onclick=async()=>{const r=await tx('readonly',(k,z)=>z.get(c.id)).catch(()=>0);if(!r)return fail('myerr','元の動画が見つかりませんでした');fail('myerr');viewer.stop();if(!D.open)D.showModal();edit(new Blob([r.buf],{type:r.type}),c.ja,c)};
    const w=m.querySelector('.vis');w.textContent=showV?'元の動画を隠す':'元の動画を並べる';w.onclick=()=>{showV=!showV;O.hidden=!showV;room();draw()};m.querySelector('.get').onclick=()=>give(c);
    const x=m.querySelector('.del');x.onclick=async()=>{if(!x.classList.contains('sure')){x.classList.add('sure');x.textContent='本当に消す';return}await tx('readwrite',(k,z)=>{k.delete(c.id);z.delete(c.id)});mine=mine.filter(q=>q!==c);viewer.removeClip(c.id);draw()};li.append(m)}u.append(li)}}
async function give(c){const r=await tx('readonly',(k,z)=>z.get(c.id));if(!r)return;const f=new File([r.buf],c.ja.replace(/[\\/:*?"<>|]/g,'_')+(/webm/.test(r.type)?'.webm':/quicktime/.test(r.type)?'.mov':'.mp4'),{type:r.type||'video/mp4'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
self.onmotion=async m=>{const id=m.my?m.id:'';if(id===now){draw();return}now=id;draw();O.hidden=true;room();O.pause();if(url){URL.revokeObjectURL(url);url='';O.removeAttribute('src');O.load()}if(!id)return;
  const r=await tx('readonly',(k,z)=>z.get(id)).catch(()=>0);if(!r||now!==id)return;O.src=url=URL.createObjectURL(new Blob([r.buf],{type:r.type}));O.hidden=!showV;room()};
const room=()=>viewer.shift(O.hidden?0:O.offsetWidth+12); // 元の動画と重ならないよう、骨格を右へ寄せる
O.addEventListener('loadedmetadata',room);addEventListener('resize',room);
(function sync(){requestAnimationFrame(sync);if(!now||O.hidden||O.readyState<1||!self.viewer)return;const n=viewer.now(),c=mine.find(c=>c.id===now);if(!c||n.id!==now)return;const t=c.a+n.t,d=Math.abs(O.currentTime-t);
  if(n.playing&&!D.open){if(O.playbackRate!==n.speed)O.playbackRate=n.speed;if(d>.25&&!O.seeking)O.currentTime=t;if(O.paused)O.play().catch(()=>{})}else{if(!O.paused)O.pause();if(d>.03&&!O.seeking)O.currentTime=t}})();
const w=setInterval(async()=>{if(!self.viewer)return;clearInterval(w);const all=await tx('readonly',k=>k.getAll()).catch(()=>[]);mine=(all||[]).sort((a,b)=>b.date-a.date);mine.forEach(viewer.addClip);draw();if(mine.some(c=>c.id===viewer.store.id)){viewer.tab('my');viewer.go(viewer.store.id)}},100);
self.REC={read,edit,mine:()=>mine};
})();
