/* 選手の動画: YouTubeを公式の埋め込みプレーヤーで見て、使う範囲を決め、体の動きの数字だけを読み取る。
   動画のファイルは取り出さない。パソコン(Chrome/Edge)では、利用者が許可したこのタブの画面のうち、プレーヤーの部分だけを見て読み取り、画像は1コマごとに捨てる。
   画面を読み取れないスマホでは、動画のまわりに緑の枠を出して流し、利用者が画面を録画する。録画は record.js へ渡し、film.js が枠から動画の部分と範囲を見つける */
(()=>{
const $=id=>document.getElementById(id),HOST='https://www.youtube-nocookie.com',MAX=30;
const canRead=()=>!!(self.CropTarget&&navigator.mediaDevices?.getDisplayMedia);
document.head.insertAdjacentHTML('beforeend',`<style>
#coach{border:0;padding:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;background:var(--bg);color:var(--ink);overflow:auto}#coach .in{max-width:860px;margin:auto;padding:12px 16px calc(24px + env(safe-area-inset-bottom));display:grid;gap:14px}
#coach header{display:flex;align-items:center;justify-content:space-between;gap:10px}#coach h2{font-size:20px;margin:0}#coach h3{font-size:16px;margin:0 0 4px}#coach p,#coach ol{margin:0;font-size:15px;line-height:1.6}#coach ol{padding-left:1.4em}#coach .fine{font-size:14px;margin:0}
#coach .url{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}#coach input[type=text],#coach input[type=url]{font:inherit;color:var(--ink);background:var(--pan);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:6px 12px;width:100%}
#coach .main{background:var(--on);color:var(--onink);border-color:var(--on);font-weight:700}#coach a.btn{display:inline-block;border:1px solid var(--line);border-radius:8px;padding:9px 13px;color:var(--ink);text-decoration:none;font-size:15px}
.ytp{position:relative;width:100%;aspect-ratio:16/9;min-height:200px;background:#000}.ytp.tall{aspect-ratio:9/16;max-height:70vh;width:auto;margin:auto;min-width:200px}.ytp iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#cbox{max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);margin:auto;isolation:isolate}#coach .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#coach label{display:grid;gap:3px;font-size:14px;color:var(--sub)}#coach select{width:100%}
#crng{display:grid;grid-template-columns:auto auto minmax(64px,auto) auto 1fr;gap:6px 8px;align-items:center}#crng b{text-align:center;font-variant-numeric:tabular-nums}#crng button{white-space:nowrap}#crng .st{width:44px;padding:0;font-size:20px}
#coach .err{color:#ffb3a8}#coach progress{width:100%}#cwho{position:relative;overflow:hidden;background:#000;border-radius:8px}#cwho canvas{position:static;display:block;width:100%;height:auto;touch-action:auto}
body.away #c{display:none}
#coach.busy .in>:not(#cbox,#cgo2){display:none!important}
#coach.film .in>:not(#cbox,#cerr,#cfilm){display:none!important}#coach.film #cbox{margin-top:8px;margin-bottom:8px;box-shadow:0 0 0 9px #5d4d5b}#coach.film.run #cbox{box-shadow:0 0 0 9px ${FILM.GREEN}}
#cfilm:not([hidden]){display:grid;gap:14px}#cfilm button{width:100%}#cfilm ol{display:grid;gap:8px;font-size:17px}#cfilm #cfs{font-size:18px;font-weight:700}
@media(max-width:480px){#crng{grid-template-columns:auto auto 1fr auto}#crng .now{grid-column:2/-1}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="coach" aria-label="選手の動きを分析する"><div class="in">
<header><h2>選手の動きを分析する</h2><button id="cxx">閉じる</button></header>
<div id="chead"><p>分析したい動画のリンクを貼って、使う所を選びます。読み取りが終わると、3Dの骨と筋肉が同じ動きをします。</p></div>
<form class="url" id="cform"><input type="url" id="curl" inputmode="url" placeholder="YouTubeのリンク" aria-label="YouTubeのリンク" autocomplete="off"><button class="main">開く</button></form>
<div class="row" id="cfind"><a class="btn" id="cs1" target="_blank" rel="noopener">YouTubeで探す</a></div>
<p class="err" id="cerr" role="alert" hidden></p>
<div id="cbox" class="ytp" hidden></div>
<div id="cset" hidden style="display:grid;gap:14px"><div class="row" id="cspd" role="group" aria-label="再生の速さ"></div>
<div><h3>使う範囲(30秒まで)</h3><div id="crng"></div></div>
<div class="two"><label>映っている向き<select id="cface"><option value="back">背中側</option><option value="front">前側</option><option value="">横・斜め</option></select></label><label>種目の形<select id="ckind"><option value="">立つ・座る・寝る</option><option value="bar">バーを両手で持つ</option><option value="hang">バーにぶら下がる</option></select></label></div>
<label>名前<input type="text" id="cname" maxlength="30"></label></div>
<div id="cpc" hidden><button class="main" id="cgo" style="width:100%">この範囲の動きを読み取る</button><p class="fine" style="margin-top:8px">次に出る確認では「このタブ」を選んで共有してください。プレーヤーの部分だけを読み取ります。</p></div>
<div id="cfl" hidden><button class="main" id="cfgo" style="width:100%">この範囲の動きを読み取る</button><p class="fine" style="margin-top:8px">スマホの画面録画を使います。動画の部分と範囲は自動で合わせます。終わると、3Dの骨と筋肉が同じ動きをします。</p></div>
<div id="cfilm" hidden><ol id="cfst"></ol><p id="cfs" aria-live="polite"></p><progress id="cfp" max="1" value="0"></progress><button class="main" id="cfa"></button><button id="cfb">もう一度流す</button><button id="cfx">やめる</button></div>
<div id="cwhob" hidden><p>読み取る選手のまわりを、ななめになぞって囲んでください。ひとりしか映っていなければ、そのまま始められます。</p><div id="cwho" style="margin:8px 0"><canvas id="cstill"></canvas></div><button class="main" id="cgo3" style="width:100%">読み取りを始める</button></div>
<div id="cgo2" hidden><p id="cmsg" aria-live="polite"></p><progress id="cpg" max="1" value="0"></progress><button id="cstop">やめる</button></div>
<div id="cph"><h3 id="cpht"></h3><div id="cphb"></div><button id="cfile" style="margin-top:10px">用意した動画を選ぶ</button><input type="file" id="cfin" accept="video/*" hidden></div>
<div><h3>うまく読み取れる場面</h3><p>カメラが動かず、選手の全身が映り、同じ場面のまま2回以上くり返している所。スローの場面は「動画の速さ」を選ぶと、秒数も正しくなります。</p></div>
<p class="fine">YouTubeの決まりでは、認められた方法以外での動画の複製やダウンロードはできません。プレーヤーから読み取るときは、動画を保存せず、体の動きの数字だけを残します。画面録画も複製にあたるので、してよい動画かどうかは、投稿した人とサイトの決まりを確かめてください。用意した動画は、この端末の中だけに保存します。YouTubeの動画を開くと、この端末とYouTubeのあいだで通信します。</p>
</div></dialog>`);
const C=$('coach');

// ---- リンクを読む ----
function parse(s){s=(s||'').trim();const m=s.match(/https?:\/\/\S+/);if(m)s=m[0];if(/^[\w-]{11}$/.test(s))return{id:s,a:0};let u;try{u=new URL(/^https?:/.test(s)?s:'https://'+s)}catch{return null}const h=u.hostname.replace(/^(www|m|music)\./,'');let id='',tall=false;
  if(h==='youtu.be')id=u.pathname.slice(1);else if(h==='youtube.com'||h==='youtube-nocookie.com'){const q=u.pathname.match(/^\/(shorts|embed|live|v)\/([\w-]+)/);id=q?q[2]:u.searchParams.get('v')||'';tall=!!q&&q[1]==='shorts'}else return null;
  id=id.split('/')[0];if(!/^[\w-]{11}$/.test(id))return null;const t=u.searchParams.get('t')||u.searchParams.get('start')||'',k=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);return{id,tall,a:k?(+k[1]||0)*3600+(+k[2]||0)*60+(+k[3]||0):0}}

// ---- 公式の埋め込みプレーヤー。メッセージのやりとりで、再生・速さ・位置を操作する ----
const ERR={2:'リンクが正しくないようです',5:'この動画は、ここでは再生できませんでした',100:'動画が見つかりません。消されたか、非公開の動画です',101:'投稿した人が、ほかのアプリでの再生を許可していない動画です',150:'投稿した人が、ほかのアプリでの再生を許可していない動画です',153:'YouTubeがこの画面での再生を認めませんでした'};
function player(box,y,on){const f=document.createElement('iframe'),P={f,y,t:y.a||0,rate:1,state:-1,dur:0,title:'',log:[],ready:false};
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin';f.title='YouTubeの動画';f.src=`${HOST}/embed/${y.id}?enablejsapi=1&playsinline=1&rel=0&start=${Math.floor(y.a||0)}&origin=${encodeURIComponent(location.origin)}`;
  const post=o=>f.contentWindow?.postMessage(JSON.stringify({id:1,channel:'widget',...o}),HOST);P.cmd=(func,...args)=>post({event:'command',func,args});
  const hear=e=>{if(e.source!==f.contentWindow||e.origin!==HOST)return;let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}if(!d||typeof d!=='object')return;
    if(d.event==='onReady'||d.event==='initialDelivery'){if(!P.ready){P.ready=true;clearInterval(k);for(const x of['onError','onStateChange'])P.cmd('addEventListener',x)}}
    if(d.event==='onError'){on('error',ERR[+d.info]||'この動画を再生できませんでした');return}
    const i=d.info;if(d.event==='onStateChange'&&typeof i==='number'){P.set(i)}
    if(i&&typeof i==='object'){if(typeof i.playbackRate==='number'&&i.playbackRate!==P.rate){P.rate=i.playbackRate;P.log=[]}if(typeof i.playerState==='number')P.set(i.playerState);if(typeof i.duration==='number'&&i.duration)P.dur=i.duration;
      if(i.videoData?.title&&!P.title){P.title=String(i.videoData.title);on('title',P.title)}
      if(typeof i.currentTime==='number'){const w=performance.now();if(Math.abs(i.currentTime-P.now())>1)P.log=[];P.t=i.currentTime;P.w=w;P.log.push([w,i.currentTime]);if(P.log.length>40)P.log.shift()}on('time')}};
  P.set=s=>{if(s!==P.state){P.state=s;P.log=[];P.w=performance.now();on('state')}};
  /* いまの再生位置。知らせが届くのが遅れることがあるので、直近の知らせのうち、いちばん遅れの小さいものを基準にする */
  P.at=w=>{const r=P.rate/1000;if(P.state!==1)return P.t;const L=P.log.filter(x=>w-x[0]<3000);return L.length?Math.max(...L.map(x=>x[1]-r*x[0]))+r*w:P.t+r*Math.max(0,w-(P.w||w))};P.now=()=>P.at(performance.now());
  P.seek=x=>{P.log=[];P.t=x;P.w=performance.now();P.cmd('seekTo',x,true)};P.speed=r=>{P.cmd('setPlaybackRate',r)};
  addEventListener('message',hear);const k=setInterval(()=>post({event:'listening'}),250);P.end=()=>{clearInterval(k);removeEventListener('message',hear);f.remove()};box.classList.toggle('tall',!!y.tall);box.prepend(f);return P}

// ---- 使う範囲 ----
let P=null,A=0,B=8,sp=1,loop=true,redo=null,busy=false,stream=null,cap=null,CR=null,track=null,whole=false;
const msg=m=>{$('cerr').textContent=m||'';$('cerr').hidden=!m},clock=x=>`${Math.floor(x/60)}:${(x%60).toFixed(1).padStart(4,'0')}`;
function range(){const R=$('crng');R.innerHTML='';for(const[k,n]of[['A','始め'],['B','終わり']]){const mk=(t,c,f,l)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;if(l)b.setAttribute('aria-label',l);b.onclick=f;return b},s=document.createElement('span');s.textContent=n;const v=document.createElement('b');v.textContent=clock(k==='A'?A:B);
    const go=x=>{const top=P&&P.dur||1e5;if(k==='A'){A=Math.max(0,Math.min(top-1,x));if(B-A<1)B=Math.min(top,A+8);if(B-A>MAX)B=A+MAX}else{B=Math.max(1,Math.min(top,x));if(B-A<1)A=Math.max(0,B-8);if(B-A>MAX)A=B-MAX}range();if(P)P.seek(k==='A'?A:Math.max(A,B-1.5))};
    R.append(s,mk('−','st',()=>go((k==='A'?A:B)-.5),n+'を0.5秒前へ'),v,mk('＋','st',()=>go((k==='A'?A:B)+.5),n+'を0.5秒後ろへ'),mk('いま映っている所にする','now',()=>go(P?P.now():0)))}}
function speeds(){const U=$('cspd');U.innerHTML='';for(const[r,n]of[[1,'ふつうの速さ'],[.5,'半分'],[.25,'4分の1']]){const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',sp===r);b.onclick=()=>{sp=r;P&&P.speed(r);speeds()};U.append(b)}const b=document.createElement('button');b.type='button';b.textContent='くり返す';b.setAttribute('aria-pressed',loop);b.onclick=()=>{loop=!loop;speeds();if(loop&&P){P.seek(A);P.cmd('playVideo')}};U.append(b)}
function on(k,v){if(k==='error')msg(v+'。画面録画などで用意した動画なら、下の「用意した動画を選ぶ」から読み取れます');else if(k==='title'&&!$('cname').value)$('cname').value=v.slice(0,30);else if(k==='time'&&loop&&!busy&&P.state===1&&P.now()>=B&&P.now()<B+1.5)P.seek(A)}
function show(y){msg();if(P)P.end();$('cbox').hidden=$('cset').hidden=false;$('cfind').hidden=$('chead').hidden=true;A=y.a||0;B=y.b||A+8;sp=1;P=player($('cbox'),y,on);range();speeds();foot();$('cwhob').hidden=true;C.scrollTop=0}
$('cform').onsubmit=e=>{e.preventDefault();const y=parse($('curl').value);if(!y)return msg('YouTubeのリンクを読み取れませんでした。動画の「共有」から「コピー」したリンクを貼ってください');redo=null;$('cname').value='';show(y)};
$('curl').onpaste=()=>setTimeout(()=>{if(parse($('curl').value))$('cform').requestSubmit()});

// ---- 端末に合わせた案内 ----
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,phone=ios||/Android/.test(navigator.userAgent);
function foot(){const pc=canRead()&&!!P;$('cpc').hidden=!pc;const L=[];const fl=phone&&!!P&&!pc;$('cfl').hidden=!fl;$('cpht').textContent=pc?'YouTube以外の動画は':fl?'もう録画してあるときは':'動きを読み取るには';
  if(pc)L.push('手元にある動画のファイルを選ぶと、同じように分析できます。');else if(fl)L.push('その動画を選びます。Instagramなど、ほかのサイトの動画も同じです。');else if(phone)L.push('YouTubeは、上にリンクを貼って「開く」を押します。',ios?'ほかのサイトの動画は、コントロールセンターの「画面収録」で、分析したい所を2〜3回ぶん録画します。':'ほかのサイトの動画は、クイック設定の「スクリーンレコード」で、分析したい所を2〜3回ぶん録画します。','録画を止めて、下のボタンからその動画を選びます。');else L.push('画面の動きを直接読み取れるのは、パソコンの Chrome か Edge です。','ほかのブラウザでは、画面録画などで用意した動画を選んでください。');
  const b=$('cphb');b.innerHTML='';const o=document.createElement(L.length>1?'ol':'p');if(L.length>1)for(const x of L){const l=document.createElement('li');l.textContent=x;o.append(l)}else o.textContent=L[0];b.append(o);if(phone&&!fl){const p=document.createElement('p');p.className='fine';p.textContent='スマホでは、アプリから動画の画面を直接読み取ることができないためです。';b.append(p)}}
$('cfile').onclick=()=>$('cfin').click();
$('cfin').onchange=()=>{const f=$('cfin').files[0];$('cfin').value='';if(!f)return;const w=kept(),film=P&&w&&w.y.id===P.y.id?1:0;if(P)P.cmd('pauseVideo');C.close();REC.show({file:f,film,ja:$('cname').value.trim()||'選手の動画 '+(REC.mine().filter(c=>c.pro).length+1),facing:$('cface').value,kind:$('ckind').value,speed:P&&!film?sp:1,...(P?{yt:{id:P.y.id,a:A,b:B,tall:P.y.tall,rec:1}}:{})})};

// ---- スマホ: 緑の枠で囲んで流し、利用者が画面を録画する ----
/* 録画のあいだにアプリが閉じられても続けられるように、選んだ動画と範囲を覚えておく(2時間) */
const KEEP='sebone-film',kept=()=>{try{const w=JSON.parse(localStorage.getItem(KEEP));return w&&Date.now()-w.at<72e5?w:null}catch{return null}},keep=()=>{try{localStorage.setItem(KEEP,JSON.stringify({y:{id:P.y.id,tall:P.y.tall},a:A,b:B,ja:$('cname').value.trim(),facing:$('cface').value,kind:$('ckind').value,at:Date.now()}))}catch{}};
let fm=0;const green=v=>C.classList.toggle('run',v),REC_BTN=ios?'画面の右上から下へなぞり、「画面収録」(◉)を押す':'画面の上から下へなぞり、「スクリーンレコード」を押す';
function stage(k){C.classList.toggle('film',!!k);$('cfilm').hidden=!k;green(false);if(!k)return;const S=k===1?[REC_BTN,'録画が始まって、この画面に戻ったら、下の「流す」を押す']:k===3?['録画を止める','下のボタンから、いま録画した動画を選ぶ']:[];$('cfst').hidden=!S.length;$('cfst').replaceChildren(...S.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));
  $('cfs').textContent=k===1?'':k===2?'準備しています':'流し終わりました';$('cfs').hidden=k===1;$('cfp').hidden=k!==2;$('cfp').value=0;$('cfa').hidden=k===2;$('cfa').textContent=k===3?'録画した動画を選ぶ':`流す(約${Math.ceil(B-A+2)}秒)`;$('cfa').onclick=k===3?()=>$('cfin').click():roll;$('cfb').hidden=k!==3;C.scrollTop=0}
function unfilm(){fm++;if(C.classList.contains('film'))stage(0)}
$('cfgo').onclick=()=>{msg();loop=false;sp=1;speeds();P.cmd('pauseVideo');stage(1)};$('cfb').onclick=()=>{msg();stage(1)};$('cfx').onclick=()=>{P&&P.cmd('pauseVideo');msg();unfilm()};
async function roll(){const my=++fm,gone=()=>my!==fm;msg();keep();stage(2);let lock;try{lock=await navigator.wakeLock?.request('screen')}catch{}
  try{let ok=false;for(let n=0;n<4&&!ok;n++){ok=await once(gone);if(gone())return;if(!ok)$('cfs').textContent='動画が途中で止まったので、始めから流し直します。録画はそのままで大丈夫です'}
    if(!ok)throw Error('動画が何度も止まりました。通信の良い所で、もう一度お試しください');P.cmd('pauseVideo');stage(3)}
  catch(e){if(gone())return;P&&P.cmd('pauseVideo');stage(1);msg(e.message)}finally{lock?.release?.().catch(()=>{})}}
/* 範囲を1回流す。枠を緑にするのは、使う範囲が実際に動いているあいだだけ。途中で止まったら false */
async function once(gone){const T0=performance.now();green(false);P.cmd('mute');P.speed(1);P.seek(Math.max(0,A-1.5));P.cmd('playVideo');if(!await until(()=>gone()||P.state===1,10000))throw Error('動画の再生が始まりませんでした。プレーヤーの再生ボタンを一度押してから、もう一度お試しください');
  let run=false,idle=performance.now(),far=0;for(;;){await wait(30);if(gone())return false;const t=P.now(),w=performance.now();
    if(P.state===0&&run){green(false);return true}
    if(P.state!==1||Math.abs(P.rate-1)>.01){if(run){green(false);return false}if(w-idle>15000)throw Error('動画が止まってしまいました。通信の良い所で、もう一度お試しください');continue}idle=w;
    if(!run){if(t>B+.5){if(!far)far=w;else if(w-far>2000)return false;continue}far=0;if(t>=A&&w-T0>500){run=true;green(true)}else continue}
    if(t>=B){green(false);await wait(400);return true}if(t<A-1){green(false);return false}
    $('cfs').textContent=`流しています。あと${Math.max(1,Math.ceil(B-t))}秒。この画面のままお待ちください`;$('cfp').value=(t-A)/(B-A)}}

// ---- パソコン: このタブの、プレーヤーの部分だけを見て読み取る ----
const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms)=>{const e=performance.now()+ms;while(!f()){if(performance.now()>e)return false;await wait(40)}return true};
function close(){stream&&stream.getTracks().forEach(t=>t.stop());stream=null;cap=null}
async function grab(){if(stream&&stream.active)return;let s;try{s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30,max:30}},audio:false,preferCurrentTab:true,selfBrowserSurface:'include',surfaceSwitching:'exclude'})}catch(e){throw Error(e.name==='NotAllowedError'?'画面の共有が許可されませんでした。もう一度押して「このタブ」を選ぶと読み取れます':'画面を読み取れませんでした: '+e.message)}
  const tr=s.getVideoTracks()[0];try{await Promise.race([CropTarget.fromElement($('cbox')).then(t=>tr.cropTo(t)),wait(4000)])}catch{tr.stop();throw Error('ほかの画面が選ばれました。もう一度押して、「このタブ」を選んでください')}
  track=tr;whole=false;stream=s;cap=document.createElement('video');cap.muted=true;cap.playsInline=true;cap.srcObject=s;cap.play().catch(()=>{});tr.onended=()=>{REC.stop(true);stream=null}} // 画面が動くまで最初の1枚が届かないので、play() の完了は待たない
/* 最初の1枚を待つ。切り取った画面が届かないときは、切り取りをやめて、タブ全体の絵からプレーヤーの場所だけを使う */
async function first(){const got=()=>cap&&cap.readyState>1&&cap.videoWidth;if(await until(got,3500))return true;try{await Promise.race([track.cropTo(null),wait(1500)]);whole=true}catch{}return until(got,5000)}
const spot=()=>{const W=cap.videoWidth,H=cap.videoHeight;if(!whole)return[0,0,W,H];const r=$('cbox').getBoundingClientRect(),k=W/innerWidth;return[r.left*k,r.top*k,r.width*k,Math.min(H-r.top*k,r.height*k)]};
const nextFrame=()=>new Promise(r=>{let z=setTimeout(()=>r(performance.now()),500);if(cap.requestVideoFrameCallback)cap.requestVideoFrameCallback((n,m)=>{clearTimeout(z);r(m.captureTime||n)});else requestAnimationFrame(n=>{clearTimeout(z);r(n)})});
const mode=b=>{busy=b;C.classList.toggle('busy',b);$('cgo2').hidden=!b;$('cxx').hidden=b;P.f.tabIndex=b?-1:0;if(b)C.scrollTop=0};
$('cgo').onclick=async()=>{msg();try{await grab();
  // 始めの場面を1枚だけ見せて、読み取る人を囲めるようにする
  loop=false;speeds();P.cmd('mute');C.scrollTop=0;P.speed(1);P.seek(A);P.cmd('playVideo');if(!await until(()=>P.state===1&&P.now()>=A,10000))throw Error('動画の再生が始まりませんでした。プレーヤーの再生ボタンを一度押してから、もう一度お試しください');if(!await first())throw Error('画面を読み取れませんでした。ほかのタブを閉じてから、もう一度お試しください');await wait(700);await nextFrame();const c=$('cstill'),q=spot();c.width=q[2];c.height=q[3];c.getContext('2d').drawImage(cap,...q,0,0,c.width,c.height);P.cmd('pauseVideo');
  $('cwhob').hidden=false;$('cpc').hidden=true;CR??=REC.cropper($('cwho'),()=>[c.width||16,c.height||9],()=>{});CR.set(redo?.crop||null);CR.draw(true);$('cwhob').scrollIntoView({block:'nearest'})}catch(e){close();msg(e.message)}};
$('cstop').onclick=()=>REC.stop(true);
$('cgo3').onclick=async()=>{const crop=CR.get(),a=A,b=B,say=(m,k)=>{$('cmsg').textContent=m;$('cpg').value=Math.min(1,k)};msg();REC.stop(false);mode(true);let lm=null,ok=false;
  try{say('準備しています',0);if(!stream||!stream.active){await grab();P.speed(1);P.seek(a);P.cmd('playVideo');if(!await first())throw Error('画面を読み取れませんでした')}lm=await REC.detector(k=>say('読み取りの準備をしています。初回だけ約19MBを読み込みます',k));const d=await live(lm,a,b,crop,say);say('骨と筋肉の動きに変えています',1);await wait(60);
    const id=await REC.save(d,{a,ja:$('cname').value.trim()||'選手の動画',facing:$('cface').value,kind:$('ckind').value,crop,redo,pro:1,yt:{id:P.y.id,a,b,tall:P.y.tall}});ok=true;P.end();P=null;C.close();viewer.go(id);viewer.tab('one')}
  catch(e){if(e!==0)msg(e.message||'読み取れませんでした')}finally{lm&&lm.close();if(P)P.cmd('pauseVideo');mode0()}};
const mode0=()=>{busy=false;C.classList.remove('busy');$('cgo2').hidden=true;$('cxx').hidden=false};
async function live(lm,a,b,crop,say){const[x0,y0,x1,y1]=crop||[0,0,1,1],[X,Y,W,H]=spot(),sw=(x1-x0)*W,sh=(y1-y0)*H,k=Math.min(crop?2:1,720/Math.max(sw,sh)),c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);const g=c.getContext('2d',{willReadFrequently:true}),draw=()=>g.drawImage(cap,X+x0*W,Y+y0*H,sw,sh,0,0,c.width,c.height);
  // この端末の速さを測り、1秒ぶんの動きから15コマ以上取れる再生速度を選ぶ
  draw();let ms=0;let z=performance.now();for(let i=0;i<4;i++){const s=performance.now();z=Math.max(z+1,s);lm.detectForVideo(c,z);if(i)ms+=(performance.now()-s)/3;await wait(0)}const r=[.5,.25].find(q=>1000/(ms*1.25+8)/q>=15)||.25,gap=Math.max(1/20,(b-a)/300)*.9;
  const lead=Math.min(1.5,a),fr=[],at=[],cuts=[],cut=REC.cutter();P.speed(r);P.seek(a-lead);P.cmd('playVideo');if(!await until(()=>P.state===1,10000))throw Error('動画の再生が始まりませんでした。プレーヤーの再生ボタンを一度押してから、もう一度お試しください');
  let last=-1,idle=performance.now();for(;;){if(REC.stop())throw 0;const w=await nextFrame();if(REC.stop())throw 0;if(P.state===0||P.state===2&&P.t>=b)break;if(P.state!==1||Math.abs(P.rate-r)>.01){if(performance.now()-idle>15000)throw Error('動画が止まってしまいました。通信の良い所で、もう一度お試しください');await wait(30);continue}idle=performance.now();
    const t=P.at(w);if(t>b+.05)break;if(t<a-lead-1||t-last<gap)continue;last=t;draw();if(cut(c)){if(t>a)cuts.push(+(t-a).toFixed(4));await lm.setOptions({numPoses:1})}z=Math.max(z+1,performance.now());const q=lm.detectForVideo(c,z);
    if(t>=a){at.push(t-a);if(q.landmarks[0])fr.push({t:+(t-a).toFixed(4),p:q.worldLandmarks[0].map(p=>[p.x,-p.y,-p.z]),v:q.landmarks[0].map(p=>p.visibility??1),s:q.landmarks[0].map(p=>[p.x,p.y])})}
    say(t<a?'読み取る所まで進めています':'体の動きを読み取っています。この画面のままお待ちください',Math.max(0,t-a)/(b-a))}
  if(at.length<8)throw Error('読み取れたコマが少なすぎました。範囲を長くして、もう一度お試しください');live.info={whole,ms:+ms.toFixed(1),r,n:at.length};
  return REC.longest({aspect:c.width/c.height,frames:fr,rate:fr.length/at.length,at},cuts,b-a)}

// ---- 開く・閉じる ----
function open(c){viewer.stop();redo=c&&c.yt?c:null;msg();if(!C.open)C.showModal();document.body.classList.add('away');C.scrollTop=0;const m=viewer.motion(viewer.now().id),n=m&&!m.my&&DATA.EX[m.id]?m.ja:'懸垂';$('cs1').href='https://www.youtube.com/results?search_query='+encodeURIComponent(n+' フォーム 選手');$('cs1').textContent=`「${n}」の動画をYouTubeで探す`;
  if(redo){$('curl').value='https://youtu.be/'+c.yt.id;$('cname').value=c.ja;$('cface').value=c.facing||'';$('ckind').value=c.hang?'hang':c.bar?'bar':'';show({...c.yt})}else{const w=phone&&!P&&kept();if(w){$('curl').value='https://youtu.be/'+w.y.id;$('cname').value=w.ja;$('cface').value=w.facing;$('ckind').value=w.kind;show({...w.y,a:w.a,b:w.b})}else if(!P){$('cbox').hidden=$('cset').hidden=true;$('cfind').hidden=$('chead').hidden=false;$('cname').value='';$('curl').value=''}foot()}$('cwhob').hidden=true}
C.addEventListener('close',()=>{document.body.classList.remove('away');unfilm();close();REC.stop(true);if(P){P.cmd('pauseVideo')}$('cwhob').hidden=true});C.addEventListener('cancel',e=>{if(busy)e.preventDefault()});$('cxx').onclick=()=>C.close();
self.COACH={open,done:()=>{try{localStorage.removeItem(KEEP)}catch{}},back:()=>{if(!C.open)C.showModal();document.body.classList.add('away');foot()},player,parse,live,state:()=>({A,B,sp,P,cap}),link:s=>{const y=parse(s);if(!y)return false;open();$('curl').value=s;show(y);return true}};
// Android の「共有」から動画を受け取る(sw.js が端末の中に置いたもの)。録画の続きなら、選んでおいた動画と範囲を使う
const got=async()=>{const c=await caches.open('sebone-share'),r=await c.match('video');if(!r)return;const b=await r.blob(),n=decodeURIComponent(r.headers.get('x-name')||'');await c.delete('video');const w=kept();viewer.tab('my');
  if(w)REC.show({file:b,name:n,film:1,share:1,ja:w.ja||'選手の動画',facing:w.facing,kind:w.kind,speed:1,yt:{...w.y,a:w.a,b:w.b,rec:1}});else REC.mineFile(b,n)};
// Android の「共有」からリンクを受け取る
const q=new URLSearchParams(location.search),sh=[q.get('url'),q.get('text'),q.get('title')].find(x=>x&&parse(x));if(q.has('shared')){history.replaceState(null,'',location.pathname);const w=setInterval(()=>{if(self.viewer&&self.REC){clearInterval(w);got().catch(()=>{})}},200)}else if(sh){history.replaceState(null,'',location.pathname);const w=setInterval(()=>{if(self.viewer&&self.REC){clearInterval(w);viewer.tab('my');COACH.link(sh)}},200)}
})();
