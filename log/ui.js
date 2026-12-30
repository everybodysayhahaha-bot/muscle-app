/* 画面。記録は1つ入れるごとに保存する。計算は model.js、保存は db.js、種目は moves.js */
(()=>{
const M=self.MODEL,DB=self.DB,V=self.MOVES,$=id=>document.getElementById(id);
const el=(n,p={},...c)=>{const e=document.createElement(n);for(const k in p)k==='on'?e.onclick=p[k]:k in e?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e};
const btn=(t,on,cls='',p={})=>el('button',{type:'button',className:cls,on,...p},t),uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
let A,view='today',cur=0,draft=null,extra='',busy=false,openHist='';
let mem={};try{mem=JSON.parse(localStorage.getItem('kinlog')||'{}')||{}}catch{}
const keep=o=>{Object.assign(mem,o);try{localStorage.setItem('kinlog',JSON.stringify(mem))}catch{}};

/* ---- 記録の読み書き ---- */
const live=s=>A[s].filter(r=>!r.del);
const ch='BroadcastChannel'in self?new BroadcastChannel('kinlog'):null;let stale=false;if(ch)ch.onmessage=()=>{stale=true;fresh()};
async function fresh(){if(!stale||document.visibilityState!=='visible'||busy)return;stale=false;A=await DB.load();draft=null;render()}
// 端末に書き終えてから画面に反映する。書けなかったら画面は変えず、知らせる
async function save(put){const now=Date.now();for(const s in put)put[s]=put[s].map(r=>({...r,u:now}));
  try{await DB.write(put)}catch(e){console.error(e);toast('保存できませんでした。端末の空き容量を確かめて、もう一度押してください',true);return false}
  took(put);ch?.postMessage(1);return true}
const took=put=>{for(const s in put){const k=DB.STORES[s];for(const r of put[s]){const i=A[s].findIndex(x=>x[k]===r[k]);i<0?A[s].push(r):A[s][i]=r}}};
const once=f=>async(...a)=>{if(busy)return;busy=true;try{await f(...a)}finally{busy=false}};
const BASE=new Map(V.MOVES.map(m=>[m.id,m]));
const exOf=id=>{const o=A.exercise.find(e=>e.id===id),b=BASE.get(id)||V.own(id,o?.name||'名前のない種目',V.TOOLS.includes(o?.tool)?o.tool:'マシン',V.MAIN.includes(o?.main)?o.main:'胸');return o?{...b,reps:o.reps||b.reps,step:o.step??b.step,rest:o.rest??b.rest}:b};
// 同じ名前の「自分の種目」があれば、記録がたまっているそちらだけを出す
const every=()=>{const own=live('exercise').filter(e=>!BASE.has(e.id)),names=new Set(own.map(e=>e.name));return[...V.MOVES.filter(m=>!names.has(m.name)).map(m=>exOf(m.id)),...own.map(e=>exOf(e.id))]};
const active=()=>live('session').filter(s=>!s.end).sort((a,b)=>b.start-a.start)[0]||null;
const setsOf=(sid,ex)=>live('set').filter(t=>t.session===sid&&(!ex||t.ex===ex)).sort((a,b)=>a.at-b.at),work=a=>a.filter(t=>t.kind!=='準備');
// その種目の過去の記録(新しい順)
function histOf(ex,but,n=4){const by=new Map();for(const t of live('set'))if(t.ex===ex&&t.kind!=='準備'&&t.session!==but)by.has(t.session)?by.get(t.session).push(t):by.set(t.session,[t]);
  return live('session').filter(s=>by.has(s.id)).sort((a,b)=>b.start-a.start).slice(0,n).map(s=>{const i=s.items.find(i=>i.ex===ex)||{};return{date:s.date,sets:by.get(s.id).sort((a,b)=>a.at-b.at),pain:i.pain,note:i.note}})}
const bodyKg=()=>{const t=M.ymd(),b=live('body').filter(b=>b.kg>0).sort((a,b)=>a.date<b.date?1:-1)[0];return M.avg7(live('body'),t)??b?.kg};

/* ---- 文字 ---- */
const W='日月火水木金土',dJa=s=>{const[y,m,d]=s.split('-').map(Number);return`${y===new Date().getFullYear()?'':y+'年'}${m}月${d}日(${W[new Date(y,m-1,d).getDay()]})`};
const kgJa=(ex,kg)=>ex.bw||!ex.step?(kg?`自重${kg>0?'+':'−'}${Math.abs(kg)}kg`:'自重'):kg+'kg',one=(ex,a)=>a.every(s=>s.kg===a[0].kg);
const kgS=(ex,kg)=>ex.bw||!ex.step?(kg?(kg>0?'+':'−')+Math.abs(kg):'自重'):kg;
const setsJa=(ex,a)=>!a.length?'':one(ex,a)?`${kgJa(ex,a[0].kg)} × ${a.map(s=>s.reps).join('・')}回`:a.map(s=>`${kgJa(ex,s.kg)}×${s.reps}`).join('、');
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),rirJa=r=>r===null||r===undefined?'':r===4?'余力4以上':'余力'+r,sign=x=>(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(2);
const why=(t,ex)=>({up:`全セット${ex.reps[1]}回に届いたので、${ex.step}kg重くします`,rep:'前回より、合計を1回増やします',far:'次の重さまでの差が大きいので、先に回数を伸ばします',keep:'前回は限界まで出し切りました。余力を1回残して、同じ回数をねらいます',again:'前回は回数が落ちたので、同じ目標をもう一度',pain:'前回、痛みの印がありました。重さも回数も上げません。痛みが続くときは受診してください'})[t.why];
// メニュー名の候補: ねらった部位を多い順に2つ
const nameOf=items=>{const c={};for(const i of items){const m=exOf(i.ex).main;c[m]=(c[m]||0)+i.sets}return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,2).join('・')||'メニュー'};

/* ---- 部品 ---- */
let tt;function toast(t,err){const o=$('toast');o.textContent=t;o.className=err?'err':'';if(o.showPopover){if(o.matches(':popover-open'))o.hidePopover();o.showPopover()}clearTimeout(tt);tt=setTimeout(()=>o.hidePopover?.(),err?8000:2600)}
const parse=(v,dec)=>{const s=String(v).replace(/[０-９．－]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/[,、。]/g,'.').replace(/−/g,'-').trim();if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s))return null;const x=+s;return dec?Math.round(x*100)/100:Math.round(x)};
// 増減ボタンと直接入力。値が無いときは null
function stepper(o){const inp=el('input',{type:'text',inputMode:o.dec?'decimal':'numeric',autocomplete:'off',value:o.value??'',placeholder:o.ph??'','aria-label':o.label});
  const fit=x=>Math.min(o.max,Math.max(o.min,x)),put=x=>{inp.value=x??'';o.on(x)};
  const move=d=>{const c=parse(inp.value,o.dec)??(o.ph!==undefined&&o.ph!==''?+o.ph:null);put(c===null?fit(o.from??o.min):fit(Math.round((c+d*o.step)*100)/100))};
  inp.oninput=()=>{const x=parse(inp.value,o.dec);o.on(x===null?null:fit(x))};inp.onchange=()=>{const x=parse(inp.value,o.dec);put(x===null?null:fit(x))};inp.onfocus=()=>inp.select();inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};
  return el('div',{className:'st'},btn('−',()=>move(-1),'',{'aria-label':o.label+'を減らす'}),el('label',{},inp,el('span',{},o.unit)),btn('+',()=>move(1),'',{'aria-label':o.label+'を増やす'}))}
function rirRow(v,on){const box=el('div',{className:'rir',role:'group','aria-label':'余力'}),draw=()=>box.replaceChildren(...[0,1,2,3,4].map(n=>btn(n===4?'4+':String(n),()=>{v=v===n?null:n;on(v);draw()},'',{'aria-pressed':v===n,'aria-label':rirJa(n)})));draw();return box}
function sheet(title,fill){const d=el('dialog',{'aria-label':title}),b=el('div'),close=()=>d.close(),draw=()=>b.replaceChildren(el('header',{},el('h2',{},title),btn('閉じる',close)),...[fill(close,draw)].flat().filter(Boolean));
  d.append(b);d.onclick=e=>{if(e.target===d)close()};d.onclose=()=>d.remove();document.body.append(d);draw();d.showModal();return d}
// 消すボタンは2回押して確定
const del=(t,sure,on)=>{const b=btn(t,()=>{if(b.classList.contains('sure'))return on();b.classList.add('sure');b.textContent=sure;setTimeout(()=>{b.classList.remove('sure');b.textContent=t},4000)},'danger');return b};
const field=(t,...c)=>el('label',{className:'f'},t,...c),pickSel=(list,v)=>el('select',{},list.map(x=>el('option',{value:x,selected:x===v},x)));

/* ---- 休憩 ---- */
const startRest=(sec)=>{keep({rest:{at:Date.now(),sec,rang:false}});tick()};
function tick(){const b=$('rest');const r=mem.rest;if(!r)return b&&(b.hidden=true);const p=(Date.now()-r.at)/1000,over=p>=r.sec;
  if(over&&!r.rang){keep({rest:{...r,rang:true}});if(p<r.sec+5&&document.visibilityState==='visible')navigator.vibrate?.([250,120,250])}
  if(p>r.sec+600){keep({rest:null});if(b)b.hidden=true;return}
  if(!b)return;b.hidden=false;b.classList.toggle('over',over);b.querySelector('b').textContent=over?`おわり +${mmss(p-r.sec)}`:`休憩 ${mmss(p)} / ${mmss(r.sec)}`;b.querySelector('i').style.width=Math.min(100,p/r.sec*100)+'%'}
setInterval(tick,500);
const restBar=()=>el('div',{id:'rest',className:'rest',hidden:true,role:'timer'},el('b'),btn('+30秒',()=>{const r=mem.rest;if(r){const p=(Date.now()-r.at)/1000;keep({rest:{...r,sec:p>r.sec?Math.ceil(p)+30:r.sec+30,rang:false}});tick()}}),btn('止める',()=>{keep({rest:null});tick()}),el('u',{},el('i')));
let lock=null;async function awake(){if(view==='ses'&&active()&&document.visibilityState==='visible'){if(!lock||lock.released)try{lock=await navigator.wakeLock?.request('screen')}catch{lock=null}}else{lock?.release().catch(()=>{});lock=null}}

/* ---- 画面の切り替え ---- */
const NAV=[['today','今日'],['hist','履歴'],['body','体と栄養'],['set','設定']];
function go(v){if(v===view){render();return}if(v==='ses')history.pushState({v},'');else if(view==='ses'&&history.state?.v==='ses'){history.back();if(v==='today')return;setTimeout(()=>go(v),60);return}else history.replaceState({v},'');view=v;render(true)}
addEventListener('popstate',e=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());view=e.state?.v||'today';if(view==='ses'&&!active())view='today';render(true)});
// top: 画面の先頭から見せる。記録中は、そのうえで入力欄が見える位置まで送る
function render(top){if(view==='ses'&&!active())view='today';const f=$('foot'),ses=view==='ses';f.hidden=!ses;$('nav').hidden=ses;f.replaceChildren();
  $('nav').replaceChildren(...NAV.map(([k,t])=>btn(t,()=>go(k),'',k===view?{'aria-current':'page'}:{})));
  $('view').replaceChildren(el('div',{},{today,ses:session,hist,body,set:settings}[view]()));tick();awake();if(top===true)$('view').scrollTop=0;$('entry')?.scrollIntoView({block:'nearest'})}

/* ---- 今日 ---- */
let chosen=null;
function today(){const a=active(),plans=live('plan').sort((x,y)=>x.order-y.order),nextP=plans.find(p=>p.id===chosen)||M.turn(plans,live('session')),t=M.ymd(),b=live('body').find(x=>x.date===t),kg=M.avg7(live('body'),t),out=[el('div',{className:'r'},el('h1',{},'今日'),el('small',{},dJa(t)))];
  if(a){const n=setsOf(a.id).length;out.push(el('div',{className:'card gold'},el('span',{className:'s'},dJa(a.date)+'に始めたトレーニング'),el('h2',{},a.name||nameOf(a.items)),el('p',{},n?`${n}セット記録しています。`:'まだ記録がありません。'),btn('記録を続ける',()=>go('ses'),'main')))}
  else if(nextP)out.push(el('div',{className:'card'},el('div',{className:'r'},el('h2',{},nextP.name),el('small',{},'次のメニュー')),el('ul',{},nextP.items.map(i=>el('li',{className:'r'},exOf(i.ex).name,el('small',{},i.sets+'セット')))),btn('トレーニングを始める',()=>begin(nextP),'main'),
    plans.length>1?el('div',{className:'row'},plans.filter(p=>p!==nextP).map(p=>btn(p.name,()=>{chosen=p.id;render()}))):null,btn('メニューを使わずに始める',()=>begin(null),'plain')));
  else out.push(el('div',{className:'card'},el('h2',{},'いつものメニューを、そのまま記録してください'),el('p',{},'終わるときに、その日の種目をメニューとして保存できます。次からは同じ種目が並び、今日の目標も出ます。'),btn('トレーニングを始める',()=>begin(null),'main')));
  const goal=kg?Math.ceil(kg*1.6):null;
  out.push(el('div',{className:'card'},el('div',{className:'r'},el('span',{},'体重の7日平均'),el('b',{},kg?kg.toFixed(1)+' kg':'まだ')),el('div',{className:'r'},el('span',{},'今日のたんぱく質'),el('b',{},(b?.protein??0)+(goal?' / '+goal:'')+' g')),btn(b?'今日の体重と栄養を直す':'今日の体重と栄養を入れる',()=>{bd=t;go('body')})));
  if(needBackup())out.push(el('div',{className:'card'},el('h2',{},'記録の控えを取ってください'),el('p',{className:'s'},'記録はこの端末の中だけにあります。機種変更や、ブラウザのデータを消したときに備えて、週に1回残しておくと安心です。'),btn('控えを保存する',backup)));
  if(waiting)out.push(el('div',{className:'card'},el('div',{className:'r'},el('span',{},'新しい版があります'),btn('更新する',()=>waiting.postMessage('skip')))));
  return out}
const begin=once(async p=>{const s={id:uid(),date:M.ymd(),start:Date.now(),end:null,plan:p?.id??null,name:p?.name??'',items:p?p.items.map(i=>({ex:i.ex,sets:i.sets})):[]};keep({rest:null});if(await save({session:[s]})){chosen=null;cur=0;draft=null;extra='';go('ses');if(!s.items.length)addEx()}});

/* ---- 記録 ---- */
const last=s=>cur>=s.items.length-1;
function session(){const s=active(),foot=el('div');$('foot').append(foot);cur=Math.max(0,Math.min(cur,s.items.length-1));
  const head=el('div',{className:'r'},btn(s.items.length?`種目 ${cur+1} / ${s.items.length}`:'種目',()=>outline()),el('span',{className:'row'},btn('‹',()=>{cur--;render()},'',{'aria-label':'前の種目',disabled:cur<1}),btn('›',()=>{cur++;render()},'',{'aria-label':'次の種目',disabled:last(s)})));
  if(!s.items.length){foot.append(btn('種目を選ぶ',()=>addEx(),'main'));return[head,el('h1',{},'最初の種目を選んでください'),el('p',{className:'s'},'あとから足したり、順番を変えたりできます。')]}
  const it=s.items[cur],ex=exOf(it.ex),done=setsOf(s.id,ex.id),w=work(done),h=histOf(ex.id,s.id),t=M.next(h,ex,{sets:it.sets,bw:bodyKg()}),key=[s.id,ex.id,done.length].join(),full=w.length>=it.sets&&extra!==key;
  if(draft?.key!==key){const l=w[w.length-1],g=t&&t.sets[Math.min(w.length,t.sets.length-1)],off=l&&(!t||l.kg!==t.sets[Math.min(w.length-1,t.sets.length-1)].kg),v=off?l:g||done[done.length-1]||{kg:ex.bw||!ex.step?0:null,reps:null};draft={key,kg:v.kg,reps:v.reps,rir:null,warm:false}}
  const out=[head,el('div',{className:'ttl'},el('h1',{},ex.name),el('small',{},`${ex.tool}${ex.tool==='ダンベル'?'(片手の重さ)':''}・${ex.reps[0]}〜${ex.reps[1]}回`))];
  if(t)out.push(el('div',{className:'card gold',style:'gap:2px'},el('div',{className:'r'},el('span',{className:'s'},'今日の目標'),el('span',{className:'s'},'前回 '+dJa(h[0].date))),one(ex,t.sets)?el('div',{className:'goal'},kgJa(ex,t.sets[0].kg).replace('kg',''),kgJa(ex,t.sets[0].kg).endsWith('kg')?el('i',{},'kg'):null,' × '+t.sets.map(x=>x.reps).join('・'),el('i',{},'回')):el('b',{},setsJa(ex,t.sets)),el('span',{className:'s'},why(t,ex)),el('span',{className:'s'},'前回 '+setsJa(ex,h[0].sets))));
  else out.push(el('p',{className:'s'},'この種目は初めての記録です。いつもの重さと回数を入れてください。次回から目標が出ます。'));
  if(h[0]?.note)out.push(el('p',{className:'s'},'前回のメモ: '+h[0].note));
  if(it.pain)out.push(el('p',{className:'danger'},'痛みの印を付けています。無理をせず、続くときは受診してください。'));
  let n=0;if(done.length)out.push(el('div',{className:'done'},done.map(d=>btn([el('span',{},`${kgS(ex,d.kg)}×${d.reps}`),el('small',{},d.kind==='準備'?'準備':++n+'・'+(rirJa(d.rir).replace('以上','+')||'余力−'))],()=>editSet(d),'',{'aria-label':`${d.kind==='準備'?'準備運動':n+'セット目'} ${kgJa(ex,d.kg)} ${d.reps}回 ${rirJa(d.rir)}を直す`}))));
  const go1=()=>record(s,it,ex);
  if(!full)out.push(el('div',{className:'card',id:'entry'},el('div',{className:'r'},el('h2',{},draft.warm?'準備運動':`${w.length+1}セット目`),btn('準備運動',()=>{draft.warm=!draft.warm;render()},'',{'aria-pressed':draft.warm})),
    ex.step||ex.bw?stepper({value:draft.kg,step:ex.step||2.5,min:ex.bw?-150:0,max:1000,from:ex.tool==='ダンベル'?10:20,dec:1,unit:'kg',label:ex.bw?'加重':'重さ',on:x=>draft.kg=x}):null,ex.bw?el('p',{className:'s'},'加重した重さです。自重だけなら0、補助ありなら−を押して入れます。'):null,
    stepper({value:draft.reps,step:1,min:1,max:200,from:ex.reps[0],unit:'回',label:'回数',on:x=>draft.reps=x}),
    draft.warm||live('set').some(t=>t.rir!==null&&t.rir!==undefined)?null:el('p',{className:'s'},'下の「余力」は、あと何回できたかです。わからなければ選ばなくてもかまいません。')));
  out.push(el('div',{className:'eq'},btn('メモ・痛み',()=>noteOf(s,it)),btn('入れ替え',()=>swap(s,it,done.length)),btn('種目の設定',()=>exSet(ex))));
  foot.append(restBar(),full||draft.warm?'':el('div',{className:'rirb'},el('span',{},'余力'),rirRow(draft.rir,v=>draft.rir=v)),full?el('div',{className:'eq'},btn('もう1セット',()=>{extra=key;render()},'',{style:'min-height:54px'}),last(s)?btn('終わる',finish,'main'):btn('次の種目へ',()=>{cur++;render(true)},'main')):btn(draft.warm?'準備運動を記録':`${w.length+1}セット目を記録`,go1,'main'));
  return out}
let hit=0; // 続けて2回押しても、2セット記録しない
const record=once(async(s,it,ex)=>{if(Date.now()-hit<600)return;const d=draft;if(!ex.step&&!ex.bw)d.kg=0;if(d.kg===null||d.kg===undefined)return toast('重さを入れてください',true);if(!d.reps)return toast('回数を入れてください',true);
  if(await save({set:[{id:uid(),session:s.id,ex:ex.id,kg:d.kg,reps:d.reps,rir:d.warm?null:d.rir,kind:d.warm?'準備':'本番',at:Date.now()}]})){hit=Date.now();if(!d.warm&&ex.rest)startRest(ex.rest);render()}});
function editSet(d){const ex=exOf(d.ex),v={...d};sheet(ex.name+'の記録を直す',close=>[ex.step||ex.bw?stepper({value:v.kg,step:ex.step||2.5,min:ex.bw?-150:0,max:1000,dec:1,unit:'kg',label:'重さ',on:x=>v.kg=x}):null,stepper({value:v.reps,step:1,min:1,max:200,unit:'回',label:'回数',on:x=>v.reps=x}),el('span',{className:'s'},'余力'),rirRow(v.rir??null,x=>v.rir=x),
  el('label',{className:'ck'},el('input',{type:'checkbox',checked:v.kind==='準備',onchange:e=>v.kind=e.target.checked?'準備':'本番'}),'準備運動'),
  btn('保存する',once(async()=>{if(v.kg===null||!v.reps)return toast('重さと回数を入れてください',true);if(await save({set:[v]})){close();draft=null;render()}}),'main'),del('この記録を消す','もう一度押すと消えます',once(async()=>{if(await save({set:[{...d,del:1}]})){close();draft=null;render()}}))])}
const putItems=(s,items)=>save({session:[{...s,items}]});
function noteOf(s,it){const x=el('textarea',{value:it.note||'',maxLength:500,placeholder:'例: シート4番、グリップは狭め'}),c=el('input',{type:'checkbox',checked:!!it.pain});sheet('メモ・痛み',close=>[field('メモ(次回もここに出ます)',x),el('label',{className:'ck'},c,'この種目で痛みがあった'),el('p',{className:'s'},'印を付けると、次回は重さも回数も上げません。'),btn('保存する',once(async()=>{const s2=active()||s;if(await putItems(s2,s2.items.map(i=>i.ex===it.ex?{...i,note:x.value.trim()||null,pain:c.checked?1:null}:i))){close();render()}}),'main')])}
function exSet(ex){const v={lo:ex.reps[0],hi:ex.reps[1],step:ex.step,rest:ex.rest};sheet(ex.name+'の設定',close=>[el('span',{className:'s'},'回数の下限'),stepper({value:v.lo,step:1,min:1,max:99,unit:'回',label:'回数の下限',on:x=>v.lo=x}),el('span',{className:'s'},'回数の上限。全セットが届いたら重くします'),stepper({value:v.hi,step:1,min:2,max:100,unit:'回',label:'回数の上限',on:x=>v.hi=x}),
  el('span',{className:'s'},'重さの刻み。ジムの器具に合わせてください'),stepper({value:v.step,step:.5,min:0,max:50,dec:1,unit:'kg',label:'重さの刻み',on:x=>v.step=x}),el('span',{className:'s'},'休憩'),stepper({value:v.rest,step:15,min:0,max:900,unit:'秒',label:'休憩',on:x=>v.rest=x}),
  btn('保存する',once(async()=>{if([v.lo,v.hi,v.step,v.rest].includes(null))return toast('空の欄があります',true);if(v.lo>=v.hi)return toast('上限は下限より大きくしてください',true);const o=A.exercise.find(e=>e.id===ex.id);if(await save({exercise:[{...(o||{id:ex.id}),reps:[v.lo,v.hi],step:v.step,rest:v.rest}]})){close();render()}}),'main')])}
// 種目の選択。使ったことのある種目を先に出す
function picker(title,on,o={}){let part=o.part||'',q='';const used=new Map();for(const t of live('set'))used.set(t.ex,Math.max(used.get(t.ex)||0,t.at));const skip=new Set(o.skip||[]);
  const d=sheet(title,(close,draw)=>{const list=el('ul',{className:'list'}),find=el('input',{type:'search',placeholder:'種目の名前で探す','aria-label':'種目の名前で探す',value:q,autocomplete:'off'});
    const fill=()=>{const w=q.trim().toLowerCase(),top=e=>w&&e.name.toLowerCase().startsWith(w)?1:0,a=every().filter(e=>(!part||e.main===part)&&e.name.toLowerCase().includes(w)).sort((x,y)=>top(y)-top(x)||(used.get(y.id)||0)-(used.get(x.id)||0));list.replaceChildren(...a.map(e=>el('li',{},btn([el('span',{},e.name),el('small',{},skip.has(e.id)?'選択ずみ':e.tool)],()=>{close();on(e.id)},'pick',{disabled:skip.has(e.id)}))),...(a.length?[]:[el('li',{className:'s'},'見つかりません。下のボタンで作れます。')]))};
    find.oninput=()=>{q=find.value;fill()};fill();return[el('div',{className:'chips'},['',...V.MAIN].map(p=>btn(p||'すべて',()=>{part=p;draw()},'',{'aria-pressed':part===p}))),find,list,btn('自分の種目を作る',()=>{close();ownEx(on,q,part)})]});return d}
function ownEx(on,q,part){const n=el('input',{type:'text',maxLength:40,value:q||''}),m=pickSel(V.MAIN,part||'胸'),t=pickSel(V.TOOLS,'マシン');sheet('自分の種目を作る',close=>[field('名前',n),field('主にねらう部位',m),field('器具',t),btn('作る',async()=>{let ok='';await once(async()=>{const name=n.value.trim();if(!name)return toast('名前を入れてください',true);if(every().some(e=>e.name===name))return toast('同じ名前の種目があります',true);const id='own-'+uid();if(await save({exercise:[{id,name,main:m.value,tool:t.value,own:1}]}))ok=id})();
  if(ok){close();on(ok)}},'main')])} // on も保存するので、once を抜けてから呼ぶ
const addEx=()=>picker('種目を足す',once(async id=>{const s=active();if(s.items.some(i=>i.ex===id))return;const h=histOf(id,s.id,1)[0];if(await putItems(s,[...s.items,{ex:id,sets:h?h.sets.length:3}])){cur=active().items.length-1;draft=null;render()}}),{skip:active().items.map(i=>i.ex)});
const swap=(s,it,has)=>has?toast('記録ずみの種目は入れ替えられません。「種目」から足してください'):picker('入れ替える種目',once(async id=>{const s2=active();if(await putItems(s2,s2.items.map(i=>i.ex===it.ex?{ex:id,sets:i.sets}:i))){draft=null;render()}}),{part:exOf(it.ex).main,skip:s.items.map(i=>i.ex)});
// 種目の並びを直す欄。記録中とメニューの両方で使う
const rows=(items,on,o={})=>el('ul',{className:'list'},items.map((it,i)=>el('li',{className:'ed'},o.tap?btn([el('span',{},exOf(it.ex).name)],()=>o.tap(i),'',i===o.cur?{'aria-current':'true'}:{}):el('span',{className:'nm'},exOf(it.ex).name),
  el('span',{className:'row'},btn('−',()=>on(items.map((x,j)=>j===i?{...x,sets:Math.max(1,x.sets-1)}:x)),'',{'aria-label':'セットを減らす'}),el('b',{},(o.n?o.n(it)+' / ':'')+it.sets+(o.n?'':'セット')),btn('+',()=>on(items.map((x,j)=>j===i?{...x,sets:Math.min(30,x.sets+1)}:x)),'',{'aria-label':'セットを増やす'})),
  el('span',{className:'row'},btn('↑',()=>on(items.map((x,j)=>j===i-1?items[i]:j===i?items[i-1]:x)),'',{'aria-label':'上へ',disabled:!i}),btn('×',()=>on(items.filter((_,j)=>j!==i)),'',{'aria-label':exOf(it.ex).name+'を外す',disabled:!!o.n?.(it)})))));
function outline(){sheet('今日の種目',(close,draw)=>{const s=active(),id=s.items[cur]?.ex;return[rows(s.items,once(async a=>{if(await putItems(s,a)){cur=Math.max(0,a.findIndex(i=>i.ex===id));draft=null;render();draw()}}),{cur,n:it=>work(setsOf(s.id,it.ex)).length,tap:i=>{cur=i;close();render(true)}}),btn('種目を足す',()=>{close();addEx()}),btn('トレーニングを終わる',()=>{close();finish()},'main'),
  del('このトレーニングを消す','もう一度押すと記録ごと消えます',once(async()=>{if(await save({session:[{...s,end:Date.now(),del:1}],set:setsOf(s.id).map(t=>({...t,del:1}))})){keep({rest:null});close();go('today')}}))]})}
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x.ex===b[i].ex&&x.sets===b[i].sets);
function finish(){const s=active(),all=work(setsOf(s.id)),items=s.items.map(i=>({ex:i.ex,sets:work(setsOf(s.id,i.ex)).length})).filter(i=>i.sets),p=live('plan').find(x=>x.id===s.plan);
  if(!setsOf(s.id).length)return void once(async()=>{if(await save({session:[{...s,end:Date.now(),del:1}]})){keep({rest:null});toast('記録がないので、保存せずに終わりました');go('today')}})();
  const c=el('input',{type:'checkbox',checked:!p}),n=el('input',{type:'text',maxLength:40,value:nameOf(items)}),diff=items.length&&(!p||!same(items,p.items)),mins=Math.max(1,Math.round(((all.at(-1)?.at||Date.now())-s.start)/6e4));
  sheet('トレーニングを終わる',close=>[el('p',{},`${items.length}種目・${all.length}セット・${mins}分`),diff?el('label',{className:'ck'},c,p?`メニュー「${p.name}」を今日の内容に変える`:'この内容を、次回からのメニューにする'):null,diff&&!p?field('メニューの名前',n):null,
    btn('記録を保存して終わる',once(async()=>{const put={session:[{...s,end:Date.now(),name:p?.name||nameOf(items)}]};
      if(diff&&c.checked){const q=p?{...p,items}:{id:uid(),name:n.value.trim()||nameOf(items),order:Date.now(),items};put.plan=[q];put.session[0].plan=q.id;put.session[0].name=q.name}
      if(await save(put)){keep({rest:null});close();toast('保存しました。おつかれさまでした');go('today')}}),'main'),btn('まだ続ける',close)])}

/* ---- 履歴 ---- */
let shown=30;
function hist(){const a=live('session').filter(s=>s.end).sort((x,y)=>y.start-x.start);if(!a.length)return[el('h1',{},'履歴'),el('p',{className:'s'},'トレーニングを終えると、ここに並びます。間違えた記録は、ここから直せます。')];
  return[el('h1',{},'履歴'),...a.slice(0,shown).map(s=>{const sets=setsOf(s.id),d=el('details',{open:openHist===s.id},el('summary',{},el('b',{},dJa(s.date)),el('small',{},work(sets).length+'セット'),el('small',{},s.name||nameOf(s.items)))),box=el('div');
    const fill=()=>{if(box.firstChild)return;const ids=[...new Set([...s.items.map(i=>i.ex),...sets.map(t=>t.ex)])];box.append(...ids.map(id=>{const ex=exOf(id),t=sets.filter(x=>x.ex===id),i=s.items.find(i=>i.ex===id);return t.length?el('div',{},el('h2',{},ex.name),i?.pain?el('p',{className:'danger'},'痛みの印あり'):null,i?.note?el('p',{className:'s'},i.note):null,el('div',{className:'row',style:'margin-top:6px'},t.map(x=>btn(`${x.kind==='準備'?'準 ':''}${kgJa(ex,x.kg)}×${x.reps}${x.rir===null||x.rir===undefined?'':' 余力'+(x.rir===4?'4+':x.rir)}`,()=>{openHist=s.id;editSet(x)},'',{'aria-label':`${ex.name} ${kgJa(ex,x.kg)} ${x.reps}回を直す`})))):null}).filter(Boolean),
      del('この日の記録を消す','もう一度押すと消えます',once(async()=>{if(await save({session:[{...s,del:1}],set:setsOf(s.id).map(t=>({...t,del:1}))}))render()})))};
    d.append(box);d.ontoggle=()=>{if(d.open){fill();openHist=s.id}else if(openHist===s.id)openHist=''};if(d.open)fill();return d}),a.length>shown?btn('もっと見る',()=>{shown+=30;render()}):null]}

/* ---- 体と栄養 ---- */
let bd=null;
function body(){const t=M.ymd();bd=bd&&bd<=t?bd:t;const all=live('body'),r=all.find(b=>b.date===bd)||{},v={kg:r.kg??null,protein:r.protein??null,kcal:r.kcal??null},prev=all.filter(b=>b.kg>0&&b.date<bd).sort((a,b)=>a.date<b.date?1:-1)[0],avg=M.avg7(all,bd),tr=M.trend(all,bd),goal=avg?Math.ceil(avg*1.6):null,day=n=>{bd=M.shift(bd,n);render()};
  return[el('div',{className:'r'},el('h1',{},'体と栄養'),el('span',{className:'row'},btn('‹',()=>day(-1),'',{'aria-label':'前の日'}),btn('›',()=>day(1),'',{'aria-label':'次の日',disabled:bd>=t}))),el('h2',{},dJa(bd)+(bd===t?' 今日':'')),
    el('div',{className:'card'},el('h2',{},'体重'),stepper({value:v.kg,ph:prev?.kg??'',from:60,step:.1,min:20,max:400,dec:1,unit:'kg',label:'体重',on:x=>v.kg=x})),
    el('div',{className:'card'},el('div',{className:'r'},el('h2',{},'たんぱく質'),el('small',{},'1日の合計')),stepper({value:v.protein,step:10,min:0,max:1000,from:10,unit:'g',label:'たんぱく質',on:x=>v.protein=x}),goal?[el('div',{className:'bar'},el('i',{style:`width:${Math.min(100,(r.protein||0)/goal*100)}%`})),el('p',{className:'s'},`目安は${goal}g以上(体重1kgあたり1.6g)${(r.protein||0)<goal?`。あと${goal-(r.protein||0)}g`:'。届いています'}`)]:el('p',{className:'s'},'体重を入れると、目安の量が出ます')),
    el('div',{className:'card'},el('div',{className:'r'},el('h2',{},'カロリー'),el('small',{},'1日の合計')),stepper({value:v.kcal,step:50,min:0,max:20000,from:2000,unit:'kcal',label:'カロリー',on:x=>v.kcal=x})),
    btn('保存する',once(async()=>{if(v.kg===null&&v.protein===null&&v.kcal===null&&!r.date)return toast('入力がありません',true);if(await save({body:[{date:bd,...v}]})){toast('保存しました');render()}}),'main'),
    el('div',{className:'card'},el('div',{className:'r'},el('span',{},'7日の平均'),el('b',{},avg?avg.toFixed(1)+' kg':'まだ')),el('div',{className:'r'},el('span',{},'増え方(3週の傾向)'),el('b',{},tr===null?'まだ':`週 ${sign(tr)}%`)),el('p',{className:'s'},tr===null?'2週間以上、6日分以上の体重がそろうと、増え方が出ます。':'ゆっくり増量するときの目安は、週+0.1〜0.25%です。'))]}

/* ---- 設定 ---- */
function settings(){const plans=live('plan').sort((a,b)=>a.order-b.order);
  return[el('h1',{},'設定'),el('div',{className:'card'},el('h2',{},'メニュー'),el('p',{className:'s'},'上から順に回ります。休んだ日があっても、順番はずれません。'),plans.length?el('ul',{className:'list'},plans.map((p,i)=>el('li',{className:'ord'},btn([el('span',{},p.name),el('small',{},p.items.length+'種目')],()=>planEd(p),'pick'),btn('↑',once(async()=>{const q=plans[i-1];if(await save({plan:[{...p,order:q.order},{...q,order:p.order}]}))render()}),'',{'aria-label':p.name+'を上へ',disabled:!i})))):null,btn('メニューを作る',()=>planEd({id:uid(),name:'',order:Date.now(),items:[]}))),
    el('div',{className:'card'},el('h2',{},'記録の控え'),el('p',{className:'s'},'記録はこの端末の中だけにあり、外へは送りません。控えは、Googleドライブなど好きな場所に保存できます。'),el('p',{},mem.backup?'最後の控え: '+dJa(M.ymd(new Date(mem.backup))):'まだ控えがありません'),btn('控えを保存する',backup),btn('控えから取り込む',restore)),
    el('div',{className:'card'},el('h2',{},'保存の状態'),el('p',{className:'s',id:'pst'},'確かめています'))]}
function planEd(p){let v={...p};const n=el('input',{type:'text',maxLength:40,value:p.name,placeholder:'例: 胸・三頭'});sheet(p.name||'新しいメニュー',(close,draw)=>[field('名前',n),v.items.length?rows(v.items,a=>{v.items=a;draw()}):el('p',{className:'s'},'種目を足してください。'),btn('種目を足す',()=>picker('種目を足す',id=>{v.items=[...v.items,{ex:id,sets:histOf(id,null,1)[0]?.sets.length||3}];draw()},{skip:v.items.map(i=>i.ex)})),
  btn('保存する',once(async()=>{if(!v.items.length)return toast('種目を1つ以上足してください',true);if(await save({plan:[{...v,name:n.value.trim()||nameOf(v.items)}]})){close();render()}}),'main'),p.u?del('このメニューを消す','もう一度押すと消えます',once(async()=>{if(await save({plan:[{...p,del:1}]})){close();render()}})):null])}
// 最初の記録か最後の控えから1週間たち、控えていない記録があるとき
const needBackup=()=>{const s=live('session').filter(x=>x.end&&x.end>(mem.backup||0));return s.length>0&&Date.now()-(mem.backup||Math.min(...s.map(x=>x.end)))>7*864e5};
async function backup(){const f=new File([DB.dump(A)],`kinlog-${M.ymd()}.txt`,{type:'text/plain'}),done=t=>{keep({backup:Date.now()});toast(t);render()};
  const down=()=>{const u=URL.createObjectURL(f),a=el('a',{href:u,download:f.name});a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);done('ダウンロードに保存しました')};
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});done('控えを渡しました')}catch(e){if(e.name!=='AbortError')down()}}else down()}
function restore(){const i=el('input',{type:'file',accept:'.txt,.json,text/plain,application/json'});i.onchange=async()=>{const f=i.files[0];if(!f)return;let m;try{m=DB.merge(A,await f.text())}catch(e){return toast(e.message,true)}
  const n=m.add+m.upd;sheet('控えから取り込む',close=>[el('p',{},m.made?dJa(M.ymd(new Date(m.made)))+'の控えです。':''),el('p',{},n?`新しい記録を${m.add}件足し、${m.upd}件を新しい内容にします。今ある記録は消えません。`:'取り込む新しい記録はありません。'),m.bad?el('p',{className:'danger'},`読めない記録が${m.bad}件あり、飛ばします。`):null,
    n?btn('取り込む',once(async()=>{try{await DB.write(m.put)}catch(e){return toast('取り込めませんでした。今の記録は変わっていません',true)}took(m.put);ch?.postMessage(1);close();draft=null;toast('取り込みました');render()}),'main'):btn('閉じる',close)])};i.click()}
async function store(){const p=$('pst');if(!p)return;const ok=await navigator.storage?.persisted?.().catch(()=>false);if($('pst')===p)p.textContent=ok?'空き容量が減っても、自動では消えない設定です。ブラウザのデータを自分で消すと、記録も消えます。':'空き容量が減ると、消えることがあります。ホーム画面に追加すると守られやすくなります。控えも取ってください。'}
new MutationObserver(store).observe($('view'),{childList:true});

/* ---- 始まり ---- */
let waiting=null;
if('serviceWorker'in navigator){let had=!!navigator.serviceWorker.controller&&navigator.serviceWorker.controller.scriptURL===new URL('sw.js',location.href).href;
  navigator.serviceWorker.register('sw.js').then(r=>{const see=w=>{if(w&&had){waiting=w;if(view==='today')render()}};see(r.waiting);r.onupdatefound=()=>{const w=r.installing;w.onstatechange=()=>{if(w.state==='installed')see(w)}}}).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&waiting)location.reload();had=true})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){tick();fresh();awake()}});
(async()=>{try{A=await DB.load()}catch(e){console.error(e);$('view').firstElementChild.replaceChildren(el('h1',{},'記録を開けませんでした'),el('p',{},'シークレットモードでは使えません。ふつうの画面で開き直してください。'),el('p',{className:'s'},String(e?.message||e)));return}
  history.replaceState({v:'today'},'');const a=active();if(a&&Date.now()-Math.max(a.start,...setsOf(a.id).map(t=>t.at))<6*36e5){const i=a.items.findIndex(i=>work(setsOf(a.id,i.ex)).length<i.sets);cur=i<0?a.items.length-1:i;go('ses')}else render();
  if(live('session').length)navigator.storage?.persist?.().then(store).catch(()=>{})})();
addEventListener('appinstalled',()=>navigator.storage?.persist?.());
})();
