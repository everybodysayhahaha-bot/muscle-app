/* 保存: 記録は端末の中(IndexedDB「kinlog」)だけに置く。外へ出るのは、本人が控えを共有したときだけ。
   消した記録は del:1 を付けて残す。古い控えを取り込んでも、消した記録が戻らないようにするため */
(function(root){
const STORES={exercise:'id',session:'id',set:'id',body:'date',plan:'id'},APP='kinlog',VER=1;
const num=(x,a,b)=>typeof x==='number'&&isFinite(x)&&x>=a&&x<=b,str=(x,n)=>typeof x==='string'&&x.length<=n,id=x=>str(x,60)&&x.length>0,opt=(x,f)=>x===null||x===undefined||f(x),date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x);
const item=i=>i&&id(i.ex)&&num(i.sets,1,30)&&opt(i.note,x=>str(x,2000));
// 控えから読んだ1件が、このアプリの形をしているか
const OK={
exercise:r=>id(r.id)&&opt(r.name,x=>str(x,60))&&opt(r.reps,x=>Array.isArray(x)&&x.length===2&&num(x[0],1,100)&&num(x[1],x[0],100))&&opt(r.step,x=>num(x,0,100))&&opt(r.rest,x=>num(x,0,1200))&&opt(r.main,x=>str(x,20))&&opt(r.tool,x=>str(x,20)),
session:r=>id(r.id)&&date(r.date)&&num(r.start,0,1e14)&&opt(r.end,x=>num(x,0,1e14))&&opt(r.plan,id)&&opt(r.name,x=>str(x,60))&&Array.isArray(r.items)&&r.items.every(item),
set:r=>id(r.id)&&id(r.session)&&id(r.ex)&&num(r.kg,-300,2000)&&num(r.reps,1,500)&&opt(r.rir,x=>num(x,0,4))&&num(r.at,0,1e14),
body:r=>date(r.date)&&opt(r.kg,x=>num(x,20,400))&&opt(r.protein,x=>num(x,0,2000))&&opt(r.kcal,x=>num(x,0,30000)),
plan:r=>id(r.id)&&str(r.name,60)&&num(r.order,0,1e14)&&Array.isArray(r.items)&&r.items.every(item)};
const dump=(all,now=Date.now())=>JSON.stringify({app:APP,v:VER,made:now,data:Object.fromEntries(Object.keys(STORES).map(s=>[s,all[s]]))});
// 控えの中身を今の記録と合わせる。同じ記録は、あとで直したほうを残す。今の記録は消さない
function merge(all,text){let j;try{j=JSON.parse(text)}catch{throw Error('このアプリの控えではないようです')}
  if(!j||j.app!==APP||!j.data)throw Error('このアプリの控えではないようです');if(j.v>VER)throw Error('新しい版で作られた控えです。アプリを更新してから取り込んでください');
  const put={},c={add:0,upd:0,bad:0};
  for(const[s,k]of Object.entries(STORES)){const have=new Map(all[s].map(r=>[r[k],r]));put[s]=[];
    for(const r of Array.isArray(j.data[s])?j.data[s]:[]){if(!r||typeof r!=='object'||!OK[s](r)||!num(r.u,0,1e14)){c.bad++;continue}
      const h=have.get(r[k]);if(!h){put[s].push(r);if(!r.del)c.add++}else if(r.u>h.u){put[s].push(r);c.upd++}}}
  return{put,...c,made:j.made}}
let D=null;
const open=()=>new Promise((ok,ng)=>{const r=indexedDB.open(APP,VER);r.onupgradeneeded=()=>{for(const[s,k]of Object.entries(STORES))if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:k})};r.onsuccess=()=>{D=r.result;D.onversionchange=()=>D.close();ok()};r.onerror=()=>ng(r.error);r.onblocked=()=>ng(Error('ほかの画面でアプリが開いています'))});
async function load(){await open();const all={};await Promise.all(Object.keys(STORES).map(s=>new Promise((ok,ng)=>{const r=D.transaction(s).objectStore(s).getAll();r.onsuccess=()=>{all[s]=r.result;ok()};r.onerror=()=>ng(r.error)})));return all}
// {保存場所:[記録,…]} を1回でまとめて書く。書き終わってから戻る
const write=put=>new Promise((ok,ng)=>{const n=Object.keys(put).filter(s=>put[s].length);if(!n.length)return ok();const t=D.transaction(n,'readwrite',{durability:'strict'});for(const s of n)for(const r of put[s])t.objectStore(s).put(r);t.oncomplete=()=>ok();t.onerror=t.onabort=()=>ng(t.error||Error('保存できませんでした'))});
const api={STORES,dump,merge,load,write};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DB=api;
})(typeof self!=='undefined'?self:this);
